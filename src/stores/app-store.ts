/**
 * Главный store приложения с поддержкой древовидной структуры блоков.
 * Использует MobX для реактивности и tree-operations для безопасной работы с деревом.
 * 
 * @module stores/app-store
 */

import { makeObservable, observable, action, computed } from 'mobx';
import type { DocumentBlock, AppState, AppMode, ExportedDocument } from '../types/document';
import { isExportedDocument } from '../types/document';
import {
  findBlockById,
  findParentBlock,
  addBlockToParent,
  removeBlock,
  updateBlock,
  moveBlock as moveBlockInTree,
  countBlocks,
  flattenBlocks,
  getBlockPath,
  validateTreeStructure,
  getTreeDepth
} from '../utils/tree-operations';

/**
 * Главный класс хранилища состояния приложения
 */
class AppStore {
  /** Состояние приложения */
  state: AppState = {
    title: 'Новый документ',
    description: 'Описание документа',
    blocks: [], // Корневые блоки с древовидной структурой
    selectedBlockId: null,
    mode: 'editing',
    version: '2.0',
    lastModified: new Date().toISOString()
  };

  constructor() {
    makeObservable(this, {
      state: observable,
      setTitle: action,
      setDescription: action,
      addBlock: action,
      removeBlock: action,
      updateBlock: action,
      setSelectedBlock: action,
      setMode: action,
      moveBlock: action,
      importDocument: action,
      clearDocument: action,
      blocksCount: computed,
      flatBlocks: computed,
      treeDepth: computed,
      selectedBlock: computed
    });
  }

  // ==================== Базовые действия ====================

  /**
   * Устанавливает название документа
   * 
   * @param title - Новое название
   */
  setTitle = (title: string): void => {
    this.state.title = title;
    this.updateLastModified();
  };

  /**
   * Устанавливает описание документа
   * 
   * @param description - Новое описание
   */
  setDescription = (description: string): void => {
    this.state.description = description;
    this.updateLastModified();
  };

  /**
   * Устанавливает режим работы приложения
   * 
   * @param mode - Режим ('editing' | 'preview' | 'presentation')
   */
  setMode = (mode: AppMode): void => {
    this.state.mode = mode;
  };

  /**
   * Устанавливает выбранный блок
   * 
   * @param blockId - ID блока для выбора (null для снятия выделения)
   */
  setSelectedBlock = (blockId: string | null): void => {
    this.state.selectedBlockId = blockId;
  };

  // ==================== Операции с блоками ====================

  /**
   * Добавляет новый блок к родителю или в корень
   * 
   * @param block - Данные блока (без id, он генерируется автоматически)
   * @param parentId - ID родительского блока (null для корневого уровня)
   * 
   * @example
   * ```typescript
   * appStore.addBlock({
   *   type: 'text',
   *   content: '# Hello World'
   * }, null); // Добавляет в корень
   * 
   * appStore.addBlock({
   *   type: 'text',
   *   content: 'Nested content'
   * }, 'parent-id'); // Добавляет как дочерний блок
   * ```
   */
  addBlock = (block: Omit<DocumentBlock, 'id'>, parentId: string | null = null): string => {
    const newBlock: DocumentBlock = {
      id: this.generateBlockId(),
      type: block.type,
      content: block.content,
      ...( block.children !== undefined && { children: block.children }),
      ...( parentId !== null && { parentId }),
      order: this.getNextOrder(parentId),
      ...( block.language !== undefined && { language: block.language }),
      ...( block.level !== undefined && { level: block.level }),
      ...( block.metadata !== undefined && { metadata: block.metadata })
    };

    this.state.blocks = addBlockToParent(newBlock, parentId, this.state.blocks);
    this.state.selectedBlockId = newBlock.id;
    this.updateLastModified();

    return newBlock.id;
  };

  /**
   * Удаляет блок из дерева (включая все дочерние блоки)
   * 
   * @param blockId - ID удаляемого блока
   */
  removeBlock = (blockId: string): void => {
    this.state.blocks = removeBlock(blockId, this.state.blocks);
    
    if (this.state.selectedBlockId === blockId) {
      this.state.selectedBlockId = null;
    }
    
    this.updateLastModified();
  };

  /**
   * Обновляет данные блока
   * 
   * @param blockId - ID обновляемого блока
   * @param updates - Частичные данные для обновления
   * 
   * @example
   * ```typescript
   * appStore.updateBlock('block-id', {
   *   content: 'Updated content',
   *   metadata: { edited: true }
   * });
   * ```
   */
  updateBlock = (blockId: string, updates: Partial<DocumentBlock>): void => {
    this.state.blocks = updateBlock(blockId, updates, this.state.blocks);
    this.updateLastModified();
  };

  /**
   * Перемещает блок в новую позицию
   * 
   * @param blockId - ID перемещаемого блока
   * @param newParentId - ID нового родителя (null для корня)
   * @param newOrder - Новая позиция среди соседей
   * 
   * @example
   * ```typescript
   * // Переместить блок в корень на первую позицию
   * appStore.moveBlock('block-id', null, 0);
   * 
   * // Переместить блок к другому родителю
   * appStore.moveBlock('block-id', 'new-parent-id', 2);
   * ```
   */
  moveBlock = (blockId: string, newParentId: string | null, newOrder: number): void => {
    this.state.blocks = moveBlockInTree(blockId, newParentId, newOrder, this.state.blocks);
    this.updateLastModified();
  };

  // ==================== Вспомогательные методы ====================

