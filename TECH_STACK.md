# Технологический стек и состояние проекта

## 📋 Общая информация

**Название проекта:** docs-constructor  
**Версия:** 1.0.0  
**Тип проекта:** Web Components библиотека для конструктора документации  
**Package Manager:** pnpm  
**Язык:** TypeScript (ES2022)

---

## 🏗️ Архитектура

### Парадигма

- **Web Components** (Custom Elements)
- **Компонентно-ориентированная архитектура**
- **Reactive State Management** (MobX)
- **Древовидная структура данных** (рекурсивные блоки)
- **Shoelace UI Foundation** (базовая UI библиотека)
- **Микрофронтенд-готовность**

### Паттерны

- **Observer Pattern** (MobX reactions)
- **Component Composition**
- **Composite Pattern** (древовидная структура блоков)
- **Lazy Loading** (Monaco Editor)
- **Type Guards** для безопасной работы с типами
- **Sanitization Pattern** (DOMPurify для безопасности)

---

## 🛠️ Технологический стек

### Core Framework

| Технология     | Версия | Назначение                   |
| -------------- | ------ | ---------------------------- |
| **Lit**        | 3.3.1  | Фреймворк для Web Components |
| **TypeScript** | 5.9.3  | Типизированный JavaScript    |
| **Vite**       | 6.4.1  | Сборщик и dev-сервер         |

### State Management

| Технология | Версия | Назначение                       |
| ---------- | ------ | -------------------------------- |
| **MobX**   | 6.15.0 | Реактивное управление состоянием |

### UI & Стилизация

| Технология                   | Версия  | Назначение                                     |
| ---------------------------- | ------- | ---------------------------------------------- |
| **@shoelace-style/shoelace** | 2.20.1  | Базовая UI библиотека (кнопки, инпуты, иконки) |
| **Tailwind CSS**             | 3.4.18  | Utility-first CSS для кастомных компонентов    |
| **PostCSS**                  | 8.5.6   | Обработка CSS                                  |
| **Autoprefixer**             | 10.4.22 | Автоматические префиксы                        |

### Редакторы и визуализация

| Технология        | Версия | Назначение                      |
| ----------------- | ------ | ------------------------------- |
| **Monaco Editor** | 0.54.0 | Редактор кода (VS Code engine)  |
| **D3.js**         | 7.9.0  | Визуализация данных и диаграммы |

### Функциональные библиотеки

| Технология        | Версия      | Назначение                       |
| ----------------- | ----------- | -------------------------------- |
| **hotkeys-js**    | Планируется | Управление горячими клавишами    |
| **marked**        | Планируется | Парсинг Markdown                 |
| **DOMPurify**     | Планируется | Sanitization HTML (безопасность) |
| **@dnd-kit/core** | Планируется | Drag & Drop функциональность     |

### Тестирование

| Технология              | Версия | Назначение                              |
| ----------------------- | ------ | --------------------------------------- |
| **Vitest**              | 4.0.8  | Unit тесты (интеграция с Vite)          |
| **Playwright**          | 1.56.1 | E2E тестирование                        |
| **@open-wc/testing**    | 4.0.0  | Утилиты для тестирования Web Components |
| **@vitest/coverage-v8** | 4.0.8  | Покрытие кода тестами                   |

### Документация и разработка

| Технология                             | Версия | Назначение                          |
| -------------------------------------- | ------ | ----------------------------------- |
| **Storybook**                          | 8.6.14 | Документация и изоляция компонентов |
| **@custom-elements-manifest/analyzer** | 0.11.0 | Анализ Web Components               |

### Code Quality

| Технология             | Версия  | Назначение                    |
| ---------------------- | ------- | ----------------------------- |
| **ESLint**             | 9.39.1  | Линтинг кода                  |
| **eslint-config-love** | 133.0.0 | Конфигурация ESLint           |
| **@typescript-eslint** | 8.46.4  | TypeScript правила для ESLint |

---

## 📁 Структура проекта

```
docs-constructor/
├── .storybook/              # Конфигурация Storybook
│   ├── main.ts
│   └── preview.ts
├── src/
│   ├── components/          # Компоненты
│   │   ├── blocks/          # Блоки документа (пусто - в разработке)
│   │   ├── ui/              # UI компоненты (пусто - в разработке)
│   │   └── index.ts
│   ├── stores/              # State management
│   │   ├── app-store.ts     # ✅ Основной store (MobX)
│   │   └── index.ts
│   ├── styles/              # Стили
│   │   ├── globals.css      # ✅ Глобальные стили
│   │   └── index.ts
│   ├── stories/             # Storybook stories
│   │   └── DocsConstructor.stories.ts
│   ├── types/               # TypeScript типы (пусто)
│   ├── utils/               # Утилиты
│   │   └── monaco-loader.ts # ✅ Ленивая загрузка Monaco
│   ├── docs-constructor.ts  # ✅ Главный компонент
│   ├── docs-constructor.test.ts # ✅ Unit тесты
│   └── index.ts             # Точка входа
├── tests/
│   ├── e2e/                 # E2E тесты
│   │   └── docs-constructor.spec.ts
│   └── unit/                # Unit тесты (пусто)
├── vitest.config.ts         # ✅ Конфигурация Vitest
├── playwright.config.ts     # ✅ Конфигурация Playwright
├── vite.config.ts           # ✅ Конфигурация Vite
├── tsconfig.json            # ✅ Конфигурация TypeScript
├── eslint.config.js         # ✅ Конфигурация ESLint (flat config)
└── package.json
```

