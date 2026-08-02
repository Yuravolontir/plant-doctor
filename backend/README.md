# Plant Doctor Backend

ASP.NET Core Web API for Plant Doctor application.

## 🚀 Getting Started

### Prerequisites

- **.NET 8.0 SDK** - [Download here](https://dotnet.microsoft.com/download/dotnet/8.0)
- **PostgreSQL** (v15+) - [Download here](https://www.postgresql.org/download/)
- **pgAdmin** (optional GUI) - [Download here](https://www.pgadmin.org/download/)

### Database Setup

1. **Create PostgreSQL database:**
   ```bash
   # Using psql
   psql -U postgres
   CREATE DATABASE plantdoctor;
   CREATE USER plantuser WITH PASSWORD 'your_password';
   GRANT ALL PRIVILEGES ON DATABASE plantdoctor TO plantuser;
   ```

2. **Update connection string in `appsettings.json`:**
   ```json
   "ConnectionStrings": {
     "DefaultConnection": "Host=localhost;Port=5432;Database=plantdoctor;Username=plantuser;Password=your_password"
   }
   ```

3. **Install EF Core tools:**
   ```bash
   dotnet tool install --global dotnet-ef
   ```

4. **Run migrations:**
   ```bash
   cd PlantDoctor.Api
   dotnet ef database update
   ```

### API Configuration

Update `appsettings.json` with your API keys:

```json
{
  "Jwt": {
    "Key": "your_super_secret_jwt_key_at_least_32_characters_long!"
  },
  "PlantId": {
    "ApiKey": "your_plant_id_api_key"
  },
  "Cloudinary": {
    "CloudName": "your_cloud_name",
    "ApiKey": "your_cloudinary_api_key",
    "ApiSecret": "your_cloudinary_api_secret"
  }
}
```

### Run the API

```bash
cd PlantDoctor.Api
dotnet run
```

API will be available at: `https://localhost:5000`

Swagger UI at: `https://localhost:5000/swagger`

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and get JWT token
- `GET /api/auth/validate` - Validate JWT token

### Plants
- `GET /api/plants` - Get all user's plants
- `GET /api/plants/{id}` - Get plant details
- `POST /api/plants` - Add new plant (with AI analysis)
- `POST /api/plants/analyze` - Analyze plant photo
- `PUT /api/plants/{id}` - Update plant
- `DELETE /api/plants/{id}` - Delete plant

### Watering
- `POST /api/plants/{id}/watering` - Log watering
- `GET /api/plants/{id}/watering-logs` - Get watering history

### Notifications
- `GET /api/notifications` - Get all notifications
- `POST /api/notifications` - Create reminder
- `DELETE /api/notifications/{id}` - Delete reminder

## 🔐 Authentication

All endpoints except `/api/auth/register` and `/api/auth/login` require JWT authentication.

Include token in Authorization header:
```
Authorization: Bearer {your_jwt_token}
```

## 🧪 Testing

Use Swagger UI or Postman to test endpoints.

### Example: Register and Login

```bash
# Register
curl -X POST https://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"SecurePass123!"}'

# Login
curl -X POST https://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"SecurePass123!"}'
```

## 📦 Building for Production

```bash
dotnet publish -c Release -o ./publish
```

Deploy the `publish` folder to your hosting provider.

## 🔗 Useful Links

- [ASP.NET Core Documentation](https://docs.microsoft.com/aspnet/core)
- [Entity Framework Core](https://docs.microsoft.com/ef/core/)
- [Plant.id API](https://plant.id/api)
- [Cloudinary .NET](https://github.com/cloudinary/CloudinaryDotNet)

---

**Project:** Plant Doctor  
**Version:** 1.0.0  
**Last Updated:** 1.8.2026
