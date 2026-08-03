# Дизайн: как именно упрощаем

Дополняет [proposal.md](proposal.md). Здесь — конкретные решения по каждому
пункту, с кодом «было / стало».

---

## Принцип, по которому принимались решения

> Для новичка **понятность важнее краткости.**

Каждое изменение проверялось вопросом: «сможет ли владелец объяснить это на
защите своими словами, не заучивая?» Если сокращение кода делает объяснение
сложнее — не делаем. Именно поэтому в предложении есть длинный раздел «что
сознательно не делаем».

Это тот же вывод, к которому пришли раньше на компоненте `Field` в
`RegisterScreen`: экономия 11 строк не окупила добавленную косвенность, и
абстракцию откатили.

---

## 1. Prettier

### Конфигурация

Создаём `frontend/.prettierrc` — настройки берём не с потолка, а списываем со
стиля файлов, которые уже вычищены руками (`api.js`, `plantHelpers.js`,
`MyPlantsScreen.jsx`):

```json
{
  "singleQuote": true,
  "trailingComma": "es5",
  "printWidth": 80,
  "bracketSameLine": false
}
```

`bracketSameLine: false` — ключевая: именно она уводит `>` на свою строку и
чинит главный симптом «покорёженности».

### Запуск

Prettier ставим как dev-зависимость и гоняем точечно, не задевая `node_modules`:

```bash
npx prettier --write "**/*.{js,jsx,json}" \
  --ignore-path .gitignore
```

### Порядок

Отдельный коммит **только** с форматированием, до правок логики. Если после
этого что-то сломается, откат тривиален и не тянет за собой исправления багов.

### Проверка

`npx expo export --platform ios` должен собраться с тем же числом модулей, что и
до форматирования.

---

## 2. Баг: напоминание после полива не ставится

**Файл:** `screens/main/PlantDetailScreen.jsx:67`

### Было

```js
const handleMarkAsWatered = async () => {
  setWatering(true);
  try {
    await wateringApi.logWatering(plantId);
    await loadPlant();                    // plant в состоянии обновился

    if (plant?.NextWateringDate) {        // ← но здесь ЗНАЧЕНИЕ ИЗ СТАРОГО РЕНДЕРА
      await scheduleWateringReminder({
        wateringDate: new Date(plant.NextWateringDate),
        ...
      });
    }
```

`plant` — это константа текущего рендера. `loadPlant()` вызывает `setPlant()`,
но переменная `plant` внутри уже запущенной функции от этого не меняется:
React отдаст новое значение только на следующем рендере.

Дальше по цепочке:

```
старая дата полива  →  она уже в прошлом  →  notificationService.js:103
                                             if (wateringDate < Date.now()) return null
                                                        ↓
                                             напоминание молча не создаётся
```

### Станет

Не полагаться на состояние — взять свежие данные напрямую из ответа сервера.
Для этого `loadPlant` возвращает то, что загрузил:

```js
const loadPlant = async () => {
  ...
  const [plantRes, logsRes] = await Promise.all([...]);
  setPlant(plantRes.data);
  setWateringLogs(logsRes.data);
  navigation.setOptions({ title: plantRes.data.Name });
  return plantRes.data;                   // ← новое
};

const handleMarkAsWatered = async () => {
  setWatering(true);
  try {
    await wateringApi.logWatering(plantId);
    const updated = await loadPlant();     // ← свежие данные, не состояние

    if (updated?.NextWateringDate) {
      await scheduleWateringReminder(
        updated.Id,
        updated.Name,
        new Date(updated.NextWateringDate),
        updated.Species
      );
    }
```

**Почему так, а не через `useEffect`:** можно было бы следить за изменением
`plant` в эффекте и ставить напоминание оттуда, но тогда эффект срабатывал бы и
при обычной загрузке экрана, и пришлось бы городить флаг «а полив ли это был».
Возврат значения из функции объясняется одной фразой.

---

## 3. Баг: `sort` мутирует состояние

**Файл:** `screens/main/RemindersScreen.jsx:210`

```diff
- data={notifications.sort((a, b) => {
+ data={[...notifications].sort((a, b) => {
```

`.sort()` в JavaScript сортирует массив **на месте**, а не возвращает копию.
Массив пришёл из `useState` — React рассчитывает, что состояние не меняют
напрямую. `[...notifications]` делает копию, сортируется уже она.

Заодно выносим сортировку из разметки в переменную над `return` — в JSX
не должно быть вычислений на пять строк:

```js
const sortedNotifications = [...notifications].sort((a, b) => {
  if (a.IsSent !== b.IsSent) return a.IsSent ? 1 : -1;
  return new Date(a.ScheduledDate) - new Date(b.ScheduledDate);
});
```

---

## 4. Баг: два растения на одну дату

**Файл:** `screens/main/CalendarScreen.jsx:51`

### Было

```js
plants.forEach((plant) => {
  const dateStr = ...;
  marked[dateStr] = { dots: [{ key: `watering-${plant.Id}`, color: ... }] };
  //  ↑ присваивание: второе растение затирает первое
});
```

### Станет — накапливаем точки

