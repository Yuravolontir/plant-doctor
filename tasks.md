# Plant Doctor - Implementation Tasks

## 📋 Overview

Полный план реализации проекта Plant Doctor разбит на недели с конкретными задачами для frontend и backend.

**Total Duration:** 12 недель  
**Target Submission:** 5.8.2026 8:00 AM  
**Video Deadline:** 1.7.2026

---

## 🎯 Task Status Legend

- ⏳ **Pending** - Еще не начато
- 🚧 **In Progress** - В работе
- ✅ **Done** - Завершено
- ⚠️ **Blocked** - Заблокировано
- ❌ **Cancelled** - Отменено

---

## Неделя 1-2: Foundation Setup (17.1 - 30.1)

### 🎯 Week Goals
- Создать базовую структуру проектов
- Настроить окружение и инструменты
- Реализовать навигацию и темы

### Frontend Tasks

#### Task 1.1: Initialize React Native Project
```bash
⏳ Status: Pending
Priority: HIGH
Estimated: 4 hours

Steps:
1. Create Expo project: npx create-expo-app
2. Configure app.json (name, package, plugins)
3. Setup TypeScript
4. Configure ESLint
5. Test basic app runs on Expo Go

Deliverables:
- Running Expo project
- Package.json configured
- TypeScript working
```

#### Task 1.2: Setup Navigation & Theme
```bash
⏳ Status: Pending
Priority: HIGH
Estimated: 6 hours

Steps:
1. Install React Navigation dependencies
2. Create NavigationContext
3. Create ThemeContext (Dark/Light mode)
4. Setup color palettes
5. Create Stack Navigator (Auth → Main)
6. Create Tab Navigator (My Plants, Calendar, Reminders)

Deliverables:
- Working navigation between screens
- Theme switching functional
- 7 placeholder screens created
```

#### Task 1.3: Screen 1 - Splash Screen
```bash
⏳ Status: Pending
Priority: MEDIUM
Estimated: 2 hours

Steps:
1. Create Splash component
2. Add logo and branding
3. Add loading animation
4. Auto-navigate to Login after 2s
5. Test in both light/dark modes

Deliverables:
- Beautiful splash screen
- Smooth transition to login
```

### Backend Tasks

#### Task 1.4: Initialize .NET Web API Project
```bash
⏳ Status: Pending
Priority: HIGH
Estimated: 4 hours

Steps:
1. Create ASP.NET Core Web API project (.NET 8)
2. Configure Program.cs (CORS, Swagger, Controllers)
3. Setup appsettings.json
4. Create folder structure
5. Test API runs locally

Deliverables:
- Running API on localhost:5000
- Swagger UI accessible
- Project structure organized
```

#### Task 1.5: Setup Database & EF Core
```bash
⏳ Status: Pending
Priority: HIGH
Estimated: 6 hours

Steps:
1. Install EF Core & PostgreSQL packages
2. Create DbContext
3. Create Entity classes (User, Plant, etc.)
4. Configure connection string
5. Create initial migration
6. Test database connection

Deliverables:
- Database schema created
- EF Core configured
- Migration applied successfully
```

---

## Неделя 3-4: Core Authentication & CRUD (31.1 - 13.2)

### 🎯 Week Goals
- Реализовать аутентификацию
- Создать базовые CRUD операции для растений
- Подключить frontend к backend

### Frontend Tasks

#### Task 2.1: Screen 2 - Login/Register
```bash
⏳ Status: Pending
Priority: HIGH
Estimated: 8 hours

Steps:
1. Create Login form component
2. Create Register form component
3. Add form validation
4. Connect to Auth API
5. Handle JWT token storage
6. Add error handling
7. Test all flows

Deliverables:
- Working login/register screens
- Form validation functional
- JWT stored in Async Storage
- Error messages displayed
```

#### Task 2.2: API Client Setup
```bash
⏳ Status: Pending
Priority: HIGH
Estimated: 4 hours

Steps:
1. Configure axios instance
2. Add request interceptors (JWT header)
3. Add response interceptors (error handling)
4. Create API service methods
5. Test API calls

Deliverables:
- Centralized API client
- Automatic token attachment
- Global error handling
```

### Backend Tasks

#### Task 2.3: Authentication Implementation
```bash
⏳ Status: Pending
Priority: HIGH
Estimated: 8 hours

Steps:
1. Create AuthController
2. Implement PasswordHasher service
3. Create JwtTokenService
4. Implement Register endpoint
5. Implement Login endpoint
6. Add validation
7. Test with Postman/Swagger

Deliverables:
- Working /api/auth/register
- Working /api/auth/login
- JWT tokens generated
- Passwords hashed with BCrypt
```

#### Task 2.4: Plants CRUD Endpoints
```bash
⏳ Status: Pending
Priority: HIGH
Estimated: 10 hours

Steps:
1. Create PlantsController
2. Implement GET /api/plants (list)
3. Implement POST /api/plants (create)
4. Implement GET /api/plants/{id} (detail)
5. Implement PUT /api/plants/{id} (update)
6. Implement DELETE /api/plants/{id} (delete)
7. Add authorization
8. Test with Postman

Deliverables:
- All CRUD endpoints working
- Proper HTTP status codes
- Authorization checks
- Swagger documentation
```

