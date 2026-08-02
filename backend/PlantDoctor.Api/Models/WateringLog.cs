using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace PlantDoctor.Models;

public class WateringLog
{
    [Key]
    public int Id { get; set; }

    [Required]
    public int PlantId { get; set; }

    public DateTime WateredAt { get; set; } = DateTime.UtcNow;

    public string? Notes { get; set; }

    // Navigation properties
    [ForeignKey("PlantId")]
    public virtual Plant Plant { get; set; } = null!;
}
