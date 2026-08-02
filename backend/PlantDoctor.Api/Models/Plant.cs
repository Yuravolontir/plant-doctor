using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json;

namespace PlantDoctor.Models;

public class Plant
{
    [Key]
    public int Id { get; set; }

    [Required]
    public int UserId { get; set; }

    [Required]
    [StringLength(100)]
    public string Name { get; set; } = string.Empty;

    [StringLength(200)]
    public string? Species { get; set; }

    [StringLength(100)]
    public string? OriginalPlantId { get; set; }

    [StringLength(500)]
    public string? PhotoUrl { get; set; }

    public int WateringFrequency { get; set; } = 7; // days

    public DateTime? LastWateredDate { get; set; }

    public DateTime? NextWateringDate { get; set; }

    [StringLength(50)]
    public string HealthStatus { get; set; } = "Unknown";

    [StringLength(100)]
    public string? LightRequirement { get; set; }

    [StringLength(100)]
    public string? HumidityRequirement { get; set; }

    [StringLength(100)]
    public string? TemperatureRequirement { get; set; }

    public JsonDocument? AIResponse { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    [ForeignKey("UserId")]
    public virtual User User { get; set; } = null!;

    public virtual ICollection<WateringLog> WateringLogs { get; set; } = new List<WateringLog>();

    public virtual ICollection<Notification> Notifications { get; set; } = new List<Notification>();
}
