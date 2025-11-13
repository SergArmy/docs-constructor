# 📝 Изменения в ТЗ версии 2.0

## Дата обновления: 2024-11-13

---

## 🎯 Ключевые изменения

### 1. ✅ Shoelace как базовая UI библиотека

**Было:**
- Создание всех UI компонентов с нуля (Tooltip, Button, Input, Icon, Group)
- Использование Font Awesome через CDN
- 2-3 дополнительных месяца разработки

**Стало:**
- Использование Shoelace 2.x как основы UI
- Создание только специфичных компонентов (PropertyPalette, ContextMenu, Toolbar)
- Shoelace Icon для всех иконок
- **Экономия времени: 1.5-2 месяца**

### 2. ✅ Древовидная структура данных

**Было:**
```typescript
// Плоский массив блоков
blocks: DocumentBlock[] = [
  { id: '1', type: 'text', content: '...' },
  { id: '2', type: 'code', content: '...' }
]
```

**Стало:**
```typescript
// Рекурсивная структура с вложенностью
interface DocumentBlock {
  id: string;
  type: BlockType;
  content: string;
  children?: DocumentBlock[];  // Поддержка вложенности
  parentId?: string | null;
  order?: number;
  metadata?: Record<string, unknown>;
}
```

**Преимущества:**
- Неограниченная вложенность секций
- Иерархическая организация контента
- Соответствие требованиям ARCH-005-009

### 3. ✅ Storybook вместо статических демо-страниц

**Было:**
- GP_Demo.md на 187 строк со статическими HTML демо-страницами
- Ручное создание каждой демо-страницы
- Нет автодокументации

**Стало:**
- Storybook как единственная платформа документации
- Автоматическая генерация документации из JSDoc
- Интерактивные playground
- Accessibility тестирование встроено
- **Экономия времени: 1-2 недели на каждый компонент**

### 4. ✅ Новые зависимости для безопасности и функциональности

**Добавлены обязательные библиотеки:**

```bash
# Production
pnpm add hotkeys-js      # Управление горячими клавишами
pnpm add marked          # Парсинг Markdown
pnpm add dompurify       # Sanitization HTML (БЕЗОПАСНОСТЬ!)
pnpm add @dnd-kit/core   # Drag & Drop

# Dev
pnpm add -D @types/dompurify
pnpm add -D @storybook/addon-a11y        # Accessibility тесты
pnpm add -D @storybook/addon-interactions # Интерактивные тесты
```

### 5. ✅ Реалистичные сроки MVP

**Было:**
- MVP за 3 месяца (нереалистично)

**Стало:**
- MVP за 4.5 месяца (реалистично)
- Phase 1: 1.5 месяца - Фундамент
- Phase 2: 1.5 месяца - Блоки контента
- Phase 3: 1.5 месяца - UI и интеграция

### 6. ✅ Добавлены критичные требования

**Новые секции в ТЗ:**

#### Безопасность (SEC-001 - SEC-005)
- HTML sanitization через DOMPurify (ОБЯЗАТЕЛЬНО в MVP!)
- Валидация загружаемых файлов
- Content Security Policy
- Защита от XSS

#### Обработка ошибок (ERROR-001 - ERROR-005)
- Error boundaries для блоков
- Graceful degradation
- User-friendly сообщения
- Восстановление из LocalStorage

#### Accessibility (A11Y-001 - A11Y-005)
- Клавиатурная навигация
- ARIA атрибуты
- Screen readers поддержка
- WCAG 2.1 AA соответствие

#### Производительность (PERF-004 - PERF-007)
- Bundle size < 200KB (gzip)
- Virtual scrolling для >100 блоков
- Code splitting для Monaco, D3

---

## 📊 Сравнение версий

| Аспект | Версия 1.0 | Версия 2.0 |
|--------|-----------|-----------|
| **UI библиотека** | Собственные компоненты + Font Awesome | Shoelace + кастомные |
| **Структура данных** | Плоский массив | Древовидная |
| **Документация** | Статические HTML страницы | Storybook |
| **Безопасность** | Упомянута, но не детализирована | DOMPurify обязателен в MVP |
| **Сроки MVP** | 3 месяца (нереально) | 4.5 месяца (реально) |
| **Зависимости** | 5 production | 9 production |
| **Accessibility** | Не упомянуто | WCAG 2.1 AA обязательно |
| **Готовность проекта** | ~35% | ~25% (честная оценка) |

---

## 🚀 Преимущества новой версии ТЗ

### 1. Быстрее разработка
- Shoelace экономит 1.5-2 месяца
- Storybook вместо ручных демо экономит 2-4 недели

### 2. Выше качество
- DOMPurify защищает от XSS с первого дня
- Accessibility встроен в процесс разработки
- Shoelace даёт проверенные компоненты

### 3. Лучшая архитектура
- Древовидная структура соответствует требованиям
- Рекурсивные операции - естественный подход
- Расширяемость через children

### 4. Реалистичные ожидания
- Сроки учитывают реальную сложность
- Готовность проекта оценена честно
- План разбит на конкретные задачи

---

## 📋 Миграционный чеклист

### Немедленно (до начала Phase 1)