```js
plants.forEach((plant) => {
  if (!plant.NextWateringDate) return;

  const dateStr = new Date(plant.NextWateringDate).toISOString().split('T')[0];
  const isOverdue = plant.DaysUntilWatering < 0;

  // Уже могли отметить эту дату другим растением — добавляем точку к тем,
  // что есть, а не заменяем их.
  const dotsSoFar = marked[dateStr]?.dots || [];

  marked[dateStr] = {
    selected: dateStr === selectedDate,
    selectedColor: colors.primary,
    dots: [
      ...dotsSoFar,
      { key: `plant-${plant.Id}`, color: isOverdue ? colors.error : colors.primary },
    ],
  };
});
```

Здесь же удаляются `markedDotCount` (никогда не читается) и `customStyles`
(требует `markingType="custom"`, а стоит `"multi-dot"`).

---

## 5. Баг: подпись про пунктирную линию

**Файл:** `components/WateringChart.jsx:149`

```diff
- Ideal: every {wateringFrequency} days (dashed line shows target)
+ Ideal: every {wateringFrequency} days
```

Рисовать линию не будем — это заметная работа с библиотекой графиков ради
косметики. Убираем обещание.

Заодно упрощается расчёт интервалов: вместо цикла с проверкой `if (i === 0)`
внутри —

```js
const intervals = sorted.map((log, i) => {
  if (i === 0) return wateringFrequency;   // для первого полива предыдущего нет
  const prev = new Date(sorted[i - 1].WateredAt);
  const curr = new Date(log.WateredAt);
  return Math.round((curr - prev) / 86400000);
});

const labels = sorted.map((log) =>
  new Date(log.WateredAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
);
```

Два `map` вместо одного `for` с двумя `push` — короче и читается как описание,
а не как инструкция.

---

## 6. Снятие `useCallback`

### `CalendarScreen`

```js
const buildMarkedDates = useCallback(() => {...}, [plants, selectedDate, colors]);
// вызывается так:  markedDates={buildMarkedDates()}
```

Функция вызывается прямо в разметке на каждом рендере — мемоизация самой
функции не экономит ничего. `useCallback` здесь только требует объяснения
массива зависимостей. Убираем оба (`buildMarkedDates`, `getPlantsForDate`),
оставляем обычные функции.

### `PlantDetailScreen`

```js
// было
const loadPlant = useCallback(async () => {...}, [plantId, navigation]);
useEffect(() => { loadPlant(); }, [loadPlant]);

// станет
const loadPlant = async () => {...};
useEffect(() => { loadPlant(); }, [plantId]);
```

`useEffect`, зависящий от функции, которая сама обёрнута в `useCallback` —
самая запутанная конструкция во всём фронтенде. Прямая зависимость от `plantId`
говорит ровно то, что происходит: «перезагрузить, когда сменилось растение».

---

## 7. Отступ под «островок»

Сейчас `Math.max(insets.top || 0, 64)` встречается 6 раз в 4 файлах. Константу
64 подбирали дважды под конкретный iPhone — при следующей правке шесть мест.

Добавляем в `utils/plantHelpers.js`:

```js
/**
 * Отступ сверху, чтобы заголовок не уезжал под чёлку или Dynamic Island.
 * insets.top даёт системное значение, но на некоторых моделях его мало,
 * поэтому берём не меньше 64.
 */
export function screenTopPadding(insets) {
  return Math.max(insets.top || 0, 64);
}
```

Обычная функция, не хук — её видно насквозь.

---

## 8. Устранение двойного каркаса

`CalendarScreen` и `RemindersScreen` устроены так:

```
if (loading) {
  return <View контейнер+отступ>   ← копия 1
           <ActivityIndicator/>
         </View>;
}

return <View контейнер+отступ>     ← копия 2
         <Header/>
         <список/>
       </View>;
```

Перестраиваем по образцу `MyPlantsScreen`, где это уже сделано:

```
return (
  <View контейнер+отступ>          ← один раз
    <Header/>                      ← виден всегда
    {loading  ? <спиннер/>
     : error  ? <ошибка/>
     : <список/>}
  </View>
);
```

Побочный плюс: заголовок перестаёт мигать при обновлении списка.

---

## 9. Параметры вместо объекта

**Файл:** `services/notificationService.js:96`

```js
// было
export async function scheduleWateringReminder(options) {
  const { plantId, plantName, wateringDate, species } = options;

// станет
export async function scheduleWateringReminder(plantId, plantName, wateringDate, species) {
```

Точка вызова одна. Объект-параметр оправдан, когда аргументов много и их легко
перепутать местами — здесь их четыре и они разных типов.

---

## Как проверяем, что ничего не сломали

Тестов в проекте нет, поэтому проверка ручная и по шагам:

1. После **каждого** пункта — сборка бандла:
   `npx expo export --platform ios` (ожидаем выход 0 и то же число модулей).
2. После всех правок — проход по телефону:

| Экран | Что проверить |
|---|---|
| My Plants | список грузится, pull-to-refresh, переход в карточку |
| Add Plant | камера, галерея, анализ ИИ, сохранение |
| Plant Detail | «Watered» ставит напоминание **(баг №1)** |
| Calendar | две точки на одной дате **(баг №3)**, выбор дня |
| Reminders | список, добавление, удаление |
| Profile | смена темы, выход |

3. Тёмная и светлая тема на каждом экране.
