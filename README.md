# Plant Doctor

Учебное React Native приложение для ухода за растениями.

Пользователь фотографирует растение, Plant.id определяет вид, а приложение
сохраняет растение и даты полива в PostgreSQL.

## Требования курса

Проект содержит:

- 7 экранов;
- React Native и React Native Paper;
- C# Web API и PostgreSQL;
- камеру (`expo-image-picker`);
- уведомления (`expo-notifications`);
- календарь (`react-native-calendars`).

## Семь экранов

1. `LoginScreen` - вход.
2. `RegisterScreen` - регистрация.
3. `MyPlantsScreen` - список растений.
4. `AddPlantScreen` - фотографирование и добавление растения.
5. `PlantDetailScreen` - информация, полив и удаление.
6. `CalendarScreen` - даты следующего полива.
7. `RemindersScreen` - создание и удаление напоминаний.

## Как устроен frontend

```text
App.jsx
  подключает Paper и AuthProvider

Navigation.jsx
  выбирает экраны для гостя или авторизованного пользователя

screens/
  показывают данные и обрабатывают нажатия

services/api.js
  отправляет HTTP-запросы backend

services/imageHelper.js
  открывает камеру или галерею

services/notificationService.js
  создаёт уведомление на телефоне

contexts/AuthContext.jsx
  хранит текущего пользователя и JWT
```

## Как устроен backend

```text
Program.cs
  настраивает базу, JWT, Swagger и Dependency Injection

Controllers/
  принимают HTTP-запросы и формируют ответы

Queries/
  содержит все запросы Entity Framework к PostgreSQL

Services/
  только внешние сервисы Plant.id и Cloudinary

Models/
  таблицы PostgreSQL

DTOs/DTOs.cs
  данные запросов и ответов

Data/PlantDoctorDbContext.cs
  соединяет модели с Entity Framework
```

## Добавление растения

```text
AddPlantScreen
  -> api.js
  -> PlantsController
  -> CloudinaryService сохраняет фотографию
  -> PlantIdService определяет вид
  -> PlantDoctorDbContext сохраняет растение
  -> PostgreSQL
```

## Авторизация

```text
LoginScreen
  -> AuthContext
  -> AuthController
  -> PlantDoctorDbContext
  -> JWT сохраняется в AsyncStorage
```

Backend намеренно сделан в beginner-стиле: основная логика находится прямо
в контроллерах, а все обращения к базе собраны в трёх понятных классах папки
`Queries`. Entity Framework преобразует C#-запросы в SQL для PostgreSQL.

## Запуск

Backend:

```bash
cd backend/PlantDoctor.Api
dotnet run
```

Готовая Release-сборка находится в `publish`. Её можно запустить командой:

```bash
cd publish
dotnet PlantDoctor.Api.dll
```

Frontend:

```bash
cd frontend
npm install
npx expo start --clear
```

Секреты backend находятся в `appsettings.Development.json`, а адрес API - в
`frontend/.env`. Эти файлы не сохраняются в Git.
