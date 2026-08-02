using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace PlantDoctor.Services;

public class PlantIdService : IPlantIdService
{
    private readonly HttpClient _httpClient;
    private readonly string _apiKey;
    private readonly string _baseUrl;
    private readonly bool _isEnabled;
    private readonly ILogger<PlantIdService> _logger;

    public PlantIdService(
        HttpClient httpClient,
        IConfiguration configuration,
        ILogger<PlantIdService> logger)
    {
        _httpClient = httpClient;
        _logger = logger;
        _apiKey = configuration["PlantId:ApiKey"] ?? string.Empty;
        _baseUrl = configuration["PlantId:BaseUrl"] ?? "https://api.plant.id";
        // API is enabled only when a real key is configured (not the placeholder)
        _isEnabled = !string.IsNullOrEmpty(_apiKey) && !_apiKey.StartsWith("your_");
    }

    public async Task<PlantAIAnalysis> AnalyzePlantAsync(string imageData)
    {
        // If Plant.id is not configured, fall back to OpenAI or mock
        if (!_isEnabled)
        {
            _logger.LogWarning("Plant.id API key not configured. Using mock response.");
            return CreateMockAnalysis();
        }

        try
        {
            return await AnalyzeWithPlantIdAsync(imageData);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Plant.id analysis failed. Trying fallback.");
            // Fallback handled by the caller (PlantsController) or return mock here
            return CreateMockAnalysis();
        }
    }

    /// <summary>
    /// Calls Plant.id v3 identification + health assessment endpoints.
    /// </summary>
    private async Task<PlantAIAnalysis> AnalyzeWithPlantIdAsync(string imageData)
    {
        // Ensure base64 has no data URI prefix
        var base64 = imageData.Contains(",") ? imageData.Split(',')[1] : imageData;

        var identification = await IdentifyAsync(base64);
        var health = await HealthAssessmentAsync(base64);

        return MapToPlantAIAnalysis(identification, health);
    }

    private async Task<PlantIdIdentificationResponse> IdentifyAsync(string base64)
    {
        var request = new
        {
            images = new[] { base64 },
            similar_images = true
        };

        var content = new StringContent(
            JsonSerializer.Serialize(request),
            Encoding.UTF8,
            "application/json"
        );

        // Query param requests the details we need (valid Plant.id v3 details only)
        var url = $"{_baseUrl}/v3/identification?details=common_names,url,description,taxonomy";

        var requestMessage = new HttpRequestMessage(HttpMethod.Post, url)
        {
            Content = content
        };
        requestMessage.Headers.Add("Api-Key", _apiKey);

        var response = await _httpClient.SendAsync(requestMessage);
        response.EnsureSuccessStatusCode();

        var responseBody = await response.Content.ReadAsStringAsync();
        return JsonSerializer.Deserialize<PlantIdIdentificationResponse>(responseBody)
               ?? throw new Exception("Empty identification response");
    }

    private async Task<PlantIdHealthResponse> HealthAssessmentAsync(string base64)
    {
        try
        {
            var request = new
            {
                images = new[] { base64 },
                similar_images = true
            };

            var content = new StringContent(
                JsonSerializer.Serialize(request),
                Encoding.UTF8,
                "application/json"
            );

            var url = $"{_baseUrl}/v3/health_assessment?details=description,treatment";

            var requestMessage = new HttpRequestMessage(HttpMethod.Post, url)
            {
                Content = content
            };
            requestMessage.Headers.Add("Api-Key", _apiKey);

            var response = await _httpClient.SendAsync(requestMessage);
            response.EnsureSuccessStatusCode();

            var responseBody = await response.Content.ReadAsStringAsync();
            return JsonSerializer.Deserialize<PlantIdHealthResponse>(responseBody)
                   ?? new PlantIdHealthResponse();
        }
        catch (Exception ex)
        {
            // Health assessment is optional — don't fail the whole analysis
            _logger.LogWarning(ex, "Health assessment failed, continuing without it.");
            return new PlantIdHealthResponse();
        }
    }

