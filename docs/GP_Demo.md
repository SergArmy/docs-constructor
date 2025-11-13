# 📋 Документация и демонстрация компонентов

## 🎯 Цель

Обеспечить качественную документацию всех компонентов проекта через **Storybook**, предоставляя интерактивные примеры, playground для экспериментов, и автоматически генерируемые метаданные.

---

## 🚀 Использование Storybook

### Запуск

```bash
pnpm run storybook      # Dev режим на http://localhost:6006
pnpm run build-storybook # Production сборка
```

### Требования к Stories

Каждый компонент ДОЛЖЕН иметь:

1. **Default story** — базовый пример использования
2. **All variants** — все возможные комбинации props
3. **Interactive Controls** — редактируемые свойства через Controls addon
4. **JSDoc комментарии** — автоматическая генерация документации
5. **Accessibility проверка** — через addon-a11y

---

## 📁 Структура Stories

```
src/
├── components/
│   ├── ui/
│   │   ├── toolbar.ts
│   │   ├── toolbar.stories.ts        ← Story для toolbar
│   │   ├── property-palette.ts
│   │   └── property-palette.stories.ts
│   └── blocks/
│       ├── text-block.ts
│       ├── text-block.stories.ts     ← Story для text block
│       ├── code-block.ts
│       └── code-block.stories.ts
```

---

## 📝 Шаблон Story

```typescript
import type { Meta, StoryObj } from "@storybook/web-components";
import { html } from "lit";
import "./your-component";

const meta = {
  title: "Components/YourComponent",
  component: "your-component",
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Подробное описание компонента, его назначения и особенностей.",
      },
    },
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["primary", "secondary", "ghost"],
      description: "Вариант отображения компонента",
      table: {
        type: { summary: "string" },
        defaultValue: { summary: "primary" },
      },
    },
    disabled: {
      control: "boolean",
      description: "Отключает взаимодействие с компонентом",
    },
    onClick: {
      action: "clicked",
      description: "Событие клика по компоненту",
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

// Default story
export const Default: Story = {
  args: {
    variant: "primary",
    disabled: false,
  },
  render: (args) => html`
    <your-component
      variant="${args.variant}"
      ?disabled="${args.disabled}"
      @click="${args.onClick}"
    >
      Default Content
    </your-component>
  `,
};

// Варианты использования
export const AllVariants: Story = {
  render: () => html`
    <div style="display: flex; gap: 1rem;">
      <your-component variant="primary">Primary</your-component>
      <your-component variant="secondary">Secondary</your-component>
      <your-component variant="ghost">Ghost</your-component>
    </div>
  `,
};

export const Disabled: Story = {
  args: {
    disabled: true,
  },
};

// Сложный пример
export const WithNestedContent: Story = {
  render: () => html`
    <your-component>
      <div slot="header">Custom Header</div>
      <p>Nested content with <strong>HTML</strong></p>
      <div slot="footer">
        <sl-button>Action</sl-button>
      </div>
    </your-component>
  `,
};
```

---

## 🔧 Обязательные Addons

### 1. Controls

Интерактивное изменение props в реальном времени.

### 2. Actions

Логирование событий компонента (clicks, changes).

### 3. Docs (autodocs)

Автоматическая генерация документации из JSDoc.

### 4. A11y (Accessibility)

Проверка доступности компонента.

```bash
# Установка дополнительных аддонов
pnpm add -D @storybook/addon-a11y @storybook/addon-interactions
```

**Обновление `.storybook/main.ts`:**

```typescript
export default {
  addons: [
    "@storybook/addon-essentials",
    "@storybook/addon-links",
    "@storybook/addon-a11y", // ← добавить
    "@storybook/addon-interactions", // ← добавить
  ],
};
```

---

## ✅ Критерии качества Story

- [ ] Работает без ошибок в консоли
- [ ] Controls позволяют изменить все публичные свойства
- [ ] Actions логируют все события
- [ ] Accessibility проверка проходит без ошибок
- [ ] JSDoc комментарии полные и информативные
- [ ] Примеры покрывают все варианты использования

---

## 📊 Метрики