---

## ⚙️ Конфигурации

### TypeScript (`tsconfig.json`)

- **Target:** ES2022
- **Module:** ESNext
- **Module Resolution:** bundler (для Vite)
- **Strict Mode:** ✅ Включен
- **Дополнительные проверки:**
  - `noUncheckedIndexedAccess: true`
  - `exactOptionalPropertyTypes: true`
  - `experimentalDecorators: true` (для Lit декораторов)

### Vite (`vite.config.ts`)

- **Build Target:** esnext
- **Minify:** esbuild
- **CSS Code Split:** ✅ Включен
- **Output Formats:** ES modules + UMD
- **Code Splitting:**
  - `monaco` chunk (Monaco Editor)
  - `d3` chunk (D3.js)
  - `ui` chunk (Shoelace)

### ESLint (`eslint.config.js`)

- **Формат:** Flat Config (ESLint 9)
- **Конфигурация:** eslint-config-love
- **TypeScript:** Полная поддержка
- **Правила:** Настроены для современного проекта

### Vitest (`vitest.config.ts`)

- **Environment:** jsdom
- **Coverage:** v8 provider
- **Setup:** vitest.setup.ts
- **Globals:** Включены

### Playwright (`playwright.config.ts`)

- **Test Directory:** `./tests/e2e`
- **Base URL:** `http://localhost:3000`
- **Browser:** Chromium
- **Web Server:** Автозапуск dev сервера

### Storybook (`.storybook/main.ts`)

- **Framework:** @storybook/web-components-vite
- **Addons:** essentials, links
- **Auto Docs:** Включен

---

## 📦 Зависимости

### Production Dependencies (9)

1. **lit** - Web Components фреймворк
2. **mobx** - State management
3. **@shoelace-style/shoelace** - Базовая UI библиотека
4. **monaco-editor** - Редактор кода
5. **d3** - Визуализация данных
6. **hotkeys-js** - Горячие клавиши (планируется)
7. **marked** - Парсинг Markdown (планируется)
8. **dompurify** - Sanitization HTML (планируется)
9. **@dnd-kit/core** - Drag & Drop (планируется)

### Dev Dependencies (20+)

- **Сборка:** Vite, TypeScript
- **Тестирование:** Vitest, Playwright, @open-wc/testing
- **Документация:** Storybook, Custom Elements Manifest
- **Code Quality:** ESLint, TypeScript ESLint
- **Стили:** Tailwind, PostCSS, Autoprefixer

---

## 🎯 Текущее состояние проекта

### ✅ Реализовано

#### Core функциональность

- [x] Основной компонент `docs-constructor`
- [x] MobX store с полным API
- [x] Реактивность MobX + Lit (через reactions)
- [x] Типы блоков определены (8 типов)
- [x] Базовый рендеринг блоков

#### State Management

- [x] AppStore с методами (требует обновления под древовидную структуру):
  - `setTitle`, `setDescription`
  - `addBlock`, `removeBlock`, `updateBlock`
  - `moveBlock`, `setSelectedBlock`
  - `exportDocument`, `importDocument`
  - `blocksCount` (computed)
- [ ] Древовидная структура блоков (children, parentId, order)
- [ ] Рекурсивные операции с деревом блоков

#### Инфраструктура

- [x] TypeScript конфигурация (строгий режим)
- [x] Vite сборка с оптимизацией
- [x] ESLint 9 (flat config)
- [x] Vitest для unit тестов
- [x] Playwright для E2E тестов
- [x] Storybook для документации
- [x] Ленивая загрузка Monaco Editor

#### Тестирование

- [x] Unit тесты (базовые)
- [x] E2E тесты (базовые)
- [x] Конфигурация coverage

### 🚧 В разработке / Планируется

#### Архитектурные обновления (Phase 1 - Приоритет ВЫСОКИЙ)

- [ ] Обновление типа `DocumentBlock` под древовидную структуру
  ```typescript
  interface DocumentBlock {
    id: string;
    type: BlockType;
    content: string;
    children?: DocumentBlock[]; // Рекурсивная вложенность
    parentId?: string | null;
    order?: number;
    metadata?: Record<string, unknown>;
  }
  ```