    private PlantAIAnalysis MapToPlantAIAnalysis(
        PlantIdIdentificationResponse identification,
        PlantIdHealthResponse health)
    {
        var topSuggestion = identification.Result?.Classification?.Suggestions?.FirstOrDefault();
        var species = topSuggestion?.Name ?? "Unknown plant";

        // Parse probability for confidence
        var probability = topSuggestion?.Probability ?? 0;

        // Watering info — Plant.id may return this in details, otherwise use sensible defaults
        var wateringDays = EstimateWateringFrequency(species);

        // Health status from health assessment
        var isHealthy = health.Result?.IsHealthy?.Binary ?? true;
        var healthIssues = health.Result?.Disease?.Suggestions ?? new List<DiseaseSuggestion>();

        var healthStatus = isHealthy ? "Healthy" : "Warning";
        var healthDescription = isHealthy
            ? "No health issues detected"
            : string.Join("; ", healthIssues.Take(2).Select(d => d.Name));

        return new PlantAIAnalysis
        {
            Species = species,
            Watering = new WateringInfo
            {
                Frequency = $"Every {wateringDays} days",
                Instructions = "Water when the top 2-3 cm of soil feels dry to the touch.",
                FrequencyDays = wateringDays
            },
            Health = new HealthInfo
            {
                Status = healthStatus,
                Description = healthDescription,
                Issues = isHealthy
                    ? new List<string>()
                    : healthIssues.Select(d => d.Name ?? "Unknown issue").ToList()
            },
            Care = new CareInfo
            {
                Light = EstimateLightRequirement(species),
                Humidity = "40-60%",
                Temperature = "18-27°C",
                Tips = GetDefaultCareTips(species)
            }
        };
    }

    // --- Heuristic helpers (used until Plant.id returns structured care data) ---

    private int EstimateWateringFrequency(string species)
    {
        var s = species.ToLowerInvariant();
        if (s.Contains("cact") || s.Contains("succulent") || s.Contains("aloe") || s.Contains("echeveria"))
            return 14;
        if (s.Contains("fern") || s.Contains("fittonia") || s.Contains("calathea"))
            return 4;
        return 7; // Default
    }

    private string EstimateLightRequirement(string species)
    {
        var s = species.ToLowerInvariant();
        if (s.Contains("cact") || s.Contains("succulent") || s.Contains("aloe"))
            return "Direct sunlight (6+ hours)";
        if (s.Contains("fern") || s.Contains("calathea"))
            return "Low to medium indirect light";
        return "Bright indirect light";
    }

    private List<string> GetDefaultCareTips(string species) => new()
    {
        "Wipe leaves monthly to remove dust and help photosynthesis.",
        "Rotate the plant regularly for even growth.",
        "Check soil moisture before watering to avoid overwatering."
    };

    // --- Mock fallback for development without API key ---

    private PlantAIAnalysis CreateMockAnalysis()
    {
        return new PlantAIAnalysis
        {
            Species = "Monstera deliciosa",
            Watering = new WateringInfo
            {
                Frequency = "Every 7-10 days",
                Instructions = "Water when top 2-3 cm of soil is dry.",
                FrequencyDays = 7
            },
            Health = new HealthInfo
            {
                Status = "Healthy",
                Description = "No issues detected (mock response).",
                Issues = new List<string>()
            },
            Care = new CareInfo
            {
                Light = "Bright indirect light",
                Humidity = "60%+",
                Temperature = "18-27°C",
                Tips = new List<string>
                {
                    "Wipe leaves monthly to remove dust.",
                    "Rotate plant for even growth.",
                    "Mist regularly in dry environments."
                }
            }
        };
    }
}

// --- Plant.id v3 API response models ---

public class PlantIdIdentificationResponse
{
    [JsonPropertyName("result")]
    public IdentificationResult? Result { get; set; }
}

public class IdentificationResult
{
    [JsonPropertyName("classification")]
    public ClassificationResult? Classification { get; set; }

    // is_plant is an object in v3 (we ignore it)
    [JsonPropertyName("is_plant")]
    public JsonElement? IsPlant { get; set; }
}

public class ClassificationResult
{
    [JsonPropertyName("suggestions")]
    public List<SpeciesSuggestion>? Suggestions { get; set; }
}

public class SpeciesSuggestion
{
    [JsonPropertyName("name")]
    public string? Name { get; set; }

    [JsonPropertyName("probability")]
    public double Probability { get; set; }
}

public class PlantIdHealthResponse
{
    [JsonPropertyName("result")]
    public HealthResult? Result { get; set; }
}

public class HealthResult
{
    // is_healthy is an object { binary, probability } in v3
    [JsonPropertyName("is_healthy")]
    public IsHealthyResult? IsHealthy { get; set; }

    [JsonPropertyName("disease")]
    public DiseaseResult? Disease { get; set; }
}

public class IsHealthyResult
{
    [JsonPropertyName("binary")]
    public bool Binary { get; set; } = true;

    [JsonPropertyName("probability")]
    public double Probability { get; set; }
}

public class DiseaseResult
{
    [JsonPropertyName("suggestions")]
    public List<DiseaseSuggestion>? Suggestions { get; set; }
}

public class DiseaseSuggestion
{
    [JsonPropertyName("name")]
    public string? Name { get; set; }

    [JsonPropertyName("probability")]
    public double Probability { get; set; }
}
