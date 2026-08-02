# Plant Doctor — Deployment Guide

Complete guide for deploying Plant Doctor to production.

---

## 📋 Prerequisites

- [ ] Backend running locally and tested
- [ ] Frontend running on Expo Go and tested
- [ ] All API keys configured (see `backend/SETUP-GUIDE.md`)
- [ ] Git repositories created (frontend + backend)
- [ ] Real device (Android/iOS) for testing

---

## 🖥️ Part 1: Backend Deployment

### Option A: somee.com (Recommended — Free ASP.NET Hosting)

#### Step 1: Sign Up
1. Go to **[somee.com](https://somee.com)** → Register (free)
2. Verify your email

#### Step 2: Create a Site
1. **Hosting → Free ASP.NET hosting → Create**
2. Choose a subdomain: `plant-doctor-api.somee.com`
3. Select **.NET 8** runtime
4. Select **PostgreSQL** or **SQL Server** database

#### Step 3: Configure Database
1. In the somee dashboard, create a database
2. Note the connection string provided
3. Update `appsettings.json` with the production connection string

#### Step 4: Publish
```bash
cd backend/PlantDoctor.Api

# Publish for production
dotnet publish -c Release -o ./publish

# This creates a ./publish folder with all files
```

#### Step 5: Upload
1. Zip the contents of `./publish` (not the folder itself)
2. In somee dashboard → File Manager → Upload zip
3. Extract to your site root
4. Run database migrations:
   ```bash
   dotnet ef database update --connection "your_production_connection_string"
   ```

#### Step 6: Test
- Visit `https://plant-doctor-api.somee.com/swagger`
- Verify API responds

---

### Option B: FreeAspHosting

Similar process at **[freeasphosting.net](https://freeasphosting.net)**.

---

## 🗄️ Part 2: Database (PostgreSQL Cloud)

### Option A: Supabase (Free, recommended)
1. Go to **[supabase.com](https://supabase.com)** → New project
2. Note the connection string:
   ```
   postgresql://postgres:[PASSWORD]@db.[PROJECT].supabase.co:5432/postgres
   ```
3. Update `appsettings.json`:
   ```json
   "ConnectionStrings": {
     "DefaultConnection": "Host=db.xxx.supabase.co;Port=5432;Database=postgres;Username=postgres;Password=YOUR_PASSWORD"
   }
   ```

### Option B: Neon (Free serverless Postgres)
1. Go to **[neon.tech](https://neon.tech)** → Create database
2. Copy connection string
3. Update `appsettings.json`

### Run migrations on cloud DB:
```bash
cd backend/PlantDoctor.Api
dotnet ef database update
```

---

## 📱 Part 3: Frontend Deployment

### Step 1: Install EAS CLI
```bash
npm install -g eas-cli
eas login
```

### Step 2: Configure Project
```bash
cd frontend
eas init
```

### Step 3: Set Production API URL
Edit `eas.json` → update `production.env.EXPO_PUBLIC_API_URL`:
```json
"production": {
  "env": {
    "EXPO_PUBLIC_API_URL": "https://plant-doctor-api.somee.com"
  }
}
```

### Step 4: Build for Android (APK)
```bash
eas build --platform android --profile production
```
- Wait ~10-15 minutes
- Download the `.apk` file
- Install on Android device (enable "Install from unknown sources")

### Step 5: Build for iOS (requires Apple Developer account)
```bash
eas build --platform ios --profile production
```

### Step 6: Test on Real Device
1. Install the APK on your phone
2. Open the app
3. Register/Login
4. Test all features:
   - [ ] Add plant (camera + AI)
   - [ ] View plant details
   - [ ] Mark as watered
   - [ ] Calendar view
   - [ ] Reminders
   - [ ] Push notifications
   - [ ] Dark/Light mode

---

## 🔐 Part 4: Production Environment Variables

### Backend (`appsettings.Production.json`)
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "YOUR_CLOUD_DB_CONNECTION_STRING"
  },
  "Jwt": {
    "Key": "YOUR_SECURE_32+CHAR_SECRET",
    "Issuer": "PlantDoctorAPI",
    "Audience": "PlantDoctorApp",
    "ExpiryDays": 7
  },
  "PlantId": {
    "ApiKey": "YOUR_PLANT_ID_KEY",
    "BaseUrl": "https://api.plant.id"
  },
  "OpenAI": {
    "ApiKey": "YOUR_OPENAI_KEY",
    "BaseUrl": "https://api.openai.com/v1"
  },
  "Cloudinary": {
    "CloudName": "YOUR_CLOUD_NAME",
    "ApiKey": "YOUR_API_KEY",
    "ApiSecret": "YOUR_API_SECRET"
  }
}
```

> ⚠️ **Never commit `appsettings.Production.json` to Git!**
> Add it to `.gitignore`.

### Frontend
Environment variables use `EXPO_PUBLIC_` prefix:
```bash
EXPO_PUBLIC_API_URL=https://plant-doctor-api.somee.com
```

---

## 🔧 Part 5: CORS Configuration

The backend already has CORS configured for all origins (development).
For production, restrict to your app's origins:

```csharp
// In Program.cs — update CORS policy for production
builder.Services.AddCors(options =>
{
    options.AddPolicy("Production", policy =>
    {
        policy.WithOrigins(
            "https://plant-doctor-api.somee.com",
            "exp://192.168.1.100:8081"  // Your dev IP if testing
        )
        .AllowAnyMethod()
        .AllowAnyHeader();
    });
});
```

---

## 🧪 Part 6: Pre-Deployment Checklist

### Backend
- [ ] `dotnet build` succeeds with no errors
- [ ] `dotnet ef database update` runs cleanly
- [ ] Swagger UI loads at `/swagger`
- [ ] Register endpoint works
- [ ] Login endpoint returns JWT
- [ ] Authenticated endpoints work with JWT
- [ ] Plant creation with image upload works
- [ ] AI analysis returns real data (with API keys)
- [ ] All CORS errors resolved

### Frontend
- [ ] `npm install` succeeds
- [ ] `npm start` launches Expo
- [ ] App loads on Expo Go
- [ ] Login/Register works
- [ ] Camera permissions granted
- [ ] Photo capture works
- [ ] AI analysis displays results
- [ ] Plant list loads
- [ ] Notifications permission granted
- [ ] Dark/Light mode toggles

### Integration
- [ ] Frontend connects to backend (check API_URL)
- [ ] JWT token stored and sent correctly
- [ ] Images upload to Cloudinary
- [ ] Database persists data
- [ ] Notifications scheduled and received

---

## 🚨 Troubleshooting

### "Network request failed"
- Check `EXPO_PUBLIC_API_URL` is correct
- Backend is running and accessible
- CORS is configured (use `http://` not `https://` for local dev)
- Android emulator: use `10.0.2.2:5000` instead of `localhost`

### "401 Unauthorized"
- JWT token expired or invalid
- Check token is being sent in Authorization header
- Verify JWT key matches between config

### "AI analysis returns mock data"
- Plant.id API key not configured
- Check `appsettings.json` → `PlantId:ApiKey`

### "Images not uploading"
- Cloudinary credentials not set
- Check `appsettings.json` → `Cloudinary` section

### "Notifications not received"
- Push token not registered with backend
- Check Profile screen → token registration on login
- Android: verify notification channel exists

---

## 📦 Git Repository Setup

### Backend
```bash
cd backend
git init
git add .
git commit -m "Plant Doctor backend - initial commit"
git remote add origin https://github.com/YOUR_USERNAME/plant-doctor-backend.git
git push -u origin main
```

### Frontend
```bash
cd frontend
git init
git add .
git commit -m "Plant Doctor frontend - initial commit"
git remote add origin https://github.com/YOUR_USERNAME/plant-doctor-frontend.git
git push -u origin main
```

### .gitignore essentials
```
node_modules/
.env
appsettings.Production.json
*.apk
*.ipa
dist/
build/
```

---

## ✅ Final Steps Before Submission

- [ ] Both repos pushed to GitHub
- [ ] Backend deployed and accessible via HTTPS
- [ ] App installed on real device
- [ ] All 7 screens working
- [ ] 3+ plugins functional (camera, notifications, calendar)
- [ ] AI integration working
- [ ] Balsamiq prototype completed
- [ ] Explanation video recorded (due 1.7.2026)
- [ ] Links added to course spreadsheet (due 5.8.2026)

---

**Submission deadline: 5.8.2026, 8:00 AM** 🎯
