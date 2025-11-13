# 🧪 Руководство по тестированию Phase 1

## 🎯 Цель

Обеспечить полное покрытие тестами функциональности Phase 1 (древовидная структура блоков), предоставляя интерактивные примеры, автоматизированные unit тесты, и практические сценарии использования.

---

## 🚀 Способы тестирования

### 1. Unit тесты (Vitest)

**Основной метод тестирования** - автоматизированные тесты для всех функций.

```bash
pnpm run test                    # Запуск всех тестов
pnpm run test:watch              # С вотчером (автоперезапуск)
pnpm run test:coverage           # С покрытием кода
pnpm run test src/utils/tree-operations.test.ts  # Конкретный тест
```

**Текущее состояние:**
- ✅ `tree-operations.test.ts` - 46 тестов, все проходят
- ✅ Покрытие: 100% для `tree-operations.ts`
- ⏳ Тесты для `app-store.ts` - в разработке
- ⏳ Тесты для `sanitize.ts` - в разработке

---

### 2. Интерактивное тестирование (Dev сервер)

**Для визуальной проверки и экспериментов.**

```bash
pnpm run dev                     # Запуск на http://localhost:5173
```

**Доступные страницы:**
- **Основное приложение:** http://localhost:5173
- **Тестовая страница:** http://localhost:5173/test-demo.html

---

### 3. Storybook (визуальная документация)

**Для демонстрации компонентов и интеграции.**

```bash
pnpm run storybook               # Запуск на http://localhost:6006
```

**Текущие stories:**
- ✅ `DocsConstructor.stories.ts` - базовый пример
- ⏳ Stories для блоков - в разработке (Phase 2)

---

### 4. Консоль браузера (интерактивное тестирование API)

**Для быстрого тестирования и отладки.**

Откройте DevTools (F12) → Console и используйте:

```javascript
// Импорт модулей (если поддерживается)
import { appStore } from './src/stores/app-store.js';
import { findBlockById, flattenBlocks } from './src/utils/tree-operations.js';
```

---

## 📋 Структура тестов

```
tests/
├── unit/
│   ├── tree-operations.test.ts      ✅ 46 тестов
│   ├── app-store.test.ts            ⏳ В разработке
│   ├── sanitize.test.ts             ⏳ В разработке
│   └── shoelace-setup.test.ts       ⏳ В разработке
└── e2e/
    └── docs-constructor.spec.ts     ✅ Базовые тесты
```

---

## 🧪 Примеры тестирования

### Тест 1: Создание древовидной структуры

**Цель:** Проверить создание блоков с вложенностью.

```javascript
// Создаем корневую секцию
const sectionId = appStore.addBlock({
  type: 'section',
  content: '# Глава 1: Введение'
}, null);

// Добавляем вложенный текстовый блок
const textId = appStore.addBlock({
  type: 'text',
  content: 'Это вложенный блок с **Markdown** форматированием.'
}, sectionId);

// Добавляем блок кода
const codeId = appStore.addBlock({
  type: 'code',
  content: 'function hello() {\n  console.log("Hello, World!");\n}',
  language: 'javascript'
}, sectionId);

// Проверяем результат
console.assert(appStore.blocksCount === 3, 'Должно быть 3 блока');
console.assert(appStore.treeDepth === 2, 'Глубина должна быть 2');
console.log('✅ Тест пройден!');
```

**Ожидаемый результат:**
- ✅ Создано 3 блока
- ✅ Глубина дерева: 2
- ✅ Структура: Section → (Text, Code)

---

### Тест 2: Поиск и навигация

**Цель:** Проверить функции поиска блоков.

```javascript
import { findBlockById, getBlockPath } from './src/utils/tree-operations.js';

// Найти блок по ID
const block = findBlockById(textId, appStore.state.blocks);
console.assert(block !== null, 'Блок должен быть найден');
console.assert(block?.id === textId, 'ID должен совпадать');
console.assert(block?.parentId === sectionId, 'Родитель должен быть правильным');

// Получить путь (breadcrumbs)
const path = getBlockPath(textId, appStore.state.blocks);
console.assert(path.length === 2, 'Путь должен содержать 2 блока');
console.assert(path[0]?.id === sectionId, 'Первый блок - секция');
console.assert(path[1]?.id === textId, 'Второй блок - текст');

console.log('Путь:', path.map(b => b.content));
// Вывод: ['# Глава 1: Введение', 'Это вложенный блок...']
```

**Ожидаемый результат:**
- ✅ Блок найден по ID
- ✅ Путь содержит правильную последовательность
- ✅ Родительские связи корректны

---

### Тест 3: Экспорт и импорт

**Цель:** Проверить сериализацию/десериализацию документа.

