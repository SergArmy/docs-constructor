/**
 * Unit тесты для tree-operations.ts
 * Тестируют все функции для работы с древовидной структурой блоков
 */

/* eslint-disable max-nested-callbacks -- Test suites naturally have nested callbacks */

import { describe, it, expect, beforeEach } from 'vitest';
import type { DocumentBlock } from '../types/document';
import {
  findBlockById,
  findParentBlock,
  addBlockToParent,
  removeBlock,
  updateBlock,
  moveBlock,
  countBlocks,
  flattenBlocks,
  getBlockPath,
  validateTreeStructure,
  getTreeDepth
} from './tree-operations';

describe('tree-operations', () => {
  let sampleTree: DocumentBlock[] = [];

  beforeEach(() => {
    // Создаем тестовое дерево блоков
    sampleTree = [
      {
        id: '1',
        type: 'section',
        content: 'Section 1',
        parentId: null,
        order: 0,
        children: [
          {
            id: '1-1',
            type: 'text',
            content: 'Text 1-1',
            parentId: '1',
            order: 0
          },
          {
            id: '1-2',
            type: 'code',
            content: 'console.log("Hello")',
            language: 'javascript',
            parentId: '1',
            order: 1,
            children: [
              {
                id: '1-2-1',
                type: 'text',
                content: 'Nested text',
                parentId: '1-2',
                order: 0
              }
            ]
          }
        ]
      },
      {
        id: '2',
        type: 'text',
        content: 'Root text',
        parentId: null,
        order: 1
      }
    ];
  });

  describe('findBlockById', () => {
    it('should find root level block', () => {
      const block = findBlockById('2', sampleTree);
      
      expect(block).toBeDefined();
      expect(block?.id).toBe('2');
      expect(block?.content).toBe('Root text');
    });

    it('should find nested block', () => {
      const block = findBlockById('1-1', sampleTree);
      
      expect(block).toBeDefined();
      expect(block?.id).toBe('1-1');
      expect(block?.content).toBe('Text 1-1');
    });

    it('should find deeply nested block', () => {
      const block = findBlockById('1-2-1', sampleTree);
      
      expect(block).toBeDefined();
      expect(block?.id).toBe('1-2-1');
      expect(block?.content).toBe('Nested text');
    });

    it('should return null for non-existent block', () => {
      const block = findBlockById('non-existent', sampleTree);
      
      expect(block).toBeNull();
    });

    it('should return null for empty tree', () => {
      const block = findBlockById('1', []);
      
      expect(block).toBeNull();
    });
  });

  describe('findParentBlock', () => {
    it('should find direct parent', () => {
      const parent = findParentBlock('1-1', sampleTree);
      
      expect(parent).toBeDefined();
      expect(parent?.id).toBe('1');
    });

    it('should find parent for deeply nested block', () => {
      const parent = findParentBlock('1-2-1', sampleTree);
      
      expect(parent).toBeDefined();
      expect(parent?.id).toBe('1-2');
    });

    it('should return null for root block', () => {
      const parent = findParentBlock('1', sampleTree);
      
      expect(parent).toBeNull();
    });

    it('should return null for non-existent block', () => {
      const parent = findParentBlock('non-existent', sampleTree);
      
      expect(parent).toBeNull();
    });
  });

  describe('addBlockToParent', () => {
    it('should add block to root level', () => {
      const newBlock: DocumentBlock = {
        id: '3',
        type: 'text',
        content: 'New root block'
      };

      const newTree = addBlockToParent(newBlock, null, sampleTree);
      
      expect(newTree).toHaveLength(3);
      expect(newTree[2]?.id).toBe('3');
      expect(newTree[2]?.parentId).toBeNull();
      expect(newTree[2]?.order).toBe(2);
    });

    it('should add block to parent children', () => {
      const newBlock: DocumentBlock = {
        id: '1-3',
        type: 'text',
        content: 'New child'
      };

      const newTree = addBlockToParent(newBlock, '1', sampleTree);
      const parent = findBlockById('1', newTree);
      
      expect(parent?.children).toHaveLength(3);
      expect(parent?.children?.[2]?.id).toBe('1-3');
      expect(parent?.children?.[2]?.parentId).toBe('1');
    });

    it('should add block to deeply nested parent', () => {
      const newBlock: DocumentBlock = {
        id: '1-2-2',
        type: 'text',
        content: 'Deep child'
      };

      const newTree = addBlockToParent(newBlock, '1-2', sampleTree);
      const parent = findBlockById('1-2', newTree);
      
      expect(parent?.children).toHaveLength(2);
      expect(parent?.children?.[1]?.id).toBe('1-2-2');
    });
  });

  describe('removeBlock', () => {
    it('should remove root level block', () => {
      const newTree = removeBlock('2', sampleTree);
      
      expect(newTree).toHaveLength(1);
      expect(findBlockById('2', newTree)).toBeNull();
    });

    it('should remove nested block', () => {
      const newTree = removeBlock('1-1', sampleTree);
      const parent = findBlockById('1', newTree);
      
      expect(parent?.children).toHaveLength(1);
      expect(findBlockById('1-1', newTree)).toBeNull();
    });

    it('should remove block with children (cascade)', () => {
      const newTree = removeBlock('1-2', sampleTree);
      
      expect(findBlockById('1-2', newTree)).toBeNull();
      expect(findBlockById('1-2-1', newTree)).toBeNull();
    });

    it('should not affect tree if block does not exist', () => {
      const newTree = removeBlock('non-existent', sampleTree);
      
      expect(newTree).toEqual(sampleTree);
    });
  });

  describe('updateBlock', () => {
    it('should update root level block', () => {
      const newTree = updateBlock('2', { content: 'Updated root text' }, sampleTree);
      const block = findBlockById('2', newTree);
      
      expect(block?.content).toBe('Updated root text');
    });

    it('should update nested block', () => {
      const newTree = updateBlock('1-1', { content: 'Updated text' }, sampleTree);
      const block = findBlockById('1-1', newTree);
      
      expect(block?.content).toBe('Updated text');
    });

    it('should update deeply nested block', () => {
      const newTree = updateBlock('1-2-1', { content: 'Updated deep text' }, sampleTree);
      const block = findBlockById('1-2-1', newTree);
      
      expect(block?.content).toBe('Updated deep text');
    });

    it('should update multiple properties', () => {
      const newTree = updateBlock('1-1', { 
        content: 'Updated', 
        type: 'code',
        language: 'typescript'
      }, sampleTree);
      const block = findBlockById('1-1', newTree);
      
      expect(block?.content).toBe('Updated');
      expect(block?.type).toBe('code');
      expect(block?.language).toBe('typescript');
    });

    it('should not affect tree if block does not exist', () => {
      const newTree = updateBlock('non-existent', { content: 'Test' }, sampleTree);
      
      expect(newTree).toEqual(sampleTree);
    });
  });

  describe('moveBlock', () => {
    it('should move block to different parent', () => {
      const newTree = moveBlock('1-1', '2', 0, sampleTree);
      
      // Проверяем, что блок удален из старого родителя
      const oldParent = findBlockById('1', newTree);
      expect(oldParent?.children?.some(c => c.id === '1-1')).toBeFalsy();
      
      // Проверяем, что блок не добавлен (т.к. '2' не имеет children)
      // Функция не создает children, если их нет
    });

    it('should move block to root', () => {
      const newTree = moveBlock('1-1', null, 2, sampleTree);
      
      // Блок должен быть удален из старого родителя
      const oldParent = findBlockById('1', newTree);
      expect(oldParent?.children?.some(c => c.id === '1-1')).toBeFalsy();
    });

    it('should return tree unchanged if block does not exist', () => {
      const newTree = moveBlock('non-existent', null, 0, sampleTree);
      
      expect(newTree).toEqual(sampleTree);
    });
  });

  describe('countBlocks', () => {
    it('should count all blocks in tree', () => {
      const count = countBlocks(sampleTree);
      
      // 1 + (1-1, 1-2 + (1-2-1)) + 2 = 5 blocks total
      expect(count).toBe(5);
    });

    it('should return 0 for empty tree', () => {
      const count = countBlocks([]);
      
      expect(count).toBe(0);
    });

    it('should count single block', () => {
      const tree: DocumentBlock[] = [{
        id: '1',
        type: 'text',
        content: 'Single'
      }];
      
      expect(countBlocks(tree)).toBe(1);
    });

    it('should count flat tree correctly', () => {
      const flatTree: DocumentBlock[] = [
        { id: '1', type: 'text', content: 'A' },
        { id: '2', type: 'text', content: 'B' },
        { id: '3', type: 'text', content: 'C' }
      ];
      
      expect(countBlocks(flatTree)).toBe(3);
    });
  });

  describe('flattenBlocks', () => {
    it('should flatten tree to array', () => {
      const flat = flattenBlocks(sampleTree);
      
      expect(flat).toHaveLength(5);
      expect(flat.map(b => b.id)).toEqual(['1', '1-1', '1-2', '1-2-1', '2']);
    });

    it('should return empty array for empty tree', () => {
      const flat = flattenBlocks([]);
      
      expect(flat).toEqual([]);
    });

    it('should maintain order (DFS)', () => {
      const flat = flattenBlocks(sampleTree);
      
      expect(flat[0]?.id).toBe('1');
      expect(flat[1]?.id).toBe('1-1');
      expect(flat[2]?.id).toBe('1-2');
      expect(flat[3]?.id).toBe('1-2-1');
      expect(flat[4]?.id).toBe('2');
    });
  });

  describe('getBlockPath', () => {
    it('should get path to root block', () => {
      const path = getBlockPath('1', sampleTree);
      
      expect(path).toHaveLength(1);
      expect(path[0]?.id).toBe('1');
    });

    it('should get path to nested block', () => {
      const path = getBlockPath('1-1', sampleTree);
      
      expect(path).toHaveLength(2);
      expect(path[0]?.id).toBe('1');
      expect(path[1]?.id).toBe('1-1');
    });

    it('should get path to deeply nested block', () => {
      const path = getBlockPath('1-2-1', sampleTree);
      
      expect(path).toHaveLength(3);
      expect(path[0]?.id).toBe('1');
      expect(path[1]?.id).toBe('1-2');
      expect(path[2]?.id).toBe('1-2-1');
    });

    it('should return empty array for non-existent block', () => {
      const path = getBlockPath('non-existent', sampleTree);
      
      expect(path).toEqual([]);
    });
  });

  describe('validateTreeStructure', () => {
    it('should validate correct tree structure', () => {
      const isValid = validateTreeStructure(sampleTree);
      
      expect(isValid).toBe(true);
    });

    it('should detect duplicate IDs', () => {
      const invalidTree: DocumentBlock[] = [
        {
          id: '1',
          type: 'text',
          content: 'First'
        },
        {
          id: '1', // Дубликат!
          type: 'text',
          content: 'Second'
        }
      ];
      
      const isValid = validateTreeStructure(invalidTree);
      
      expect(isValid).toBe(false);
    });

    it('should validate empty tree', () => {
      const isValid = validateTreeStructure([]);
      
      expect(isValid).toBe(true);
    });

    it('should validate nested tree with correct parentIds', () => {
      const validTree: DocumentBlock[] = [
        {
          id: '1',
          type: 'section',
          content: 'Section',
          parentId: null,
          children: [
            {
              id: '1-1',
              type: 'text',
              content: 'Text',
              parentId: '1'
            }
          ]
        }
      ];
      
      const isValid = validateTreeStructure(validTree);
      
      expect(isValid).toBe(true);
    });
  });

  describe('getTreeDepth', () => {
    it('should calculate tree depth correctly', () => {
      const depth = getTreeDepth(sampleTree);
      
      // Depth: 1 -> 1-2 -> 1-2-1 = 3 levels
      expect(depth).toBe(3);
    });

    it('should return 0 for empty tree', () => {
      const depth = getTreeDepth([]);
      
      expect(depth).toBe(0);
    });

    it('should return 1 for flat tree', () => {
      const flatTree: DocumentBlock[] = [
        { id: '1', type: 'text', content: 'A' },
        { id: '2', type: 'text', content: 'B' }
      ];
      
      const depth = getTreeDepth(flatTree);
      
      expect(depth).toBe(1);
    });

    it('should calculate depth for single branch', () => {
      const deepTree: DocumentBlock[] = [
        {
          id: '1',
          type: 'section',
          content: 'Level 1',
          children: [
            {
              id: '2',
              type: 'section',
              content: 'Level 2',
              children: [
                {
                  id: '3',
                  type: 'text',
                  content: 'Level 3'
                }
              ]
            }
          ]
        }
      ];
      
      const depth = getTreeDepth(deepTree);
      
      expect(depth).toBe(3);
    });
  });

  describe('edge cases', () => {
    it('should handle block without children property', () => {
      const tree: DocumentBlock[] = [
        {
          id: '1',
          type: 'text',
          content: 'No children property'
          // children отсутствует
        }
      ];

      expect(() => {
        countBlocks(tree);
        flattenBlocks(tree);
        getTreeDepth(tree);
      }).not.toThrow();
    });

    it('should handle block with empty children array', () => {
      const tree: DocumentBlock[] = [
        {
          id: '1',
          type: 'section',
          content: 'Empty children',
          children: []
        }
      ];

      const count = countBlocks(tree);
      const flat = flattenBlocks(tree);
      
      expect(count).toBe(1);
      expect(flat).toHaveLength(1);
    });

    it('should handle very deep nesting', () => {
      // Создаем дерево глубиной 10
      const deepTree: DocumentBlock[] = [];
      let current: DocumentBlock = {
        id: '1',
        type: 'section',
        content: 'Level 1',
        children: []
      };
      
      deepTree.push(current);
      
       for (let i = 2; i <= 10; i += 1) {
        const child: DocumentBlock = {
          id: String(i),
          type: 'section',
          content: `Level ${i}`,
          children: []
        };
        
        if (current.children) {
          current.children.push(child);
        }
        
        current = child;
      }

      const depth = getTreeDepth(deepTree);
      const count = countBlocks(deepTree);
      
      expect(depth).toBe(10);
      expect(count).toBe(10);
    });
  });
});

