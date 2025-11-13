import { describe, it, expect } from 'vitest';
import { fixture, html } from '@open-wc/testing';
import '../docs-constructor';

describe('DocsConstructor', () => {
  it('should be defined', async () => {
    const el = await fixture(html`<docs-constructor></docs-constructor>`);
    expect(el).toBeDefined();
  });

  it('should render content', async () => {
    const el = await fixture(html`<docs-constructor></docs-constructor>`);
    expect(el.shadowRoot).toBeTruthy();
  });
});

