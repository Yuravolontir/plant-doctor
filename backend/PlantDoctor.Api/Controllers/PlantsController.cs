using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PlantDoctor.DTOs;
using PlantDoctor.Models;
using PlantDoctor.Services;

namespace PlantDoctor.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PlantsController : ControllerBase
{
    private readonly PlantQueries _plantQueries;
    private readonly NotificationQueries _notificationQueries;
    private readonly CloudinaryService _cloudinaryService;
    private readonly PlantIdService _plantIdService;

    public PlantsController(
        PlantQueries plantQueries,
        NotificationQueries notificationQueries,
        CloudinaryService cloudinaryService,
        PlantIdService plantIdService)
    {
        _plantQueries = plantQueries;
        _notificationQueries = notificationQueries;
        _cloudinaryService = cloudinaryService;
        _plantIdService = plantIdService;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<PlantSummaryDto>>> GetPlants()
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
        if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
        {
            return Unauthorized();
        }

        var plants = await _plantQueries.GetAll(userId);

        return Ok(plants);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<PlantDetailDto>> GetPlant(int id)
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
        if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
        {
            return Unauthorized();
        }

        var plant = await _plantQueries.GetById(id, userId);

        if (plant == null)
        {
            return NotFound();
        }

        var dto = MapToPlantDetailDto(plant);
        return Ok(dto);
    }

    [HttpPost]
    public async Task<ActionResult<PlantDetailDto>> CreatePlant([FromBody] CreatePlantRequest request)
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
        if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
        {
            return Unauthorized();
        }

        try
        {
            // Upload photo and get AI analysis
            var imageUrl = await _cloudinaryService.UploadImageAsync(request.PhotoData);
            // Analyze the ORIGINAL base64 photo (not the uploaded URL)
            var aiAnalysis = await _plantIdService.AnalyzePlantAsync(request.PhotoData);

            // Create plant with AI data
            var plant = new Plant
            {
                UserId = userId,
                Name = request.Name,
                PhotoUrl = imageUrl,
                Species = aiAnalysis.Species,
                WateringFrequency = aiAnalysis.Watering.FrequencyDays,
                NextWateringDate = DateTime.UtcNow.AddDays(aiAnalysis.Watering.FrequencyDays),
                HealthStatus = aiAnalysis.Health.Status,
                LightRequirement = aiAnalysis.Care.Light,
                HumidityRequirement = aiAnalysis.Care.Humidity,
                TemperatureRequirement = aiAnalysis.Care.Temperature
            };

            await _plantQueries.Add(plant);

            // Schedule the first watering notification
            await _notificationQueries.ScheduleWatering(plant);

            var createdPlant = await _plantQueries.GetById(plant.Id, userId);

            return CreatedAtAction(nameof(GetPlant), new { id = plant.Id }, MapToPlantDetailDto(createdPlant!));
        }
        catch (Exception ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> DeletePlant(int id)
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
        if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
        {
            return Unauthorized();
        }

        var plant = await _plantQueries.GetById(id, userId);

        if (plant == null)
        {
            return NotFound();
        }

        await _plantQueries.Delete(plant);

        return NoContent();
    }

    private PlantDetailDto MapToPlantDetailDto(Plant plant)
    {
        return new PlantDetailDto
        {
            Id = plant.Id,
            Name = plant.Name,
            Species = plant.Species,
            PhotoUrl = plant.PhotoUrl,
            WateringFrequency = plant.WateringFrequency,
            LastWateredDate = plant.LastWateredDate,
            NextWateringDate = plant.NextWateringDate,
            HealthStatus = plant.HealthStatus,
            LightRequirement = plant.LightRequirement,
            HumidityRequirement = plant.HumidityRequirement,
            TemperatureRequirement = plant.TemperatureRequirement,
            CreatedAt = plant.CreatedAt,
            AIAnalysis = new PlantAIAnalysis
            {
                Species = plant.Species ?? "Unknown",
                Watering = new WateringInfo
                {
                    Frequency = $"Every {plant.WateringFrequency} days",
                    Instructions = "Water when top soil is dry",
                    FrequencyDays = plant.WateringFrequency
                },
                Health = new HealthInfo
                {
                    Status = plant.HealthStatus
                },
                Care = new CareInfo
                {
                    Light = plant.LightRequirement,
                    Humidity = plant.HumidityRequirement,
                    Temperature = plant.TemperatureRequirement
                }
            }
        };
    }

}
