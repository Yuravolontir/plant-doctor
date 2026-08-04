# Plant Doctor 🌱

React Native приложение для ухода за растениями. Фотографируешь растение — ИИ
определяет вид, оценивает здоровье и составляет график полива.

Учебный проект: Ruppin College, курс Full Stack React + Web API.

---

## Что умеет

- Определение вида растения по фотографии (Plant.id API)
- Оценка здоровья и советы по уходу
- График полива с напоминаниями на устройстве
- Календарь поливов
- Тёмная и светлая темы

---

## Технологии

**Клиент** — React Native (Expo 54), React Navigation, axios,
expo-image-picker, expo-notifications, react-native-calendars, AsyncStorage.

**Сервер** — ASP.NET Core 9, Entity Framework Core, PostgreSQL (Supabase),
JWT + BCrypt, Cloudinary для фотографий, Plant.id для распознавания.

---

## Структура

```
frontend/          React Native приложение
  screens/         экраны (8 навигируемых)
  contexts/        темы и авторизация
  services/        обращения к API, камера, уведомления
  constants/       палитра, типографика, настройки

backend/PlantDoctor.Api/
  Controllers/     HTTP-эндпоинты
  Services/        бизнес-логика
  Models/          таблицы БД
  DTOs/            формат запросов и ответов
  Data/            EF Core контекст
```

---

## Как запустить локально

### Сервер

```bash
cd backend/PlantDoctor.Api
dotnet run
```

Swagger — на `http://localhost:5000/swagger`.

Секреты берутся из `appsettings.Development.json` (в репозиторий не попадает,
образец — `appsettings.Development.json.example`).

База уже создана на Supabase и миграции применены. Если поднимаешь схему
с нуля на пустой базе:

```bash
dotnet ef database update
```

### Клиент

```bash
cd frontend
npx expo start --clear
```

QR-код сканируется из Expo Go. Телефон должен быть в той же сети; если
брандмауэр Windows блокирует порт 8081 — открой его или запускай с `--tunnel`.

---

## Деплой сервера на Somee

Somee выбран потому, что FreeASPHosting поддерживает .NET только до 7-й версии,
а проект на .NET 9. База остаётся на Supabase — база от Somee не нужна.

**1. Собрать**

```powershell
cd backend\PlantDoctor.Api
dotnet publish -c Release -o .\publish
copy appsettings.Production.json .\publish\
```

`appsettings.Production.json` содержит реальные ключи и подключается к Supabase
через пулер на порту **6543** — Somee блокирует исходящий 5432.

**2. Залить**

В панели Somee: **File Manager** → корень сайта → загрузить **содержимое** папки
`publish` (не саму папку). Если принимает только zip — заархивировать и
распаковать на сервере.

**3. Проверить**

`http://plantdoctor.somee.com/swagger` должен открыться.

---

## Безопасность

Реальные ключи лежат только в `appsettings.Development.json`,
`appsettings.Production.json` и `frontend/.env` — все три в `.gitignore`.
Отслеживаемый `appsettings.json` содержит пустые значения.
