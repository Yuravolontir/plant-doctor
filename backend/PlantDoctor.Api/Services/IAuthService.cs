using PlantDoctor.DTOs;

namespace PlantDoctor.Services;

public interface IAuthService
{
    Task<AuthResponse> LoginAsync(LoginRequest request);
    Task<AuthResponse> RegisterAsync(RegisterRequest request);
    Task<bool> ValidateUserAsync(int userId);
}