---

## Неделя 5-6: AI Integration & Camera (14.2 - 27.2)

### 🎯 Week Goals
- Интегрировать Plant.id API
- Реализовать камеру
- Создать Add Plant flow с AI

### Frontend Tasks

#### Task 3.1: Camera Integration
```bash
⏳ Status: Pending
Priority: HIGH
Estimated: 6 hours

Steps:
1. Install expo-camera
2. Request camera permissions
3. Create camera component
4. Add image preview
5. Test photo capture
6. Handle permissions gracefully

Deliverables:
- Working camera screen
- Photo capture functional
- Permissions handled
```

#### Task 3.2: Screen 4 - Add Plant Flow
```bash
⏳ Status: Pending
Priority: HIGH
Estimated: 8 hours

Steps:
1. Create AddPlant screen with camera
2. Add gallery picker option
3. Create loading/analyzing state
4. Handle API response
5. Navigate to Plant Detail on success
6. Test complete flow

Deliverables:
- Smooth add plant experience
- Loading states shown
- Error handling for AI failures
```

### Backend Tasks

#### Task 3.3: Plant.id Integration
```bash
⏳ Status: Pending
Priority: HIGH
Estimated: 10 hours

Steps:
1. Sign up for Plant.id API key
2. Create PlantIdService
3. Implement photo upload to Cloudinary
4. Call Plant.id identification API
5. Parse AI response
6. Extract watering, health, care info
7. Create fallback to OpenAI if needed
8. Test with real plant photos

Deliverables:
- Working Plant.id integration
- Cloudinary photo upload
- Structured AI response parsing
- Fallback mechanism ready
```

#### Task 3.4: Cloudinary Integration
```bash
⏳ Status: Pending
Priority: MEDIUM
Estimated: 4 hours

Steps:
1. Sign up for Cloudinary
2. Install Cloudinary .NET SDK
3. Create CloudinaryService
4. Implement photo upload
5. Return public URL
6. Test upload/download

Deliverables:
- Working photo upload
- URLs returned correctly
- Error handling for upload failures
```

---

## Неделя 7-8: Notifications & Calendar (28.2 - 13.3)

### 🎯 Week Goals
- Реализовать систему уведомлений
- Создать календарь полива
- Трекинг истории полива

### Frontend Tasks

#### Task 4.1: Notification Setup
```bash
⏳ Status: Pending
Priority: HIGH
Estimated: 6 hours

Steps:
1. Install expo-notifications
2. Request notification permissions
3. Register push token
4. Create notification service
5. Test local notifications
6. Test push notifications (if ready)

Deliverables:
- Notification permissions granted
- Push token registered with backend
- Test notifications received
```

#### Task 4.2: Screen 6 - Watering Calendar
```bash
⏳ Status: Pending
Priority: MEDIUM
Estimated: 8 hours

Steps:
1. Install react-native-calendars
2. Create calendar component
3. Mark watering dates
4. Show plant indicators
5. Handle date selection
6. Style with theme

Deliverables:
- Beautiful calendar view
- Watering dates marked
- Tap to see plant details
```

#### Task 4.3: Screen 7 - Reminders
```bash
⏳ Status: Pending
Priority: MEDIUM
Estimated: 6 hours

Steps:
1. Create reminders list screen
2. Show upcoming notifications
3. Add edit/delete options
4. Create add reminder modal
5. Test notification creation

Deliverables:
- Reminders list functional
- CRUD on reminders works
- UI polished
```

### Backend Tasks

#### Task 4.4: Watering Logic
```bash
⏳ Status: Pending
Priority: HIGH
Estimated: 8 hours

Steps:
1. Calculate next watering date
2. Create WateringController
3. Implement POST /api/watering
4. Add watering log entry
5. Update plant watering dates
6. Schedule next notification

Deliverables:
- Watering dates calculated correctly
- Logs recorded accurately
- Notifications scheduled
```

#### Task 4.5: Notification Service
```bash
⏳ Status: Pending
Priority: HIGH
Estimated: 8 hours

Steps:
1. Create NotificationService
2. Integrate Expo Push API
3. Send scheduled notifications
4. Mark notifications as sent
5. Add retry logic
6. Test push delivery

Deliverables:
- Notifications sent via Expo
- Delivery tracking functional
- Retry mechanism works
```

---

## Неделя 9: Charts & Polish (14.3 - 20.3)

### 🎯 Week Goals
- Добавить графики полива
- Улучшить UI/UX
- Финальный полиш

### Frontend Tasks

#### Task 5.1: Watering Charts
```bash
⏳ Status: Pending
Priority: MEDIUM
Estimated: 6 hours

Steps:
1. Install react-native-chart-kit
2. Create chart component
3. Fetch watering logs
4. Display watering frequency
5. Style with theme colors
6. Add to Plant Detail screen

Deliverables:
- Beautiful watering charts
- Historical data visible
- Responsive to theme
```