- [ ] Рефакторинг AppStore под рекурсивные операции
- [ ] Настройка Shoelace (темы, CSS переменные)
- [ ] Интеграция DOMPurify для безопасности

#### Компоненты блоков (Phase 2 - MVP)

- [ ] `text-block.ts` - Текстовый блок (Markdown + DOMPurify)
- [ ] `code-block.ts` - Блок кода с Monaco (lazy loading)
- [ ] `section-block.ts` - Секция/заголовок (collapsible через sl-details)
- [ ] `image-block.ts` - Изображение (lazy loading)

#### Компоненты блоков (Post-MVP)

- [ ] `quote-block.ts` - Цитата
- [ ] `table-block.ts` - Таблица
- [ ] `comparison-block.ts` - Сравнение
- [ ] `diagram-block.ts` - Диаграмма (Mermaid или d3)

#### Кастомные UI компоненты (Phase 3 - MVP)

- [ ] `toolbar.ts` - Панель инструментов (на Shoelace)
- [ ] `property-palette.ts` - Палитра свойств (на Shoelace)
- [ ] `context-menu.ts` - Контекстное меню (расширение sl-menu)

#### Функциональность

- [ ] Рекурсивный рендеринг вложенных блоков
- [ ] Drag & Drop для блоков (@dnd-kit/core)
- [ ] Горячие клавиши (hotkeys-js)
- [ ] Редактирование на месте (in-place editing)
- [ ] Экспорт в Markdown/HTML (с обработкой вложенности)
- [ ] Автосохранение в LocalStorage
- [ ] Outline view (дерево блоков)
- [ ] Breadcrumbs для навигации
- [ ] Темы оформления (через Shoelace)
- [ ] Шаблоны документов
- [ ] Поиск по содержимому (Cmd/Ctrl+F)

#### DevOps

- [ ] CI/CD (GitHub Actions)
- [ ] Автоматический деплой Storybook
- [ ] Pre-commit hooks (Husky)

---

## 🚀 Скрипты

### Разработка

```bash
pnpm run dev              # Dev сервер (Vite)
pnpm run dev:all          # Type-check + Lint + Dev
```

### Сборка

```bash
pnpm run build            # Production сборка
pnpm run build:all       # Type-check + Lint + Build
pnpm run preview         # Превью сборки
```

### Тестирование

```bash
pnpm run test            # Unit тесты (Vitest)
pnpm run test:watch      # С вотчером
pnpm run test:ui         # UI режим
pnpm run test:coverage   # С покрытием
pnpm run test:e2e        # E2E тесты (Playwright)
pnpm run test:e2e:ui     # E2E с UI
pnpm run test:all        # Все тесты
```

### Code Quality

```bash
pnpm run lint            # Линтинг
pnpm run lint:fix        # Автофикс
pnpm run type-check      # Проверка типов
```

### Документация

```bash
pnpm run storybook       # Storybook dev
pnpm run build-storybook # Storybook build
pnpm run analyze         # Custom Elements Manifest
```

---

## 📊 Метрики качества

### TypeScript

- ✅ Strict mode включен
- ✅ Все типы определены
- ✅ Нет `any` типов
- ✅ Type guards для безопасности

### Code Quality

- ✅ ESLint настроен (0 errors, 0 warnings)
- ✅ TypeScript проверка проходит
- ✅ Все зависимости актуальны

### Безопасность

- 🎯 Цели безопасности:
  - HTML sanitization через DOMPurify (ОБЯЗАТЕЛЬНО!)
  - Валидация загружаемых файлов
  - CSP headers
  - Защита от XSS

### Accessibility

- 🎯 Цели доступности:
  - WCAG 2.1 AA соответствие
  - Клавиатурная навигация
  - Screen readers поддержка
  - Правильная иерархия заголовков

### Тестирование

- ✅ Unit тесты настроены
- ✅ E2E тесты настроены
- ✅ Coverage инструменты готовы

### Производительность

- ✅ Code splitting настроен
- ✅ Lazy loading для Monaco
- ✅ Оптимизация Vite
- 🎯 Цели производительности:
  - Bundle size < 200KB (gzip, без Monaco)
  - Первая загрузка < 3 секунд
  - UI отклик < 100ms
  - Поддержка 500 узлов в документе

---

## 🎨 Поддерживаемые типы блоков

### MVP блоки

1. **text** - Текстовый блок (Markdown + DOMPurify)
2. **code** - Блок кода (Monaco Editor с lazy loading)
3. **section** - Секция/заголовок (с вложенными блоками, collapsible)
4. **image** - Изображение (с lazy loading)

### Post-MVP блоки

