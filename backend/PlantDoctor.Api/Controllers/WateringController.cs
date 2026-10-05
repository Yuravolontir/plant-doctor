using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PlantDoctor.DTOs;
using PlantDoctor.Models;
using PlantDoctor.Services;

namespace PlantDoctor.Controllers;

[ApiController]
[Route("api/plants/{plantId}/[controller]")]
[Authorize]
public class WateringController : ControllerBase
{
    private readonly PlantQueries _plantQueries;
    private readonly NotificationQueries _notificationQueries;

    public WateringController(
        PlantQueries plantQueries,
        NotificationQueries notificationQueries)
    {
        _plantQueries = plantQueries;
        _notificationQueries = notificationQueries;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<WateringLogDto>>> GetWateringHistory(int plantId)
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
        if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
        {
            return Unauthorized();
        }

        var plant = await _plantQueries.GetById(plantId, userId);

        if (plant == null)
        {
            return NotFound();
        }

        return Ok(await _plantQueries.GetWateringLogs(plantId));
    }

    [HttpPost]
    public async Task<ActionResult<WateringLogDto>> LogWatering(int plantId, [FromBody] LogWateringRequest request)
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
        if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
        {
            return Unauthorized();
        }

        var plant = await _plantQueries.GetById(plantId, userId);

        if (plant == null)
        {
            return NotFound();
        }

        // Create watering log
        var log = new WateringLog
        {
            PlantId = plantId,
            WateredAt = DateTime.UtcNow,
            Notes = request.Notes
        };

        // Update plant watering dates
        plant.LastWateredDate = DateTime.UtcNow;
        plant.NextWateringDate = DateTime.UtcNow.AddDays(plant.WateringFrequency);

        await _plantQueries.AddWateringLog(log);

        // Reschedule the next watering notification
        await _notificationQueries.ScheduleWatering(plant);

        return Ok(MapToWateringLogDto(log));
    }

    private WateringLogDto MapToWateringLogDto(WateringLog log)
    {
        return new WateringLogDto
        {
            Id = log.Id,
            PlantId = log.PlantId,
            WateredAt = log.WateredAt,
            Notes = log.Notes
        };
    }

}