#### Task 5.2: UI Polish
```bash
⏳ Status: Pending
Priority: MEDIUM
Estimated: 8 hours

Steps:
1. Add loading spinners
2. Add empty states
3. Add error messages
4. Improve animations
5. Test dark/light mode
6. Fix responsive issues

Deliverables:
- Professional looking UI
- Smooth animations
- Consistent theming
- Good UX in all states
```

### Backend Tasks

#### Task 5.3: Performance Optimization
```bash
⏳ Status: Pending
Priority: LOW
Estimated: 4 hours

Steps:
1. Add database indexes
2. Optimize queries
3. Add response caching
4. Add pagination if needed
5. Test load times

Deliverables:
- Faster API responses
- Efficient queries
- Measurable improvements
```

---

## Неделя 10-11: Deploy & Testing (21.3 - 3.4)

### 🎯 Week Goals
- Задеплоить backend на хостинг
- Протестировать на real device
- Починить баги

### Frontend Tasks

#### Task 6.1: Real Device Testing
```bash
⏳ Status: Pending
Priority: HIGH
Estimated: 6 hours

Steps:
1. Build standalone APK/IPA
2. Install on real device
3. Test all core flows
4. Test with camera
5. Test notifications
6. Fix device-specific bugs

Deliverables:
- App running on real device
- All features working
- Bug list documented/fixed
```

### Backend Tasks

#### Task 6.2: Hosting Setup
```bash
⏳ Status: Pending
Priority: HIGH
Estimated: 8 hours

Steps:
1. Sign up for somee.com hosting
2. Deploy Web API
3. Configure environment variables
4. Setup PostgreSQL on hosting
5. Run migrations
6. Test deployed API
7. Configure domain (if needed)

Deliverables:
- Backend live on hosting
- Database migrated
- API accessible via HTTPS
- All endpoints tested
```

#### Task 6.3: End-to-End Testing
```bash
⏳ Status: Pending
Priority: HIGH
Estimated: 6 hours

Steps:
1. Test complete flows
2. Test error scenarios
3. Test edge cases
4. Test AI failures
5. Test notification failures
6. Document and fix bugs

Deliverables:
- Comprehensive test report
- Critical bugs fixed
- Known issues documented
```

---

## Неделя 12: Final Prep (4.4 - 5.4)

### 🎯 Week Goals
- Balsamiq prototype и видео
- Code cleanup
- Подготовка к защите

### Documentation Tasks

#### Task 7.1: Balsamiq Prototype & Video
```bash
⏳ Status: Pending
Priority: HIGH
Estimated: 8 hours

Steps:
1. Create wireframes for all 7 screens
2. Add interactions
3. Record walkthrough video
4. Add voice explanation
5. Upload and submit link
6. Submit by 1.7.2026

Deliverables:
- Complete Balsamiq prototype
- 5-10 minute explanation video
- Link submitted in spreadsheet
```

#### Task 7.2: Code Cleanup
```bash
⏳ Status: Pending
Priority: MEDIUM
Estimated: 4 hours

Steps:
1. Remove debug code
2. Add comments where needed
3. Format code consistently
4. Clean up unused imports
5. Update README
6. Verify all features work

Deliverables:
- Clean, professional code
- Good documentation
- README with setup instructions
```

#### Task 7.3: Defense Preparation
```bash
⏳ Status: Pending
Priority: HIGH
Estimated: 6 hours

Steps:
1. Prepare presentation
2. Test knowledge of code
3. Prepare for technical questions
4. Demo rehearsal
5. Backup plan for demo issues

Deliverables:
- Presentation ready
- Demo rehearsed
- Questions prepared for
```

---

## 🚀 Final Deliverables Checklist

### Documentation
- [ ] Balsamiq prototype (due: 1.7.2026)
- [ ] Explanation video (due: 1.7.2026)
- [ ] README files (frontend & backend)
- [ ] API documentation (Swagger)

### Code
- [ ] Frontend repository (Git)
- [ ] Backend repository (Git)
- [ ] Database migrations
- [ ] Environment configuration

### Deployment
- [ ] Backend live on hosting
- [ ] Database on hosting/cloud
- [ ] Frontend on real device
- [ ] All features functional

### Testing
- [ ] All screens tested
- [ ] Camera working
- [ ] AI integration tested
- [ ] Notifications tested
- [ ] Auth flow tested

---

## 📊 Progress Tracking

| Week | Frontend | Backend | Status |
|------|----------|---------|--------|
| 1-2  | Setup    | Setup   | 0%     |
| 3-4  | Auth     | Auth/CRUD | 0%   |
| 5-6  | Camera   | AI      | 0%     |
| 7-8  | Notif    | Notif   | 0%     |
| 9    | Charts   | Optimize| 0%     |
| 10-11| Test     | Deploy  | 0%     |
| 12   | Prep     | Prep    | 0%     |

---

**Start Date:** 1.8.2026  
**Current Week:** Week 1  
**Overall Progress:** 0% complete  
**Days Until Submission:** ~35 days

---

**Next Priority Tasks:**
1. Initialize React Native project (Task 1.1)
2. Initialize .NET Web API (Task 1.4)
3. Setup Navigation (Task 1.2)
4. Setup Database (Task 1.5)
