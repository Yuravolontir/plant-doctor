namespace PlantDoctor.Services;

public interface ICloudinaryService
{
    Task<string> UploadImageAsync(string imageData);
}
