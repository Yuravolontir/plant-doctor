# Plant Doctor - Design Document

## 🏗️ System Architecture

### Overall Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    CLIENT LAYER                             │
│                  React Native App                           │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────────────────────────────────────────────┐  │
│  │                  UI Layer                             │  │
│  │  • Screens (7 total)                                 │  │
│  │  • Components (reusable)                             │  │
│  │  • Navigation (Stack + Tabs)                         │  │
│  │  • Theme (Dark/Light mode)                           │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │               State Management                        │  │
│  │  • React Context (auth, plants, theme)              │  │
│  │  • Async Storage (local cache)                       │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              Service Layer                            │  │
│  │  • API Client (axios)                                │  │
│  │  • Photo Service (camera + upload)                    │  │
│  │  • Notification Service                              │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                           │ HTTPS
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                   API GATEWAY LAYER                         │
│              C# ASP.NET Core Web API                        │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────────────────────────────────────────────┐  │
│  │              Controllers                              │  │
│  │  • AuthController (login, register)                  │  │
│  │  • PlantsController (CRUD + AI analysis)             │  │
│  │  • WateringController (logs, schedule)                │  │
│  │  • NotificationsController (reminders)               │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              Services                                 │  │
│  │  • PlantIdAIService (Plant.id API integration)        │  │
│  │  • CloudinaryService (photo upload)                   │  │
│  │  • JwtTokenService (authentication)                   │  │
│  │  • NotificationService (Expo integration)             │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              Data Layer                                │  │
│  │  • Repository Pattern                                 │  │
│  │  • Entity Framework Core                             │  │
│  │  • DbContext                                          │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                  EXTERNAL SERVICES                          │
├─────────────────────────────────────────────────────────────┤
│  • Plant.id API (AI plant identification & health)          │
│  • Cloudinary (image storage)                               │
│  • PostgreSQL (database)                                    │
│  • Expo Push Notifications                                  │
└─────────────────────────────────────────────────────────────┘
```

## 🔧 Technology Stack

### Frontend (React Native)

| Technology | Purpose | Version |
|------------|---------|---------|
| **Expo** | Platform & Tooling | ~54.0 |
| **React Native** | Core framework | ^0.81.5 |
| **React** | UI Library | 19.1.0 |
| **TypeScript** | Type Safety | ~5.9.2 |
| **expo-camera** | Camera access | ~latest |
| **expo-image-picker** | Gallery access | ~latest |
| **expo-notifications** | Push notifications | ~latest |
| **React Navigation** | Navigation | ^7.1.8 |
| **Gluestack UI** | UI Components | ^3.0.20 |
| **Async Storage** | Local persistence | ~latest |
| **axios** | HTTP client | ^latest |
| **React Native Chart Kit** | Watering graphs | ^latest |
| **React Native Calendars** | Calendar view | ^latest |

### Backend (C# .NET)

| Technology | Purpose | Version |
|------------|---------|---------|
| **ASP.NET Core** | Web API framework | .NET 8.0 |
| **Entity Framework Core** | ORM | ^8.0 |
| **PostgreSQL** | Database | ^15.x |
| **JWT Bearer** | Authentication | ^8.0 |
| **Swagger** | API Documentation | ^6.6.2 |
| **CloudinaryDotnet** | Image upload | ^latest |

### External APIs

| Service | Purpose | Pricing |
|---------|---------|---------|
| **Plant.id API** | AI identification | Free tier available |
| **Expo Push** | Notifications | Free tier generous |
| **Cloudinary** | Image storage | Free tier available |

## 📊 Database Schema

### Entity Relationship Diagram

```
┌──────────────┐       ┌──────────────┐
│    Users     │       │    Plants    │
├──────────────┤       ├──────────────┤
│ Id (PK)      │◄──────│ UserId (FK)  │
│ Email        │  1:N  │ Id (PK)      │
│ PasswordHash │       │ Name         │
│ CreatedAt    │       │ Species      │
└──────────────┘       │ PhotoUrl     │
                       │ WateringFreq │
