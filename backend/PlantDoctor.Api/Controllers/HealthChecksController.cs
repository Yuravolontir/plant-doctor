using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PlantDoctor.DTOs;
using PlantDoctor.Models;
using PlantDoctor.Services;

namespace PlantDoctor.Controllers;

[ApiController]
[Route("api/plants/{plantId}/health-checks")]
[Authorize]
public class HealthChecksController : ControllerBase
{
    private readonly PlantQueries _plantQueries;
    private readonly CloudinaryService _cloudinaryService;
    private readonly PlantIdService _plantIdService;

    public HealthChecksController(
        PlantQueries plantQueries,
        CloudinaryService cloudinaryService,
        PlantIdService plantIdService)
    {
        _plantQueries = plantQueries;
        _cloudinaryService = cloudinaryService;
        _plantIdService = plantIdService;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<HealthCheckDto>>> GetHealthChecks(int plantId)
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
        if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
        {
            return Unauthorized();
        }

        var plant = await _plantQueries.GetById(plantId, userId);

        if (plant == null)
        {
            return NotFound();
        }

        return Ok(await _plantQueries.GetHealthChecks(plantId));
    }

    [HttpPost]
    public async Task<ActionResult<HealthCheckDto>> CreateHealthCheck(int plantId, [FromBody] CreateHealthCheckRequest request)
    {
        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
        if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
        {
            return Unauthorized();
        }

        if (string.IsNullOrWhiteSpace(request.PhotoData))
        {
            return BadRequest(new { error = "A photo is required." });
        }

        var plant = await _plantQueries.GetById(plantId, userId);

        if (plant == null)
        {
            return NotFound();
        }

        try
        {
            var imageUrl = await _cloudinaryService.UploadImageAsync(request.PhotoData);
            var health = await _plantIdService.AssessHealthAsync(request.PhotoData);

            var check = new HealthCheck
            {
                PlantId = plantId,
                PhotoUrl = imageUrl,
                IsHealthy = health.IsHealthy,
                HealthProbability = health.HealthProbability,
                IssuesJson = JsonSerializer.Serialize(health.Issues)
            };

            await _plantQueries.AddHealthCheck(check);

            // The newest diagnosis becomes the plant's health status
            plant.HealthStatus = health.IsHealthy ? "Healthy" : "Needs attention";
            await _plantQueries.Save();

            return Ok(PlantQueries.ToDto(check));
        }
        catch (Exception ex)
        {
            var reason = ex.Message.Contains("429")
                ? "The plant recognition service has run out of credits. Try again later."
                : "The health check could not be completed. Try again in a moment.";
            return BadRequest(new { error = reason });
        }
    }
}
