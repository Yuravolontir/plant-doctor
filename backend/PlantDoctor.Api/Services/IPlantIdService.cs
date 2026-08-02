using PlantDoctor.DTOs;

namespace PlantDoctor.Services;

public interface IPlantIdService
{
    Task<PlantAIAnalysis> AnalyzePlantAsync(string imageData);
}
