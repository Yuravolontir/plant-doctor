using Microsoft.EntityFrameworkCore;

namespace PlantDoctor.Queries;

// All database queries related to plants and watering logs are kept here.
public class PlantQueries
{
    private readonly PlantDoctorDbContext _context;

    public PlantQueries(PlantDoctorDbContext context)
    {
        _context = context;
    }

    public Task<List<PlantSummaryDto>> GetAll(int userId) =>
        _context.Plants
            .Where(plant => plant.UserId == userId)
            .Select(plant => new PlantSummaryDto
            {
                Id = plant.Id,
                Name = plant.Name,
                Species = plant.Species,
                PhotoUrl = plant.PhotoUrl,
                NextWateringDate = plant.NextWateringDate,
                HealthStatus = plant.HealthStatus,
                DaysUntilWatering = plant.NextWateringDate.HasValue
                    ? (int)(plant.NextWateringDate.Value - DateTime.UtcNow).TotalDays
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

    public async Task Delete(Plant plant)
    {
        _context.Plants.Remove(plant);
        await _context.SaveChangesAsync();
    }

    public async Task AddWateringLog(WateringLog log)
    {
        _context.WateringLogs.Add(log);
        await _context.SaveChangesAsync();
    }
}
