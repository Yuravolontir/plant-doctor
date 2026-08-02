using Microsoft.Extensions.Logging;

namespace PlantDoctor.Services;

/// <summary>
/// Wraps PlantIdService with an OpenAI Vision fallback.
/// Tries Plant.id first; if it fails (or isn't configured),
/// falls back to OpenAI Vision; if that also fails, uses a mock response.
/// </summary>
public class PlantIdFallbackDecorator : IPlantIdService
{
    private readonly PlantIdService _primary;
    private readonly OpenAIFallbackService _fallback;
    private readonly ILogger<PlantIdFallbackDecorator> _logger;

    public PlantIdFallbackDecorator(
        PlantIdService primary,
        OpenAIFallbackService fallback,
        ILogger<PlantIdFallbackDecorator> logger)
    {
        _primary = primary;
        _fallback = fallback;
        _logger = logger;
    }

    public async Task<PlantAIAnalysis> AnalyzePlantAsync(string imageData)
    {
        // Try Plant.id first
        try
        {
            _logger.LogInformation("Attempting Plant.id analysis...");
            var result = await _primary.AnalyzePlantAsync(imageData);

            // If Plant.id returned a mock (key not configured), try OpenAI
            if (result.Health.Description?.Contains("mock") == true && _fallback.IsEnabled)
            {
                _logger.LogInformation("Plant.id returned mock; trying OpenAI fallback...");
                return await _fallback.AnalyzePlantAsync(imageData);
            }

            return result;
        }
        catch (Exception plantIdEx)
        {
            _logger.LogWarning(plantIdEx, "Plant.id failed. Attempting OpenAI fallback...");

            // Fall back to OpenAI
            if (_fallback.IsEnabled)
            {
                try
                {
                    return await _fallback.AnalyzePlantAsync(imageData);
                }
                catch (Exception openAiEx)
                {
                    _logger.LogError(openAiEx, "OpenAI fallback also failed.");
                }
            }

            // Both failed — rethrow so the controller returns an error
            throw new InvalidOperationException(
                "Both Plant.id and OpenAI analysis failed. Please try again later.",
                plantIdEx);
        }
    }
}
