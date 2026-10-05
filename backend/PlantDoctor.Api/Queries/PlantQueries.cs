using System.Text.Json;
using Microsoft.EntityFrameworkCore;

namespace PlantDoctor.Queries;

// All database queries related to plants, watering logs, health checks
// and journal photos are kept here.
public class PlantQueries
{
    private readonly PlantDoctorDbContext _context;

    public PlantQueries(PlantDoctorDbContext context)
    {
        _context = context;
    }

    // ---------- Plants ----------

    public Task<List<PlantSummaryDto>> GetAll(int userId) =>
        _context.Plants
            .Where(plant => plant.UserId == userId)
            .Select(plant => new PlantSummaryDto
            {
                Id = plant.Id,
                Name = plant.Name,
                Species = plant.Species,
                CommonName = plant.CommonName,
                Room = plant.Room,
                PhotoUrl = plant.PhotoUrl,
                WateringFrequency = plant.WateringFrequency,
                LastWateredDate = plant.LastWateredDate,
                NextWateringDate = plant.NextWateringDate,
                HealthStatus = plant.HealthStatus,
                DaysUntilWatering = plant.NextWateringDate.HasValue
                    ? (int)Math.Ceiling((plant.NextWateringDate.Value - DateTime.UtcNow).TotalDays)
                    : 0
            })
            .OrderBy(plant => plant.NextWateringDate)
            .ToListAsync();

    public Task<Plant?> GetById(int plantId, int userId) =>
        _context.Plants
            .Include(plant => plant.WateringLogs)
            .FirstOrDefaultAsync(plant =>
                plant.Id == plantId && plant.UserId == userId);

    public async Task Add(Plant plant)
    {
        _context.Plants.Add(plant);
        await _context.SaveChangesAsync();
    }

    // Saves changes made to plants that were loaded with GetById.
    public Task Save() => _context.SaveChangesAsync();

    public async Task Delete(Plant plant)
    {
        _context.Plants.Remove(plant);
        await _context.SaveChangesAsync();
    }

    // ---------- Watering ----------

    public async Task AddWateringLog(WateringLog log)
    {
        _context.WateringLogs.Add(log);
        await _context.SaveChangesAsync();
    }

    public Task<List<WateringLogDto>> GetWateringLogs(int plantId) =>
        _context.WateringLogs
            .Where(log => log.PlantId == plantId)
            .OrderByDescending(log => log.WateredAt)
            .Select(log => new WateringLogDto
            {
                Id = log.Id,
                PlantId = log.PlantId,
                WateredAt = log.WateredAt,
                Notes = log.Notes
            })
            .ToListAsync();

    // ---------- Health checks ----------

    public async Task<List<HealthCheckDto>> GetHealthChecks(int plantId)
    {
        var checks = await _context.HealthChecks
            .Where(check => check.PlantId == plantId)
            .OrderByDescending(check => check.CreatedAt)
            .ToListAsync();

        return checks.Select(ToDto).ToList();
    }

    public async Task<HealthCheckDto?> GetLatestHealthCheck(int plantId)
    {
        var check = await _context.HealthChecks
            .Where(check => check.PlantId == plantId)
            .OrderByDescending(check => check.CreatedAt)
            .FirstOrDefaultAsync();

        return check == null ? null : ToDto(check);
    }

    public async Task AddHealthCheck(HealthCheck check)
    {
        _context.HealthChecks.Add(check);
        await _context.SaveChangesAsync();
    }

    public static HealthCheckDto ToDto(HealthCheck check) => new()
    {
        Id = check.Id,
        PlantId = check.PlantId,
        PhotoUrl = check.PhotoUrl,
        IsHealthy = check.IsHealthy,
        HealthProbability = check.HealthProbability,
        Issues = JsonSerializer.Deserialize<List<HealthIssueDto>>(check.IssuesJson)
            ?? new List<HealthIssueDto>(),
        CreatedAt = check.CreatedAt
    };

    // ---------- Growth journal ----------

    public Task<List<PlantPhotoDto>> GetPhotos(int plantId) =>
        _context.PlantPhotos
            .Where(photo => photo.PlantId == plantId)
            .OrderByDescending(photo => photo.TakenAt)
            .Select(photo => new PlantPhotoDto
            {
                Id = photo.Id,
                PlantId = photo.PlantId,
                PhotoUrl = photo.PhotoUrl,
                Note = photo.Note,
                TakenAt = photo.TakenAt
            })
            .ToListAsync();

    public Task<PlantPhoto?> GetPhoto(int photoId, int plantId) =>
        _context.PlantPhotos
            .FirstOrDefaultAsync(photo => photo.Id == photoId && photo.PlantId == plantId);

    public async Task AddPhoto(PlantPhoto photo)
    {
        _context.PlantPhotos.Add(photo);
        await _context.SaveChangesAsync();
    }

    public async Task DeletePhoto(PlantPhoto photo)
    {
        _context.PlantPhotos.Remove(photo);
        await _context.SaveChangesAsync();
    }

    // ---------- Statistics ----------

    public async Task<StatsDto> GetStats(User user)
    {
        var now = DateTime.UtcNow;
        var plants = await _context.Plants
            .Where(plant => plant.UserId == user.Id)
            .Select(plant => new { plant.HealthStatus, plant.NextWateringDate })
            .ToListAsync();

        var wateringDates = await _context.WateringLogs
            .Where(log => log.Plant.UserId == user.Id)
            .Select(log => log.WateredAt)
            .ToListAsync();

        // Count waterings per week (Monday to Sunday) for the last 8 weeks.
        var thisWeek = StartOfWeek(now);
        var weeks = Enumerable.Range(0, 8)
            .Select(i => thisWeek.AddDays(-7 * (7 - i)))
            .Select(weekStart => new WeeklyCountDto
            {
                WeekStart = weekStart,
                Count = wateringDates.Count(date =>
                    date >= weekStart && date < weekStart.AddDays(7))
            })
            .ToList();

        // Streak: how many weeks in a row (up to now) had at least one watering.
        // The current week does not break the streak while it is still going.
        var streak = 0;
        for (var week = thisWeek; ; week = week.AddDays(-7))
        {
            var watered = wateringDates.Any(date => date >= week && date < week.AddDays(7));
            if (watered) streak++;
            else if (week != thisWeek) break;
            if (week < user.CreatedAt.AddDays(-7)) break;
        }

        return new StatsDto
        {
            Email = user.Email,
            MemberSince = user.CreatedAt,
            PlantCount = plants.Count,
            HealthyCount = plants.Count(plant => plant.HealthStatus == "Healthy"),
            NeedsWaterCount = plants.Count(plant =>
                plant.NextWateringDate.HasValue && plant.NextWateringDate.Value <= now),
            TotalWaterings = wateringDates.Count,
            WeekStreak = streak,
            WeeklyWaterings = weeks
        };
    }

    private static DateTime StartOfWeek(DateTime date)
    {
        var daysSinceMonday = ((int)date.DayOfWeek + 6) % 7;
        return DateTime.SpecifyKind(date.Date.AddDays(-daysSinceMonday), DateTimeKind.Utc);
    }
}
