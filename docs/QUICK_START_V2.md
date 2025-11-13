# 🚀 Быстрый старт с ТЗ v2.0

## Установка новых зависимостей

### 1. Production зависимости

```bash
# Функциональные библиотеки
pnpm add hotkeys-js      # Горячие клавиши
pnpm add marked          # Парсинг Markdown
pnpm add dompurify       # Sanitization HTML (КРИТИЧНО!)
pnpm add @dnd-kit/core   # Drag & Drop
```

### 2. Development зависимости

```bash
# Типы
pnpm add -D @types/dompurify

# Storybook аддоны
pnpm add -D @storybook/addon-a11y
pnpm add -D @storybook/addon-interactions
```

### 3. Проверка установки

```bash
pnpm list hotkeys-js marked dompurify @dnd-kit/core
```

---

## Настройка Storybook

### Обновите `.storybook/main.ts`

```typescript
import type { StorybookConfig } from '@storybook/web-components-vite';

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(js|jsx|ts|tsx)'],
  addons: [
    '@storybook/addon-essentials',
    '@storybook/addon-links',
    '@storybook/addon-a11y',           // ← Новый
    '@storybook/addon-interactions'    // ← Новый
  ],
  framework: {
    name: '@storybook/web-components-vite',
    options: {}
  },
  docs: {
    autodocs: true
  }
};

export default config;
```

---

## Настройка Shoelace темы

### Обновите `src/styles/globals.css`

```css
/* Импорт Shoelace базовых стилей */
@import '@shoelace-style/shoelace/dist/themes/light.css';
@import '@shoelace-style/shoelace/dist/themes/dark.css';

/* Кастомизация Shoelace переменных */
:root {
  /* Цвета */
  --sl-color-primary-50: #eff6ff;
  --sl-color-primary-100: #dbeafe;
  --sl-color-primary-200: #bfdbfe;
  --sl-color-primary-300: #93c5fd;
  --sl-color-primary-400: #60a5fa;
  --sl-color-primary-500: #3b82f6;
  --sl-color-primary-600: #2563eb;
  --sl-color-primary-700: #1d4ed8;
  --sl-color-primary-800: #1e40af;
  --sl-color-primary-900: #1e3a8a;
  --sl-color-primary-950: #172554;

  /* Типографика */
  --sl-font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  --sl-font-mono: 'JetBrains Mono', 'Fira Code', 'Courier New', monospace;
  
  /* Скругления */
  --sl-border-radius-small: 4px;
  --sl-border-radius-medium: 8px;
  --sl-border-radius-large: 12px;
  
  /* Тени */
  --sl-shadow-small: 0 1px 2px 0 rgb(0 0 0 / 0.05);
  --sl-shadow-medium: 0 4px 6px -1px rgb(0 0 0 / 0.1);
  --sl-shadow-large: 0 10px 15px -3px rgb(0 0 0 / 0.1);
}

/* Темная тема */
[data-theme="dark"] {
  --sl-color-neutral-0: #1e293b;
  --sl-color-neutral-50: #334155;
  --sl-color-neutral-100: #475569;
  --sl-color-neutral-1000: #f1f5f9;
}

/* Остальные ваши стили... */
```

---

## Настройка Shoelace в приложении

### Создайте `src/utils/shoelace-setup.ts`

```typescript
import { setBasePath } from '@shoelace-style/shoelace/dist/utilities/base-path.js';
import { registerIconLibrary } from '@shoelace-style/shoelace/dist/utilities/icon-library.js';

/**
 * Настройка Shoelace для production и development
 */
export function setupShoelace() {
  // Установка базового пути для assets
  setBasePath('https://cdn.jsdelivr.net/npm/@shoelace-style/shoelace@2.20.1/cdn/');
  
  // Регистрация кастомных иконок (опционально)
  registerIconLibrary('custom', {
    resolver: (name) => `/icons/${name}.svg`,
    mutator: (svg) => svg.setAttribute('fill', 'currentColor')
  });
  
  // Регистрация Font Awesome (если нужно)
  registerIconLibrary('fa', {
    resolver: (name) => {
      const filename = name.replace(/^fa[rbs]-/, '');
      let folder = 'regular';
      if (name.substring(0, 4) === 'fas-') folder = 'solid';
      if (name.substring(0, 4) === 'fab-') folder = 'brands';
      return `https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/svgs/${folder}/${filename}.svg`;
    },
    mutator: (svg) => svg.setAttribute('fill', 'currentColor')
  });
}
```

### Обновите `src/index.ts`

