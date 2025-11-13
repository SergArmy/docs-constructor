/**
 * Unit тесты для app-store.ts
 * Тестируют все методы store, CRUD операции, computed свойства, импорт/экспорт
 */

/* eslint-disable max-nested-callbacks -- Test suites naturally have nested callbacks */

import { describe, it, expect, beforeEach } from 'vitest';
import { configure } from 'mobx';
import { AppStore } from './app-store';
import type { DocumentBlock, ExportedDocument } from '../types/document';

// Настраиваем MobX для тестов (отключаем enforceActions для упрощения)
configure({ enforceActions: 'never' });

describe('AppStore', () => {
  let store: AppStore;

  beforeEach(() => {
    // Создаем новый экземпляр store для каждого теста
    store = new AppStore();
  });

  describe('Initial state', () => {
    it('should have default initial state', () => {
      expect(store.state.title).toBe('Новый документ');
      expect(store.state.description).toBe('Описание документа');
      expect(store.state.blocks).toEqual([]);
      expect(store.state.selectedBlockId).toBeNull();
      expect(store.state.mode).toBe('editing');
      expect(store.state.version).toBe('2.0');
      expect(store.state.lastModified).toBeDefined();
    });

    it('should have correct computed values for empty state', () => {
      expect(store.blocksCount).toBe(0);
      expect(store.flatBlocks).toEqual([]);
      expect(store.treeDepth).toBe(0);
      expect(store.selectedBlock).toBeNull();
    });
  });

  describe('Basic actions', () => {
    it('should set title', () => {
      const newTitle = 'Test Document';
      store.setTitle(newTitle);
      
      expect(store.state.title).toBe(newTitle);
      expect(store.state.lastModified).toBeDefined();
    });

    it('should set description', () => {
      const newDescription = 'Test Description';
      store.setDescription(newDescription);
      
      expect(store.state.description).toBe(newDescription);
      expect(store.state.lastModified).toBeDefined();
    });

    it('should set mode', () => {
      store.setMode('preview');
      expect(store.state.mode).toBe('preview');
      
      store.setMode('presentation');
      expect(store.state.mode).toBe('presentation');
      
      store.setMode('editing');
      expect(store.state.mode).toBe('editing');
    });

    it('should set selected block', () => {
      const blockId = store.addBlock({ type: 'text', content: 'Test' }, null);
      
      store.setSelectedBlock(blockId);
      expect(store.state.selectedBlockId).toBe(blockId);
      
      store.setSelectedBlock(null);
      expect(store.state.selectedBlockId).toBeNull();
    });
  });

  describe('Block operations - addBlock', () => {
    it('should add block to root', () => {
      const blockId = store.addBlock({ type: 'text', content: 'Root block' }, null);
      
      expect(blockId).toBeDefined();
      expect(store.blocksCount).toBe(1);
      expect(store.state.blocks.length).toBe(1);
      expect(store.state.blocks[0]?.id).toBe(blockId);
      expect(store.state.blocks[0]?.content).toBe('Root block');
      expect(store.state.blocks[0]?.parentId).toBeNull();
      expect(store.state.selectedBlockId).toBe(blockId);
    });

    it('should add nested block', () => {
      const parentId = store.addBlock({ type: 'section', content: 'Section' }, null);
      const childId = store.addBlock({ type: 'text', content: 'Child' }, parentId);
      
      expect(store.blocksCount).toBe(2);
      expect(store.treeDepth).toBe(2);
      
      const parent = store.findBlock(parentId);
      expect(parent?.children).toBeDefined();
      expect(parent?.children?.length).toBe(1);
      expect(parent?.children?.[0]?.id).toBe(childId);
    });

    it('should add block with metadata', () => {
      const blockId = store.addBlock({
        type: 'code',
        content: 'console.log("test")',
        language: 'javascript',
        metadata: { test: true }
      }, null);
      
      const block = store.findBlock(blockId);
      expect(block?.language).toBe('javascript');
      expect(block?.metadata?.test).toBe(true);
    });

    it('should generate unique IDs for blocks', () => {
      const id1 = store.addBlock({ type: 'text', content: 'Block 1' }, null);
      const id2 = store.addBlock({ type: 'text', content: 'Block 2' }, null);
      
      expect(id1).not.toBe(id2);
    });

    it('should set correct order for blocks', () => {
      const id1 = store.addBlock({ type: 'text', content: 'Block 1' }, null);
      const id2 = store.addBlock({ type: 'text', content: 'Block 2' }, null);
      
      const block1 = store.findBlock(id1);
      const block2 = store.findBlock(id2);
      
      expect(block1?.order).toBe(0);
      expect(block2?.order).toBe(1);
    });
  });

  describe('Block operations - removeBlock', () => {
    it('should remove root block', () => {
      const blockId = store.addBlock({ type: 'text', content: 'Test' }, null);
      
      store.removeBlock(blockId);
      
      expect(store.blocksCount).toBe(0);
      expect(store.findBlock(blockId)).toBeNull();
    });

    it('should remove block with children', () => {
      const parentId = store.addBlock({ type: 'section', content: 'Parent' }, null);
      const childId = store.addBlock({ type: 'text', content: 'Child' }, parentId);
      
      expect(store.blocksCount).toBe(2);
      
      store.removeBlock(parentId);
      
      expect(store.blocksCount).toBe(0);
      expect(store.findBlock(parentId)).toBeNull();
      expect(store.findBlock(childId)).toBeNull();
    });

    it('should clear selection when removing selected block', () => {
      const blockId = store.addBlock({ type: 'text', content: 'Test' }, null);
      store.setSelectedBlock(blockId);
      
      store.removeBlock(blockId);
      
      expect(store.state.selectedBlockId).toBeNull();
    });
  });

  describe('Block operations - updateBlock', () => {
    it('should update block content', () => {
      const blockId = store.addBlock({ type: 'text', content: 'Original' }, null);
      
      store.updateBlock(blockId, { content: 'Updated' });
      
      const block = store.findBlock(blockId);
      expect(block?.content).toBe('Updated');
    });

    it('should update block metadata', () => {
      const blockId = store.addBlock({ type: 'text', content: 'Test' }, null);
      
      store.updateBlock(blockId, { metadata: { edited: true, author: 'Test' } });
      
      const block = store.findBlock(blockId);
      expect(block?.metadata?.edited).toBe(true);
      expect(block?.metadata?.author).toBe('Test');
    });

    it('should update block type', () => {
      const blockId = store.addBlock({ type: 'text', content: 'Test' }, null);
      
      store.updateBlock(blockId, { type: 'code', language: 'javascript' });
      
      const block = store.findBlock(blockId);
      expect(block?.type).toBe('code');
      expect(block?.language).toBe('javascript');
    });
  });

  describe('Block operations - moveBlock', () => {
    it('should move block to root', () => {
      const parentId = store.addBlock({ type: 'section', content: 'Parent' }, null);
      const childId = store.addBlock({ type: 'text', content: 'Child' }, parentId);
      
      store.moveBlock(childId, null, 0);
      
      const child = store.findBlock(childId);
      expect(child?.parentId).toBeNull();
      expect(store.state.blocks[0]?.id).toBe(childId);
    });

    it('should move block to different parent', () => {
      const parent1Id = store.addBlock({ type: 'section', content: 'Parent 1' }, null);
      const parent2Id = store.addBlock({ type: 'section', content: 'Parent 2' }, null);
      const childId = store.addBlock({ type: 'text', content: 'Child' }, parent1Id);
      
      store.moveBlock(childId, parent2Id, 0);
      
      const child = store.findBlock(childId);
      expect(child?.parentId).toBe(parent2Id);
      
      const parent2 = store.findBlock(parent2Id);
      expect(parent2?.children?.some(b => b.id === childId)).toBe(true);
    });
  });

  describe('Helper methods', () => {
    it('should find block by id', () => {
      const blockId = store.addBlock({ type: 'text', content: 'Test' }, null);
      
      const found = store.findBlock(blockId);
      
      expect(found).toBeDefined();
      expect(found?.id).toBe(blockId);
      expect(found?.content).toBe('Test');
    });

    it('should return null for non-existent block', () => {
      const found = store.findBlock('non-existent');
      expect(found).toBeNull();
    });

    it('should find parent block', () => {
      const parentId = store.addBlock({ type: 'section', content: 'Parent' }, null);
      const childId = store.addBlock({ type: 'text', content: 'Child' }, parentId);
      
      const parent = store.findParent(childId);
      
      expect(parent).toBeDefined();
      expect(parent?.id).toBe(parentId);
    });

    it('should return null for root block parent', () => {
      const blockId = store.addBlock({ type: 'text', content: 'Root' }, null);
      
      const parent = store.findParent(blockId);
      expect(parent).toBeNull();
    });

    it('should get block path (breadcrumbs)', () => {
      const parentId = store.addBlock({ type: 'section', content: 'Parent' }, null);
      const childId = store.addBlock({ type: 'text', content: 'Child' }, parentId);
      
      const path = store.getPath(childId);
      
      expect(path.length).toBe(2);
      expect(path[0]?.id).toBe(parentId);
      expect(path[1]?.id).toBe(childId);
    });

    it('should return empty path for non-existent block', () => {
      const path = store.getPath('non-existent');
      expect(path).toEqual([]);
    });
  });

  describe('Computed properties', () => {
    it('should count all blocks including nested', () => {
      const parentId = store.addBlock({ type: 'section', content: 'Parent' }, null);
      store.addBlock({ type: 'text', content: 'Child 1' }, parentId);
      store.addBlock({ type: 'text', content: 'Child 2' }, parentId);
      
      expect(store.blocksCount).toBe(3);
    });

    it('should flatten blocks correctly', () => {
      const parentId = store.addBlock({ type: 'section', content: 'Parent' }, null);
      const childId = store.addBlock({ type: 'text', content: 'Child' }, parentId);
      
      const flat = store.flatBlocks;
      
      expect(flat.length).toBe(2);
      expect(flat.some(b => b.id === parentId)).toBe(true);
      expect(flat.some(b => b.id === childId)).toBe(true);
    });

    it('should calculate tree depth', () => {
      expect(store.treeDepth).toBe(0);
      
      const parentId = store.addBlock({ type: 'section', content: 'Parent' }, null);
      expect(store.treeDepth).toBe(1);
      
      const childId = store.addBlock({ type: 'text', content: 'Child' }, parentId);
      expect(store.treeDepth).toBe(2);
      
      store.addBlock({ type: 'text', content: 'Grandchild' }, childId);
      expect(store.treeDepth).toBe(3);
    });

    it('should return selected block', () => {
      const blockId = store.addBlock({ type: 'text', content: 'Test' }, null);
      store.setSelectedBlock(blockId);
      
      const selected = store.selectedBlock;
      
      expect(selected).toBeDefined();
      expect(selected?.id).toBe(blockId);
    });

    it('should return null when no block selected', () => {
      expect(store.selectedBlock).toBeNull();
    });
  });

  describe('Export/Import', () => {
    it('should export document to JSON', () => {
      store.setTitle('Test Document');
      store.setDescription('Test Description');
      store.addBlock({ type: 'text', content: 'Block 1' }, null);
      
      const json = store.exportDocument();
      const exported: ExportedDocument = JSON.parse(json);
      
      expect(exported.title).toBe('Test Document');
      expect(exported.description).toBe('Test Description');
      expect(exported.blocks.length).toBe(1);
      expect(exported.version).toBe('2.0');
      expect(exported.exportedAt).toBeDefined();
    });

    it('should import valid document', () => {
      const document: ExportedDocument = {
        title: 'Imported Document',
        description: 'Imported Description',
        blocks: [
          {
            id: 'import-1',
            type: 'text',
            content: 'Imported block',
            parentId: null,
            order: 0
          }
        ],
        version: '2.0',
        exportedAt: new Date().toISOString()
      };
      
      store.importDocument(JSON.stringify(document));
      
      expect(store.state.title).toBe('Imported Document');
      expect(store.state.description).toBe('Imported Description');
      expect(store.blocksCount).toBe(1);
      expect(store.state.blocks[0]?.content).toBe('Imported block');
    });

    it('should throw error for invalid document structure', () => {
      const invalidJson = JSON.stringify({ invalid: 'structure' });
      
      expect(() => {
        store.importDocument(invalidJson);
      }).toThrow('Неверная структура документа');
    });

    it('should throw error for invalid tree structure', () => {
      const invalidDocument: ExportedDocument = {
        title: 'Test',
        description: 'Test',
        blocks: [
          { id: '1', type: 'text', content: 'Block 1', parentId: null, order: 0 },
          { id: '1', type: 'text', content: 'Duplicate ID!', parentId: null, order: 1 } // Дубликат ID
        ],
        version: '2.0',
        exportedAt: new Date().toISOString()
      };
      
      expect(() => {
        store.importDocument(JSON.stringify(invalidDocument));
      }).toThrow('Неверная структура дерева блоков');
    });

    it('should clear selection on import', () => {
      const blockId = store.addBlock({ type: 'text', content: 'Test' }, null);
      store.setSelectedBlock(blockId);
      
      const document: ExportedDocument = {
        title: 'New Document',
        description: '',
        blocks: [],
        version: '2.0',
        exportedAt: new Date().toISOString()
      };
      
      store.importDocument(JSON.stringify(document));
      
      expect(store.state.selectedBlockId).toBeNull();
    });
  });

  describe('clearDocument', () => {
    it('should clear all blocks and reset state', () => {
      store.setTitle('Test Document');
      store.addBlock({ type: 'text', content: 'Block 1' }, null);
      store.addBlock({ type: 'text', content: 'Block 2' }, null);
      store.setSelectedBlock(store.state.blocks[0]?.id ?? null);
      
      store.clearDocument();
      
      expect(store.state.title).toBe('Новый документ');
      expect(store.state.description).toBe('Описание документа');
      expect(store.state.blocks).toEqual([]);
      expect(store.state.selectedBlockId).toBeNull();
      expect(store.state.mode).toBe('editing');
      expect(store.blocksCount).toBe(0);
    });
  });

  describe('validateTree', () => {
    it('should validate correct tree', () => {
      store.addBlock({ type: 'section', content: 'Section' }, null);
      
      expect(store.validateTree()).toBe(true);
    });

    it('should detect invalid tree', () => {
      // Создаем невалидное дерево вручную (с дубликатом ID)
      store.state.blocks = [
        { id: '1', type: 'text', content: 'Block 1', parentId: null, order: 0 },
        { id: '1', type: 'text', content: 'Duplicate!', parentId: null, order: 1 }
      ];
      
      expect(store.validateTree()).toBe(false);
    });
  });

  describe('Complex scenarios', () => {
    it('should handle deep nesting', () => {
      let currentParent: string | null = null;
      
      // Создаем дерево глубиной 5
      for (let i = 0; i < 5; i++) {
        const id = store.addBlock({ type: 'section', content: `Level ${i}` }, currentParent);
        currentParent = id;
      }
      
      expect(store.treeDepth).toBe(5);
      expect(store.blocksCount).toBe(5);
    });

    it('should handle multiple root blocks', () => {
      store.addBlock({ type: 'text', content: 'Root 1' }, null);
      store.addBlock({ type: 'text', content: 'Root 2' }, null);
      store.addBlock({ type: 'text', content: 'Root 3' }, null);
      
      expect(store.state.blocks.length).toBe(3);
      expect(store.blocksCount).toBe(3);
    });

    it('should maintain tree integrity after multiple operations', () => {
      const sectionId = store.addBlock({ type: 'section', content: 'Section' }, null);
      const textId = store.addBlock({ type: 'text', content: 'Text' }, sectionId);
      const codeId = store.addBlock({ type: 'code', content: 'Code', language: 'js' }, sectionId);
      
      // Обновляем блок
      store.updateBlock(textId, { content: 'Updated Text' });
      
      // Перемещаем блок
      store.moveBlock(codeId, null, 0);
      
      // Проверяем целостность
      expect(store.validateTree()).toBe(true);
      expect(store.blocksCount).toBe(3);
      
      const text = store.findBlock(textId);
      expect(text?.content).toBe('Updated Text');
      
      const code = store.findBlock(codeId);
      expect(code?.parentId).toBeNull();
    });
  });
});

