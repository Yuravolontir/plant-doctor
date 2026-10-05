using Microsoft.EntityFrameworkCore;
using PlantDoctor.Models;

namespace PlantDoctor.Data;

public class PlantDoctorDbContext : DbContext
{
    public PlantDoctorDbContext(DbContextOptions<PlantDoctorDbContext> options)
        : base(options)
    {
    }

    public DbSet<User> Users { get; set; }
    public DbSet<Plant> Plants { get; set; }
    public DbSet<WateringLog> WateringLogs { get; set; }
    public DbSet<Notification> Notifications { get; set; }
    public DbSet<HealthCheck> HealthChecks { get; set; }
    public DbSet<PlantPhoto> PlantPhotos { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // User configuration
        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.Email).IsUnique();
            entity.Property(e => e.Email).IsRequired().HasMaxLength(100);
            entity.Property(e => e.PasswordHash).IsRequired().HasMaxLength(255);
        });

        // Plant configuration
        modelBuilder.Entity<Plant>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Species).HasMaxLength(200);
            entity.Property(e => e.PhotoUrl).HasMaxLength(500);
            entity.Property(e => e.HealthStatus).HasMaxLength(50);

            entity.HasOne(e => e.User)
                  .WithMany(u => u.Plants)
                  .HasForeignKey(e => e.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.Property(e => e.AIResponse)
                  .HasColumnType("jsonb");
        });

        // WateringLog configuration
        modelBuilder.Entity<WateringLog>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Notes).HasColumnType("text");

            entity.HasOne(e => e.Plant)
                  .WithMany(p => p.WateringLogs)
                  .HasForeignKey(e => e.PlantId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // Notification configuration
        modelBuilder.Entity<Notification>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Type).IsRequired().HasMaxLength(50);

            entity.HasOne(e => e.Plant)
                  .WithMany(p => p.Notifications)
                  .HasForeignKey(e => e.PlantId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // HealthCheck configuration
        modelBuilder.Entity<HealthCheck>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.IssuesJson).HasColumnType("text");

            entity.HasOne(e => e.Plant)
                  .WithMany(p => p.HealthChecks)
                  .HasForeignKey(e => e.PlantId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // PlantPhoto configuration
        modelBuilder.Entity<PlantPhoto>(entity =>
        {
            entity.HasKey(e => e.Id);

            entity.HasOne(e => e.Plant)
                  .WithMany(p => p.Photos)
                  .HasForeignKey(e => e.PlantId)
                  .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
