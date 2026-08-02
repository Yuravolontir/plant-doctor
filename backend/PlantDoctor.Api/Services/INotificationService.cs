namespace PlantDoctor.Services;

public interface INotificationService
{
    Task SendNotificationAsync(string pushToken, string title, string message);
}
