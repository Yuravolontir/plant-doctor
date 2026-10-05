using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace PlantDoctor.Services;

public class PlantIdService
{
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

    public async Task<PlantAIAnalysis> AnalyzePlantAsync(string imageData)
    {
        if (string.IsNullOrWhiteSpace(_apiKey) || _apiKey.StartsWith("your_"))
        {
            _logger.LogWarning("Plant.id key is missing. Returning demo data.");
            return CreateAnalysis("Monstera deliciosa");
        }

        try
        {
            var base64 = imageData.Contains(',')
                ? imageData[(imageData.IndexOf(',') + 1)..]
                : imageData;

            var json = JsonSerializer.Serialize(new
            {
                images = new[] { base64 }
            });

            using var request = new HttpRequestMessage(
                HttpMethod.Post,
                $"{_baseUrl}/v3/identification")
            {
                Content = new StringContent(json, Encoding.UTF8, "application/json")
            };
            request.Headers.Add("Api-Key", _apiKey);

            using var response = await _httpClient.SendAsync(request);
            response.EnsureSuccessStatusCode();

            var responseJson = await response.Content.ReadAsStringAsync();
            var result = JsonSerializer.Deserialize<PlantIdResponse>(responseJson);
            var species = result?.Result?.Classification?.Suggestions?
                .FirstOrDefault()?.Name ?? "Unknown plant";

            return CreateAnalysis(species);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Plant.id request failed. Returning demo data.");
            return CreateAnalysis("Unknown plant");
        }
    }

    // Plant.id identifies the species. The simple care defaults are ours.
    private static PlantAIAnalysis CreateAnalysis(string species) => new()
    {
        Species = species,
        Watering = new WateringInfo
        {
            Frequency = "Every 7 days",
            Instructions = "Water when the top soil feels dry.",
            FrequencyDays = 7
        },
        Health = new HealthInfo
        {
            Status = "Unknown"
        },
        Care = new CareInfo
        {
            Light = "Bright indirect light",
            Humidity = "40-60%",
            Temperature = "18-27°C"
        }
    };
}

// Only fields that we read from the Plant.id JSON response are listed here.
public class PlantIdResponse
{
    [JsonPropertyName("result")]
    public PlantIdResult? Result { get; set; }
}

public class PlantIdResult
{
    [JsonPropertyName("classification")]
    public PlantIdClassification? Classification { get; set; }
}

public class PlantIdClassification
{
    [JsonPropertyName("suggestions")]
    public List<PlantIdSuggestion>? Suggestions { get; set; }
}

public class PlantIdSuggestion
{
    [JsonPropertyName("name")]
    public string? Name { get; set; }
}