┌──────────────┐       │ LastWatered  │
│ WateringLogs │       │ NextWatered  │
├──────────────┤       │ HealthStatus │
│ Id (PK)      │◄──────│ AIResponseId │
│ PlantId (FK) │  N:1  │ CreatedAt    │
│ WateredAt   │       └──────────────┘
│ Notes        │              │
└──────────────┘              │
                      1:N    ▼
┌──────────────┐       ┌──────────────┐
│Notifications │       │ Plant.id API │
├──────────────┤       │ (External)   │
│ Id (PK)      │       └──────────────┘
│ PlantId (FK) │
│ Type         │
│ ScheduledDate│
│ IsSent       │
│ CreatedAt    │
└──────────────┘
```

### Table Definitions

#### Users
```sql
CREATE TABLE Users (
    Id SERIAL PRIMARY KEY,
    Email VARCHAR(100) UNIQUE NOT NULL,
    PasswordHash VARCHAR(255) NOT NULL,
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Plants
```sql
CREATE TABLE Plants (
    Id SERIAL PRIMARY KEY,
    UserId INTEGER REFERENCES Users(Id) ON DELETE CASCADE,
    Name VARCHAR(100) NOT NULL,
    Species VARCHAR(200),
    OriginalPlantId VARCHAR(100),  -- From Plant.id
    PhotoUrl VARCHAR(500),
    WateringFrequency INTEGER DEFAULT 7,
    LastWateredDate TIMESTAMP,
    NextWateringDate TIMESTAMP,
    HealthStatus VARCHAR(50) DEFAULT 'Unknown',
    LightRequirement VARCHAR(100),
    HumidityRequirement VARCHAR(100),
    TemperatureRequirement VARCHAR(100),
    AIResponse JSONB,  -- Store full Plant.id response
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### WateringLogs
```sql
CREATE TABLE WateringLogs (
    Id SERIAL PRIMARY KEY,
    PlantId INTEGER REFERENCES Plants(Id) ON DELETE CASCADE,
    WateredAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    Notes TEXT
);
```

#### Notifications
```sql
CREATE TABLE Notifications (
    Id SERIAL PRIMARY KEY,
    PlantId INTEGER REFERENCES Plants(Id) ON DELETE CASCADE,
    Type VARCHAR(50) NOT NULL,  -- 'Watering' | 'HealthCheck'
    ScheduledDate TIMESTAMP NOT NULL,
    IsSent BOOLEAN DEFAULT FALSE,
    SentAt TIMESTAMP,
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 🎨 UI/UX Design

### Color Palette

#### Light Mode
```css
--primary: #4CAF50;      /* Green - plant theme */
--primary-light: #8BC34A;
--primary-dark: #388E3C;
--background: #F5F5F5;
--surface: #FFFFFF;
--text: #212121;
--text-secondary: #757575;
--border: #E0E0E0;
--error: #F44336;
--warning: #FF9800;
--success: #4CAF50;
```

#### Dark Mode
```css
--primary: #66BB6A;
--primary-light: #81C784;
--primary-dark: #43A047;
--background: #121212;
--surface: #1E1E1E;
--text: #FFFFFF;
--text-secondary: #B0B0B0;
--border: #333333;
--error: #EF5350;
--warning: #FFA726;
--success: #66BB6A;
```

### Navigation Structure

```
Navigation Stack:
├── AuthStack (when not logged in)
│   ├── Login Screen
│   └── Register Screen
│
└── MainTabs (when logged in)
    ├── Tab 1: My Plants (Home)
    │   ├── Plant List
    │   ├── Add Plant (Camera)
    │   └── Plant Detail
    │
    ├── Tab 2: Calendar
    │   └── Watering Schedule
    │
    └── Tab 3: Reminders
        └── Notification Settings
```

### Screen Design Specifications

#### Screen 1: Splash
```
┌─────────────────────────────────────┐
│                                     │
│         🌱 PLANT DOCTOR             │
│                                     │
│    Your AI Plant Care Assistant     │
│                                     │
│         [Spinner animation]         │
│                                     │
└─────────────────────────────────────┘
```

#### Screen 2: Login
```
┌─────────────────────────────────────┐
│              ← Back                 │
│                                     │
│         Welcome Back! 👋           │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ 📧 Email                   │   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ 🔒 Password                │   │
│  └─────────────────────────────┘   │
│                                     │
│  [Login]    [Forgot Password?]      │
│                                     │
│         Don't have an account?     │
│            [Register]               │
└─────────────────────────────────────┘
```

#### Screen 3: Plant List
```
┌─────────────────────────────────────┐
│  My Plants              [+ Add]     │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ 🪴 Monstera      [Water in  │   │
│  │    3 days]                  │   │
│  │    ┌─────┐                 │   │
│  │    │Foto │    Healthy ✅    │   │
│  │    └─────┘                 │   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ 🌵 Ficus         [Water in  │   │
│  │    5 days]                  │   │
│  │    ┌─────┐                 │   │
│  │    │Foto │    Check ⚠️     │   │
│  │    └─────┘                 │   │
│  └─────────────────────────────┘   │
│                                     │
└─────────────────────────────────────┘
```

#### Screen 4: Add Plant (Camera)
```
┌─────────────────────────────────────┐
│  Add New Plant          ←           │
│                                     │
│         ┌─────────────────┐         │
│         │                 │         │
│         │  [Camera View]  │         │
│         │  or Placeholder  │         │
│         │                 │         │
│         └─────────────────┘         │
│                                     │
│      [📷 Take Photo]               │
│                                     │
│      ─────── OR ───────             │
│                                     │
│      [🖼️ From Gallery]             │
│                                     │
└─────────────────────────────────────┘

After photo → Analyzing screen:

┌─────────────────────────────────────┐
│  Analyzing... 🤖                   │
│                                     │
│         [Loading spinner]           │
│                                     │
│    Identifying your plant...        │
│                                     │
└─────────────────────────────────────┘
```

#### Screen 5: Plant Detail
```
┌─────────────────────────────────────┐
│  ← Monstera           [Edit] [⋮]  │
├─────────────────────────────────────┤
│  ┌─────────────────────────────┐   │
│  │                             │   │
│  │      [Large Plant Photo]    │   │
│  │                             │   │
│  └─────────────────────────────┘   │
│                                     │
│  🌿 Health: Healthy ✅              │
│                                     │
│  💧 Watering:                       │
│  • Every 7-10 days                 │
│  • When top 2-3cm soil is dry      │
│  • Next: Jan 7, 2026                │
│                                     │
│  ☀️ Care Tips:                     │
│  • Bright indirect light            │
│  • Humidity 60%+                    │
│  • Temperature 18-27°C              │
│                                     │
│  📊 Watering History:               │
│  [Mini chart/graph]                 │
│                                     │
│  [💧 Mark as Watered]               │
│  [🤖 Ask AI Question]               │
└─────────────────────────────────────┘
```

## 🔌 API Endpoints Design

### Authentication Endpoints

```csharp
// POST /api/auth/register
{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
→ Returns: { "token": "jwt_token", "user": {...} }

// POST /api/auth/login
{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
→ Returns: { "token": "jwt_token", "user": {...} }
```

### Plants Endpoints

```csharp
// GET /api/plants
→ Returns: [PlantSummaryDto[]]

// POST /api/plants
{
  "name": "My Monstera",
  "photoFile": "base64_or_url"
}
→ Returns: PlantDetailDto (with AI analysis)

// GET /api/plants/{id}
→ Returns: PlantDetailDto

// PUT /api/plants/{id}
{
  "name": "Updated Name",
  "wateringFrequency": 10
}
→ Returns: PlantDetailDto

// DELETE /api/plants/{id}
→ Returns: 204 No Content

// POST /api/plants/analyze
{
  "photoFile": "base64_encoded_image"
}
→ Returns: {
  "species": "Monstera deliciosa",
  "watering": {...},
  "health": {...}
}
```

### Watering Endpoints

```csharp
// POST /api/plants/{id}/watering
{
  "notes": "Optional notes"
}
→ Returns: WateringLogDto

// GET /api/plants/{id}/watering-logs
→ Returns: WateringLogDto[]
```

### Notifications Endpoints

```csharp
// GET /api/notifications
→ Returns: NotificationDto[]

// POST /api/notifications
{
  "plantId": 1,
  "type": "Watering",
  "scheduledDate": "2026-01-07T09:00:00"
}
→ Returns: NotificationDto
```

## 🤖 AI Integration Design

### Plant.id API Integration

```csharp
public class PlantIdService
{
    private readonly HttpClient _httpClient;
    private const string API_KEY = "your_api_key";
    private const string BASE_URL = "https://api.plant.id/";

    public async Task<PlantAnalysisResult> AnalyzePlant(string imageUrl)
    {
        // Step 1: Identification
        var identificationRequest = new
        {
            images = new[] { imageUrl },
            latitude = 0,  // Optional
            longitude = 0, // Optional
            health = "enabled"  // Enable health assessment
        };

        var response = await _httpClient.PostAsync(
            "identification",
            Serialize(identificationRequest)
        );

        var result = await response.Content.ReadAsStringAsync();

        return ParsePlantIdResponse(result);
    }
}
```

### Fallback Strategy

```csharp
public async Task<PlantAnalysisResult> AnalyzeWithFallback(string imageUrl)
{
    try
    {
        // Try Plant.id first
        return await _plantIdService.AnalyzePlant(imageUrl);
    }
    catch (Exception ex)
    {
        _logger.LogWarning(ex, "Plant.id failed, using fallback");

        // Fallback to OpenAI Vision
        return await _openAiService.AnalyzePlant(imageUrl);
    }
}
```

## 🔒 Security Design

### Authentication Flow

```
1. User registers/logs in
2. Backend validates credentials
3. Backend generates JWT token (expires: 7 days)
4. Client stores token (Async Storage)
5. Client includes token in Authorization header
6. Backend validates token on each request
```

### JWT Token Structure

```json
{
  "sub": "user_id",
  "email": "user@example.com",
  "exp": 1736258444,
  "iss": "PlantDoctorAPI"
}
```

### Password Hashing

```csharp
// Use BCrypt or similar
public string HashPassword(string password)
{
    return BCrypt.Net.BCrypt.HashPassword(password);
}

public bool VerifyPassword(string password, string hash)
{
    return BCrypt.Net.BCrypt.Verify(password, hash);
}
```

## 📱 Notification System Design

### Scheduling Logic

```csharp
public class WateringScheduler
{
    public void ScheduleNotifications(Plant plant)
    {
        var nextWatering = CalculateNextWateringDate(plant);

        var notification = new Notification
        {
            PlantId = plant.Id,
            Type = "Watering",
            ScheduledDate = nextWatering,
            IsSent = false
        };

        _context.Notifications.Add(notification);
        _context.SaveChanges();
    }
}
```

### Expo Push Integration

```csharp
public class ExpoNotificationService
{
    public async Task SendNotificationAsync(
        string pushToken,
        string title,
        string message)
    {
        var message = new
        {
            to = pushToken,
            sound = "default",
            title = title,
            body = message,
            data = new { type = "watering_reminder" }
        };

        await _httpClient.PostAsync(
            "https://exp.host/--/api/v2/push/send",
            Serialize(message)
        );
    }
}
```

## 🚀 Deployment Architecture

### Frontend Deployment
```
Development: Expo Go app
Production: 
  - Build standalone APK/IPA
  - Deploy to real device
  - Or publish to stores (optional)
```

### Backend Deployment
```
Hosting: somee.com or FreeAspHosting
Database: PostgreSQL on hosting or cloud
Environment Variables:
  - DATABASE_URL
  - PLANT_ID_API_KEY
  - OPENAI_API_KEY (fallback)
  - CLOUDINARY_URL
  - JWT_SECRET
```

---

**Status:** ✅ Design complete  
**Next:** Implementation (tasks.md)  
**Last Updated:** 1.8.2026
