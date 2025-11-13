/**
 * Типы для системы документации docs-constructor
 * 
 * @module types/document
 */

/**
 * Поддерживаемые типы блоков документа
 */
export type BlockType =
  | 'text'       // Текстовый блок с Markdown
  | 'code'       // Блок кода с подсветкой синтаксиса
  | 'section'    // Секция/заголовок (может содержать дочерние блоки)
  | 'image'      // Изображение
  | 'quote'      // Цитата
  | 'table'      // Таблица
  | 'comparison' // Сравнение (два столбца)
  | 'diagram';   // Диаграмма (Mermaid или d3)

/**
 * Блок документа с древовидной структурой.
 * Использует рекурсивную структуру через поле children.
 * 
 * @example
 * ```typescript
 * const block: DocumentBlock = {
 *   id: '1',
 *   type: 'section',
 *   content: 'Глава 1',
 *   children: [
 *     {
 *       id: '1-1',
 *       type: 'text',
 *       content: '# Введение',
 *       parentId: '1',
 *       order: 0
 *     }
 *   ],
 *   order: 0
 * };
 * ```
 */
export interface DocumentBlock {
  /** Уникальный идентификатор блока */
  id: string;

  /** Тип блока */
  type: BlockType;

  /** Содержимое блока (Markdown, код, текст и т.д.) */
  content: string;

  /** Дочерние блоки (рекурсивная структура) */
  children?: DocumentBlock[];

  /** ID родительского блока (null для корневых блоков) */
  parentId?: string | null;

  /** Порядок блока среди соседей */
  order?: number;

  /** Язык программирования (для type: 'code') */
  language?: string;

  /** Уровень заголовка (для type: 'section') */
  level?: number;

  /** Дополнительные метаданные блока */
  metadata?: Record<string, unknown>;
}

/**
 * Режимы работы приложения
 */
export type AppMode = 'editing' | 'preview' | 'presentation';

/**
 * Состояние приложения
 */
export interface AppState {
  /** Название документа */
  title: string;

  /** Описание документа */
  description: string;

  /** Корневые блоки документа (древовидная структура) */
  blocks: DocumentBlock[];

  /** ID выбранного блока */
  selectedBlockId: string | null;

  /** Режим работы приложения */
  mode: AppMode;

  /** Версия формата документа */
  version?: string;

  /** Дата последнего изменения */
  lastModified?: string;
}

/**
 * Данные для экспорта документа
 */
export interface ExportedDocument {
  title: string;
  description: string;
  blocks: DocumentBlock[];
  version: string;
  exportedAt: string;
}

/**
 * Type guard для проверки валидности DocumentBlock
 * 
 * @param data - Проверяемые данные
 * @returns true, если данные соответствуют интерфейсу DocumentBlock
 */
// eslint-disable-next-line complexity -- Type guard requires multiple checks for data validation
export function isDocumentBlock(data: unknown): data is DocumentBlock {
  if (typeof data !== 'object' || data === null) {
    return false;
  }

  const block = data as Record<string, unknown>;

  // Проверка обязательных полей
  if (typeof block.id !== 'string') return false;
  if (typeof block.type !== 'string') return false;
  if (typeof block.content !== 'string') return false;

  // Проверка опциональных полей
  if (block.children !== undefined && !Array.isArray(block.children)) return false;
  if (block.parentId !== undefined && typeof block.parentId !== 'string' && block.parentId !== null) return false;
  if (block.order !== undefined && typeof block.order !== 'number') return false;

  return true;
}

/**
 * Type guard для проверки валидности ExportedDocument
 * 
 * @param data - Проверяемые данные
 * @returns true, если данные соответствуют интерфейсу ExportedDocument
 */
export function isExportedDocument(data: unknown): data is ExportedDocument {
  if (typeof data !== 'object' || data === null) {
    return false;
  }

  const doc = data as Record<string, unknown>;

  return (
    typeof doc.title === 'string' &&
    typeof doc.description === 'string' &&
    Array.isArray(doc.blocks) &&
    typeof doc.version === 'string' &&
    typeof doc.exportedAt === 'string'
  );
}

