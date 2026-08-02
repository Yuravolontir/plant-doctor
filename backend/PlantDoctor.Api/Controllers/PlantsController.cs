using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PlantDoctor.Data;
using PlantDoctor.DTOs;
using PlantDoctor.Models;
using PlantDoctor.Services;

namespace PlantDoctor.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PlantsController : ControllerBase
{
    private readonly PlantDoctorDbContext _context;
    private readonly ICloudinaryService _cloudinaryService;
    private readonly IPlantIdService _plantIdService;
    private readonly NotificationSchedulerService _notificationScheduler;

    public PlantsController(
        PlantDoctorDbContext context,
        ICloudinaryService cloudinaryService,
        IPlantIdService plantIdService,
        NotificationSchedulerService notificationScheduler)
    {
        _context = context;
        _cloudinaryService = cloudinaryService;
        _plantIdService = plantIdService;
        _notificationScheduler = notificationScheduler;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<PlantSummaryDto>>> GetPlants()
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
        if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
        {
            return Unauthorized();
        }

        var plants = await _context.Plants
            .Where(p => p.UserId == userId)
            .Select(p => new PlantSummaryDto
            {
                Id = p.Id,
                Name = p.Name,
                Species = p.Species,
                PhotoUrl = p.PhotoUrl,
                NextWateringDate = p.NextWateringDate,
                HealthStatus = p.HealthStatus,
                DaysUntilWatering = p.NextWateringDate.HasValue
                    ? (int)(p.NextWateringDate.Value - DateTime.UtcNow).TotalDays
                    : 0
            })
            .OrderBy(p => p.NextWateringDate)
            .ToListAsync();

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

        var plant = await _context.Plants
            .Include(p => p.WateringLogs)
            .FirstOrDefaultAsync(p => p.Id == id && p.UserId == userId);

        if (plant == null)
        {
            return NotFound();
        }

        var dto = MapToPlantDetailDto(plant);
        return Ok(dto);
    }

    [HttpPost("analyze")]
    public async Task<ActionResult<PlantAIAnalysis>> AnalyzePlant([FromBody] AnalyzePlantRequest request)
    {
        try
        {
            // Analyze the ORIGINAL base64 photo directly (not the uploaded URL)
            var analysis = await _plantIdService.AnalyzePlantAsync(request.PhotoData);

            return Ok(analysis);
        }
        catch (Exception ex)
        {
            return BadRequest(new { error = ex.Message });
        }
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

            _context.Plants.Add(plant);
            await _context.SaveChangesAsync();

            // Schedule the first watering notification
            await _notificationScheduler.ScheduleWateringNotificationAsync(plant);

            var createdPlant = await _context.Plants
                .Include(p => p.WateringLogs)
                .FirstOrDefaultAsync(p => p.Id == plant.Id);

            return CreatedAtAction(nameof(GetPlant), new { id = plant.Id }, MapToPlantDetailDto(createdPlant!));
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

        var plant = await _context.Plants
            .FirstOrDefaultAsync(p => p.Id == id && p.UserId == userId);

        if (plant == null)
        {
            return NotFound();
        }

        if (request.Name != null)
            plant.Name = request.Name;

        if (request.WateringFrequency.HasValue)
        {
            plant.WateringFrequency = request.WateringFrequency.Value;
            // Recalculate next watering date based on new frequency
            plant.NextWateringDate = DateTime.UtcNow.AddDays(request.WateringFrequency.Value);
        }

        await _context.SaveChangesAsync();

        var updatedPlant = await _context.Plants
            .Include(p => p.WateringLogs)
            .FirstOrDefaultAsync(p => p.Id == id);

        return Ok(MapToPlantDetailDto(updatedPlant!));
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> DeletePlant(int id)
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
        if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
        {
            return Unauthorized();
        }

        var plant = await _context.Plants
            .FirstOrDefaultAsync(p => p.Id == id && p.UserId == userId);

        if (plant == null)
        {
            return NotFound();
        }

        _context.Plants.Remove(plant);
        await _context.SaveChangesAsync();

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
