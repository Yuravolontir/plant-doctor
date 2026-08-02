using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using PlantDoctor.Data;

namespace PlantDoctor.Services;

/// <summary>
/// Background worker that periodically checks for due notifications
/// and sends them via Expo Push API.
/// </summary>
public class NotificationBackgroundService : BackgroundService
{
    private readonly IServiceProvider _serviceProvider;
    private readonly ILogger<NotificationBackgroundService> _logger;
    private static readonly TimeSpan CheckInterval = TimeSpan.FromMinutes(15);

    public NotificationBackgroundService(
        IServiceProvider serviceProvider,
        ILogger<NotificationBackgroundService> logger)
    {
        _serviceProvider = serviceProvider;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("Notification background service started. Checking every {Minutes} minutes.",
            CheckInterval.TotalMinutes);

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await ProcessDueNotificationsAsync(stoppingToken);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error processing due notifications.");
            }

            try
            {
                await Task.Delay(CheckInterval, stoppingToken);
            }
            catch (TaskCanceledException)
            {
                // Expected on shutdown
            }
        }
    }

    private async Task ProcessDueNotificationsAsync(CancellationToken stoppingToken)
    {
        using var scope = _serviceProvider.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<PlantDoctorDbContext>();
        var notificationService = scope.ServiceProvider.GetRequiredService<INotificationService>();

        var now = DateTime.UtcNow;

        // Find all unsent notifications whose scheduled time has arrived
        var dueNotifications = await context.Notifications
            .Include(n => n.Plant)
                .ThenInclude(p => p.User)
            .Where(n => !n.IsSent && n.ScheduledDate <= now)
            .ToListAsync(stoppingToken);

        if (dueNotifications.Count == 0)
        {
            return;
        }

        _logger.LogInformation("Processing {Count} due notifications.", dueNotifications.Count);

        foreach (var notification in dueNotifications)
        {
            stoppingToken.ThrowIfCancellationRequested();

            try
            {
                var plant = notification.Plant;
                var user = plant.User;

                // Skip if user has no push token registered
                if (string.IsNullOrEmpty(user.PushToken))
                {
                    _logger.LogWarning(
                        "User {UserId} has no push token. Marking notification {Id} as sent anyway.",
                        user.Id, notification.Id);
                    notification.IsSent = true;
                    notification.SentAt = now;
                    continue;
                }

                var title = notification.Type switch
                {
                    "Watering" => "🌱 Time to water your plant!",
                    "HealthCheck" => "🩺 Plant health check",
                    _ => "🌿 Plant reminder"
                };

                var body = notification.Type switch
                {
                    "Watering" => $"{plant.Name} needs watering today.",
                    "HealthCheck" => $"Time to check on {plant.Name}'s health.",
                    _ => $"Reminder for {plant.Name}."
                };

                await notificationService.SendNotificationAsync(user.PushToken, title, body);

                notification.IsSent = true;
                notification.SentAt = now;

                _logger.LogInformation("Sent notification {Id} to user {UserId} for plant {PlantName}",
                    notification.Id, user.Id, plant.Name);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to send notification {Id}.", notification.Id);
                // Leave IsSent = false so it retries next cycle
            }
        }

        await context.SaveChangesAsync(stoppingToken);
    }
}
