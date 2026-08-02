using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PlantDoctor.Data;
using PlantDoctor.DTOs;
using PlantDoctor.Models;
using PlantDoctor.Services;

namespace PlantDoctor.Controllers;

[ApiController]
[Route("api/plants/{plantId}/[controller]")]
[Authorize]
public class WateringController : ControllerBase
{
    private readonly PlantDoctorDbContext _context;
    private readonly NotificationSchedulerService _notificationScheduler;

    public WateringController(
        PlantDoctorDbContext context,
        NotificationSchedulerService notificationScheduler)
    {
        _context = context;
        _notificationScheduler = notificationScheduler;
    }

    [HttpPost]
    public async Task<ActionResult<WateringLogDto>> LogWatering(int plantId, [FromBody] LogWateringRequest request)
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
        if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
        {
            return Unauthorized();
        }

        var plant = await _context.Plants
            .FirstOrDefaultAsync(p => p.Id == plantId && p.UserId == userId);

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

        _context.WateringLogs.Add(log);

        // Update plant watering dates
        plant.LastWateredDate = DateTime.UtcNow;
        plant.NextWateringDate = DateTime.UtcNow.AddDays(plant.WateringFrequency);

        await _context.SaveChangesAsync();

        // Reschedule the next watering notification
        await _notificationScheduler.ScheduleWateringNotificationAsync(plant);

        return Ok(MapToWateringLogDto(log));
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<WateringLogDto>>> GetWateringLogs(int plantId)
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
        if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
        {
            return Unauthorized();
        }

        // Verify plant belongs to user
        var plantExists = await _context.Plants
            .AnyAsync(p => p.Id == plantId && p.UserId == userId);

        if (!plantExists)
        {
            return NotFound();
        }

        // Materialize the query first, then map in memory (EF Core can't
        // translate instance method calls inside Select)
        var logs = await _context.WateringLogs
            .Where(w => w.PlantId == plantId)
            .OrderByDescending(w => w.WateredAt)
            .Take(50)
            .ToListAsync();

        var dtos = logs.Select(MapToWateringLogDto).ToList();
        return Ok(dtos);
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
