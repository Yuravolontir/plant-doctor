# Plant Doctor - Proposal

## 📋 Overview

**Project Name:** Plant Doctor  
**Type:** React Native Mobile Application  
**Timeline:** 12 weeks (до 5.8.2026)  
**Team:** 2 students

## 🎯 Project Summary

Plant Doctor — это мобильное приложение для ухода за растениями с интеграцией искусственного интеллекта. Приложение позволяет пользователям фотографировать свои растения и получать мгновенную информацию о:
- Виде растения
- Графике полива
- Статусе здоровья
- Рекомендациях по уходу

## 💡 Why This Project?

### Problem Being Solved
- Люди часто забывают поливать растения
- Не знают как ухаживать за конкретными видами
- Не замечают признаки болезней пока не поздно
- Теряют инструкции от цветочных магазинов

### Solution
- AI-определение растения по фото
- Автоматические напоминания о поливе
- Анализ здоровья растения
- Персональные рекомендации по уходу

### Target Users
- Владельцы домашних растений (начинающие)
- Любители комнатных растений
- Люди с загруженным графиком (забывают поливать)

## 🎯 Goals & Success Criteria

### Primary Goals
1. ✅ Создать полнофункциональное React Native приложение
2. ✅ Интегрировать AI для анализа растений (Plant.id API)
3. ✅ Разработать C# Web API backend с PostgreSQL
4. ✅ Реализовать систему уведомлений о поливе
5. ✅ Развернуть на real device и хостинг

### Academic Success Criteria (для >85 баллов)
- ✅ **Сложность:** 7 экранов, 3+ плагина, AI интеграция
- ✅ **Объем работы:** Full stack (frontend + backend + AI + DB)
- ✅ **Код:** Стандарты, эффективность, error handling
- ✅ **Завершенность:** Валидация, edge cases, graceful failures
- ✅ **Технологии:** RN, .NET, PostgreSQL, Cloudinary, AI API, Notifications
- ✅ **Инновация:** Self-taught AI integration
- ✅ **UI/UX:** Dark/Light mode, красивый дизайн, интуитивно

## 📱 Core Features

### Must Have (Minimum Viable Product)
1. **Authentication** (Login/Register)
2. **Camera Integration** (фото растений)
3. **AI Plant Analysis** (Plant.id API)
4. **Plant Management** (CRUD операции)
5. **Watering Schedule** (календарь полива)
6. **Push Notifications** (напоминания)
7. **Plant Detail Screen** (информация + рекомендации)

### Nice to Have (если останется время)
- Графики полива (charts)
- Множество растений на одном фото
- Community/sharing features
- Diseases encyclopedia
- In-app purchases (premium features)

## 🏗️ High-Level Architecture

```
User (React Native App)
    ↓ HTTPS
C# Web API (.NET 8)
    ↓
Services Layer:
  - Plant.id AI API
  - Cloudinary (photos)
  - PostgreSQL (data)
  - Expo Notifications
```

## 🎨 UI/UX Approach

### Design Philosophy
- Clean, minimalist interface
- Green/plant-themed colors
- Intuitive navigation
- Dark/Light mode support

### Screen Flow (7 screens)
1. **Splash** - лендинг с логотипом
2. **Login/Register** - авторизация
3. **My Plants** - список растений
4. **Add Plant** - камера + AI анализ
5. **Plant Detail** - детальная информация
6. **Watering Calendar** - график полива
7. **Reminders** - управление уведомлениями

## 📊 Success Metrics

### Functional Metrics
- AI识别准确率 > 80%
- Notification доставляемость > 90%
- App crash rate < 2%
- API response time < 2s

### Academic Metrics
- Все 7 экранов реализованы ✅
- 3+ плагина работают ✅
- AI успешно интегрирован ✅
- Деплой на real device ✅
- Backend на хостинге ✅

## 🗓️ Timeline

**Week 1-2:** Foundation (setup, themes, navigation)  
**Week 3-4:** Core CRUD (plants, auth)  
**Week 5-6:** AI Integration (Plant.id)  
**Week 7-8:** Notifications + Calendar  
**Week 9:** Charts + Polish  
**Week 10-11:** Deploy + Testing  
**Week 12:** Balsamiq + Final Prep  

**Due Dates:**
- Video with prototype: 1.7.2026
- Final submission: 5.8.2026 8:00 AM

## 🎯 Next Steps

1. ✅ Create project structure
2. ⏳ Setup React Native with Expo
3. ⏳ Setup C# Web API
4. ⏳ Implement screens sequentially
5. ⏳ Integrate AI service
6. ⏳ Deploy and test

---

**Status:** ✅ Ready for implementation  
**Created:** 1.8.2026  
**Last Updated:** 1.8.2026