5. **quote** - Цитата
6. **table** - Таблица
7. **comparison** - Сравнение (два столбца)
8. **diagram** - Диаграмма (Mermaid или d3)

---

## 🔧 Особенности реализации

### Древовидная структура блоков

```typescript
// Рекурсивная структура данных
interface DocumentBlock {
  id: string;
  type: BlockType;
  content: string;
  children?: DocumentBlock[];  // Вложенные блоки
  parentId?: string | null;
  order?: number;
  metadata?: Record<string, unknown>;
}

// Рекурсивный рендеринг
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

### Реактивность MobX + Lit

```typescript
// Подписка на изменения store в connectedCallback
this._disposeReaction = reaction(
  () => appStore.state,
  () => this.requestUpdate(),
  { fireImmediately: false }
);
```

### Интеграция Shoelace

```typescript
// Регистрация кастомных иконок
import { registerIconLibrary } from "@shoelace-style/shoelace";

registerIconLibrary("custom", {
  resolver: (name) => `/icons/${name}.svg`,
});

// Использование компонентов
import "@shoelace-style/shoelace/dist/components/button/button.js";
import "@shoelace-style/shoelace/dist/components/icon/icon.js";
```

### Безопасность через DOMPurify

```typescript
import DOMPurify from "dompurify";
import { marked } from "marked";

// Безопасный рендеринг Markdown
const renderMarkdown = (content: string) => {
  const html = marked(content);
  return DOMPurify.sanitize(html);
};
```

### Ленивая загрузка Monaco

```typescript
// src/utils/monaco-loader.ts
export async function loadMonaco() {
  const monaco = await import("monaco-editor/esm/vs/editor/editor.api.js");
  return monaco;
}
```

### Type Safety

- Type guards для валидации данных
- Строгие проверки TypeScript
- Безопасная работа с опциональными свойствами
- Валидация древовидной структуры при импорте

---

## 📈 Готовность проекта

| Категория                 | Готовность | Комментарий                                          |
| ------------------------- | ---------- | ---------------------------------------------------- |
| **Инфраструктура**        | 100%       | Все инструменты настроены                            |
| **Core функциональность** | 30%        | Базовый компонент готов, нужна древовидная структура |
| **Компоненты блоков**     | 0%         | Не реализованы                                       |
| **UI компоненты**         | 0%         | Не реализованы (планируется на Shoelace)             |
| **Тестирование**          | 30%        | Настроено, нужны тесты                               |
| **Документация**          | 20%        | Storybook настроен, нужны stories                    |
| **Безопасность**          | 0%         | DOMPurify не установлен                              |
| **Accessibility**         | 0%         | Не проверялось                                       |

**Общая готовность:** ~25%

---

## 🎯 Следующие шаги

### Фаза 1: Фундамент (1.5 месяца)

1. **Обновление модели данных** (приоритет: КРИТИЧЕСКИЙ)
   - Древовидная структура DocumentBlock с children
   - Рефакторинг AppStore под рекурсивные операции
2. **Установка зависимостей** (приоритет: высокий)

   ```bash
   pnpm add hotkeys-js marked dompurify @dnd-kit/core
   pnpm add -D @types/dompurify @storybook/addon-a11y
   ```

3. **Настройка Shoelace** (приоритет: высокий)

   - Кастомизация темы через CSS переменные
   - Регистрация иконок
   - Интеграция с глобальными стилями

4. **Unit тесты для древовидной структуры** (приоритет: средний)

### Фаза 2: Блоки контента (1.5 месяца)

5. **Разработка MVP блоков** (приоритет: высокий)

   - TextBlock (Markdown + DOMPurify)
   - CodeBlock (Monaco lazy loading)
   - SectionBlock (collapsible)
   - ImageBlock

6. **Storybook stories для блоков** (приоритет: средний)

### Фаза 3: UI и интеграция (1.5 месяца)

7. **Кастомные UI компоненты** (приоритет: высокий)
   - Toolbar, PropertyPalette, ContextMenu
8. **Drag & Drop функциональность** (приоритет: высокий)

9. **Accessibility тестирование** (приоритет: средний)

10. **CI/CD настройка** (приоритет: низкий)

---

## 📝 Примечания

- Проект использует современные технологии без обратной совместимости
- Все зависимости актуальны (последние стабильные версии)
- Архитектура готова к масштабированию
- Код соответствует современным стандартам качества

---

## 📋 Связанная документация

- [Техническое задание (GP.md)](./docs/GP.md) - Полные требования к проекту
- [Документация компонентов (GP_Demo.md)](./docs/GP_Demo.md) - Стандарты Storybook
- [Инструкция по запуску (START_WITH_PNPM.md)](./START_WITH_PNPM.md) - Быстрый старт

---

**Последнее обновление:** 2024-11-13