- **Цель:** 100% компонентов задокументированы в Storybook
- **Текущее состояние:** (обновлять по мере разработки)
  - UI компоненты: 0/3 (Toolbar, PropertyPalette, ContextMenu)
  - Content блоки: 0/4 (Text, Code, Section, Image)
  - Общий прогресс: 0/7 (0%)

---

## 🎯 Roadmap документирования

### Phase 1: UI компоненты (совместно с разработкой)

- [ ] Toolbar.stories.ts
- [ ] PropertyPalette.stories.ts
- [ ] ContextMenu.stories.ts

### Phase 2: Content блоки (совместно с разработкой)

- [ ] TextBlock.stories.ts
- [ ] CodeBlock.stories.ts
- [ ] SectionBlock.stories.ts
- [ ] ImageBlock.stories.ts

### Phase 3: Интеграционные примеры

- [ ] DocsConstructor.stories.ts (полный пример работы)
- [ ] Комбинации блоков
- [ ] Сценарии использования (use cases)

---

## 🔗 Полезные ссылки

- [Storybook документация](https://storybook.js.org/docs)
- [Web Components + Storybook](https://storybook.js.org/docs/web-components/get-started/introduction)
- [Shoelace Components](https://shoelace.style/components)
- [Custom Elements Manifest](https://custom-elements-manifest.open-wc.org/)
- [Addon A11y](https://storybook.js.org/addons/@storybook/addon-a11y)
- [Addon Interactions](https://storybook.js.org/docs/web-components/essentials/interactions)

---

## 💡 Best Practices

### 1. Именование Stories

```typescript
// ✅ Хорошо - описательные имена
export const Default: Story;
export const WithLongText: Story;
export const Disabled: Story;
export const AllVariants: Story;

// ❌ Плохо - неясные имена
export const Story1: Story;
export const Test: Story;
```

### 2. Группировка в Storybook

```typescript
// Группировка по категориям
title: "UI/Toolbar"; // UI компоненты
title: "Blocks/TextBlock"; // Блоки контента
title: "Examples/FullDocument"; // Интеграционные примеры
```

### 3. Описания компонентов

```typescript
// JSDoc для автодокументации
/**
 * Toolbar component для управления документом.
 *
 * Предоставляет кнопки для добавления блоков, форматирования,
 * и переключения режимов работы.
 *
 * @element dc-toolbar
 * @fires {CustomEvent} block-add - Событие добавления блока
 * @fires {CustomEvent} mode-change - Событие изменения режима
 *
 * @slot - Основное содержимое
 * @slot actions - Дополнительные действия
 *
 * @cssprop --toolbar-height - Высота панели (по умолчанию: 48px)
 * @cssprop --toolbar-bg - Цвет фона (по умолчанию: var(--sl-color-neutral-0))
 */
@customElement('dc-toolbar')
export class Toolbar extends LitElement { ... }
```

### 4. Тестирование взаимодействий

```typescript
import { expect } from "@storybook/jest";
import { userEvent, within } from "@storybook/testing-library";

export const WithInteraction: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // Найти кнопку и кликнуть
    const button = await canvas.getByRole("button", { name: /add block/i });
    await userEvent.click(button);

    // Проверить результат
    const menu = await canvas.getByRole("menu");
    await expect(menu).toBeVisible();
  },
};
```

---

## 🚨 Важные замечания

1. **Storybook — единственный источник документации компонентов**

   - Не создавайте отдельные HTML демо-страницы
   - Не дублируйте примеры в README (используйте ссылки на Storybook)

2. **Stories создаются одновременно с компонентами**

   - Не откладывайте документирование "на потом"
   - Story помогает в разработке (TDD-подход)

3. **Storybook = живая документация**

   - Автоматически деплоится при каждом коммите
   - Доступен команде и stakeholders
   - Обновляется вместе с кодом

4. **Accessibility не опционален**
   - Проверяйте каждый компонент через addon-a11y
   - Исправляйте проблемы до мерджа PR

---

**Важно:** Этот документ заменяет предыдущую концепцию статических демо-страниц. Storybook предоставляет все необходимые функции для демонстрации и документирования компонентов.

**Версия:** 2.0  
**Последнее обновление:** 2024-11-13
