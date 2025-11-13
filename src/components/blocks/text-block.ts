/**
 * Text Block Component - отображает и редактирует Markdown контент.
 *
 * Компонент поддерживает:
 * - Рендеринг Markdown с безопасной санитизацией через DOMPurify
 * - In-place редактирование (как Notion)
 * - Поддержку вложенных блоков через slot
 * - Интеграцию с appStore для обновления контента
 *
 * @element dc-text-block
 * @fires {CustomEvent<string>} content-change - Событие изменения контента
 * @fires {CustomEvent<string>} block-select - Событие выбора блока
 *
 * @slot - Слот для вложенных дочерних блоков
 *
 * @cssprop --text-block-padding - Внутренние отступы блока (по умолчанию: 1rem)
 * @cssprop --text-block-border-radius - Скругление углов (по умолчанию: 8px)
 * @csspart content - Обертка контента
 * @csspart editor - Редактор (textarea)
 */

import { LitElement, html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import type { DocumentBlock } from '../../types/document';
import { sanitizeMarkdown } from '../../utils/sanitize';
import '@shoelace-style/shoelace/dist/components/icon/icon.js';

@customElement('dc-text-block')
export class TextBlock extends LitElement {
  static styles = css`
    :host {
      display: block;
      position: relative;
    }

    .text-block {
      padding: var(--text-block-padding, 1rem);
      border-radius: var(--text-block-border-radius, 8px);
      transition: background-color 0.2s ease, box-shadow 0.2s ease;
    }

    :host([selected]) .text-block {
      background-color: var(--sl-color-primary-50, #eff6ff);
      box-shadow: 0 0 0 2px var(--sl-color-primary-500, #3b82f6);
    }

    :host(:hover) .text-block {
      background-color: var(--sl-color-neutral-50, #f9fafb);
    }

    .content-wrapper {
      position: relative;
      min-height: 1.5rem;
    }

    .rendered-content {
      width: 100%;
      line-height: 1.6;
      color: var(--sl-color-neutral-900, #111827);
    }

    .rendered-content :global(h1),
    .rendered-content :global(h2),
    .rendered-content :global(h3),
    .rendered-content :global(h4),
    .rendered-content :global(h5),
    .rendered-content :global(h6) {
      margin-top: 1.5em;
      margin-bottom: 0.5em;
      font-weight: 600;
      line-height: 1.25;
    }

    .rendered-content :global(h1) {
      font-size: 2em;
      border-bottom: 1px solid var(--sl-color-neutral-200, #e5e7eb);
      padding-bottom: 0.3em;
    }

    .rendered-content :global(h2) {
      font-size: 1.5em;
    }

    .rendered-content :global(h3) {
      font-size: 1.25em;
    }

    .rendered-content :global(p) {
      margin: 0.75em 0;
    }

    .rendered-content :global(ul),
    .rendered-content :global(ol) {
      margin: 0.75em 0;
      padding-left: 2em;
    }

    .rendered-content :global(li) {
      margin: 0.25em 0;
    }

    .rendered-content :global(blockquote) {
      border-left: 4px solid var(--sl-color-primary-500, #3b82f6);
      padding-left: 1em;
      margin: 1em 0;
      color: var(--sl-color-neutral-600, #4b5563);
      font-style: italic;
    }

    .rendered-content :global(code) {
      background-color: var(--sl-color-neutral-100, #f3f4f6);
      padding: 0.2em 0.4em;
      border-radius: 4px;
      font-size: 0.9em;
      font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
    }

    .rendered-content :global(pre) {
      background-color: var(--sl-color-neutral-900, #111827);
      color: var(--sl-color-neutral-50, #f9fafb);
      padding: 1em;
      border-radius: 8px;
      overflow-x: auto;
      margin: 1em 0;
    }

    .rendered-content :global(pre code) {
      background-color: transparent;
      padding: 0;
      color: inherit;
    }

    .rendered-content :global(a) {
      color: var(--sl-color-primary-600, #2563eb);
      text-decoration: none;
    }

    .rendered-content :global(a:hover) {
      text-decoration: underline;
    }

    .rendered-content :global(img) {
      max-width: 100%;
      height: auto;
      border-radius: 8px;
      margin: 1em 0;
    }

    .editor {
      display: none;
      width: 100%;
      min-height: 100px;
      padding: 0.5rem;
      border: 2px solid var(--sl-color-primary-500, #3b82f6);
      border-radius: var(--text-block-border-radius, 8px);
      font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
      font-size: 0.9rem;
      line-height: 1.6;
      resize: vertical;
      background-color: var(--sl-color-neutral-0, #ffffff);
      color: var(--sl-color-neutral-900, #111827);
    }

    :host([editing]) .editor {
      display: block;
    }

    :host([editing]) .rendered-content {
      display: none;
    }

    .empty-state {
      color: var(--sl-color-neutral-400, #9ca3af);
      font-style: italic;
      min-height: 1.5rem;
    }

    .children-slot {
      margin-top: 1rem;
      padding-left: 1rem;
      border-left: 2px solid var(--sl-color-neutral-200, #e5e7eb);
    }
  `;

  /**
   * Блок документа для отображения
   */
  @property({ type: Object })
  block!: DocumentBlock;

  /**
   * Режим редактирования (управляется извне)
   */
  @property({ type: Boolean, reflect: true })
  editing = false;

  /**
   * Выбран ли блок
   */
  @property({ type: Boolean, reflect: true })
  selected = false;

  /**
   * Внутреннее состояние редактирования
   */
  @state()
  private _isEditing = false;

  /**
   * Временное значение для редактирования
   */
  @state()
  private _editValue = '';

  connectedCallback(): void {
    super.connectedCallback();
    this._editValue = this.block?.content ?? '';
  }

  updated(changedProperties: Map<string | number | symbol, unknown>): void {
    super.updated(changedProperties);

    if (changedProperties.has('block') && this.block) {
      this._editValue = this.block.content;
    }

    if (changedProperties.has('editing') && this.editing && !this._isEditing) {
      this._startEditing();
    }

    if (changedProperties.has('editing') && !this.editing && this._isEditing) {
      this._stopEditing();
    }
  }

  /**
   * Начинает редактирование блока
   */
  private _startEditing(): void {
    this._isEditing = true;
    this._editValue = this.block?.content ?? '';
    
    // Фокус на textarea после обновления DOM
    this.updateComplete.then(() => {
      const editor = this.shadowRoot?.querySelector('.editor') as HTMLTextAreaElement;
      if (editor) {
        editor.focus();
        // Устанавливаем курсор в конец
        editor.setSelectionRange(editor.value.length, editor.value.length);
      }
    });
  }

  /**
   * Останавливает редактирование и сохраняет изменения
   */
  private _stopEditing(): void {
    if (this._isEditing && this._editValue !== this.block?.content) {
      this._saveContent();
    }
    this._isEditing = false;
  }

  /**
   * Сохраняет изменения контента
   */
  private _saveContent(): void {
    if (!this.block) return;

    const newContent = this._editValue.trim();
    
    // Эмитируем событие изменения контента
    this.dispatchEvent(
      new CustomEvent('content-change', {
        detail: {
          blockId: this.block.id,
          content: newContent
        },
        bubbles: true,
        composed: true
      })
    );
  }

  /**
   * Обработчик клика по блоку для начала редактирования
   */
  private _handleClick(): void {
    if (!this.editing) return;

    this.dispatchEvent(
      new CustomEvent('block-select', {
        detail: { blockId: this.block?.id },
        bubbles: true,
        composed: true
      })
    );

    if (!this._isEditing) {
      this._startEditing();
    }
  }

  /**
   * Обработчик двойного клика для быстрого редактирования
   */
  private _handleDoubleClick(): void {
    if (!this.editing) return;
    this._startEditing();
  }

  /**
   * Обработчик изменения текста в редакторе
   */
  private _handleInput(event: Event): void {
    const target = event.target as HTMLTextAreaElement;
    this._editValue = target.value;
  }

  /**
   * Обработчик нажатия клавиш в редакторе
   */
  private _handleKeyDown(event: KeyboardEvent): void {
    // Escape - отменить редактирование
    if (event.key === 'Escape') {
      event.preventDefault();
      this._editValue = this.block?.content ?? '';
      this._isEditing = false;
      // Обновляем textarea напрямую
      const editor = event.target as HTMLTextAreaElement;
      if (editor) {
        editor.value = this._editValue;
      }
      return;
    }

    // Enter + Shift - новая строка
    // Enter без Shift - сохранить (если не пусто)
    if (event.key === 'Enter' && !event.shiftKey) {
      // Можно добавить логику для создания нового блока
      // Пока просто сохраняем
      event.preventDefault();
      this._stopEditing();
      return;
    }

    // Tab - вставка отступов (стандартное поведение)
    if (event.key === 'Tab') {
      event.preventDefault();
      const editor = event.target as HTMLTextAreaElement;
      const start = editor.selectionStart;
      const end = editor.selectionEnd;
      const value = editor.value;
      
      if (event.shiftKey) {
        // Shift+Tab - удалить отступ
        const beforeTab = value.substring(0, start);
        const afterTab = value.substring(end);
        const lines = beforeTab.split('\n');
        const lastLine = lines[lines.length - 1];
        
        if (lastLine && lastLine.startsWith('  ')) {
          const newValue = value.substring(0, start - 2) + value.substring(start);
          this._editValue = newValue;
          editor.setSelectionRange(start - 2, start - 2);
        }
      } else {
        // Tab - добавить отступ
        const newValue = value.substring(0, start) + '  ' + value.substring(end);
        this._editValue = newValue;
        editor.setSelectionRange(start + 2, start + 2);
      }
    }
  }

  /**
   * Обработчик потери фокуса редактора
   */
  private _handleBlur(): void {
    // Небольшая задержка, чтобы дать время для клика на кнопку сохранения
    setTimeout(() => {
      if (this._isEditing && !this.editing) {
        this._stopEditing();
      }
    }, 200);
  }

  /**
   * Рендерит контент блока
   */
  private _renderContent(): unknown {
    if (!this.block) {
      return html`<div class="empty-state">Пустой блок</div>`;
    }

    const content = this.block.content.trim();

    if (!content) {
      return html`<div class="empty-state">Нажмите для редактирования...</div>`;
    }

    // Безопасная санитизация Markdown
    const safeHtml = sanitizeMarkdown(content);

    return html`<div class="rendered-content" part="content">${unsafeHTML(safeHtml)}</div>`;
  }

  render(): unknown {
    if (!this.block) {
      return html`<div class="text-block">Ошибка: блок не найден</div>`;
    }

    const hasChildren = this.block.children && this.block.children.length > 0;

    return html`
      <div class="text-block" @click=${this._handleClick} @dblclick=${this._handleDoubleClick}>
        <div class="content-wrapper">
          ${this._renderContent()}
          <textarea
            class="editor"
            part="editor"
            .value=${this._editValue}
            @input=${this._handleInput}
            @keydown=${this._handleKeyDown}
            @blur=${this._handleBlur}
            placeholder="Введите Markdown текст..."
          ></textarea>
        </div>
        ${hasChildren
          ? html`<div class="children-slot">
              <slot></slot>
            </div>`
          : ''}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'dc-text-block': TextBlock;
  }
}

