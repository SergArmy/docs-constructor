# 📋 **ТРЕБОВАНИЯ К ПРОЕКТУ docs-constructor**

## 🎯 Стратегические цели

### Миссия проекта

Создать универсальную, расширяемую платформу для создания технической документации с единой системой компонентов, поддерживающую весь жизненный цикл документа - от проектирования до просмотра.

### Целевая аудитория

- Технические писатели - основная аудитория
- Разработчики - документация API и кода
- Архитекторы - диаграммы и решения
- Аналитики - ТЗ и спецификации
- Product менеджеры - продуктовая документация
- Команды поддержки - базы знаний

# 🏗️ АРХИТЕКТУРНЫЕ ТРЕБОВАНИЯ

## 1. Единая система компонентов

- ARCH-001: Все элементы системы строятся на основе Shoelace UI компонентов
- ARCH-002: Разделение на:
  - UI Layer: Shoelace компоненты (кнопки, инпуты, иконки, тултипы)
  - Custom UI: PropertyPalette, ContextMenu, Toolbar (специфичные для проекта)
  - Content Blocks: Text, Code, Section, Image, Table, Quote, Comparison, Diagram
- ARCH-003: Компоненты должны быть независимыми и переиспользуемыми
- ARCH-004: Использование Shoelace Icon для всех иконок (единая система)

## 2. Иерархическая модель данных

- ARCH-005: Древовидная структура документа с неограниченной вложенностью
- ARCH-006: Каждый блок может содержать дочерние блоки через свойство `children`
- ARCH-007: Поддержка перемещения целых ветвей между узлами
- ARCH-008: Рекурсивная обработка дерева блоков для рендеринга и экспорта
- ARCH-009: Максимальный размер: 500 узлов (с учетом вложенности)

**Структура данных:**

```typescript
interface DocumentBlock {
  id: string;
  type: BlockType;
  content: string;
  children?: DocumentBlock[]; // Рекурсивная вложенность
  parentId?: string | null;
  order?: number; // Порядок среди siblings
  metadata?: Record<string, unknown>;
}
```

## 3. Состояния приложения

- ARCH-010: Три режима работы:
  - Construction (Конструирование): создание шаблонов, блоков
  - Editing (Редактирование): наполнение контентом
  - Viewing (Просмотр): только чтение
- ARCH-011: Возможность переключения между режимами
- ARCH-012: Визуальное отличие режимов в UI

# 🎨 ДИЗАЙН-СИСТЕМА И UI КОМПОНЕНТЫ

## 1. Базовая UI библиотека (Shoelace)

- DS-001: Использование Shoelace 2.x как основы UI

  - Все базовые компоненты из Shoelace
  - Настройка через CSS переменные
  - Интеграция с темной/светлой темой

- DS-002: Shoelace компоненты для использования:
  - `<sl-button>` - все типы кнопок
  - `<sl-input>`, `<sl-select>`, `<sl-checkbox>` - формы
  - `<sl-icon>` - иконки (библиотека: default, lucide, или custom)
  - `<sl-tooltip>` - подсказки
  - `<sl-menu>`, `<sl-menu-item>` - меню
  - `<sl-dialog>`, `<sl-drawer>` - модальные окна
  - `<sl-details>` - collapsible секции

## 2. Кастомные UI компоненты (MVP)

- DS-003: Property Palette Component

  - Построена из Shoelace примитивов (sl-button, sl-input, etc.)
  - Редактирование атрибутов и стилей элементов
  - Динамическое отображение любых свойств
  - Группировка свойств по категориям

- DS-004: Context Menu Component

  - Расширение `<sl-menu>` для контекстного меню
  - Поддержка горячих клавиш и клавиатурной навигации
  - Многоуровневое меню с подменю
  - Интеграция с системой команд

- DS-005: Toolbar Component
  - Горизонтальная панель инструментов
  - Группировка команд по категориям
  - Адаптивность (collapse в меню на малых экранах)
  - Интеграция с горячими клавишами

## 3. Стилизация

- DS-006: Tailwind CSS для кастомных компонентов
- DS-007: CSS переменные Shoelace для цветов, типографики, отступов
- DS-008: Темная/светлая тема через Shoelace theme system
- DS-009: Кастомизация через `globals.css`:
  ```css
  :root {
    --sl-color-primary-600: #your-brand-color;
    --sl-border-radius-medium: 8px;
    /* переопределение Shoelace переменных */
  }
  ```

