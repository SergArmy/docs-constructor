import { LitElement, html, css } from 'lit';
import { customElement } from 'lit/decorators.js';
import { reaction } from 'mobx';
import { appStore } from './stores/app-store';
import './styles/globals.css';

@customElement('docs-constructor')
class DocsConstructor extends LitElement {
  static styles = css`
    :host {
      display: block;
      font-family: var(--font-family);
    }
  `;

  private _disposeReaction?: () => void;

  connectedCallback() {
    super.connectedCallback();
    // Подписываемся на изменения в MobX store
    this._disposeReaction = reaction(
      () => appStore.state,
      () => {
        // Принудительно обновляем компонент при изменении store
        this.requestUpdate();
      },
      { fireImmediately: false }
    );
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    // Отписываемся при размонтировании
    if (this._disposeReaction) {
      this._disposeReaction();
    }
  }

  render() {
    return html`
      <div class="min-h-screen bg-gray-50">
        <header class="bg-white shadow-sm border-b border-gray-200">
          <div class="max-w-7xl mx-auto px-4 py-4">
            <h1 class="text-2xl font-bold text-gray-900">${appStore.state.title}</h1>
            <p class="text-gray-600">${appStore.state.description}</p>
          </div>
        </header>
        
        <main class="max-w-7xl mx-auto px-4 py-8">
          <div class="grid grid-cols-1 gap-6">
            <!-- Блоки документа будут здесь -->
            ${appStore.state.blocks.map(block => html`
              <div class="card">
                <div class="flex justify-between items-center mb-4">
                  <span class="text-sm font-medium text-gray-500 uppercase">
                    ${block.type}
                  </span>
                  <span class="text-xs text-gray-400">${block.id}</span>
                </div>
                <div class="prose max-w-none">
                  ${block.type === 'code' 
                    ? html`<pre class="bg-gray-800 text-gray-100 p-4 rounded overflow-x-auto"><code>${block.content}</code></pre>`
                    : html`<p>${block.content}</p>`
                  }
                </div>
                ${block.language ? html`<div class="mt-2 text-xs text-gray-500">Language: ${block.language}</div>` : ''}
              </div>
            `)}
            
            <!-- Статистика -->
            <div class="card">
              <h3 class="text-lg font-semibold mb-4">Статистика документа</h3>
              <div class="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span class="text-gray-600">Всего блоков:</span>
                  <span class="ml-2 font-medium">${appStore.blocksCount}</span>
                </div>
                <div>
                  <span class="text-gray-600">Режим:</span>
                  <span class="ml-2 font-medium">${appStore.state.mode === 'editing' ? 'Редактирование' : 'Просмотр'}</span>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'docs-constructor': DocsConstructor;
  }
}
