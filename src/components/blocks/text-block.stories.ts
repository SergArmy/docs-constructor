/**
 * Storybook stories для TextBlock компонента
 *
 * @file text-block.stories.ts
 */

import type { Meta, StoryObj } from '@storybook/web-components';
import { html } from 'lit';
import './text-block';
import type { DocumentBlock } from '../../types/document';

const meta: Meta = {
  title: 'Blocks/TextBlock',
  component: 'dc-text-block',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Текстовый блок с поддержкой Markdown. Поддерживает безопасный рендеринг через DOMPurify и in-place редактирование.',
      },
    },
  },
  argTypes: {
    block: {
      control: 'object',
      description: 'Блок документа для отображения',
    },
    editing: {
      control: 'boolean',
      description: 'Режим редактирования',
      table: {
        defaultValue: { summary: 'false' },
      },
    },
    selected: {
      control: 'boolean',
      description: 'Выбран ли блок',
      table: {
        defaultValue: { summary: 'false' },
      },
    },
  },
};

export default meta;
type Story = StoryObj;

/**
 * Базовый пример с простым текстом
 */
export const Default: Story = {
  args: {
    block: {
      id: 'text-1',
      type: 'text',
      content: '# Заголовок\n\nЭто простой текстовый блок с поддержкой **Markdown** форматирования.',
      order: 0,
    } as DocumentBlock,
    editing: false,
    selected: false,
  },
  render: (args) => html`
    <dc-text-block
      .block=${args.block}
      ?editing=${args.editing}
      ?selected=${args.selected}
    ></dc-text-block>
  `,
};

/**
 * Пример с полным Markdown контентом
 */
export const FullMarkdown: Story = {
  args: {
    block: {
      id: 'text-2',
      type: 'text',
      content: `# Основной заголовок

## Подзаголовок

Это параграф с **жирным текстом** и *курсивом*.

### Списки

- Первый элемент списка
- Второй элемент списка
  - Вложенный элемент
  - Еще один вложенный

### Цитата

> Это цитата из документации.
> Может быть многострочной.

### Код

Встроенный \`код\` в тексте.

\`\`\`javascript
function hello() {
  console.log("Hello, World!");
}
\`\`\`

### Ссылки

[Ссылка на документацию](https://example.com)

### Изображение

![Alt text](https://via.placeholder.com/400x200)

### Таблица

| Колонка 1 | Колонка 2 | Колонка 3 |
|-----------|-----------|-----------|
| Ячейка 1  | Ячейка 2  | Ячейка 3  |
| Ячейка 4  | Ячейка 5  | Ячейка 6  |
`,
      order: 0,
    } as DocumentBlock,
    editing: false,
    selected: false,
  },
  render: (args) => html`
    <dc-text-block
      .block=${args.block}
      ?editing=${args.editing}
      ?selected=${args.selected}
    ></dc-text-block>
  `,
};

/**
 * Режим редактирования
 */
export const Editing: Story = {
  args: {
    block: {
      id: 'text-3',
      type: 'text',
      content: '# Редактируемый блок\n\nНажмите на блок, чтобы начать редактирование.',
      order: 0,
    } as DocumentBlock,
    editing: true,
    selected: true,
  },
  render: (args) => html`
    <dc-text-block
      .block=${args.block}
      ?editing=${args.editing}
      ?selected=${args.selected}
    ></dc-text-block>
  `,
};

/**
 * Пустой блок
 */
export const Empty: Story = {
  args: {
    block: {
      id: 'text-4',
      type: 'text',
      content: '',
      order: 0,
    } as DocumentBlock,
    editing: false,
    selected: false,
  },
  render: (args) => html`
    <dc-text-block
      .block=${args.block}
      ?editing=${args.editing}
      ?selected=${args.selected}
    ></dc-text-block>
  `,
};

/**
 * Выбранный блок
 */
export const Selected: Story = {
  args: {
    block: {
      id: 'text-5',
      type: 'text',
      content: 'Этот блок выбран. Обратите внимание на синюю рамку.',
      order: 0,
    } as DocumentBlock,
    editing: false,
    selected: true,
  },
  render: (args) => html`
    <dc-text-block
      .block=${args.block}
      ?editing=${args.editing}
      ?selected=${args.selected}
    ></dc-text-block>
  `,
};

/**
 * Блок с вложенными дочерними блоками
 */
export const WithChildren: Story = {
  args: {
    block: {
      id: 'text-6',
      type: 'text',
      content: '# Родительский блок\n\nЭтот блок содержит дочерние элементы.',
      order: 0,
      children: [
        {
          id: 'text-6-1',
          type: 'text',
          content: 'Первый дочерний блок',
          parentId: 'text-6',
          order: 0,
        },
        {
          id: 'text-6-2',
          type: 'text',
          content: 'Второй дочерний блок',
          parentId: 'text-6',
          order: 1,
        },
      ],
    } as DocumentBlock,
    editing: false,
    selected: false,
  },
  render: (args) => html`
    <dc-text-block
      .block=${args.block}
      ?editing=${args.editing}
      ?selected=${args.selected}
    >
      ${args.block.children?.map(
        (child: DocumentBlock) => html`
          <dc-text-block
            .block=${child}
            ?editing=${args.editing}
            ?selected=${false}
          ></dc-text-block>
        `
      )}
    </dc-text-block>
  `,
};

/**
 * Безопасность: XSS защита
 */
export const XSSProtection: Story = {
  args: {
    block: {
      id: 'text-7',
      type: 'text',
      content: `# Безопасность

Этот блок содержит потенциально опасный контент, который должен быть санитизирован:

<script>alert('XSS')</script>

<img src="x" onerror="alert('XSS')">

<a href="javascript:alert('XSS')">Опасная ссылка</a>

Все опасные элементы должны быть удалены или обезврежены.`,
      order: 0,
    } as DocumentBlock,
    editing: false,
    selected: false,
  },
  render: (args) => html`
    <dc-text-block
      .block=${args.block}
      ?editing=${args.editing}
      ?selected=${args.selected}
    ></dc-text-block>
  `,
  parameters: {
    docs: {
      description: {
        story: 'Демонстрация защиты от XSS атак. Все опасные скрипты и атрибуты должны быть удалены DOMPurify.',
      },
    },
  },
};

