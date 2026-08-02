using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace PlantDoctor.Services;

/// <summary>
/// Fallback plant analysis using OpenAI Vision API.
/// Used when Plant.id is unavailable or returns an error.
/// </summary>
public class OpenAIFallbackService
{
    private readonly HttpClient _httpClient;
    private readonly string _apiKey;
    private readonly bool _isEnabled;
    private readonly ILogger<OpenAIFallbackService> _logger;

    public OpenAIFallbackService(
        HttpClient httpClient,
        IConfiguration configuration,
        ILogger<OpenAIFallbackService> logger)
    {
        _httpClient = httpClient;
        _logger = logger;
        _apiKey = configuration["OpenAI:ApiKey"] ?? string.Empty;
        _isEnabled = !string.IsNullOrEmpty(_apiKey) && !_apiKey.StartsWith("your_");
    }

    public bool IsEnabled => _isEnabled;

    public async Task<PlantAIAnalysis> AnalyzePlantAsync(string imageData)
    {
        if (!_isEnabled)
        {
            _logger.LogWarning("OpenAI API key not configured. Cannot use fallback.");
            throw new InvalidOperationException("OpenAI fallback not configured");
        }

        var base64 = imageData.Contains(",") ? imageData.Split(',')[1] : imageData;
        var dataUri = $"data:image/jpeg;base64,{base64}";

        var prompt = @"You are a plant expert. Analyze this plant image and respond ONLY with valid JSON in this exact format:
{
  ""species"": ""Scientific or common name"",
  ""watering"": {
    ""frequency"": ""e.g. Every 7-10 days"",
    ""instructions"": ""When/how to water"",
    ""frequencyDays"": 7
  },
  ""health"": {
    ""status"": ""Healthy"" | ""Warning"" | ""Critical"",
    ""description"": ""What you observe"",
    ""issues"": [""list of any problems""]
  },
  ""care"": {
    ""light"": ""Light requirement"",
    ""humidity"": ""Humidity requirement"",
    ""temperature"": ""Temperature range"",
    ""tips"": [""care tip 1"", ""care tip 2""]
  }
}
If you cannot identify the plant, set species to ""Unknown plant"" and provide general care advice.";

        var requestBody = new
        {
            model = "gpt-4o",
            messages = new[]
            {
                new
                {
                    role = "user",
                    content = new object[]
                    {
                        new { type = "text", text = prompt },
                        new
                        {
                            type = "image_url",
                            image_url = new { url = dataUri }
                        }
                    }
                }
            },
            max_tokens = 1000,
            temperature = 0.3
        };

        var content = new StringContent(
            JsonSerializer.Serialize(requestBody),
            Encoding.UTF8,
            "application/json"
        );

        var request = new HttpRequestMessage(HttpMethod.Post, "https://api.openai.com/v1/chat/completions")
        {
            Content = content
        };
        request.Headers.Add("Authorization", $"Bearer {_apiKey}");

        var response = await _httpClient.SendAsync(request);
        response.EnsureSuccessStatusCode();

        var responseBody = await response.Content.ReadAsStringAsync();
        var openAiResponse = JsonSerializer.Deserialize<OpenAIResponse>(responseBody);

        var jsonContent = openAiResponse?.Choices?.FirstOrDefault()?.Message?.Content;
        if (string.IsNullOrEmpty(jsonContent))
        {
            throw new Exception("Empty OpenAI response");
        }

        // Strip markdown code fences if present
        jsonContent = jsonContent.Replace("```json", "").Replace("```", "").Trim();

        var analysis = JsonSerializer.Deserialize<PlantAIAnalysis>(jsonContent);
        return analysis ?? throw new Exception("Failed to parse OpenAI response");
    }
}

// OpenAI response models
public class OpenAIResponse
{
    [JsonPropertyName("choices")]
    public List<OpenAIChoice>? Choices { get; set; }
}

public class OpenAIChoice
{
    [JsonPropertyName("message")]
    public OpenAIMessage? Message { get; set; }
}

public class OpenAIMessage
{
    [JsonPropertyName("content")]
    public string? Content { get; set; }
}