```typescript
import './styles/globals.css';
import { setupShoelace } from './utils/shoelace-setup';

// Настройка Shoelace при запуске
setupShoelace();

// Импорт компонентов Shoelace (только те, что используются)
import '@shoelace-style/shoelace/dist/components/button/button.js';
import '@shoelace-style/shoelace/dist/components/icon/icon.js';
import '@shoelace-style/shoelace/dist/components/tooltip/tooltip.js';
import '@shoelace-style/shoelace/dist/components/input/input.js';
import '@shoelace-style/shoelace/dist/components/select/select.js';
import '@shoelace-style/shoelace/dist/components/menu/menu.js';
import '@shoelace-style/shoelace/dist/components/menu-item/menu-item.js';
import '@shoelace-style/shoelace/dist/components/dialog/dialog.js';
import '@shoelace-style/shoelace/dist/components/drawer/drawer.js';
import '@shoelace-style/shoelace/dist/components/details/details.js';

// Ваши компоненты
export * from './docs-constructor';
```

---

## Обновление структуры данных

### Создайте `src/types/document.ts`

```typescript
/**
 * Тип блока контента
 */
export type BlockType =
  | 'text'
  | 'code'
  | 'section'
  | 'image'
  | 'quote'
  | 'table'
  | 'comparison'
  | 'diagram';

/**
 * Блок документа с поддержкой древовидной структуры
 */
export interface DocumentBlock {
  /** Уникальный идентификатор блока */
  id: string;
  
  /** Тип блока */
  type: BlockType;
  
  /** Основное содержимое блока */
  content: string;
  
  /** Дочерние блоки (рекурсивная вложенность) */
  children?: DocumentBlock[];
  
  /** ID родительского блока */
  parentId?: string | null;
  
  /** Порядок среди siblings */
  order?: number;
  
  /** Язык программирования (для code блока) */
  language?: string;
  
  /** Уровень заголовка (для section блока) */
  level?: number;
  
  /** Дополнительные метаданные */
  metadata?: Record<string, unknown>;
}

/**
 * Состояние приложения
 */
export interface AppState {
  /** Название документа */
  title: string;
  
  /** Описание документа */
  description: string;
  
  /** Корневые блоки документа */
  blocks: DocumentBlock[];
  
  /** ID выбранного блока */
  selectedBlockId: string | null;
  
  /** Режим работы */
  mode: 'construction' | 'editing' | 'viewing';
  
  /** Флаг редактирования */
  isEditing: boolean;
}
```

### Создайте `src/utils/tree-operations.ts`

```typescript
import type { DocumentBlock } from '../types/document';

/**
 * Поиск блока по ID в дереве (DFS)
 */
export function findBlockById(
  id: string,
  blocks: DocumentBlock[]
): DocumentBlock | null {
  for (const block of blocks) {
    if (block.id === id) {
      return block;
    }
    if (block.children) {
      const found = findBlockById(id, block.children);
      if (found) return found;
    }
  }
  return null;
}

/**
 * Поиск родительского блока
 */
export function findParentBlock(
  blockId: string,
  blocks: DocumentBlock[]
): DocumentBlock | null {
  for (const block of blocks) {
    if (block.children?.some(child => child.id === blockId)) {
      return block;
    }
    if (block.children) {
      const found = findParentBlock(blockId, block.children);
      if (found) return found;
    }
  }
  return null;
}

/**
 * Добавление блока к родителю
 */
export function addBlockToParent(
  block: DocumentBlock,
  parentId: string | null,
  blocks: DocumentBlock[]
): DocumentBlock[] {
  if (parentId === null) {
    // Добавить в корень
    return [...blocks, block];
  }
  
  // Рекурсивно найти родителя и добавить к его children
  return blocks.map(b => {
    if (b.id === parentId) {
      return {
        ...b,
        children: [...(b.children || []), block]
      };
    }
    if (b.children) {
      return {
        ...b,
        children: addBlockToParent(block, parentId, b.children)
      };
    }
    return b;
  });
}

/**
 * Удаление блока (рекурсивно с children)
 */
export function removeBlock(
  blockId: string,
  blocks: DocumentBlock[]
): DocumentBlock[] {
  return blocks
    .filter(b => b.id !== blockId)
    .map(b => ({
      ...b,
      children: b.children ? removeBlock(blockId, b.children) : undefined
    }));
}

/**
 * Flatten дерево в плоский массив
 */
export function flattenTree(blocks: DocumentBlock[]): DocumentBlock[] {
  const result: DocumentBlock[] = [];
  
  function traverse(blocks: DocumentBlock[]) {
    for (const block of blocks) {
      result.push(block);
      if (block.children) {
        traverse(block.children);
      }
    }
  }
  
  traverse(blocks);
  return result;
}

/**
 * Подсчет всех узлов в дереве
 */
export function countNodes(blocks: DocumentBlock[]): number {
  let count = 0;
  
  function traverse(blocks: DocumentBlock[]) {
    for (const block of blocks) {
      count++;
      if (block.children) {
        traverse(block.children);
      }
    }
  }
  
  traverse(blocks);
  return count;
}

/**
 * Валидация дерева блоков
 */
export function validateTree(blocks: DocumentBlock[]): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  const ids = new Set<string>();
  
  function traverse(blocks: DocumentBlock[], depth: number = 0) {
    if (depth > 10) {
      errors.push('Превышена максимальная глубина вложенности (10)');
      return;
    }
    
    for (const block of blocks) {
      // Проверка уникальности ID
      if (ids.has(block.id)) {
        errors.push(`Дублирующийся ID: ${block.id}`);
      }
      ids.add(block.id);
      
      // Проверка типа
      const validTypes = ['text', 'code', 'section', 'image', 'quote', 'table', 'comparison', 'diagram'];
      if (!validTypes.includes(block.type)) {
        errors.push(`Неверный тип блока: ${block.type}`);
      }
      
      // Рекурсивная проверка children
      if (block.children) {
        traverse(block.children, depth + 1);
      }
    }
  }
  
  traverse(blocks);
  
  // Проверка общего количества узлов
  const totalNodes = countNodes(blocks);
  if (totalNodes > 500) {
    errors.push(`Превышен лимит узлов: ${totalNodes} > 500`);
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}
```

