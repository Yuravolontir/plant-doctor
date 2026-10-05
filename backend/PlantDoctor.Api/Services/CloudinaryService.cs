using CloudinaryDotNet;
using CloudinaryDotNet.Actions;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace PlantDoctor.Services;

public class CloudinaryService
{
    private readonly Cloudinary? _cloudinary;
    private readonly ILogger<CloudinaryService> _logger;
    private readonly bool _isConfigured;

    public CloudinaryService(IConfiguration configuration, ILogger<CloudinaryService> logger)
    {
        _logger = logger;

        var cloudName = configuration["Cloudinary:CloudName"];
        var apiKey = configuration["Cloudinary:ApiKey"];
        var apiSecret = configuration["Cloudinary:ApiSecret"];

        // Only initialize Cloudinary if all credentials are real (not placeholders)
        _isConfigured = !string.IsNullOrEmpty(cloudName)
            && !string.IsNullOrEmpty(apiKey)
            && !string.IsNullOrEmpty(apiSecret)
            && !cloudName!.StartsWith("your_")
            && !apiKey!.StartsWith("your_");

        if (_isConfigured)
        {
            var account = new Account(cloudName, apiKey, apiSecret);
            _cloudinary = new Cloudinary(account);
            _logger.LogInformation("Cloudinary configured with cloud: {CloudName}", cloudName);
        }
        else
        {
            _logger.LogWarning("Cloudinary not configured. Image uploads will use placeholder URLs.");
        }
    }

    public async Task<string> UploadImageAsync(string imageData)
    {
        // Strip data URI prefix if present (e.g. "data:image/jpeg;base64,")
        var base64 = imageData.Contains(",") ? imageData.Split(',')[1] : imageData;

        // Development mode — no real Cloudinary credentials
        // Return empty string so the frontend shows the 🌱 emoji placeholder
        if (!_isConfigured || _cloudinary == null)
        {
            _logger.LogInformation("Cloudinary not configured. No photo URL stored.");
            return string.Empty;
        }

        try
        {
            var bytes = Convert.FromBase64String(base64);
            using var stream = new MemoryStream(bytes);

            var uploadParams = new ImageUploadParams
            {
                File = new FileDescription("plant.jpg", stream),
                Folder = "plant-doctor",
                Transformation = new Transformation()
                    .Width(800)
                    .Height(800)
                    .Crop("limit")
                    .Quality("auto")
            };

            var uploadResult = await _cloudinary.UploadAsync(uploadParams);

            if (uploadResult.StatusCode != System.Net.HttpStatusCode.OK
                || string.IsNullOrEmpty(uploadResult.SecureUrl?.ToString()))
            {
                _logger.LogError("Cloudinary upload failed: {Error}", uploadResult.Error?.Message);
                throw new Exception("Image upload failed. Please try again.");
            }

            _logger.LogInformation("Image uploaded to Cloudinary: {Url}", uploadResult.SecureUrl);
            return uploadResult.SecureUrl.ToString();
        }
        catch (FormatException)
        {
            _logger.LogError("Invalid base64 image data provided.");
            throw new Exception("Invalid image data.");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error uploading image to Cloudinary");
            throw new Exception("Failed to upload image. Please try again.");
        }
    }
}
