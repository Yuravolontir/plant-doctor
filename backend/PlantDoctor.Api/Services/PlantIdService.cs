using System.Text;
using System.Text.Json;

namespace PlantDoctor.Services;

// Talks to the Plant.id API: identifies plants and diagnoses their health.
// Without an API key it returns demo data so the app still works.
public class PlantIdService
{
    private const string IdentificationDetails =
        "common_names,description,watering,best_watering,best_light_condition,best_soil_type,toxicity";
    private const string DiseaseDetails = "local_name,description,treatment";

    private readonly HttpClient _httpClient;
    private readonly ILogger<PlantIdService> _logger;
    private readonly string _apiKey;
    private readonly string _baseUrl;

    public PlantIdService(
        HttpClient httpClient,
        IConfiguration configuration,
        ILogger<PlantIdService> logger)
    {
        _httpClient = httpClient;
        _logger = logger;
        _apiKey = configuration["PlantId:ApiKey"] ?? string.Empty;
        _baseUrl = configuration["PlantId:BaseUrl"] ?? "https://api.plant.id";
    }

    private bool HasApiKey =>
        !string.IsNullOrWhiteSpace(_apiKey) && !_apiKey.StartsWith("your_");

    // Identify the species and check its health in one request.
    public async Task<PlantIdentification> IdentifyAsync(string imageData)
    {
        if (!HasApiKey)
        {
            _logger.LogWarning("Plant.id key is missing. Returning demo data.");
            return DemoIdentification();
        }

        try
        {
            using var json = await PostAsync(
                $"/v3/identification?details={IdentificationDetails},{DiseaseDetails}",
                new { images = new[] { StripDataPrefix(imageData) }, health = "all" });

            var result = json.RootElement.GetProperty("result");
            var best = result.GetProperty("classification").GetProperty("suggestions")[0];
            var details = best.GetProperty("details");

            return new PlantIdentification
            {
                Species = GetString(best, "name") ?? "Unknown plant",
                CommonName = FirstString(details, "common_names"),
                Confidence = best.GetProperty("probability").GetDouble(),
                WateringDays = WateringDaysFrom(details),
                Description = GetNestedString(details, "description", "value"),
                WateringTips = GetString(details, "best_watering"),
                LightTips = GetString(details, "best_light_condition"),
                SoilTips = GetString(details, "best_soil_type"),
                Toxicity = GetString(details, "toxicity"),
                Health = ReadHealth(result)
            };
        }
        catch (Exception ex)
        {
            // Better to say "unknown" than to show care tips for the wrong plant.
            _logger.LogError(ex, "Plant.id identification failed.");
            return new PlantIdentification
            {
                Species = "Unknown plant",
                Health = new HealthAssessment { WasChecked = false }
            };
        }
    }

    // Only the health diagnosis, for a new photo of an existing plant.
    public async Task<HealthAssessment> AssessHealthAsync(string imageData)
    {
        if (!HasApiKey)
        {
            _logger.LogWarning("Plant.id key is missing. Returning demo health data.");
            return new HealthAssessment();
        }

        using var json = await PostAsync(
            $"/v3/health_assessment?details={DiseaseDetails}",
            new { images = new[] { StripDataPrefix(imageData) } });

        return ReadHealth(json.RootElement.GetProperty("result"));
    }

    private async Task<JsonDocument> PostAsync(string path, object body)
    {
        using var request = new HttpRequestMessage(HttpMethod.Post, _baseUrl + path)
        {
            Content = new StringContent(
                JsonSerializer.Serialize(body), Encoding.UTF8, "application/json")
        };
        request.Headers.Add("Api-Key", _apiKey);

        using var response = await _httpClient.SendAsync(request);
        response.EnsureSuccessStatusCode();

        return JsonDocument.Parse(await response.Content.ReadAsStringAsync());
    }

