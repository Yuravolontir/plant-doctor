using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using PlantDoctor.Data;
using PlantDoctor.Models;

namespace PlantDoctor.Services;

/// <summary>
/// Handles scheduling watering notifications when plants are created or watered.
/// </summary>
public class NotificationSchedulerService
{
    private readonly PlantDoctorDbContext _context;
    private readonly ILogger<NotificationSchedulerService> _logger;

    public NotificationSchedulerService(
        PlantDoctorDbContext context,
        ILogger<NotificationSchedulerService> logger)
    {
        _context = context;
        _logger = logger;
    }

    /// <summary>
    /// Schedule a watering notification for a plant based on its next watering date.
    /// Removes any existing unsent watering notification for this plant first.
    /// </summary>
    public async Task ScheduleWateringNotificationAsync(Plant plant)
    {
        if (plant.NextWateringDate == null)
        {
            _logger.LogWarning("Cannot schedule notification: plant {Id} has no next watering date", plant.Id);
            return;
        }

        // Remove existing unsent watering notification for this plant
        var existing = await _context.Notifications
            .Where(n => n.PlantId == plant.Id && n.Type == "Watering" && !n.IsSent)
            .ToListAsync();

        if (existing.Count > 0)
        {
            _context.Notifications.RemoveRange(existing);
        }

        // Create new notification
        var notification = new Notification
        {
            PlantId = plant.Id,
            Type = "Watering",
            ScheduledDate = plant.NextWateringDate.Value,
            IsSent = false
        };

        _context.Notifications.Add(notification);
        await _context.SaveChangesAsync();

        _logger.LogInformation(
            "Scheduled watering notification for plant {Name} on {Date}",
            plant.Name,
            plant.NextWateringDate.Value.ToString("yyyy-MM-dd"));
    }
}
