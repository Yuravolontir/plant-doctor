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
    public string? CommonName { get; set; }
    public string? Room { get; set; }
    public string? PhotoUrl { get; set; }
    public int WateringFrequency { get; set; }
    public DateTime? LastWateredDate { get; set; }
    public DateTime? NextWateringDate { get; set; }
    public string HealthStatus { get; set; } = "Unknown";
    public int DaysUntilWatering { get; set; }
}

public class PlantDetailDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Species { get; set; }
    public string? CommonName { get; set; }
    public double? IdentificationConfidence { get; set; }
    public string? Room { get; set; }
    public string? PhotoUrl { get; set; }
    public int WateringFrequency { get; set; }
    public DateTime? LastWateredDate { get; set; }
    public DateTime? NextWateringDate { get; set; }
    public string HealthStatus { get; set; } = "Unknown";
    public string? LightRequirement { get; set; }
    public string? HumidityRequirement { get; set; }
    public string? TemperatureRequirement { get; set; }
    public string? Description { get; set; }
    public string? WateringTips { get; set; }
    public string? LightTips { get; set; }
    public string? SoilTips { get; set; }
    public string? Toxicity { get; set; }
    public DateTime CreatedAt { get; set; }
    public int WateringCount { get; set; }
    public HealthCheckDto? LatestHealthCheck { get; set; }
}

public class CreatePlantRequest
{
    public string Name { get; set; } = string.Empty;
    public string PhotoData { get; set; } = string.Empty; // Base64 encoded image
    public string? Room { get; set; }
}

public class UpdatePlantRequest
{
    public string Name { get; set; } = string.Empty;
    public string? Room { get; set; }
    public int WateringFrequency { get; set; }
}

// What Plant.id told us about a new plant
public class PlantIdentification
{
    public string Species { get; set; } = string.Empty;
    public string? CommonName { get; set; }
    public double? Confidence { get; set; }
    public int WateringDays { get; set; } = 7;
    public string? Description { get; set; }
    public string? WateringTips { get; set; }
    public string? LightTips { get; set; }
    public string? SoilTips { get; set; }
    public string? Toxicity { get; set; }
    public HealthAssessment Health { get; set; } = new();
}

// Health checks
public class HealthAssessment
{
    // False when Plant.id could not be reached, so nothing is known
    public bool WasChecked { get; set; } = true;
    public bool IsHealthy { get; set; } = true;
    public double HealthProbability { get; set; } = 1;
    public List<HealthIssueDto> Issues { get; set; } = new();
}

public class HealthIssueDto
{
    public string Name { get; set; } = string.Empty;
    public double Probability { get; set; }
    public string? Description { get; set; }
    public List<string> Biological { get; set; } = new();
    public List<string> Chemical { get; set; } = new();
    public List<string> Prevention { get; set; } = new();
}

public class HealthCheckDto
{
    public int Id { get; set; }
    public int PlantId { get; set; }
    public string? PhotoUrl { get; set; }
    public bool IsHealthy { get; set; }
    public double HealthProbability { get; set; }
    public List<HealthIssueDto> Issues { get; set; } = new();
    public DateTime CreatedAt { get; set; }
}

public class CreateHealthCheckRequest
{
    public string PhotoData { get; set; } = string.Empty; // Base64 encoded image
}

// Growth journal
public class PlantPhotoDto
{
    public int Id { get; set; }
    public int PlantId { get; set; }
    public string PhotoUrl { get; set; } = string.Empty;
    public string? Note { get; set; }
    public DateTime TakenAt { get; set; }
}

public class AddPlantPhotoRequest
{
    public string PhotoData { get; set; } = string.Empty; // Base64 encoded image
    public string? Note { get; set; }
}

// Profile statistics
public class StatsDto
{
    public string Email { get; set; } = string.Empty;
    public DateTime MemberSince { get; set; }
    public int PlantCount { get; set; }
    public int HealthyCount { get; set; }
    public int NeedsWaterCount { get; set; }
    public int TotalWaterings { get; set; }
    public int WeekStreak { get; set; }
    public List<WeeklyCountDto> WeeklyWaterings { get; set; } = new();
}

public class WeeklyCountDto
{
    public DateTime WeekStart { get; set; }
    public int Count { get; set; }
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
