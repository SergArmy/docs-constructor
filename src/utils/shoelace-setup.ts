/**
 * Инициализация и настройка Shoelace UI библиотеки
 * 
 * @module utils/shoelace-setup
 */

import { setBasePath, registerIconLibrary } from '@shoelace-style/shoelace';

/**
 * Конфигурирует Shoelace для работы в приложении.
 * Должна быть вызвана один раз при инициализации приложения.
 * 
 * @example
 * ```typescript
 * // В main.ts или index.ts
 * import { setupShoelace } from './utils/shoelace-setup';
 * setupShoelace();
 * ```
 */
export function setupShoelace(): void {
  // Устанавливаем базовый путь для ресурсов Shoelace
  setBasePath('/node_modules/@shoelace-style/shoelace/dist');

  // Регистрируем библиотеки иконок
  registerDefaultIconLibrary();
  
  // eslint-disable-next-line no-console -- Initialization log for debugging
  console.log('[Shoelace] Initialized successfully');
}

/**
 * Регистрирует иконки по умолчанию для Shoelace
 */
function registerDefaultIconLibrary(): void {
  // Shoelace использует Bootstrap Icons по умолчанию
  // Можно добавить кастомные библиотеки иконок
  
  registerIconLibrary('system', {
    resolver: (name) => {
      const match = /^(.*?)\/(.*?)$/.exec(name);
      if (match) {
        const [, library, icon] = match;
        return `/node_modules/@shoelace-style/shoelace/dist/assets/icons/${library}/${icon}.svg`;
      }
      return `/node_modules/@shoelace-style/shoelace/dist/assets/icons/default/${name}.svg`;
    },
    mutator: (svg) => { svg.setAttribute('fill', 'currentColor'); }
  });

  // Регистрируем кастомные иконки приложения (если есть)
  registerIconLibrary('custom', {
    resolver: (name) => `/assets/icons/${name}.svg`,
    mutator: (svg) => { svg.setAttribute('fill', 'currentColor'); }
  });
}

/**
 * Импортирует необходимые компоненты Shoelace.
 * Вызывайте эту функцию для загрузки базовых компонентов.
 * 
 * @example
 * ```typescript
 * import { loadShoelaceComponents } from './utils/shoelace-setup';
 * await loadShoelaceComponents();
 * ```
 */
export async function loadShoelaceComponents(): Promise<void> {
  // Базовые компоненты для UI
  await Promise.all([
    import('@shoelace-style/shoelace/dist/components/button/button.js'),
    import('@shoelace-style/shoelace/dist/components/icon/icon.js'),
    import('@shoelace-style/shoelace/dist/components/icon-button/icon-button.js'),
    import('@shoelace-style/shoelace/dist/components/input/input.js'),
    import('@shoelace-style/shoelace/dist/components/textarea/textarea.js'),
    import('@shoelace-style/shoelace/dist/components/select/select.js'),
    import('@shoelace-style/shoelace/dist/components/option/option.js'),
    import('@shoelace-style/shoelace/dist/components/dialog/dialog.js'),
    import('@shoelace-style/shoelace/dist/components/dropdown/dropdown.js'),
    import('@shoelace-style/shoelace/dist/components/menu/menu.js'),
    import('@shoelace-style/shoelace/dist/components/menu-item/menu-item.js'),
    import('@shoelace-style/shoelace/dist/components/divider/divider.js'),
    import('@shoelace-style/shoelace/dist/components/tooltip/tooltip.js'),
    import('@shoelace-style/shoelace/dist/components/badge/badge.js'),
    import('@shoelace-style/shoelace/dist/components/card/card.js'),
    import('@shoelace-style/shoelace/dist/components/details/details.js'),
    import('@shoelace-style/shoelace/dist/components/alert/alert.js'),
    import('@shoelace-style/shoelace/dist/components/spinner/spinner.js'),
    import('@shoelace-style/shoelace/dist/components/tab/tab.js'),
    import('@shoelace-style/shoelace/dist/components/tab-group/tab-group.js'),
    import('@shoelace-style/shoelace/dist/components/tab-panel/tab-panel.js')
  ]);

  // eslint-disable-next-line no-console -- Components loading log for debugging
  console.log('[Shoelace] Components loaded');
}