# 📄 БЛОКИ КОНТЕНТА (MVP)

## 1. Базовые блоки

- BLOCK-001: Text Block

  - Поддержка Markdown (marked.js)
  - WYSIWYG редактирование (Quill или TipTap)
  - Интеграция с Property Palette для стилей
  - Поддержка вложенных блоков

- BLOCK-002: Code Block

  - Подсветка синтаксиса через Monaco Editor
  - Web Workers для парсинга (производительность)
  - Выбор языка программирования (50+ языков)
  - Номера строк, темы оформления, копирование кода

- BLOCK-003: Section Block

  - Заголовки H1-H6
  - Может содержать другие блоки в `children`
  - Collapsible секции (через sl-details)
  - Якорные ссылки для навигации

- BLOCK-004: Image Block
  - Загрузка и отображение изображений
  - Подпись, альтернативный текст
  - Настройка размеров и выравнивания
  - Lazy loading для оптимизации

## 2. Расширенные блоки (Post-MVP)

- BLOCK-005: Table Block (через custom Web Component)
- BLOCK-006: Quote Block
- BLOCK-007: Comparison Block (два столбца для сравнения)
- BLOCK-008: Diagram Block (D3.js или Mermaid)

# 🔧 ФУНКЦИОНАЛЬНЫЕ ТРЕБОВАНИЯ

## 1. Управление документами

- FUNC-001: Создание нового документа (дерева блоков)
- FUNC-002: Экспорт в JSON (основной формат сериализации)
- FUNC-003: Импорт из JSON с валидацией структуры
- FUNC-004: Экспорт в Markdown (рекурсивная обработка вложенности)
- FUNC-005: Экспорт в HTML (self-contained с inline стилями)
- FUNC-006: Автосохранение в LocalStorage (MVP), backend в будущем

## 2. Работа с блоками

- FUNC-007: Добавление блоков:

  - Из Toolbar (клик на тип блока)
  - Кнопкой "+" между блоками и в конце
  - Через контекстное меню (правый клик)
  - Горячими клавишами (Cmd+Opt+1 для текста, etc.)

- FUNC-008: Управление блоками:

  - Удаление (кнопка "×" или Del)
  - Перемещение (кнопки вверх/вниз или Drag & Drop)
  - Drag & Drop с визуальной индикацией drop-zone
  - Перемещение целых ветвей с children

- FUNC-009: Редактирование:
  - In-place редактирование (как Notion)
  - Property Palette для расширенных настроек
  - Slash-команды для быстрого добавления блоков (/)

## 3. Интерфейс

- FUNC-010: Toolbar:

  - Кнопки добавления блоков (с иконками)
  - Инструменты форматирования
  - Переключение режимов (Construction/Editing/Viewing)
  - Экспорт/импорт документа

- FUNC-011: Горячие клавиши (через библиотеку hotkeys-js):

  - Cmd/Ctrl+S - сохранить
  - Cmd/Ctrl+Z - отменить
  - Cmd/Ctrl+Shift+Z - повторить
  - Cmd/Ctrl+C/V - копировать/вставить
  - Cmd/Ctrl+D - дублировать
  - Cmd/Ctrl+/ - показать справку по клавишам
  - Del/Backspace - удалить выбранный блок

- FUNC-012: Навигация:
  - Breadcrumbs для вложенных блоков
  - Outline view (дерево блоков)
  - Быстрый поиск по содержимому (Cmd/Ctrl+F)

# ⚙️ ТЕХНИЧЕСКИЕ ТРЕБОВАНИЯ

## 1. Технологический стек

- TECH-001: Web Components (Lit 3.x) - основная технология
- TECH-002: TypeScript 5.x - строгий режим
- TECH-003: MobX 6.x - управление состоянием
- TECH-004: Vite 6.x - сборка и dev server
- TECH-005: Shoelace 2.x - UI компоненты
- TECH-006: Tailwind CSS 3.x - утилитарная стилизация
- TECH-007: Monaco Editor - редактирование кода
- TECH-008: D3.js или Mermaid - диаграммы (Post-MVP)
- TECH-009: hotkeys-js - управление горячими клавишами
- TECH-010: marked.js - парсинг Markdown
- TECH-011: DOMPurify - sanitization HTML (безопасность)

## 2. Производительность