---

## Безопасность с DOMPurify

### Создайте `src/utils/sanitize.ts`

```typescript
import DOMPurify from 'dompurify';
import { marked } from 'marked';

/**
 * Конфигурация DOMPurify
 */
const SANITIZE_CONFIG = {
  ALLOWED_TAGS: [
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'p', 'br', 'hr',
    'strong', 'em', 'u', 's', 'code', 'pre',
    'ul', 'ol', 'li',
    'a', 'img',
    'blockquote',
    'table', 'thead', 'tbody', 'tr', 'th', 'td'
  ],
  ALLOWED_ATTR: [
    'href', 'src', 'alt', 'title', 'class', 'id',
    'target', 'rel'
  ],
  ALLOW_DATA_ATTR: false,
  SAFE_FOR_TEMPLATES: true
};

/**
 * Безопасный рендеринг Markdown в HTML
 */
export function renderMarkdown(markdown: string): string {
  // 1. Конвертация Markdown в HTML
  const html = marked(markdown);
  
  // 2. Sanitization HTML
  const clean = DOMPurify.sanitize(html, SANITIZE_CONFIG);
  
  return clean;
}

/**
 * Sanitization произвольного HTML
 */
export function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html, SANITIZE_CONFIG);
}

/**
 * Экранирование для безопасного вывода в текст
 */
export function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
```

### Использование в компонентах

```typescript
import { html, LitElement } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { renderMarkdown } from '../utils/sanitize';

class TextBlock extends LitElement {
  render() {
    // Безопасный рендеринг Markdown
    const safeHtml = renderMarkdown(this.content);
    
    return html`
      <div class="text-block">
        ${unsafeHTML(safeHtml)}
      </div>
    `;
  }
}
```

---

## Проверка установки

### Запустите тесты

```bash
pnpm run test
```

### Запустите dev сервер

```bash
pnpm run dev
```

### Запустите Storybook

```bash
pnpm run storybook
```

---

## Следующие шаги

1. **Обновите AppStore** - добавьте поддержку древовидной структуры
2. **Создайте первую Story** - следуйте шаблону из `docs/GP_Demo.md`
3. **Настройте темы** - кастомизируйте Shoelace под ваш бренд
4. **Напишите тесты** - покройте tree-operations 80%+

---

## Полезные команды

```bash
# Разработка
pnpm run dev              # Dev сервер
pnpm run storybook        # Storybook

# Тестирование
pnpm run test             # Unit тесты
pnpm run test:e2e         # E2E тесты
pnpm run test:coverage    # С покрытием

# Качество кода
pnpm run lint             # Линтинг
pnpm run type-check       # Проверка типов

# Сборка
pnpm run build            # Production сборка
pnpm run build:all        # С проверками
```

---

## Troubleshooting

### Ошибка: "Cannot find module 'hotkeys-js'"

```bash
# Переустановите зависимости
pnpm install
```

### Ошибка: "Shoelace components not rendering"

Проверьте, что вы вызвали `setupShoelace()` в `src/index.ts`

### Ошибка: "DOMPurify is not a function"

```bash
# Убедитесь что установлены типы
pnpm add -D @types/dompurify
```

---

**Документ обновлён:** 2024-11-13  
**Версия ТЗ:** 2.0

