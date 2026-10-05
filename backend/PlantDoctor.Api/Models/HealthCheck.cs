using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace PlantDoctor.Models;

// One AI health diagnosis of a plant photo.
public class HealthCheck
{
    [Key]
    public int Id { get; set; }

    [Required]
    public int PlantId { get; set; }

    [StringLength(500)]
    public string? PhotoUrl { get; set; }

    public bool IsHealthy { get; set; }

    // Probability (0-1) that the plant is healthy
    public double HealthProbability { get; set; }

    // List of HealthIssueDto saved as JSON text
    public string IssuesJson { get; set; } = "[]";

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    [ForeignKey("PlantId")]
    public virtual Plant Plant { get; set; } = null!;
}
