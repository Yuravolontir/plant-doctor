using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PlantDoctor.Data;
using PlantDoctor.DTOs;
using PlantDoctor.Services;

namespace PlantDoctor.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class NotificationsController : ControllerBase
{
    private readonly PlantDoctorDbContext _context;
    private readonly INotificationService _notificationService;

    public NotificationsController(
        PlantDoctorDbContext context,
        INotificationService notificationService)
    {
        _context = context;
        _notificationService = notificationService;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<NotificationDto>>> GetNotifications()
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
        if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
        {
            return Unauthorized();
        }

        var notifications = await _context.Notifications
            .Where(n => n.Plant.UserId == userId)
            .Include(n => n.Plant)
            .OrderBy(n => n.ScheduledDate)
            .Select(n => new NotificationDto
            {
                Id = n.Id,
                PlantId = n.PlantId,
                Type = n.Type,
                ScheduledDate = n.ScheduledDate,
                IsSent = n.IsSent,
                CreatedAt = n.CreatedAt,
                PlantName = n.Plant.Name,
                PlantPhotoUrl = n.Plant.PhotoUrl
            })
            .ToListAsync();

        return Ok(notifications);
    }

    [HttpPost]
    public async Task<ActionResult<NotificationDto>> CreateNotification([FromBody] CreateNotificationRequest request)
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
        if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
        {
            return Unauthorized();
        }

        // Verify plant belongs to user
        var plant = await _context.Plants
            .FirstOrDefaultAsync(p => p.Id == request.PlantId && p.UserId == userId);

        if (plant == null)
        {
            return BadRequest(new { error = "Plant not found" });
        }

        var notification = new Notification
        {
            PlantId = request.PlantId,
            Type = request.Type,
            ScheduledDate = request.ScheduledDate
        };

        _context.Notifications.Add(notification);
        await _context.SaveChangesAsync();

        var dto = new NotificationDto
        {
            Id = notification.Id,
            PlantId = notification.PlantId,
            Type = notification.Type,
            ScheduledDate = notification.ScheduledDate,
            IsSent = notification.IsSent,
            CreatedAt = notification.CreatedAt,
            PlantName = plant.Name,
            PlantPhotoUrl = plant.PhotoUrl
        };

        return CreatedAtAction(nameof(GetNotifications), new { id = notification.Id }, dto);
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> DeleteNotification(int id)
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
        if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
        {
            return Unauthorized();
        }

        var notification = await _context.Notifications
            .Include(n => n.Plant)
            .FirstOrDefaultAsync(n => n.Id == id && n.Plant.UserId == userId);

        if (notification == null)
        {
            return NotFound();
        }

        _context.Notifications.Remove(notification);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    [HttpPost("register-token")]
    public async Task<ActionResult> RegisterPushToken([FromBody] RegisterPushTokenRequest request)
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
        if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
        {
            return Unauthorized();
        }

        var user = await _context.Users.FindAsync(userId);
        if (user == null)
        {
            return NotFound();
        }

        // Store/update the Expo push token for this device
        user.PushToken = request.Token;
        await _context.SaveChangesAsync();

        return Ok(new { message = "Push token registered successfully" });
    }
}
