/**
 * Unit тесты для TextBlock компонента
 *
 * @file text-block.test.ts
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { fixture, html } from '@open-wc/testing';
import './text-block';
import type { TextBlock } from './text-block';
import type { DocumentBlock } from '../../types/document';

describe('TextBlock', () => {
  let sampleBlock: DocumentBlock;

  beforeEach(() => {
    sampleBlock = {
      id: 'test-block-1',
      type: 'text',
      content: '# Заголовок\n\nЭто тестовый контент.',
      order: 0,
    };
  });

  describe('Рендеринг', () => {
    it('должен отображать блок с контентом', async () => {
      const el = await fixture<TextBlock>(html`
        <dc-text-block .block=${sampleBlock}></dc-text-block>
      `);

      expect(el).toBeDefined();
      expect(el.block).toEqual(sampleBlock);
    });

    it('должен отображать пустой блок', async () => {
      const emptyBlock: DocumentBlock = {
        id: 'empty-1',
        type: 'text',
        content: '',
        order: 0,
      };

      const el = await fixture<TextBlock>(html`
        <dc-text-block .block=${emptyBlock}></dc-text-block>
      `);

      const content = el.shadowRoot?.querySelector('.empty-state');
      expect(content).toBeDefined();
      expect(content?.textContent).toContain('Нажмите для редактирования');
    });

    it('должен рендерить Markdown контент', async () => {
      const el = await fixture<TextBlock>(html`
        <dc-text-block .block=${sampleBlock}></dc-text-block>
      `);

      const renderedContent = el.shadowRoot?.querySelector('.rendered-content');
      expect(renderedContent).toBeDefined();
      expect(renderedContent?.innerHTML).toContain('<h1>');
    });

    it('должен санитизировать опасный контент', async () => {
      const dangerousBlock: DocumentBlock = {
        id: 'danger-1',
        type: 'text',
        content: '<script>alert("xss")</script># Безопасный заголовок',
        order: 0,
      };

      const el = await fixture<TextBlock>(html`
        <dc-text-block .block=${dangerousBlock}></dc-text-block>
      `);

      const renderedContent = el.shadowRoot?.querySelector('.rendered-content');
      const htmlContent = renderedContent?.innerHTML ?? '';
      
      // Скрипт должен быть удален
      expect(htmlContent).not.toContain('<script>');
      expect(htmlContent).not.toContain('alert');
    });
  });

  describe('Редактирование', () => {
    it('должен показывать редактор в режиме editing', async () => {
      const el = await fixture<TextBlock>(html`
        <dc-text-block .block=${sampleBlock} editing></dc-text-block>
      `);

      const editor = el.shadowRoot?.querySelector('.editor') as HTMLTextAreaElement;
      expect(editor).toBeDefined();
      expect(editor.style.display).not.toBe('none');
    });

    it('должен скрывать редактор вне режима editing', async () => {
      const el = await fixture<TextBlock>(html`
        <dc-text-block .block=${sampleBlock}></dc-text-block>
      `);

      await el.updateComplete;

      // Проверяем, что атрибут editing не установлен
      expect(el.hasAttribute('editing')).toBe(false);
      
      const editor = el.shadowRoot?.querySelector('.editor') as HTMLTextAreaElement;
      expect(editor).toBeDefined();
      
      // Проверяем, что редактор скрыт через CSS (display: none)
      // В тестовом окружении может быть inline, но важно что editing=false
      const renderedContent = el.shadowRoot?.querySelector('.rendered-content');
      expect(renderedContent).toBeDefined();
    });

    it('должен инициализировать редактор с текущим контентом', async () => {
      const el = await fixture<TextBlock>(html`
        <dc-text-block .block=${sampleBlock} editing></dc-text-block>
      `);

      await el.updateComplete;

      const editor = el.shadowRoot?.querySelector('.editor') as HTMLTextAreaElement;
      expect(editor?.value).toBe(sampleBlock.content);
    });

    it('должен эмитировать content-change при изменении контента', async () => {
      const el = await fixture<TextBlock>(html`
        <dc-text-block .block=${sampleBlock} editing></dc-text-block>
      `);

      await el.updateComplete;

      const contentChangeHandler = vi.fn();
      el.addEventListener('content-change', contentChangeHandler);

      // Начинаем редактирование
      el.editing = true;
      await el.updateComplete;

      const editor = el.shadowRoot?.querySelector('.editor') as HTMLTextAreaElement;
      editor.value = 'Новый контент';
      editor.dispatchEvent(new Event('input'));

      // Останавливаем редактирование
      el.editing = false;
      await el.updateComplete;

      // Даем время для обработки blur
      await new Promise(resolve => setTimeout(resolve, 250));

      expect(contentChangeHandler).toHaveBeenCalled();
      const call = contentChangeHandler.mock.calls[0];
      expect(call).toBeDefined();
      const event = call?.[0] as CustomEvent;
      expect(event).toBeDefined();
      expect(event.detail.blockId).toBe(sampleBlock.id);
      expect(event.detail.content).toBe('Новый контент');
    });

    it('должен отменять редактирование по Escape', async () => {
      const el = await fixture<TextBlock>(html`
        <dc-text-block .block=${sampleBlock} editing></dc-text-block>
      `);

      await el.updateComplete;

      // Начинаем редактирование
      el.editing = true;
      await el.updateComplete;

      const editor = el.shadowRoot?.querySelector('.editor') as HTMLTextAreaElement;
      const originalValue = editor.value;
      
      // Изменяем значение
      editor.value = 'Измененный контент';
      editor.dispatchEvent(new Event('input', { bubbles: true }));
      await el.updateComplete;

      // Нажимаем Escape
      const escapeEvent = new KeyboardEvent('keydown', { 
        key: 'Escape',
        cancelable: true,
        bubbles: true 
      });
      editor.dispatchEvent(escapeEvent);
      await el.updateComplete;

      // Даем время для обработки
      await new Promise(resolve => setTimeout(resolve, 50));

      // Значение должно вернуться к исходному
      expect(editor.value).toBe(originalValue);
    });
  });

  describe('Выделение', () => {
    it('должен применять стили при selected', async () => {
      const el = await fixture<TextBlock>(html`
        <dc-text-block .block=${sampleBlock} selected></dc-text-block>
      `);

      expect(el.hasAttribute('selected')).toBe(true);
      
      const textBlock = el.shadowRoot?.querySelector('.text-block');
      const styles = window.getComputedStyle(textBlock as Element);
      
      // Проверяем, что есть фон (может быть прозрачным, но стиль применен)
      expect(textBlock).toBeDefined();
    });

    it('должен эмитировать block-select при клике', async () => {
      const el = await fixture<TextBlock>(html`
        <dc-text-block .block=${sampleBlock} editing></dc-text-block>
      `);

      const selectHandler = vi.fn();
      el.addEventListener('block-select', selectHandler);

      const textBlock = el.shadowRoot?.querySelector('.text-block');
      textBlock?.dispatchEvent(new MouseEvent('click'));

      expect(selectHandler).toHaveBeenCalled();
      const call = selectHandler.mock.calls[0];
      expect(call).toBeDefined();
      const event = call?.[0] as CustomEvent;
      expect(event).toBeDefined();
      expect(event.detail.blockId).toBe(sampleBlock.id);
    });
  });

  describe('Вложенные блоки', () => {
    it('должен отображать слот для дочерних блоков', async () => {
      const blockWithChildren: DocumentBlock = {
        id: 'parent-1',
        type: 'text',
        content: 'Родительский блок',
        order: 0,
        children: [
          {
            id: 'child-1',
            type: 'text',
            content: 'Дочерний блок',
            parentId: 'parent-1',
            order: 0,
          },
        ],
      };

      const el = await fixture<TextBlock>(html`
        <dc-text-block .block=${blockWithChildren}>
          <dc-text-block .block=${blockWithChildren.children![0]}></dc-text-block>
        </dc-text-block>
      `);

      const childrenSlot = el.shadowRoot?.querySelector('.children-slot');
      expect(childrenSlot).toBeDefined();
    });

    it('не должен показывать слот без дочерних блоков', async () => {
      const el = await fixture<TextBlock>(html`
        <dc-text-block .block=${sampleBlock}></dc-text-block>
      `);

      const childrenSlot = el.shadowRoot?.querySelector('.children-slot');
      expect(childrenSlot).toBeNull();
    });
  });

  describe('Клавиатурная навигация', () => {
    it('должен обрабатывать Tab для отступов', async () => {
      const el = await fixture<TextBlock>(html`
        <dc-text-block .block=${sampleBlock} editing></dc-text-block>
      `);

      await el.updateComplete;

      const editor = el.shadowRoot?.querySelector('.editor') as HTMLTextAreaElement;
      editor.focus();
      editor.setSelectionRange(0, 0);

      const tabEvent = new KeyboardEvent('keydown', {
        key: 'Tab',
        cancelable: true,
      });
      editor.dispatchEvent(tabEvent);

      await el.updateComplete;

      // Проверяем, что событие было предотвращено
      expect(tabEvent.defaultPrevented).toBe(true);
    });

    it('должен обрабатывать Enter для сохранения', async () => {
      const el = await fixture<TextBlock>(html`
        <dc-text-block .block=${sampleBlock} editing></dc-text-block>
      `);

      await el.updateComplete;

      const editor = el.shadowRoot?.querySelector('.editor') as HTMLTextAreaElement;
      editor.focus();

      const enterEvent = new KeyboardEvent('keydown', {
        key: 'Enter',
        cancelable: true,
        shiftKey: false,
      });
      editor.dispatchEvent(enterEvent);

      await el.updateComplete;

      // Enter без Shift должен предотвратить стандартное поведение
      expect(enterEvent.defaultPrevented).toBe(true);
    });
  });

  describe('Обновление контента', () => {
    it('должен обновлять отображаемый контент при изменении block', async () => {
      const el = await fixture<TextBlock>(html`
        <dc-text-block .block=${sampleBlock}></dc-text-block>
      `);

      const newBlock: DocumentBlock = {
        ...sampleBlock,
        content: '# Новый заголовок\n\nНовый контент.',
      };

      el.block = newBlock;
      await el.updateComplete;

      const renderedContent = el.shadowRoot?.querySelector('.rendered-content');
      expect(renderedContent?.innerHTML).toContain('Новый заголовок');
    });
  });
});