- PERF-001: Поддержка до 500 узлов в документе
- PERF-002: Время отклика UI < 100ms для операций
- PERF-003: Первоначальная загрузка < 3 секунд
- PERF-004: Bundle size < 200KB (gzip, без Monaco Editor)
- PERF-005: Virtual scrolling для документов >100 блоков
- PERF-006: Lazy loading Monaco Editor (только при создании code block)
- PERF-007: Code splitting для тяжелых зависимостей (Monaco, D3)

## 3. Безопасность

- SEC-001: Sanitization HTML контента через DOMPurify (ОБЯЗАТЕЛЬНО в MVP!)
- SEC-002: Валидация загружаемых файлов (тип, размер)
- SEC-003: Content Security Policy (CSP) headers
- SEC-004: Escape пользовательского ввода в Markdown
- SEC-005: Защита от XSS в custom HTML блоках

## 4. Обработка ошибок

- ERROR-001: Error boundaries для каждого блока
- ERROR-002: Graceful degradation при ошибках рендеринга
- ERROR-003: Логирование ошибок (console.error в dev, Sentry в prod)
- ERROR-004: User-friendly сообщения об ошибках (через sl-alert)
- ERROR-005: Восстановление состояния из LocalStorage при краше

## 5. Accessibility

- A11Y-001: Все интерактивные элементы доступны с клавиатуры
- A11Y-002: Правильная иерархия заголовков (h1-h6)
- A11Y-003: ARIA атрибуты для кастомных компонентов
- A11Y-004: Поддержка screen readers
- A11Y-005: Контрастность текста соответствует WCAG 2.1 AA

# 📚 ДОКУМЕНТАЦИЯ И ТЕСТИРОВАНИЕ

## 1. Документация компонентов

- DOC-001: Storybook для всех компонентов
- DOC-002: Stories покрывают все варианты использования:
  - Базовые примеры (default story)
  - Все комбинации props
  - Интерактивный playground (Controls addon)
  - Accessibility тесты (a11y addon)
- DOC-003: JSDoc комментарии для всех публичных API
- DOC-004: Custom Elements Manifest для автодокументации
- DOC-005: README.md в каждой папке с компонентами

## 2. Тестирование

- TEST-001: Unit тесты (Vitest) - покрытие 80%+
- TEST-002: E2E тесты (Playwright) для критических user flows:
  - Создание документа с разными блоками
  - Drag & Drop блоков
  - Экспорт/импорт документа
  - Переключение режимов
- TEST-003: Visual regression тесты (Chromatic + Storybook)
- TEST-004: Performance тесты (50 блоков, 500 блоков)
- TEST-005: Accessibility тесты в Storybook (addon-a11y)

# 🗓 РЕАЛИСТИЧНЫЙ ПЛАН РАЗРАБОТКИ

## MVP (4.5 месяца)

### Phase 1 (1.5 месяца): Фундамент

- [ ] Древовидная структура данных (DocumentBlock с children)
- [ ] Обновление MobX store под древовидную модель
- [ ] Рекурсивный рендеринг блоков
- [ ] Настройка Shoelace (темы, CSS переменные)
- [ ] Базовая интеграция Shoelace компонентов
- [ ] Storybook конфигурация и первые stories
- [ ] Unit тесты для store (80% coverage)

### Phase 2 (1.5 месяца): Блоки контента

- [ ] Text Block с Markdown (marked.js + DOMPurify)
- [ ] Code Block с Monaco Editor (lazy loading)
- [ ] Section Block (с collapsible через sl-details)
- [ ] Image Block (загрузка + preview)
- [ ] Рекурсивный рендеринг вложенных блоков
- [ ] Property Palette (базовая версия)
- [ ] Stories для всех блоков в Storybook
- [ ] E2E тесты для создания блоков

### Phase 3 (1.5 месяца): Редактор и UI

- [ ] Toolbar компонент (на Shoelace)
- [ ] Context Menu компонент
- [ ] Drag & Drop блоков (библиотека: @dnd-kit/core)
- [ ] Горячие клавиши (hotkeys-js)
- [ ] Outline view (дерево блоков)
- [ ] Экспорт/импорт JSON
- [ ] Экспорт Markdown и HTML
- [ ] Автосохранение в LocalStorage
- [ ] E2E тесты для всех user flows
- [ ] Performance тесты (500 блоков)

## Post-MVP (3+ месяца)

### Phase 4: Расширенные блоки (1 месяц)

- [ ] Table Block
- [ ] Quote Block
- [ ] Comparison Block
- [ ] Diagram Block (Mermaid)

