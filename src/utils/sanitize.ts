/**
 * Утилиты для безопасной обработки пользовательского контента.
 * ОБЯЗАТЕЛЬНО использовать перед рендерингом HTML!
 * 
 * @module utils/sanitize
 */

import DOMPurify from 'dompurify';
import { marked } from 'marked';

/**
 * Конфигурация DOMPurify для разных типов контента
 */

import type { Config } from 'dompurify';

/** Стандартная конфигурация для текстовых блоков (Markdown) */
const MARKDOWN_CONFIG: Config = {
  ALLOWED_TAGS: [
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'p', 'br', 'hr',
    'strong', 'em', 'u', 's', 'mark',
    'code', 'pre',
    'ul', 'ol', 'li',
    'blockquote',
    'a',
    'img',
    'table', 'thead', 'tbody', 'tr', 'th', 'td',
    'div', 'span'
  ],
  ALLOWED_ATTR: [
    'href', 'title', 'target', 'rel',
    'src', 'alt', 'width', 'height',
    'class', 'id',
    'colspan', 'rowspan'
  ],
  ALLOWED_URI_REGEXP: /^(?:(?:(?:f|ht)tps?|mailto|tel|data):|[^a-z]|[a-z+.-]+(?:[^a-z+.\-:]|$))/i,
  ALLOW_DATA_ATTR: false,
  SAFE_FOR_TEMPLATES: true
};

/** Строгая конфигурация для пользовательского ввода */
const STRICT_CONFIG: Config = {
  ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'code'],
  ALLOWED_ATTR: [],
  ALLOW_DATA_ATTR: false,
  SAFE_FOR_TEMPLATES: true
};

/** Конфигурация для кода (практически без изменений) */
const CODE_CONFIG: Config = {
  ALLOWED_TAGS: ['code', 'pre', 'span', 'div'],
  ALLOWED_ATTR: ['class', 'data-language'],
  ALLOW_DATA_ATTR: false,
  SAFE_FOR_TEMPLATES: true
};

/**
 * Санитизирует HTML строку с заданной конфигурацией
 * 
 * @param html - HTML строка для санитизации
 * @param config - Конфигурация DOMPurify (по умолчанию MARKDOWN_CONFIG)
 * @returns Безопасный HTML
 * 
 * @example
 * ```typescript
 * const safeHtml = sanitizeHtml('<script>alert("xss")</script><p>Safe text</p>');
 * // Результат: '<p>Safe text</p>'
 * ```
 */
export function sanitizeHtml(
  html: string,
  config: Config = MARKDOWN_CONFIG
): string {
  return DOMPurify.sanitize(html, config);
}

/**
 * Парсит и санитизирует Markdown контент
 * 
 * @param markdown - Markdown строка
 * @param config - Конфигурация DOMPurify (по умолчанию MARKDOWN_CONFIG)
 * @returns Безопасный HTML
 * 
 * @example
 * ```typescript
 * const html = sanitizeMarkdown('# Hello\n\n<script>alert("xss")</script>');
 * // Результат: '<h1>Hello</h1>' (без скрипта)
 * ```
 */
export function sanitizeMarkdown(
  markdown: string,
  config: Config = MARKDOWN_CONFIG
): string {
  const html = marked.parse(markdown, {
    breaks: true,
    gfm: true
  }) as string;
  
  return DOMPurify.sanitize(html, config);
}

/**
 * Санитизирует код (минимальная обработка, в основном для безопасности)
 * 
 * @param code - Код для санитизации
 * @param language - Язык программирования (для подсветки)
 * @returns Безопасный HTML с обернутым кодом
 * 
 * @example
 * ```typescript
 * const html = sanitizeCode('const x = 1;', 'javascript');
 * ```
 */
export function sanitizeCode(code: string, language?: string): string {
  // Экранируем HTML сущности
  const escaped = code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');

  const languageClass = language ? ` class="language-${language}"` : '';
  const languageAttr = language ? ` data-language="${language}"` : '';
  
  const html = `<pre><code${languageClass}${languageAttr}>${escaped}</code></pre>`;
  
  return DOMPurify.sanitize(html, CODE_CONFIG);
}

/**
 * Строгая санитизация для пользовательского ввода
 * (оставляет только базовые теги форматирования)
 * 
 * @param html - HTML для санитизации
 * @returns Строго санитизированный HTML
 * 
 * @example
 * ```typescript
 * const safe = sanitizeUserInput('<div class="danger"><script>xss</script>text</div>');
 * // Результат: '<p>text</p>'
 * ```
 */
export function sanitizeUserInput(html: string): string {
  return DOMPurify.sanitize(html, STRICT_CONFIG);
}

/**
 * Проверяет, содержит ли строка потенциально опасный контент
 * 
 * @param content - Проверяемый контент
 * @returns true, если контент потенциально опасен
 * 
 * @example
 * ```typescript
 * if (hasUnsafeContent('<script>alert(1)</script>')) {
 *   console.warn('Unsafe content detected!');
 * }
 * ```
 */
export function hasUnsafeContent(content: string): boolean {
  const dangerous = [
    /<script/i,
    /javascript:/i,
    /on\w+\s*=/i, // onclick, onerror, etc.
    /<iframe/i,
    /<object/i,
    /<embed/i,
    /eval\(/i,
    /expression\(/i
  ];

  return dangerous.some(pattern => pattern.test(content));
}

/**
 * Удаляет все HTML теги из строки
 * 
 * @param html - HTML строка
 * @returns Чистый текст без тегов
 * 
 * @example
 * ```typescript
 * const text = stripHtml('<p>Hello <strong>World</strong></p>');
 * // Результат: 'Hello World'
 * ```
 */
export function stripHtml(html: string): string {
  return DOMPurify.sanitize(html, { ALLOWED_TAGS: [] });
}

/**
 * Санитизирует URL для безопасного использования в атрибутах
 * 
 * @param url - URL для проверки
 * @returns Безопасный URL или пустая строка, если URL небезопасен
 * 
 * @example
 * ```typescript
 * const safeUrl = sanitizeUrl('javascript:alert(1)');
 * // Результат: '' (пустая строка)
 * 
 * const validUrl = sanitizeUrl('https://example.com');
 * // Результат: 'https://example.com'
 * ```
 */
export function sanitizeUrl(url: string): string {
  const allowedProtocols = ['http:', 'https:', 'mailto:', 'tel:', 'data:'];
  
  try {
    const parsed = new URL(url, window.location.href);
    return allowedProtocols.includes(parsed.protocol) ? parsed.href : '';
  } catch {
    // Невалидный URL
    return '';
  }
}

/**
 * Конфигурирует DOMPurify для работы с Shadow DOM (если требуется)
 * 
 * @example
 * ```typescript
 * // Вызвать один раз при инициализации приложения
 * configureDOMPurify();
 * ```
 */
export function configureDOMPurify(): void {
  // Добавляем хуки для дополнительной безопасности
  DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    // Устанавливаем rel="noopener noreferrer" для всех внешних ссылок
    if (node.tagName === 'A' && node.hasAttribute('target')) {
      node.setAttribute('rel', 'noopener noreferrer');
    }

    // Добавляем loading="lazy" для изображений
    if (node.tagName === 'IMG' && !node.hasAttribute('loading')) {
      node.setAttribute('loading', 'lazy');
    }
  });
}

/**
 * Экспортируем конфигурации для кастомного использования
 */
export const SANITIZE_CONFIGS = {
  MARKDOWN: MARKDOWN_CONFIG,
  STRICT: STRICT_CONFIG,
  CODE: CODE_CONFIG
} as const;