/**
 * Применяет кастомную тему к Shoelace через CSS переменные.
 * 
 * @param theme - Объект с переопределениями CSS переменных
 * 
 * @example
 * ```typescript
 * applyCustomTheme({
 *   '--sl-color-primary-600': '#3b82f6',
 *   '--sl-border-radius-medium': '8px'
 * });
 * ```
 */
export function applyCustomTheme(theme: Record<string, string>): void {
  const root = document.documentElement;

  for (const [property, value] of Object.entries(theme)) {
    root.style.setProperty(property, value);
  }

  // eslint-disable-next-line no-console -- Theme application log for debugging
  console.log('[Shoelace] Custom theme applied');
}

/**
 * Предустановленные темы для Shoelace
 */
export const SHOELACE_THEMES = {
  /** Светлая тема с синим акцентом */
  light: {
    '--sl-color-primary-50': '#eff6ff',
    '--sl-color-primary-100': '#dbeafe',
    '--sl-color-primary-200': '#bfdbfe',
    '--sl-color-primary-300': '#93c5fd',
    '--sl-color-primary-400': '#60a5fa',
    '--sl-color-primary-500': '#3b82f6',
    '--sl-color-primary-600': '#2563eb',
    '--sl-color-primary-700': '#1d4ed8',
    '--sl-color-primary-800': '#1e40af',
    '--sl-color-primary-900': '#1e3a8a',
    '--sl-color-primary-950': '#172554',

    '--sl-border-radius-small': '0.25rem',
    '--sl-border-radius-medium': '0.5rem',
    '--sl-border-radius-large': '0.75rem',
    '--sl-border-radius-x-large': '1rem',

    '--sl-font-sans': '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    '--sl-font-mono': '"Fira Code", "Cascadia Code", Consolas, monospace'
  },

  /** Темная тема */
  dark: {
    '--sl-color-primary-50': '#172554',
    '--sl-color-primary-100': '#1e3a8a',
    '--sl-color-primary-200': '#1e40af',
    '--sl-color-primary-300': '#1d4ed8',
    '--sl-color-primary-400': '#2563eb',
    '--sl-color-primary-500': '#3b82f6',
    '--sl-color-primary-600': '#60a5fa',
    '--sl-color-primary-700': '#93c5fd',
    '--sl-color-primary-800': '#bfdbfe',
    '--sl-color-primary-900': '#dbeafe',
    '--sl-color-primary-950': '#eff6ff',

    '--sl-color-neutral-0': '#ffffff',
    '--sl-color-neutral-50': '#f8fafc',
    '--sl-color-neutral-100': '#f1f5f9',
    '--sl-color-neutral-200': '#e2e8f0',
    '--sl-color-neutral-300': '#cbd5e1',
    '--sl-color-neutral-400': '#94a3b8',
    '--sl-color-neutral-500': '#64748b',
    '--sl-color-neutral-600': '#475569',
    '--sl-color-neutral-700': '#334155',
    '--sl-color-neutral-800': '#1e293b',
    '--sl-color-neutral-900': '#0f172a',
    '--sl-color-neutral-950': '#020617',

    '--sl-panel-background-color': 'var(--sl-color-neutral-900)',
    '--sl-panel-border-color': 'var(--sl-color-neutral-800)'
  }
} as const;

/**
 * Получает текущую тему системы (light/dark)
 * 
 * @returns 'light' или 'dark'
 */
export function getSystemTheme(): 'light' | 'dark' {
  if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

/**
 * Слушает изменения системной темы и применяет соответствующую тему Shoelace
 * 
 * @param callback - Функция, вызываемая при изменении темы
 * @returns Функция для отмены подписки
 * 
 * @example
 * ```typescript
 * const unsubscribe = watchSystemTheme((theme) => {
 *   applyCustomTheme(SHOELACE_THEMES[theme]);
 * });
 * 
 * // Позже, для отмены подписки:
 * unsubscribe();
 * ```
 */
export function watchSystemTheme(callback: (theme: 'light' | 'dark') => void): () => void {
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

  const handler = (e: MediaQueryListEvent): void => {
    const newTheme = e.matches ? 'dark' : 'light';
    callback(newTheme);
  };

  mediaQuery.addEventListener('change', handler);

  // Вызываем callback с текущей темой
  callback(getSystemTheme());

  // Возвращаем функцию для отмены подписки
  return () => {
    mediaQuery.removeEventListener('change', handler);
  };
}

