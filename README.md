# Plant Doctor

A mobile app that tells you what your houseplant is, whether it is healthy, and when it needs water.
Take a photo, and Plant Doctor identifies the species, checks the leaves for diseases and pests,
writes a care guide and plans the watering schedule.

![Plant Doctor screens](docs/screenshots/hero.jpg)

Built with **React Native (Expo SDK 57)**, an **ASP.NET Core 9 Web API**, **PostgreSQL on Neon**
and the **Plant.id** machine-learning API.

**[Live API](https://plant-doctor-h43i.onrender.com/swagger/index.html)** (Swagger UI on the deployed backend)

## Features

- **Identify from a photo.** Plant.id recognises the species and returns its common name,
  description, watering, light and soil advice, and whether it is toxic to pets.
- **Health diagnosis.** Every new plant gets a health check. Run another one any time from a new
  photo: likely diseases and pests come with a probability, a description, and prevention,
  natural and chemical treatments.
- **Watering that plans itself.** The schedule comes from how wet the species likes its soil.
  One tap logs a watering, moves the next date and sets a reminder on the phone.
- **"Thirsty today" list.** The home screen shows what needs water right now, with a water
  button right there.
- **Growth journal.** A photo timeline for each plant, with notes, to see how it grows over time.
- **Watering history.** Every watering, with the average gap compared with the plan.
- **Calendar.** Projects every upcoming watering for the next three months.
- **Reminders.** Fertilize, repot, mist or re-check a plant on a chosen day; delivered as local
  notifications.
- **Profile and stats.** Plants, healthy plants, total waterings, a weekly streak and a chart of
  waterings per week.
- **Rooms, search and editing.** Group plants by room, search by name or species, rename a plant
  or change its watering frequency.
- **Light and dark theme.** Follows the phone setting or can be fixed in the profile.

## Screens

| Home | Plant | Care guide | Health check |
|:---:|:---:|:---:|:---:|
| ![Home](docs/screenshots/home.jpg) | ![Plant](docs/screenshots/plant.jpg) | ![Care](docs/screenshots/care.jpg) | ![Health](docs/screenshots/health.jpg) |

| Growth journal | Watering history | Calendar | Reminders |
|:---:|:---:|:---:|:---:|
| ![Journal](docs/screenshots/journal.jpg) | ![History](docs/screenshots/history.jpg) | ![Calendar](docs/screenshots/calendar.jpg) | ![Reminders](docs/screenshots/reminders.jpg) |

| Profile | Add a plant | Dark theme | Log in |
|:---:|:---:|:---:|:---:|
| ![Profile](docs/screenshots/profile.jpg) | ![Add plant](docs/screenshots/add-plant.jpg) | ![Dark home](docs/screenshots/dark-home.jpg) | ![Login](docs/screenshots/login.jpg) |

## Design

The interface is styled like a herbarium: each plant is presented as a specimen label, with
its given name in **Fraunces**, the Latin species in italics and the room and watering status
underneath. Interface text uses **Instrument Sans**.

Colour has a job. Moss green is the brand, rain blue is used only for watering, and ochre
marks anything that needs attention (overdue watering, a possible disease).

## Tech stack

| Part | Technology |
|---|---|
| Mobile app | React Native 0.86, Expo SDK 57, React Native Paper (Material 3) |
| Navigation | React Navigation 7 (native stack and bottom tabs) |
| Backend | C# / ASP.NET Core 9 Web API |
| Data | PostgreSQL on Neon, Entity Framework Core 9 (Npgsql), code-first migrations |
| Auth | JWT bearer tokens, BCrypt password hashing |
| Plant recognition | Plant.id v3 (Kindwise): identification and health assessment |
| Photos | Cloudinary |
| Notifications | expo-notifications (local, scheduled on the phone) |
| Hosting | Render (API), Neon (database) |

## Architecture

```text
React Native app (Expo)          ASP.NET Core Web API                External services
────────────────────────         ──────────────────────────          ─────────────────────
screens/  ── services/api.js ──▶ Controllers/  ── Queries/ ──▶ PostgreSQL (Neon)
components/                      Services/PlantIdService   ──▶ Plant.id v3
contexts/  (auth, theme)         Services/CloudinaryService ─▶ Cloudinary (photos)
services/notificationService ──▶ local phone notifications
```

**Frontend** (`frontend/`)

- `screens/` - Login, Register, My Plants, Add Plant, Plant Detail, Edit Plant, Calendar,
  Reminders, Profile
- `components/plant/` - the Care, Health, Journal and History sections of a plant
- `theme/theme.js` - colour palettes for light and dark mode and the React Native Paper theme
- `contexts/` - logged-in user (JWT in AsyncStorage) and the chosen theme
- `services/` - API client (axios), camera and gallery, notifications, watering action

**Backend** (`backend/PlantDoctor.Api/`)

- `Controllers/` - HTTP endpoints; each one checks that the plant belongs to the logged-in user
- `Queries/` - all Entity Framework queries, including the weekly stats and streak
- `Services/PlantIdService.cs` - identification and health assessment with Plant.id
- `Models/`, `Migrations/` - users, plants, watering logs, health checks, journal photos,
  reminders

### API

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | Create an account or log in, returns a JWT |
| GET, POST | `/api/plants` | List plants, add a plant from a photo |
| GET, PUT, DELETE | `/api/plants/{id}` | Plant details, edit, delete |
| GET, POST | `/api/plants/{id}/watering` | Watering history, log a watering |
| GET, POST | `/api/plants/{id}/health-checks` | Past diagnoses, run a new one |
| GET, POST, DELETE | `/api/plants/{id}/photos` | Growth journal |
| GET, POST, DELETE | `/api/notifications` | Reminders |
| GET | `/api/stats` | Profile numbers and weekly chart |

Swagger UI is available at `/swagger` on the running API.

## Run it

### Try it without setting anything up

The API is deployed at `https://plant-doctor-h43i.onrender.com`. The app defaults to this address; if you have a local `frontend/.env`, set `EXPO_PUBLIC_API_URL=https://plant-doctor-h43i.onrender.com`. The free Render service may take about a minute to wake after inactivity.

```bash
cd frontend
npm install
npx expo start
```

Scan the QR code with **Expo Go** (SDK 57). A demo account with five plants is ready:
`maya@plantdoctor.app` / `PlantDemo2026!`

### Run the backend yourself

Requirements: .NET 9 SDK and a PostgreSQL database (a free [Neon](https://neon.tech) project works).

1. Copy `backend/PlantDoctor.Api/appsettings.Development.json.example` to
   `appsettings.Development.json` and fill in the connection string, a JWT key, a
   [Plant.id](https://admin.kindwise.com) API key and Cloudinary credentials.
2. Create the tables and start the API:

   ```bash
   cd backend/PlantDoctor.Api
   dotnet ef database update
   dotnet run
   ```

3. Point the app at it in `frontend/.env`:
   `EXPO_PUBLIC_API_URL=http://<your-computer-LAN-IP>:5000`

Without a Plant.id key the API returns demo identification data, so the app still works.
