// eslint-disable-next-line storybook/no-renderer-packages -- Using web-components directly as framework package not available
import type { Meta, StoryObj } from '@storybook/web-components';
import { html } from 'lit';
import '../docs-constructor';

const meta: Meta = {
  title: 'Components/DocsConstructor',
  component: 'docs-constructor',
  tags: ['automock'],
  parameters: {
    layout: 'fullscreen',
  },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => html`<docs-constructor></docs-constructor>`,
};

