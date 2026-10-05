using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PlantDoctor.DTOs;
using PlantDoctor.Models;
using PlantDoctor.Services;

namespace PlantDoctor.Controllers;

// The growth journal: photos of one plant over time.
[ApiController]
[Route("api/plants/{plantId}/photos")]
[Authorize]
public class PhotosController : ControllerBase
{
    private readonly PlantQueries _plantQueries;
    private readonly CloudinaryService _cloudinaryService;

    public PhotosController(PlantQueries plantQueries, CloudinaryService cloudinaryService)
    {
        _plantQueries = plantQueries;
        _cloudinaryService = cloudinaryService;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<PlantPhotoDto>>> GetPhotos(int plantId)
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

        return Ok(await _plantQueries.GetPhotos(plantId));
    }

    [HttpPost]
    public async Task<ActionResult<PlantPhotoDto>> AddPhoto(int plantId, [FromBody] AddPlantPhotoRequest request)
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
            if (string.IsNullOrEmpty(imageUrl))
            {
                return BadRequest(new { error = "Photo storage is not configured on the server." });
            }

            var photo = new PlantPhoto
            {
                PlantId = plantId,
                PhotoUrl = imageUrl,
                Note = string.IsNullOrWhiteSpace(request.Note) ? null : request.Note.Trim()
            };

            await _plantQueries.AddPhoto(photo);

            // The newest journal photo becomes the plant's cover photo
            plant.PhotoUrl = imageUrl;
            await _plantQueries.Save();

            return Ok(new PlantPhotoDto
            {
                Id = photo.Id,
                PlantId = photo.PlantId,
                PhotoUrl = photo.PhotoUrl,
                Note = photo.Note,
                TakenAt = photo.TakenAt
            });
        }
        catch (Exception ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }

    [HttpDelete("{photoId}")]
    public async Task<ActionResult> DeletePhoto(int plantId, int photoId)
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

        var photo = await _plantQueries.GetPhoto(photoId, plantId);
        if (photo == null)
        {
            return NotFound();
        }

        await _plantQueries.DeletePhoto(photo);

        return NoContent();
    }
}