    private static HealthAssessment ReadHealth(JsonElement result)
    {
        var health = new HealthAssessment();

        if (result.TryGetProperty("is_healthy", out var isHealthy))
        {
            health.IsHealthy = isHealthy.GetProperty("binary").GetBoolean();
            health.HealthProbability = isHealthy.GetProperty("probability").GetDouble();
        }

        if (!result.TryGetProperty("disease", out var disease)
            || !disease.TryGetProperty("suggestions", out var suggestions))
        {
            return health;
        }

        // Keep the three most likely problems that are worth showing.
        foreach (var suggestion in suggestions.EnumerateArray().Take(3))
        {
            var probability = suggestion.GetProperty("probability").GetDouble();
            if (probability < 0.1) continue;

            var details = suggestion.TryGetProperty("details", out var d) ? d : default;
            var treatment = details.ValueKind == JsonValueKind.Object
                && details.TryGetProperty("treatment", out var t) ? t : default;

            health.Issues.Add(new HealthIssueDto
            {
                Name = GetString(details, "local_name") ?? GetString(suggestion, "name") ?? "Unknown issue",
                Probability = probability,
                Description = GetNestedString(details, "description", "value"),
                Biological = StringList(treatment, "biological"),
                Chemical = StringList(treatment, "chemical"),
                Prevention = StringList(treatment, "prevention")
            });
        }

        return health;
    }

    // Plant.id rates how wet a plant likes its soil from 1 (dry) to 3 (wet).
    private static int WateringDaysFrom(JsonElement details)
    {
        if (!details.TryGetProperty("watering", out var watering)
            || watering.ValueKind != JsonValueKind.Object)
        {
            return 7;
        }

        var average = (watering.GetProperty("min").GetDouble()
            + watering.GetProperty("max").GetDouble()) / 2;

        if (average <= 1.5) return 12;
        if (average <= 2.25) return 7;
        return 4;
    }

    private static string StripDataPrefix(string imageData) =>
        imageData.Contains(',') ? imageData[(imageData.IndexOf(',') + 1)..] : imageData;

    private static string? GetString(JsonElement element, string name) =>
        element.ValueKind == JsonValueKind.Object
        && element.TryGetProperty(name, out var value)
        && value.ValueKind == JsonValueKind.String
            ? value.GetString()
            : null;

    private static string? GetNestedString(JsonElement element, string name, string inner) =>
        element.ValueKind == JsonValueKind.Object && element.TryGetProperty(name, out var value)
            ? GetString(value, inner) ?? (value.ValueKind == JsonValueKind.String ? value.GetString() : null)
            : null;

    private static string? FirstString(JsonElement element, string name) =>
        StringList(element, name).FirstOrDefault();

    // Plant.id sends some fields as a single string and others as a list.
    private static List<string> StringList(JsonElement element, string name)
    {
        if (element.ValueKind != JsonValueKind.Object
            || !element.TryGetProperty(name, out var value))
        {
            return new List<string>();
        }

        if (value.ValueKind == JsonValueKind.String)
        {
            return new List<string> { value.GetString()! };
        }

        if (value.ValueKind == JsonValueKind.Array)
        {
            return value.EnumerateArray()
                .Where(item => item.ValueKind == JsonValueKind.String)
                .Select(item => item.GetString()!)
                .ToList();
        }

        return new List<string>();
    }

    private static PlantIdentification DemoIdentification() => new()
    {
        Species = "Monstera deliciosa",
        CommonName = "Swiss cheese plant",
        Confidence = 0.95,
        WateringDays = 7,
        Description = "A tropical climbing plant famous for its large, split leaves.",
        WateringTips = "Water when the top 2-3 cm of soil feel dry. Avoid soggy soil.",
        LightTips = "Bright, indirect light. Direct afternoon sun can scorch the leaves.",
        SoilTips = "A chunky, well-draining aroid mix with bark and perlite.",
        Toxicity = "Toxic to cats and dogs if chewed."
    };
}