### Phase 5: Продвинутые функции (1 месяц)

- [ ] Шаблоны документов
- [ ] WYSIWYG редактор для Text Block (Quill/TipTap)
- [ ] Поиск по документу
- [ ] История изменений (undo/redo stack)
- [ ] Экспорт PDF (через print styles)

### Phase 6: Интеграции и командная работа (1+ месяцев)

- [ ] Backend для автосохранения
- [ ] Real-time collaboration (WebSockets)
- [ ] Интеграция с GitHub/GitLab
- [ ] AI-помощник для генерации контента
- [ ] API для расширений и плагинов

# 🎯 КРИТЕРИИ ПРИНЯТИЯ MVP

## Функциональные

- ✅ Можно создать документ с вложенными блоками (text, code, section, image)
- ✅ Drag & Drop добавление и перемещение блоков работает
- ✅ Property Palette редактирует свойства любого блока
- ✅ Экспорт/импорт JSON работает корректно (включая древовидную структуру)
- ✅ Экспорт в Markdown и HTML обрабатывает вложенность
- ✅ Context Menu и Toolbar функционируют
- ✅ Горячие клавиши работают для всех операций
- ✅ Автосохранение в LocalStorage предотвращает потерю данных

## Технические

- ✅ Zero errors в TypeScript компиляции
- ✅ ESLint проходит без ошибок
- ✅ Unit тесты покрывают 80%+ критической логики
- ✅ E2E тесты покрывают основные user flows
- ✅ Bundle size < 200KB (gzip, без Monaco)
- ✅ Первая загрузка < 3 секунд
- ✅ Производительность соответствует требованиям (500 узлов)
- ✅ Storybook stories для всех компонентов

## Безопасность

- ✅ HTML sanitization через DOMPurify работает
- ✅ XSS уязвимости отсутствуют (проверено security audit)
- ✅ Загрузка файлов валидируется

## Пользовательские

- ✅ Time-to-first-document < 5 минут для нового пользователя
- ✅ Интуитивный интерфейс без необходимости читать документацию
- ✅ Accessibility проверка пройдена (WCAG 2.1 AA)

# 💡 ОСОБЫЕ ЗАМЕЧАНИЯ

## По интеграции Shoelace

**Кастомизация тем:**

```css
/* globals.css */
:root {
  --sl-color-primary-600: #3b82f6;
  --sl-color-primary-500: #60a5fa;
  --sl-border-radius-medium: 8px;
  --sl-font-sans: "Inter", system-ui, sans-serif;
}

[data-theme="dark"] {
  --sl-color-neutral-0: #1e293b;
  --sl-color-neutral-1000: #f1f5f9;
}
```

**Регистрация иконок:**

```typescript
import { registerIconLibrary } from "@shoelace-style/shoelace";

registerIconLibrary("custom", {
  resolver: (name) => `/icons/${name}.svg`,
});
```

## По древовидной структуре

**Рекурсивный рендеринг:**

```typescript
render() {
  return html`
    <div class="block" data-block-id="${this.block.id}">
      ${this.renderBlockContent(this.block)}
      ${this.block.children?.map(child => html`
        <docs-block .block="${child}"></docs-block>
      `)}
    </div>
  `;
}
```

**Операции с деревом:**

- Добавление: найти родителя, добавить в `children`
- Удаление: рекурсивно удалить с потомками
- Перемещение: изменить `parentId` и `order`
- Поиск: DFS/BFS traversal

## По производительности

- Virtual DOM от Lit обеспечит хорошую производительность
- При проблемах с 500+ узлов - добавить virtual scrolling (lit-virtualizer)
- MobX оптимизирует перерисовки (только измененные блоки)
- Code splitting для Monaco, D3 через dynamic import

## По экспорту в Markdown

Для обработки вложенности:

- Секции → заголовки с увеличением уровня
- Вложенные блоки → отступы (2/4 пробела) или blockquote
- Специальные комментарии для сложных структур:

  ```markdown
  ## Section Title

  Content...

  > <!-- nested-section -->
  >
  > ### Nested Section
  >
  > Nested content...
  ```

## По расширяемости

Архитектура позволяет:

- Легко добавлять новые типы блоков (extends DocumentBlock)
- Создавать плагины через event system
- Интегрировать с внешними системами (GitHub, Google Docs)
- Кастомизировать через CSS переменные без форка

---

**Версия ТЗ:** 2.0  
**Последнее обновление:** 2024-11-13