```javascript
// Экспорт
const json = appStore.exportDocument();
console.assert(typeof json === 'string', 'Экспорт должен вернуть строку');

const exported = JSON.parse(json);
console.assert(exported.title === appStore.state.title, 'Название должно совпадать');
console.assert(exported.blocks.length === appStore.state.blocks.length, 'Количество блоков должно совпадать');
console.assert(exported.version === '2.0', 'Версия должна быть 2.0');

// Импорт
const testDocument = {
  title: 'Тестовый документ',
  description: 'Описание для теста',
  blocks: [
    {
      id: 'import-1',
      type: 'text',
      content: 'Импортированный блок',
      parentId: null,
      order: 0
    }
  ],
  version: '2.0',
  exportedAt: new Date().toISOString()
};

appStore.importDocument(JSON.stringify(testDocument));
console.assert(appStore.state.title === 'Тестовый документ', 'Название должно быть импортировано');
console.assert(appStore.blocksCount === 1, 'Должен быть 1 блок');

console.log('✅ Экспорт/импорт работает!');
```

**Ожидаемый результат:**
- ✅ Экспорт создает валидный JSON
- ✅ Импорт корректно восстанавливает структуру
- ✅ Валидация структуры при импорте работает

---

### Тест 4: Валидация структуры

**Цель:** Проверить валидацию целостности дерева.

```javascript
// Проверка валидности дерева
const isValid = appStore.validateTree();
console.assert(isValid === true, 'Дерево должно быть валидным');

// Создаем невалидное дерево (дубликат ID)
const invalidBlocks = [
  { id: '1', type: 'text', content: 'First', parentId: null },
  { id: '1', type: 'text', content: 'Duplicate!', parentId: null } // Дубликат!
];

import { validateTreeStructure } from './src/utils/tree-operations.js';
const invalid = validateTreeStructure(invalidBlocks);
console.assert(invalid === false, 'Дерево с дубликатами должно быть невалидным');

console.log('✅ Валидация работает!');
```

**Ожидаемый результат:**
- ✅ Валидное дерево проходит проверку
- ✅ Невалидное дерево (дубликаты, циклы) отклоняется
- ✅ Ошибки логируются в консоль

---

### Тест 5: Операции с блоками

**Цель:** Проверить CRUD операции.

```javascript
// Обновить блок
appStore.updateBlock(textId, {
  content: 'Обновленный контент',
  metadata: { edited: true }
});

const updated = appStore.findBlock(textId);
console.assert(updated?.content === 'Обновленный контент', 'Контент должен быть обновлен');
console.assert(updated?.metadata?.edited === true, 'Метаданные должны быть обновлены');

// Переместить блок
const oldParent = updated?.parentId;
appStore.moveBlock(textId, null, 0); // В корень на первую позицию

const moved = appStore.findBlock(textId);
console.assert(moved?.parentId === null, 'Блок должен быть в корне');
console.assert(appStore.state.blocks[0]?.id === textId, 'Блок должен быть первым');

// Удалить блок (включая детей)
const countBefore = appStore.blocksCount;
appStore.removeBlock(sectionId);
const countAfter = appStore.blocksCount;

console.assert(countAfter < countBefore, 'Количество блоков должно уменьшиться');
console.assert(appStore.findBlock(sectionId) === null, 'Блок должен быть удален');

console.log('✅ CRUD операции работают!');
```

**Ожидаемый результат:**
- ✅ Update изменяет блок
- ✅ Move перемещает блок в новую позицию
- ✅ Remove удаляет блок и всех детей

---

## 📊 Метрики тестирования

### Текущее состояние

| Категория | Файл | Тесты | Статус | Покрытие |
|-----------|------|-------|--------|----------|
| **Tree Operations** | `tree-operations.ts` | 46 | ✅ Pass | 100% |
| **App Store** | `app-store.ts` | 0 | ⏳ TODO | 0% |
| **Sanitize** | `sanitize.ts` | 0 | ⏳ TODO | 0% |
| **Shoelace Setup** | `shoelace-setup.ts` | 0 | ⏳ TODO | 0% |
| **E2E** | `docs-constructor.spec.ts` | 3 | ✅ Pass | - |

**Общий прогресс:** 46/46 unit тестов (100% для реализованных модулей)

---

## ✅ Критерии качества тестов

### Обязательные требования

- [ ] **Все тесты проходят** - 0 failing tests
- [ ] **Покрытие > 80%** для критических модулей
- [ ] **Нет skipped тестов** без причины
- [ ] **Тесты изолированы** - не зависят друг от друга
- [ ] **Edge cases покрыты** - пустые данные, null, undefined
- [ ] **Ошибки обрабатываются** - тесты на invalid input

### Дополнительные требования

- [ ] **Тесты быстрые** - < 1 секунда на файл
- [ ] **Читаемые имена** - понятно что тестируется
- [ ] **Документация** - JSDoc для сложных тестов
- [ ] **CI/CD готовность** - тесты запускаются автоматически

---

## 🔍 Проверка качества кода

### TypeScript проверка

```bash
pnpm run type-check
```

**Ожидаемый результат:**
- ✅ 0 ошибок компиляции
- ✅ Strict mode включен
- ✅ Нет `any` типов

### ESLint проверка

```bash
pnpm run lint
```

**Ожидаемый результат:**
- ✅ 0 критических ошибок (errors)
- ⚠️ Warnings допустимы (но желательно минимизировать)

### Все проверки

```bash
pnpm run build:all  # Type-check + Lint + Build
```

