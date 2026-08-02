# Plant Doctor — API Keys Setup Guide

This guide walks you through getting all the API keys needed for the AI features.
**The app works in "development mode" without any keys** (uses mock data), but for real
functionality you'll want to set these up.

---

## 1. Plant.id API (Primary AI) 🌿

Plant.id identifies plants from photos and assesses their health.

### Get your key:
1. Go to **[admin.kindwise.com/signup](https://admin.kindwise.com/signup)**
2. Create an account (free tier available)
3. Navigate to **API Keys** in the dashboard
4. Copy your API key

### Free tier limits:
- **100 identifications/month** (free)
- Health assessment included

### Configure:
```json
// appsettings.json
"PlantId": {
  "ApiKey": "YOUR_REAL_API_KEY_HERE",
  "BaseUrl": "https://api.plant.id"
}
```

---

## 2. OpenAI API (Fallback AI) 🤖

Used as a backup when Plant.id fails. Uses GPT-4o Vision.

### Get your key:
1. Go to **[platform.openai.com](https://platform.openai.com)**
2. Create an account
3. Add billing info (required for API access)
4. Go to **API Keys** → **Create new secret key**
5. Copy your key

### Cost:
- ~$0.01-0.03 per image analysis
- GPT-4o Vision pricing

### Configure:
```json
// appsettings.json
"OpenAI": {
  "ApiKey": "sk-YOUR_REAL_KEY_HERE",
  "BaseUrl": "https://api.openai.com/v1"
}
```

> ⚠️ **Optional:** If you skip this, the app still works with Plant.id only.

---

## 3. Cloudinary (Photo Storage) 📸

Stores plant photos in the cloud and returns URLs.

### Get your keys:
1. Go to **[cloudinary.com](https://cloudinary.com)** → Sign up (free)
2. On the dashboard, copy:
   - **Cloud Name**
   - **API Key**
   - **API Secret**

### Free tier limits:
- **25 credits/month** (generous for a class project)
- 10 GB storage

### Configure:
```json
// appsettings.json
"Cloudinary": {
  "CloudName": "your-cloud-name",
  "ApiKey": "your-api-key",
  "ApiSecret": "your-api-secret",
  "BaseUrl": "https://api.cloudinary.com/v1_1"
}
```

---

## 4. PostgreSQL Database 🗄️

### Local setup:
```bash
# Install PostgreSQL (https://www.postgresql.org/download/)
# Create database
psql -U postgres
CREATE DATABASE plantdoctor;
```

### Configure:
```json
// appsettings.json
"ConnectionStrings": {
  "DefaultConnection": "Host=localhost;Port=5432;Database=plantdoctor;Username=postgres;Password=YOUR_PASSWORD"
}
```

### Run migration:
```bash
dotnet ef database update
```

---

## 5. JWT Secret 🔑

Generate a secure random key (at least 32 characters):

```bash
# Generate a random key
openssl rand -base64 32
```

### Configure:
```json
// appsettings.json
"Jwt": {
  "Key": "YOUR_GENERATED_SECRET_KEY_AT_LEAST_32_CHARS_LONG!!",
  "Issuer": "PlantDoctorAPI",
  "Audience": "PlantDoctorApp",
  "ExpiryDays": 7
}
```

---

## ✅ Development Mode (No Keys)

If you **don't** configure any API keys, the app still runs:

| Feature | Without Keys | With Keys |
|---------|-------------|-----------|
| Auth (login/register) | ✅ Works | ✅ Works |
| Add plant (camera) | ✅ Works | ✅ Works |
| AI identification | 🔄 Mock data | ✅ Real Plant.id |
| Photo storage | 🔄 Placeholder | ✅ Cloudinary |
| Health check | 🔄 Always healthy | ✅ Real assessment |

> This is great for development and testing the UI!

---

## 🚀 Quick Start Checklist

- [ ] Install .NET 8 SDK
- [ ] Install PostgreSQL
- [ ] Create database `plantdoctor`
- [ ] Update connection string
- [ ] Run `dotnet ef database update`
- [ ] Generate JWT secret
- [ ] (Optional) Get Plant.id API key
- [ ] (Optional) Get Cloudinary keys
- [ ] (Optional) Get OpenAI key
- [ ] Run `dotnet run`
- [ ] Test at `https://localhost:5000/swagger`

---

## 🆘 Troubleshooting

### "Plant.id API key not configured"
→ You haven't set a real API key. App uses mock data. See section 1.

### "Cloudinary not configured"
→ Cloudinary keys are placeholder values. Photos use placeholder URLs. See section 3.

### Database connection failed
→ Check your connection string and ensure PostgreSQL is running.

### JWT token invalid
→ Make sure the JWT key is at least 32 characters long.

---

**Need help?** Check the main [README.md](./README.md) for full documentation.
