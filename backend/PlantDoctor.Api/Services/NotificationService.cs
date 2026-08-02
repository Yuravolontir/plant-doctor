using System.Text;
using System.Text.Json;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace PlantDoctor.Services;

public class NotificationService : INotificationService
{
    private readonly HttpClient _httpClient;
    private readonly IConfiguration _configuration;
    private readonly ILogger<NotificationService> _logger;

    public NotificationService(
        HttpClient httpClient,
        IConfiguration configuration,
        ILogger<NotificationService> logger)
    {
        _httpClient = httpClient;
        _configuration = configuration;
        _logger = logger;
    }

    public async Task SendNotificationAsync(string pushToken, string title, string message)
    {
        try
        {
            var pushUrl = _configuration["Expo:PushUrl"];

            var notification = new
            {
                to = pushToken,
                sound = "default",
                title = title,
                body = message,
                data = new { type = "watering_reminder" }
            };

            var content = new StringContent(
                JsonSerializer.Serialize(notification),
                Encoding.UTF8,
                "application/json"
            );

            var response = await _httpClient.PostAsync(pushUrl!, content);
            response.EnsureSuccessStatusCode();

            _logger.LogInformation($"Notification sent to {pushToken}");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, $"Error sending notification to {pushToken}");
            throw;
        }
    }
}
