/**
 * Утилиты для работы с древовидной структурой блоков документа.
 * Все операции изменения дерева должны использовать эти функции.
 * 
 * @module utils/tree-operations
 */

import type { DocumentBlock } from '../types/document';

/**
 * Находит блок по ID в древовидной структуре (DFS)
 * 
 * @param id - ID искомого блока
 * @param blocks - Массив блоков для поиска
 * @returns Найденный блок или null
 * 
 * @example
 * ```typescript
 * const block = findBlockById('123', appStore.state.blocks);
 * if (block) {
 *   console.log(block.content);
 * }
 * ```
 */
export function findBlockById(
  id: string,
  blocks: DocumentBlock[]
): DocumentBlock | null {
  for (const block of blocks) {
    if (block.id === id) {
      return block;
    }

    if (block.children && block.children.length > 0) {
      const found = findBlockById(id, block.children);
      if (found) {
        return found;
      }
    }
  }

  return null;
}

/**
 * Находит родительский блок для заданного блока
 * 
 * @param blockId - ID блока, родителя которого нужно найти
 * @param blocks - Массив блоков для поиска
 * @returns Родительский блок или null, если блок корневой
 * 
 * @example
 * ```typescript
 * const parent = findParentBlock('child-id', blocks);
 * if (parent) {
 *   console.log('Parent:', parent.content);
 * }
 * ```
 */
export function findParentBlock(
  blockId: string,
  blocks: DocumentBlock[]
): DocumentBlock | null {
  for (const block of blocks) {
    // Проверяем прямых детей
    if (block.children?.some(child => child.id === blockId)) {
      return block;
    }

    // Рекурсивно ищем в дочерних блоках
    if (block.children && block.children.length > 0) {
      const parent = findParentBlock(blockId, block.children);
      if (parent) {
        return parent;
      }
    }
  }

  return null;
}

/**
 * Добавляет блок к родительскому блоку или в корень дерева
 * 
 * @param block - Блок для добавления
 * @param parentId - ID родительского блока (null для корневого уровня)
 * @param blocks - Массив блоков
 * @returns Обновленный массив блоков
 * 
 * @example
 * ```typescript
 * const newBlocks = addBlockToParent(newBlock, 'parent-id', blocks);
 * appStore.state.blocks = newBlocks;
 * ```
 */
export function addBlockToParent(
  block: DocumentBlock,
  parentId: string | null,
  blocks: DocumentBlock[]
): DocumentBlock[] {
  // Если parentId === null, добавляем в корень
  if (parentId === null) {
    const newBlock = { ...block, parentId: null, order: blocks.length };
    return [...blocks, newBlock];
  }

  // Ищем родительский блок и добавляем в его children
  return blocks.map(b => {
    if (b.id === parentId) {
      const children = b.children ?? [];
      const newBlock = { ...block, parentId, order: children.length };
      return { ...b, children: [...children, newBlock] };
    }

    // Рекурсивно обрабатываем детей
    if (b.children && b.children.length > 0) {
      return { ...b, children: addBlockToParent(block, parentId, b.children) };
    }

    return b;
  });
}

/**
 * Удаляет блок из дерева (включая все дочерние блоки)
 * 
 * @param blockId - ID удаляемого блока
 * @param blocks - Массив блоков
 * @returns Обновленный массив блоков
 * 
 * @example
 * ```typescript
 * const newBlocks = removeBlock('block-id', blocks);
 * appStore.state.blocks = newBlocks;
 * ```
 */
export function removeBlock(
  blockId: string,
  blocks: DocumentBlock[]
): DocumentBlock[] {
  return blocks
    .filter(block => block.id !== blockId)
    .map(block => {
      if (block.children && block.children.length > 0) {
        return { ...block, children: removeBlock(blockId, block.children) };
      }
      return block;
    });
}

/**
 * Обновляет блок в дереве
 * 
 * @param blockId - ID обновляемого блока
 * @param updates - Частичные данные для обновления
 * @param blocks - Массив блоков
 * @returns Обновленный массив блоков
 * 
 * @example
 * ```typescript
 * const newBlocks = updateBlock('block-id', { content: 'New content' }, blocks);
 * appStore.state.blocks = newBlocks;
 * ```
 */
export function updateBlock(
  blockId: string,
  updates: Partial<DocumentBlock>,
  blocks: DocumentBlock[]
): DocumentBlock[] {
  return blocks.map(block => {
    if (block.id === blockId) {
      return { ...block, ...updates };
    }

    if (block.children && block.children.length > 0) {
      return { ...block, children: updateBlock(blockId, updates, block.children) };
    }

    return block;
  });
}

/**
 * Перемещает блок в новую позицию (меняет parentId и order)
 * 
 * @param blockId - ID перемещаемого блока
 * @param newParentId - ID нового родителя (null для корня)
 * @param newOrder - Новая позиция среди соседей
 * @param blocks - Массив блоков
 * @returns Обновленный массив блоков
 */
