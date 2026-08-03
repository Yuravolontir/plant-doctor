# Plant Doctor 🌱

React Native application with AI integration for plant care and watering reminders.

## 📱 Project Overview

Plant Doctor helps you take care of your plants by:
- 🤖 **AI Plant Identification** - Snap a photo to identify your plant
- 💧 **Smart Watering Reminders** - Never forget to water your plants
- 🩺 **Health Monitoring** - AI analyzes plant health from photos
- 📅 **Calendar View** - Track watering schedules
- 🔔 **Push Notifications** - Timely reminders for plant care

## 🛠️ Tech Stack

### Frontend
- **React Native** with Expo (~54.0)
- **React Navigation** (^7.1.8)
- **Gluestack UI** (^3.0.20)
- **expo-camera** - Plant photos
- **expo-notifications** - Watering reminders
- **React Native Chart Kit** - Watering graphs
- **React Native Calendars** - Schedule view

### Backend
- **ASP.NET Core Web API** (.NET 9.0)
- **Entity Framework Core** (^8.0)
- **PostgreSQL** (^15.x)
- **JWT Bearer** Authentication
- **Plant.id API** - AI plant identification
- **Cloudinary** - Image storage

## 📁 Project Structure

```
PlantDoctor/
├── frontend/              # React Native app
│   ├── screens/          # App screens
│   ├── components/       # Reusable UI components
│   ├── services/         # API clients, utilities
│   ├── contexts/         # React contexts
│   └── constants/        # Theme, colors
│
├── backend/              # C# Web API
│   ├── Controllers/     # API endpoints
│   ├── Models/          # Database entities
│   ├── DTOs/            # Data transfer objects
│   ├── Services/        # Business logic
│   └── Data/            # DbContext & migrations
│
├── proposal.md          # Project proposal
├── design.md           # System architecture
└── tasks.md            # Implementation plan
```

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v18+)
- **npm** or **yarn**
- **Expo Go** app on your phone
- **.NET 9.0 SDK**
- **PostgreSQL** (or use cloud hosting)

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start

# Scan QR code with Expo Go app
```

### Backend Setup

```bash
cd backend

# Restore dependencies
dotnet restore

# Set up connection string in appsettings.json
# Run migrations
dotnet ef database update

# Run API
dotnet run
```

API will be available at: `https://localhost:5000`

## 🎯 Features (9 Screens)

1. **Splash** - Welcome screen
2. **Login/Register** - Authentication
3. **My Plants** - List of your plants
4. **Add Plant** - Camera + AI analysis
5. **Plant Detail** - Care information
6. **Calendar** - Watering schedule
7. **Reminders** - Notification settings
8. **Profile** - Account and theme settings

## 🔑 Environment Variables

### Backend (.env)
```
DATABASE_URL=postgresql://...
JWT_SECRET=your_secret_key
PLANT_ID_API_KEY=your_plant_id_key
CLOUDINARY_URL=cloudinary://...
OPENAI_API_KEY=your_openai_key  # Fallback
```

### Frontend (app.json)
```json
"extra": {
  "apiUrl": "http://plantdoctor.somee.com"
}
```

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Get JWT token

### Plants
- `GET /api/plants` - List all plants
- `POST /api/plants` - Add new plant (with AI analysis)
- `GET /api/plants/{id}` - Get plant details
- `PUT /api/plants/{id}` - Update plant
- `DELETE /api/plants/{id}` - Remove plant

### Watering
- `POST /api/plants/{id}/watering` - Log watering
- `GET /api/plants/{id}/watering-logs` - Get history

### Notifications
- `GET /api/notifications` - List reminders
- `POST /api/notifications` - Create reminder

## 🤖 AI Integration

### Plant.id API
- Primary choice for plant identification
- Provides species, health assessment, and care info
- Free tier available

### Fallback
- OpenAI Vision API as backup
- Ensures reliability if primary service fails

## 📅 Development Timeline

- **Week 1-2:** Foundation & Setup ✅
- **Week 3-4:** Authentication & CRUD
- **Week 5-6:** AI Integration & Camera
- **Week 7-8:** Notifications & Calendar
- **Week 9:** Charts & Polish
- **Week 10-11:** Deploy & Testing
- **Week 12:** Final Prep

Due: **5.8.2026 8:00 AM**

## 🧪 Testing

```bash
# Frontend tests
cd frontend
npm test

# Backend tests
cd backend
dotnet test
```

## 📦 Building for Production

### Frontend
```bash
cd frontend

# Build for Android
eas build --platform android

# Build for iOS
eas build --platform ios
```

### Backend
```bash
cd backend

# Publish
dotnet publish -c Release
```

## 🚀 Deployment

### Frontend
- APK/IPA for real device
- Or publish to app stores

### Backend
- Host on somee.com or FreeAspHosting
- PostgreSQL on hosting or cloud

## 👥 Team

- 2 students
- Full stack development
- ~12 week timeline

## 📝 License

Educational project for React + Web API course

## 🙏 Acknowledgments

- Plant.id API for plant identification
- Expo for React Native tooling
- Cloudinary for image hosting
---

**Status:** ✅ Deployed — API at http://plantdoctor.somee.com  
**Last Updated:** 3.8.2026
