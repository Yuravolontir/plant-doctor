namespace PlantDoctor.DTOs;

// Auth DTOs
public class LoginRequest
{
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}

public class RegisterRequest
{
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}

public class AuthResponse
{
    public string Token { get; set; } = string.Empty;
    public UserDto User { get; set; } = null!;
}

public class UserDto
{
    public int Id { get; set; }
    public string Email { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}

// Plant DTOs
public class PlantSummaryDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Species { get; set; }
    public string? PhotoUrl { get; set; }
    public DateTime? NextWateringDate { get; set; }
    public string HealthStatus { get; set; } = "Unknown";
    public int DaysUntilWatering { get; set; }
}

public class PlantDetailDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Species { get; set; }
    public string? PhotoUrl { get; set; }
    public int WateringFrequency { get; set; }
    public DateTime? LastWateredDate { get; set; }
    public DateTime? NextWateringDate { get; set; }
    public string HealthStatus { get; set; } = "Unknown";
    public string? LightRequirement { get; set; }
    public string? HumidityRequirement { get; set; }
    public string? TemperatureRequirement { get; set; }
    public DateTime CreatedAt { get; set; }
    public PlantAIAnalysis? AIAnalysis { get; set; }
}

public class CreatePlantRequest
{
    public string Name { get; set; } = string.Empty;
    public string? PhotoData { get; set; } // Base64 encoded image
}

public class UpdatePlantRequest
{
    public string? Name { get; set; }
    public int? WateringFrequency { get; set; }
}

public class PlantAIAnalysis
{
    public string Species { get; set; } = string.Empty;
    public WateringInfo Watering { get; set; } = null!;
    public HealthInfo Health { get; set; } = null!;
    public CareInfo Care { get; set; } = null!;
}

public class WateringInfo
{
    public string Frequency { get; set; } = string.Empty;
    public string Instructions { get; set; } = string.Empty;
    public int FrequencyDays { get; set; }
}

public class HealthInfo
{
    public string Status { get; set; } = string.Empty;
    public string? Description { get; set; }
    public List<string> Issues { get; set; } = new();
}

public class CareInfo
{
    public string? Light { get; set; }
    public string? Humidity { get; set; }
    public string? Temperature { get; set; }
    public List<string> Tips { get; set; } = new();
}

public class AnalyzePlantRequest
{
    public string PhotoData { get; set; } = string.Empty; // Base64 encoded image
}

// Watering DTOs
public class WateringLogDto
{
    public int Id { get; set; }
    public int PlantId { get; set; }
    public DateTime WateredAt { get; set; }
    public string? Notes { get; set; }
}

public class LogWateringRequest
{
    public string? Notes { get; set; }
}

// Notification DTOs
public class NotificationDto
{
    public int Id { get; set; }
    public int PlantId { get; set; }
    public string Type { get; set; } = string.Empty;
    public DateTime ScheduledDate { get; set; }
    public bool IsSent { get; set; }
    public DateTime CreatedAt { get; set; }

    // Additional plant info for display
    public string? PlantName { get; set; }
    public string? PlantPhotoUrl { get; set; }
}

public class CreateNotificationRequest
{
    public int PlantId { get; set; }
    public string Type { get; set; } = string.Empty;
    public DateTime ScheduledDate { get; set; }
}

public class RegisterPushTokenRequest
{
    public string Token { get; set; } = string.Empty;
}