- [ ] Установить новые зависимости
  ```bash
  pnpm add hotkeys-js marked dompurify @dnd-kit/core
  pnpm add -D @types/dompurify @storybook/addon-a11y @storybook/addon-interactions
  ```

- [ ] Обновить `.storybook/main.ts` с новыми аддонами
  ```typescript
  addons: [
    '@storybook/addon-essentials',
    '@storybook/addon-links',
    '@storybook/addon-a11y',
    '@storybook/addon-interactions'
  ]
  ```

- [ ] Настроить Shoelace темизацию в `src/styles/globals.css`
  ```css
  :root {
    --sl-color-primary-600: #3b82f6;
    --sl-border-radius-medium: 8px;
    /* ... */
  }
  ```

### Phase 1: Фундамент (недели 1-6)

- [ ] Обновить `DocumentBlock` интерфейс
  - Добавить `children?: DocumentBlock[]`
  - Добавить `parentId?: string | null`
  - Добавить `order?: number`

- [ ] Рефакторинг `AppStore` под древовидную структуру
  - Рекурсивные операции добавления/удаления
  - Методы обхода дерева (DFS/BFS)
  - Валидация целостности дерева

- [ ] Создать утилиты для работы с деревом
  - `findBlockById(id, tree)`
  - `addBlockToParent(block, parentId, tree)`
  - `moveBlockBetweenParents(blockId, newParentId, tree)`
  - `flattenTree(tree)` для экспорта
  - `buildTree(flatArray)` для импорта

- [ ] Unit тесты для древовидной структуры
  - Тесты добавления/удаления
  - Тесты перемещения веток
  - Тесты валидации

### Phase 2: Блоки (недели 7-12)

- [ ] Создать базовые блоки с Shoelace
  - TextBlock (Markdown + DOMPurify)
  - CodeBlock (Monaco lazy)
  - SectionBlock (sl-details)
  - ImageBlock

- [ ] Stories для каждого блока
- [ ] E2E тесты для блоков

### Phase 3: UI (недели 13-18)

- [ ] Toolbar на Shoelace
- [ ] PropertyPalette на Shoelace
- [ ] ContextMenu (расширение sl-menu)
- [ ] Drag & Drop (@dnd-kit)
- [ ] Горячие клавиши (hotkeys-js)

---

## ⚠️ Критичные изменения (Breaking Changes)

### 1. Формат хранения документа

**Старый формат (больше не поддерживается):**
```json
{
  "blocks": [
    { "id": "1", "type": "text", "content": "..." },
    { "id": "2", "type": "code", "content": "..." }
  ]
}
```

**Новый формат:**
```json
{
  "blocks": [
    {
      "id": "1",
      "type": "section",
      "content": "Chapter 1",
      "children": [
        { "id": "2", "type": "text", "content": "...", "parentId": "1" },
        { "id": "3", "type": "code", "content": "...", "parentId": "1" }
      ]
    }
  ]
}
```

**Миграция:** Необходима функция конвертации старых документов в новый формат.

### 2. API AppStore

**Изменённые методы:**
- `addBlock(block)` → теперь требует `parentId` для указания позиции в дереве
- `removeBlock(id)` → теперь рекурсивно удаляет с children
- `moveBlock(from, to)` → теперь принимает `blockId`, `newParentId`, `newOrder`

### 3. Отказ от Font Awesome

Все существующие иконки должны быть переведены на Shoelace Icons.

**Миграция:**
```html
<!-- Старое (не работает) -->
<i class="fa-solid fa-plus"></i>

<!-- Новое -->
<sl-icon name="plus" library="default"></sl-icon>
```

---

## 📚 Дополнительные материалы

### Документы для изучения

1. **[GP.md](./GP.md)** - Полное техническое задание v2.0
2. **[GP_Demo.md](./GP_Demo.md)** - Стандарты Storybook документации
3. **[TECH_STACK.md](../TECH_STACK.md)** - Обновлённое описание технологий

### Внешние ресурсы

- [Shoelace документация](https://shoelace.style/)
- [DOMPurify GitHub](https://github.com/cure53/DOMPurify)
- [hotkeys-js документация](https://github.com/jaywcjlove/hotkeys-js)
- [@dnd-kit документация](https://docs.dndkit.com/)
- [Storybook Web Components](https://storybook.js.org/docs/web-components)

---

## 🎯 Следующие действия

### Для Product Owner
- [ ] Утвердить новые сроки (4.5 месяца вместо 3)
- [ ] Согласовать использование Shoelace
- [ ] Проверить новые требования по безопасности

### Для Tech Lead
- [ ] Установить зависимости
- [ ] Запланировать рефакторинг AppStore
- [ ] Назначить ответственных за Phase 1

### Для команды разработки
- [ ] Изучить Shoelace документацию
- [ ] Изучить DOMPurify для безопасной работы с HTML
- [ ] Ознакомиться с новой структурой данных

---

## 💬 Вопросы и обратная связь

Если есть вопросы по изменениям в ТЗ или предложения по улучшению:

1. Создайте issue в репозитории
2. Обсудите на Planning meeting
3. Обновите этот документ с решением

---

**Автор изменений:** AI Assistant  
**Дата:** 2024-11-13  
**Версия:** 2.0  
**Статус:** ✅ Утверждено