  /**
   * Находит блок по ID
   * 
   * @param blockId - ID искомого блока
   * @returns Найденный блок или null
   */
  findBlock = (blockId: string): DocumentBlock | null => findBlockById(blockId, this.state.blocks);

  /**
   * Находит родительский блок
   * 
   * @param blockId - ID блока, родителя которого нужно найти
   * @returns Родительский блок или null
   */
  findParent = (blockId: string): DocumentBlock | null => findParentBlock(blockId, this.state.blocks);

  /**
   * Получает путь от корня до блока (breadcrumbs)
   * 
   * @param blockId - ID блока
   * @returns Массив блоков от корня до целевого блока
   */
  getPath = (blockId: string): DocumentBlock[] => getBlockPath(blockId, this.state.blocks);

  /**
   * Генерирует уникальный ID для нового блока
   * 
   * @returns Уникальный ID
   */
  private generateBlockId(): string {
    return `block-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  };

  /**
   * Получает следующий order для нового блока
   * 
   * @param parentId - ID родительского блока (null для корня)
   * @returns Следующий order
   */
  private getNextOrder(parentId: string | null): number {
    if (parentId === null) {
      return this.state.blocks.length;
    }

    const parent = this.findBlock(parentId);
    return parent?.children?.length ?? 0;
  };

  /**
   * Обновляет дату последнего изменения
   */
  private updateLastModified(): void {
    this.state.lastModified = new Date().toISOString();
  };

  // ==================== Computed значения ====================

  /**
   * Общее количество блоков в документе (включая вложенные)
   */
  get blocksCount(): number {
    return countBlocks(this.state.blocks);
  }

  /**
   * Все блоки в плоском виде (линеаризация дерева)
   */
  get flatBlocks(): DocumentBlock[] {
    return flattenBlocks(this.state.blocks);
  }

  /**
   * Максимальная глубина дерева блоков
   */
  get treeDepth(): number {
    return getTreeDepth(this.state.blocks);
  }

  /**
   * Текущий выбранный блок
   */
  get selectedBlock(): DocumentBlock | null {
    if (this.state.selectedBlockId === null) {
      return null;
    }
    return this.findBlock(this.state.selectedBlockId);
  }

  // ==================== Импорт/Экспорт ====================

  /**
   * Экспортирует документ в JSON
   * 
   * @returns JSON строка с данными документа
   * 
   * @example
   * ```typescript
   * const json = appStore.exportDocument();
   * const blob = new Blob([json], { type: 'application/json' });
   * const url = URL.createObjectURL(blob);
   * // Можно скачать файл
   * ```
   */
  exportDocument = (): string => {
    const doc: ExportedDocument = {
      title: this.state.title,
      description: this.state.description,
      blocks: this.state.blocks,
      version: this.state.version ?? '2.0',
      exportedAt: new Date().toISOString()
    };

    return JSON.stringify(doc, null, 2);
  };

  /**
   * Импортирует документ из JSON с валидацией
   * 
   * @param jsonString - JSON строка с данными документа
   * @throws Error если формат документа неверный
   * 
   * @example
   * ```typescript
   * try {
   *   appStore.importDocument(jsonString);
   *   console.log('Document imported successfully');
   * } catch (error) {
   *   console.error('Import failed:', error);
   * }
   * ```
   */
  importDocument = (jsonString: string): void => {
    try {
      const data = JSON.parse(jsonString) as unknown;

      // Валидация структуры документа
      if (!isExportedDocument(data)) {
        throw new Error('Неверная структура документа');
      }

      // Валидация древовидной структуры блоков
      if (!validateTreeStructure(data.blocks)) {
        throw new Error('Неверная структура дерева блоков');
      }

      // Импортируем данные
      this.state.title = data.title;
      this.state.description = data.description;
      this.state.blocks = data.blocks;
      this.state.selectedBlockId = null;
      this.state.version = data.version;
      this.updateLastModified();

      // eslint-disable-next-line no-console -- Import success log for debugging
      console.log(`[AppStore] Document imported: ${this.blocksCount} blocks, depth: ${this.treeDepth}`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      throw new Error(`Ошибка импорта документа: ${errorMessage}`, { cause: error });
    }
  };

  /**
   * Очищает документ (создает новый пустой)
   * 
   * @example
   * ```typescript
   * appStore.clearDocument();
   * ```
   */
  clearDocument = (): void => {
    this.state.title = 'Новый документ';
    this.state.description = 'Описание документа';
    this.state.blocks = [];
    this.state.selectedBlockId = null;
    this.state.mode = 'editing';
    this.updateLastModified();
  };

  // ==================== Debug утилиты ====================

  /**
   * Валидирует текущую структуру дерева блоков
   * 
   * @returns true, если структура валидна
   */
  validateTree = (): boolean => validateTreeStructure(this.state.blocks);

  /**
   * Выводит статистику документа в консоль
   */
  printStats = (): void => {
    /* eslint-disable no-console -- Debug statistics output */
    console.log('=== Document Statistics ===');
    console.log('Title:', this.state.title);
    console.log('Total blocks:', this.blocksCount);
    console.log('Tree depth:', this.treeDepth);
    console.log('Root blocks:', this.state.blocks.length);
    console.log('Selected block:', this.state.selectedBlockId);
    console.log('Mode:', this.state.mode);
    console.log('Last modified:', this.state.lastModified);
    console.log('Tree valid:', this.validateTree());
    /* eslint-enable no-console */
  };
}

/**
 * Глобальный экземпляр store
 */
export const appStore = new AppStore();

/**
 * Export для типизации и создания новых экземпляров
 */
export { AppStore };
export default appStore;