export function moveBlock(
  blockId: string,
  newParentId: string | null,
  newOrder: number,
  blocks: DocumentBlock[]
): DocumentBlock[] {
  // 1. Находим и извлекаем блок
  const block = findBlockById(blockId, blocks);
  if (!block) {
    return blocks;
  }

  // 2. Удаляем блок из текущей позиции
  let newBlocks = removeBlock(blockId, blocks);

  // 3. Обновляем parentId и order
  const updatedBlock = { ...block, parentId: newParentId, order: newOrder };

  // 4. Добавляем блок в новую позицию
  newBlocks = addBlockToParent(updatedBlock, newParentId, newBlocks);

  return newBlocks;
}

/**
 * Подсчитывает общее количество блоков в дереве
 * 
 * @param blocks - Массив блоков
 * @returns Общее количество блоков
 * 
 * @example
 * ```typescript
 * const total = countBlocks(appStore.state.blocks);
 * console.log(`Total blocks: ${total}`);
 * ```
 */
export function countBlocks(blocks: DocumentBlock[]): number {
  return blocks.reduce((count, block) => {
    const childrenCount = block.children ? countBlocks(block.children) : 0;
    return count + 1 + childrenCount;
  }, 0);
}

/**
 * Получает все блоки в плоском виде (линеаризация дерева)
 * 
 * @param blocks - Массив блоков
 * @returns Плоский массив всех блоков
 * 
 * @example
 * ```typescript
 * const flatBlocks = flattenBlocks(appStore.state.blocks);
 * flatBlocks.forEach(block => console.log(block.id));
 * ```
 */
export function flattenBlocks(blocks: DocumentBlock[]): DocumentBlock[] {
  const result: DocumentBlock[] = [];

  for (const block of blocks) {
    result.push(block);

    if (block.children && block.children.length > 0) {
      result.push(...flattenBlocks(block.children));
    }
  }

  return result;
}

/**
 * Получает путь от корня до блока (breadcrumbs)
 * 
 * @param blockId - ID блока
 * @param blocks - Массив блоков
 * @returns Массив блоков от корня до целевого блока
 * 
 * @example
 * ```typescript
 * const path = getBlockPath('block-id', blocks);
 * console.log(path.map(b => b.content).join(' > '));
 * ```
 */
export function getBlockPath(
  blockId: string,
  blocks: DocumentBlock[]
): DocumentBlock[] {
  for (const block of blocks) {
    if (block.id === blockId) {
      return [block];
    }

    if (block.children && block.children.length > 0) {
      const childPath = getBlockPath(blockId, block.children);
      if (childPath.length > 0) {
        return [block, ...childPath];
      }
    }
  }

  return [];
}

/**
 * Проверяет валидность древовидной структуры
 * 
 * @param blocks - Массив блоков для проверки
 * @returns true, если структура валидна
 * 
 * @example
 * ```typescript
 * if (!validateTreeStructure(blocks)) {
 *   console.error('Invalid tree structure!');
 * }
 * ```
 */
export function validateTreeStructure(blocks: DocumentBlock[]): boolean {
  const ids = new Set<string>();
  
  function validateNode(block: DocumentBlock, expectedParentId: string | null): boolean {
    // Проверка уникальности ID
    if (ids.has(block.id)) {
      // eslint-disable-next-line no-console -- Validation error logging
      console.error(`Duplicate block ID: ${block.id}`);
      return false;
    }
    ids.add(block.id);

    // Проверка parentId
    if (block.parentId !== expectedParentId) {
      // eslint-disable-next-line no-console -- Validation warning logging
      console.warn(`Block ${block.id} has incorrect parentId. Expected: ${expectedParentId}, got: ${block.parentId}`);
    }

    // Рекурсивная проверка детей
    if (block.children && block.children.length > 0) {
      for (const child of block.children) {
        if (!validateNode(child, block.id)) {
          return false;
        }
      }
    }

    return true;
  }

  // Корневые блоки должны иметь parentId === null
  for (const block of blocks) {
    if (!validateNode(block, null)) {
      return false;
    }
  }

  return true;
}

/**
 * Получает глубину дерева блоков
 * 
 * @param blocks - Массив блоков
 * @returns Максимальная глубина дерева
 * 
 * @example
 * ```typescript
 * const depth = getTreeDepth(blocks);
 * console.log(`Tree depth: ${depth}`);
 * ```
 */
export function getTreeDepth(blocks: DocumentBlock[]): number {
  if (blocks.length === 0) {
    return 0;
  }

  let maxDepth = 1;

  for (const block of blocks) {
    if (block.children && block.children.length > 0) {
      const childDepth = getTreeDepth(block.children);
      maxDepth = Math.max(maxDepth, 1 + childDepth);
    }
  }

  return maxDepth;
}

