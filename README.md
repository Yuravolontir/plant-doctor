# Plant Doctor

A mobile app that keeps house plants alive: photograph a plant, let Plant.id name the species,
and the app takes over the watering schedule and reminds you when a plant is due.

**[Live API →](http://plantdoctor.somee.com/swagger/index.html)** (Swagger UI on the deployed backend)

## What It Does

1. **Identify** — the user photographs a plant; the image goes to Cloudinary and the species is
   resolved through the Plant.id API, which also yields a care profile (light, humidity,
   temperature) stored alongside the plant
2. **Track** — every plant carries a watering interval in days. Logging a watering stamps
   `LastWateredDate`, pushes `NextWateringDate` forward by that interval, and reschedules the
   plant's notification
3. **Remind** — due dates surface on a calendar and as Expo push notifications on the device

## Tech Stack

| Component | Technology |
|-----------|------------|
| Mobile app | React Native 0.81 / Expo 54, React Native Paper |
| Navigation | React Navigation (native stack + bottom tabs) |
| Backend | C# / .NET 9 Web API |
| Data | PostgreSQL via EF Core 9 (Npgsql), code-first migrations |
| Auth | JWT bearer tokens, BCrypt password hashing |
| Image storage | Cloudinary |
| Species recognition | Plant.id (Kindwise) |
| API docs | Swagger / Swashbuckle |

## Architecture

```
┌────────────────────────────┐        ┌──────────────────────────────┐
│      React Native app      │        │       .NET 9 Web API         │
│                            │        │                              │
│  screens/  ─ 7 screens     │  HTTPS │  Controllers/ ─ HTTP surface │
│  contexts/AuthContext      │───────▶│  Queries/     ─ EF Core      │
│  services/api.js  (axios)  │  JWT   │  Services/    ─ Cloudinary,  │
│  services/notifications    │        │                 Plant.id     │
│  AsyncStorage ─ token      │        │  Data/DbContext              │
└────────────────────────────┘        └──────────────┬───────────────┘
                                                     │
                                              ┌──────▼──────┐
                                              │ PostgreSQL  │
                                              └─────────────┘
```

Adding a plant walks the whole stack:

```
AddPlantScreen → services/api.js → PlantsController
                                     → CloudinaryService  (store the photo)
                                     → PlantIdService     (identify the species)
                                     → PlantDoctorDbContext → PostgreSQL
```

The split inside the backend is deliberate: `Controllers/` only shape HTTP requests and
responses, `Queries/` holds every EF Core query, and `Services/` is reserved for outbound calls
to third parties. Nothing else talks to the database.

## Screens

| Screen | Purpose |
|--------|---------|
| `LoginScreen` / `RegisterScreen` | Account access |
| `MyPlantsScreen` | The user's plants |
| `AddPlantScreen` | Camera or gallery capture, then identification |
| `PlantDetailScreen` | Plant info, log a watering, delete |
| `CalendarScreen` | Upcoming watering dates |
| `RemindersScreen` | Create and remove reminders |

## Running It

### Backend

```bash
cd backend/PlantDoctor.Api
cp appsettings.Development.json.example appsettings.Development.json
# fill in: PostgreSQL connection string, JWT key (32+ chars),
#          Plant.id API key, Cloudinary credentials
dotnet ef database update
dotnet run
```

Swagger comes up at the address printed on start.

### Mobile app

```bash
cd frontend
npm install
EXPO_PUBLIC_API_URL=http://<your-backend-host> npm start
```

Scan the QR code with Expo Go. `npm run tunnel` helps when the phone and the backend are not on
the same network.

Secrets live only in `appsettings.Development.json`, which is gitignored — the committed
`appsettings.json` ships with empty values.
