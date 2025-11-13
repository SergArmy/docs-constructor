# 🧪 Руководство по тестированию Phase 1

## 📋 Способы проверки функциональности

### 1. 🌐 Запуск Dev сервера

```bash
pnpm run dev
```

Откройте в браузере:

- **Основное приложение:** http://localhost:5173
- **Тестовая страница:** http://localhost:5173/test-demo.html

---

### 2. 🎨 Storybook (визуальная проверка компонентов)

```bash
pnpm run storybook
```

Откроется Storybook на http://localhost:6006

---

### 3. 💻 Тестирование через консоль браузера

Откройте DevTools (F12) и выполните:

#### Импорт модулей:

```javascript
// В консоли браузера (если используете ES modules)
import { appStore } from "./src/stores/app-store.js";
import {
  findBlockById,
  countBlocks,
  flattenBlocks,
} from "./src/utils/tree-operations.js";
```

#### Или через глобальные переменные (если настроено):

```javascript
// appStore доступен глобально
appStore.printStats();
```

---

## 🧪 Примеры тестирования

### Тест 1: Создание древовидной структуры

```javascript
// Создаем корневую секцию
const sectionId = appStore.addBlock(
  {
    type: "section",
    content: "# Глава 1",
  },
  null
);

// Добавляем вложенный текстовый блок
const textId = appStore.addBlock(
  {
    type: "text",
    content: "Это вложенный блок",
  },
  sectionId
);

// Добавляем блок кода
const codeId = appStore.addBlock(
  {
    type: "code",
    content: 'console.log("Hello");',
    language: "javascript",
  },
  sectionId
);

// Проверяем результат
console.log("Всего блоков:", appStore.blocksCount);
console.log("Глубина дерева:", appStore.treeDepth);
```

### Тест 2: Поиск и навигация

```javascript
import { findBlockById, getBlockPath } from "./src/utils/tree-operations.js";

// Найти блок по ID
const block = findBlockById(textId, appStore.state.blocks);
console.log("Найденный блок:", block);

// Получить путь (breadcrumbs)
const path = getBlockPath(textId, appStore.state.blocks);
console.log(
  "Путь до блока:",
  path.map((b) => b.content)
);
```

### Тест 3: Экспорт/Импорт

```javascript
// Экспорт
const json = appStore.exportDocument();
console.log("Экспортированный JSON:", json);

// Импорт
const testDocument = {
  title: "Тестовый документ",
  description: "Описание",
  blocks: [
    {
      id: "1",
      type: "text",
      content: "Импортированный блок",
      parentId: null,
      order: 0,
    },
  ],
  version: "2.0",
  exportedAt: new Date().toISOString(),
};

appStore.importDocument(JSON.stringify(testDocument));
console.log("Документ импортирован!");
```

### Тест 4: Валидация структуры

```javascript
// Проверка валидности дерева
const isValid = appStore.validateTree();
console.log("Дерево валидно:", isValid);

// Получить все блоки в плоском виде
import { flattenBlocks } from "./src/utils/tree-operations.js";
const flat = flattenBlocks(appStore.state.blocks);
console.log("Все блоки:", flat);
```

### Тест 5: Операции с блоками

```javascript
// Обновить блок
appStore.updateBlock(textId, {
  content: "Обновленный контент",
});

// Переместить блок
appStore.moveBlock(textId, null, 0); // В корень на первую позицию

// Удалить блок (включая детей)
appStore.removeBlock(sectionId);
```

---

## 🧪 Unit тесты

Запуск всех тестов:

```bash
pnpm run test
```

Запуск конкретного теста:

```bash
pnpm run test src/utils/tree-operations.test.ts
```

С покрытием:

```bash
pnpm run test:coverage
```

---

## 🔍 Проверка качества кода

### TypeScript проверка:

```bash
pnpm run type-check
```

### ESLint:

```bash
pnpm run lint
```

### Все проверки:

```bash
pnpm run build:all
```

---

## 📊 Ожидаемые результаты

### ✅ Успешные тесты:

- **46 unit тестов** должны пройти
- **0 TypeScript ошибок**
- **0 критических ESLint ошибок**

### ✅ Функциональность:

- Создание блоков с вложенностью
- Поиск блоков по ID
- Перемещение блоков
- Экспорт/импорт JSON
- Валидация структуры дерева

---

## 🐛 Отладка

### Проблемы с импортами:

Если видите ошибки импорта в браузере, убедитесь что:

1. Dev сервер запущен (`pnpm run dev`)
2. Используете правильные пути (`./src/...`)
3. Файлы имеют расширение `.js` в импортах

### Проблемы с MobX реактивностью:

Если изменения не отображаются:

1. Проверьте, что компонент подписан на store
2. Используйте `appStore.printStats()` для отладки
3. Проверьте консоль на ошибки

---

## 📝 Чек-лист проверки

- [ ] Dev сервер запускается без ошибок
- [ ] Приложение отображается в браузере
- [ ] Можно создать блоки через консоль
- [ ] Вложенность работает корректно
- [ ] Экспорт/импорт работает
- [ ] Unit тесты проходят (46/46)
- [ ] TypeScript компилируется без ошибок
- [ ] ESLint не показывает критических ошибок

---

**Готово к тестированию!** 🚀