---

## 🎯 Roadmap тестирования

### Phase 1: Фундамент (✅ Завершено)

- [x] `tree-operations.test.ts` - 46 тестов
- [x] Базовые E2E тесты
- [ ] `app-store.test.ts` - тесты store (в разработке)
- [ ] `sanitize.test.ts` - тесты безопасности (в разработке)

### Phase 2: Content Blocks (⏳ Планируется)

- [ ] `text-block.test.ts` - тесты текстового блока
- [ ] `code-block.test.ts` - тесты блока кода
- [ ] `section-block.test.ts` - тесты секции
- [ ] `image-block.test.ts` - тесты изображения

### Phase 3: UI компоненты (⏳ Планируется)

- [ ] `toolbar.test.ts` - тесты панели инструментов
- [ ] `property-palette.test.ts` - тесты палитры свойств
- [ ] `context-menu.test.ts` - тесты контекстного меню

---

## 💡 Best Practices

### 1. Структура теста

```typescript
describe('tree-operations', () => {
  describe('findBlockById', () => {
    it('should find root level block', () => {
      // Arrange - подготовка данных
      const blocks = createTestTree();
      
      // Act - выполнение действия
      const result = findBlockById('1', blocks);
      
      // Assert - проверка результата
      expect(result).toBeDefined();
      expect(result?.id).toBe('1');
    });
  });
});
```

### 2. Именование тестов

```typescript
// ✅ Хорошо - описательные имена
it('should find block by id in nested tree');
it('should return null for non-existent block');
it('should handle empty tree gracefully');

// ❌ Плохо - неясные имена
it('test 1');
it('works');
it('findBlock');
```

### 3. Тестовые данные

```typescript
// ✅ Хорошо - переиспользуемые фабрики
function createTestTree(): DocumentBlock[] {
  return [
    { id: '1', type: 'section', content: 'Section', parentId: null },
    // ...
  ];
}

// ❌ Плохо - дублирование данных
it('test 1', () => {
  const blocks = [{ id: '1', ... }]; // Дубликат
});
```

### 4. Edge cases

```typescript
// Всегда тестируйте граничные случаи
it('should handle empty array', () => {
  expect(findBlockById('1', [])).toBeNull();
});

it('should handle null parentId', () => {
  const block = { id: '1', type: 'text', content: 'Test', parentId: null };
  expect(block.parentId).toBeNull();
});

it('should handle deeply nested structure', () => {
  const deepTree = createDeepTree(10); // 10 уровней вложенности
  expect(getTreeDepth(deepTree)).toBe(10);
});
```

---

## 🐛 Отладка тестов

### Проблемы с импортами

**Симптом:** `Cannot find module` или `Module not found`

**Решение:**
1. Проверьте пути импорта (`./src/...`)
2. Убедитесь что файлы имеют расширение `.js` в импортах
3. Проверьте `tsconfig.json` - включены ли тестовые файлы

### Проблемы с MobX реактивностью

**Симптом:** Изменения в store не отражаются в тестах

**Решение:**
```typescript
import { configure } from 'mobx';

// В setup файле
configure({ enforceActions: 'never' }); // Для тестов
```

### Медленные тесты

**Симптом:** Тесты выполняются > 5 секунд

**Решение:**
1. Используйте `beforeEach` для переиспользования данных
2. Избегайте реальных DOM операций (используйте jsdom)
3. Мокируйте тяжелые зависимости (Monaco Editor, D3)

---

## 📝 Чек-лист перед коммитом

- [ ] Все тесты проходят (`pnpm run test`)
- [ ] TypeScript компилируется (`pnpm run type-check`)
- [ ] ESLint не показывает ошибок (`pnpm run lint`)
- [ ] Покрытие кода > 80% для новых модулей
- [ ] Новые функции покрыты тестами
- [ ] Edge cases протестированы
- [ ] Документация обновлена (если нужно)

---

## 🔗 Полезные ссылки

- [Vitest документация](https://vitest.dev/)
- [Testing Library](https://testing-library.com/)
- [MobX тестирование](https://mobx.js.org/testing.html)
- [Web Components тестирование](https://open-wc.org/docs/testing/testing-package/)
- [Playwright E2E](https://playwright.dev/)

---

## 🚨 Важные замечания

1. **Тесты = документация**

   - Тесты показывают как использовать API
   - Имена тестов описывают поведение
   - Примеры в тестах - лучшая документация

2. **Тесты создаются вместе с кодом**

   - Не откладывайте тестирование "на потом"
   - TDD подход: тест → код → рефакторинг
   - Каждая функция должна иметь тест

3. **Тесты должны быть быстрыми**

   - Unit тесты: < 100ms каждый
   - Интеграционные: < 1s каждый
   - E2E тесты: < 5s каждый

4. **Покрытие не равно качеству**

   - 100% покрытие не гарантирует отсутствие багов
   - Важнее тестировать правильные сценарии
   - Edge cases важнее чем happy path

---

**Версия:** 1.0  
**Последнее обновление:** 2024-11-13  
**Статус:** Phase 1 завершена, Phase 2 в разработке

