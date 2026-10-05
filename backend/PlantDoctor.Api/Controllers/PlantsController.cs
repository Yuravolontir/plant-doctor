using System.Text.Json;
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

        return Ok(await MapToPlantDetailDto(plant));
    }

    [HttpPost]
    public async Task<ActionResult<PlantDetailDto>> CreatePlant([FromBody] CreatePlantRequest request)
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
        if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
        {
            return Unauthorized();
        }

        if (string.IsNullOrWhiteSpace(request.Name) || string.IsNullOrWhiteSpace(request.PhotoData))
        {
            return BadRequest(new { error = "A name and a photo are required." });
        }

        try
        {
            // Upload the photo and ask Plant.id what plant it is and how healthy it looks
            var imageUrl = await _cloudinaryService.UploadImageAsync(request.PhotoData);
            var identification = await _plantIdService.IdentifyAsync(request.PhotoData);

            var plant = new Plant
            {
                UserId = userId,
                Name = request.Name.Trim(),
                Room = string.IsNullOrWhiteSpace(request.Room) ? null : request.Room.Trim(),
                PhotoUrl = imageUrl,
                Species = identification.Species,
                CommonName = identification.CommonName,
                IdentificationConfidence = identification.Confidence,
                WateringFrequency = identification.WateringDays,
                NextWateringDate = DateTime.UtcNow.AddDays(identification.WateringDays),
                HealthStatus = !identification.Health.WasChecked ? "Unknown"
                    : identification.Health.IsHealthy ? "Healthy" : "Needs attention",
                LightRequirement = "Bright indirect light",
                HumidityRequirement = "40-60%",
                TemperatureRequirement = "18-27°C",
                Description = identification.Description,
                WateringTips = identification.WateringTips,
                LightTips = identification.LightTips,
                SoilTips = identification.SoilTips,
                Toxicity = identification.Toxicity
            };

            await _plantQueries.Add(plant);

            // The first photo starts the growth journal and the first health check
            if (!string.IsNullOrEmpty(imageUrl))
            {
                await _plantQueries.AddPhoto(new PlantPhoto
                {
                    PlantId = plant.Id,
                    PhotoUrl = imageUrl,
                    Note = "First day at home"
                });
            }

            if (identification.Health.WasChecked)
            {
                await _plantQueries.AddHealthCheck(new HealthCheck
                {
                    PlantId = plant.Id,
                    PhotoUrl = imageUrl,
                    IsHealthy = identification.Health.IsHealthy,
                    HealthProbability = identification.Health.HealthProbability,
                    IssuesJson = JsonSerializer.Serialize(identification.Health.Issues)
                });
            }

            // Schedule the first watering notification
            await _notificationQueries.ScheduleWatering(plant);

            return CreatedAtAction(nameof(GetPlant), new { id = plant.Id }, await MapToPlantDetailDto(plant));
        }
        catch (Exception ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<PlantDetailDto>> UpdatePlant(int id, [FromBody] UpdatePlantRequest request)
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
        if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
        {
            return Unauthorized();
        }

        if (string.IsNullOrWhiteSpace(request.Name))
        {
            return BadRequest(new { error = "Name is required." });
        }

        if (request.WateringFrequency < 1 || request.WateringFrequency > 60)
        {
            return BadRequest(new { error = "Watering frequency must be between 1 and 60 days." });
        }

        var plant = await _plantQueries.GetById(id, userId);

        if (plant == null)
        {
            return NotFound();
        }

        var frequencyChanged = plant.WateringFrequency != request.WateringFrequency;

        plant.Name = request.Name.Trim();
        plant.Room = string.IsNullOrWhiteSpace(request.Room) ? null : request.Room.Trim();
        plant.WateringFrequency = request.WateringFrequency;

        // A new frequency moves the next watering date
        if (frequencyChanged)
        {
            var from = plant.LastWateredDate ?? plant.CreatedAt;
            plant.NextWateringDate = from.AddDays(plant.WateringFrequency);
        }

        await _plantQueries.Save();

        if (frequencyChanged)
        {
            await _notificationQueries.ScheduleWatering(plant);
        }

        return Ok(await MapToPlantDetailDto(plant));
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

    private async Task<PlantDetailDto> MapToPlantDetailDto(Plant plant)
    {
        return new PlantDetailDto
        {
            Id = plant.Id,
            Name = plant.Name,
            Species = plant.Species,
            CommonName = plant.CommonName,
            IdentificationConfidence = plant.IdentificationConfidence,
            Room = plant.Room,
            PhotoUrl = plant.PhotoUrl,
            WateringFrequency = plant.WateringFrequency,
            LastWateredDate = plant.LastWateredDate,
            NextWateringDate = plant.NextWateringDate,
            HealthStatus = plant.HealthStatus,
            LightRequirement = plant.LightRequirement,
            HumidityRequirement = plant.HumidityRequirement,
            TemperatureRequirement = plant.TemperatureRequirement,
            Description = plant.Description,
            WateringTips = plant.WateringTips,
            LightTips = plant.LightTips,
            SoilTips = plant.SoilTips,
            Toxicity = plant.Toxicity,
            CreatedAt = plant.CreatedAt,
            WateringCount = plant.WateringLogs.Count,
            LatestHealthCheck = await _plantQueries.GetLatestHealthCheck(plant.Id)
        };
    }
}
