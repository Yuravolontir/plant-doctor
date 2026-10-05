using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PlantDoctor.DTOs;
using PlantDoctor.Services;

namespace PlantDoctor.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class NotificationsController : ControllerBase
{
    private readonly NotificationQueries _notificationQueries;
    private readonly PlantQueries _plantQueries;

    public NotificationsController(
        NotificationQueries notificationQueries,
        PlantQueries plantQueries)
    {
        _notificationQueries = notificationQueries;
        _plantQueries = plantQueries;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<NotificationDto>>> GetNotifications()
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
        if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
        {
            return Unauthorized();
        }

        var notifications = await _notificationQueries.GetAll(userId);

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
        var plant = await _plantQueries.GetById(request.PlantId, userId);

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

        await _notificationQueries.Add(notification);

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

        var notification = await _notificationQueries.GetById(id, userId);

        if (notification == null)
        {
            return NotFound();
        }

        await _notificationQueries.Delete(notification);

        return NoContent();
    }
}
