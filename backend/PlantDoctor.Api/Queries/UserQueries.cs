using Microsoft.EntityFrameworkCore;

namespace PlantDoctor.Queries;

// All database queries related to users are kept in this class.
public class UserQueries
{
    private readonly PlantDoctorDbContext _context;

    public UserQueries(PlantDoctorDbContext context)
    {
        _context = context;
    }

    public Task<bool> EmailExists(string email) =>
        _context.Users.AnyAsync(user => user.Email == email);

    public Task<User?> GetByEmail(string email) =>
        _context.Users.FirstOrDefaultAsync(user => user.Email == email);

    public Task<User?> GetById(int userId) =>
        _context.Users.FirstOrDefaultAsync(user => user.Id == userId);

    public Task<bool> Exists(int userId) =>
        _context.Users.AnyAsync(user => user.Id == userId);

    public async Task Add(User user)
    {
        _context.Users.Add(user);
        await _context.SaveChangesAsync();
    }
}
