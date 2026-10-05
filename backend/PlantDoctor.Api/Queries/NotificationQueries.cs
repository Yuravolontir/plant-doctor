using Microsoft.EntityFrameworkCore;

namespace PlantDoctor.Queries;

// All database queries related to notifications are kept in this class.
public class NotificationQueries
{
    private readonly PlantDoctorDbContext _context;

    public NotificationQueries(PlantDoctorDbContext context)
    {
        _context = context;
    }

    public Task<List<NotificationDto>> GetAll(int userId) =>
        _context.Notifications
            .Where(notification => notification.Plant.UserId == userId)
            .OrderBy(notification => notification.ScheduledDate)
            .Select(notification => new NotificationDto
            {
                Id = notification.Id,
                PlantId = notification.PlantId,
                Type = notification.Type,
                ScheduledDate = notification.ScheduledDate,
                IsSent = notification.IsSent,
                CreatedAt = notification.CreatedAt,
                PlantName = notification.Plant.Name,
                PlantPhotoUrl = notification.Plant.PhotoUrl
            })
            .ToListAsync();

    public Task<Notification?> GetById(int notificationId, int userId) =>
        _context.Notifications
            .Include(notification => notification.Plant)
            .FirstOrDefaultAsync(notification =>
                notification.Id == notificationId &&
                notification.Plant.UserId == userId);

    public async Task Add(Notification notification)
    {
        _context.Notifications.Add(notification);
        await _context.SaveChangesAsync();
    }

    public async Task Delete(Notification notification)
    {
        _context.Notifications.Remove(notification);
        await _context.SaveChangesAsync();
    }

    public async Task ScheduleWatering(Plant plant)
    {
        if (plant.NextWateringDate == null) return;

        var oldNotifications = await _context.Notifications
            .Where(notification =>
                notification.PlantId == plant.Id &&
                notification.Type == "Watering" &&
                !notification.IsSent)
            .ToListAsync();

        _context.Notifications.RemoveRange(oldNotifications);
        _context.Notifications.Add(new Notification
        {
            PlantId = plant.Id,
            Type = "Watering",
            ScheduledDate = plant.NextWateringDate.Value
        });

        await _context.SaveChangesAsync();
    }
}
