using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace PlantDoctor.Models;

// One photo in the plant's growth journal.
public class PlantPhoto
{
    [Key]
    public int Id { get; set; }

    [Required]
    public int PlantId { get; set; }

    [Required]
    [StringLength(500)]
    public string PhotoUrl { get; set; } = string.Empty;

    [StringLength(300)]
    public string? Note { get; set; }

    public DateTime TakenAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    [ForeignKey("PlantId")]
    public virtual Plant Plant { get; set; } = null!;
}
