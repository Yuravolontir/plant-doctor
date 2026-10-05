using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PlantDoctor.DTOs;

namespace PlantDoctor.Controllers;

// Numbers for the profile screen.
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class StatsController : ControllerBase
{
    private readonly PlantQueries _plantQueries;
    private readonly UserQueries _userQueries;

    public StatsController(PlantQueries plantQueries, UserQueries userQueries)
    {
        _plantQueries = plantQueries;
        _userQueries = userQueries;
    }

    [HttpGet]
    public async Task<ActionResult<StatsDto>> GetStats()
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
        if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
        {
            return Unauthorized();
        }

        var user = await _userQueries.GetById(userId);
        if (user == null)
        {
            return Unauthorized();
        }

        return Ok(await _plantQueries.GetStats(user));
    }
}
