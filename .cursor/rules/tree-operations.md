# Tree Operations Rules

## 🌳 Tree-Based Data Structure Requirements

**CRITICAL:** This project uses recursive tree structure for all document blocks. Violating these rules will break the architecture.

---

## ✅ Correct Patterns

### 1. Tree Structure Definition

```typescript
// src/types/document.ts
export interface DocumentBlock {
  id: string;
  type: BlockType;
  content: string;
  children?: DocumentBlock[]; // Recursive nesting - REQUIRED
  parentId?: string | null;
  order?: number;
  metadata?: Record<string, unknown>;
}

export interface AppState {
  blocks: DocumentBlock[]; // Root blocks only
  // NOT a flat array of all blocks!
}
```

### 2. Finding Blocks (DFS)

```typescript
// src/utils/tree-operations.ts

/**
 * Finds a block by ID using Depth-First Search.
 * ALWAYS use this instead of manual iteration.
 */
export function findBlockById(
  id: string,
  blocks: DocumentBlock[]
): DocumentBlock | null {
  for (const block of blocks) {
    if (block.id === id) {
      return block;
    }
    if (block.children) {
      const found = findBlockById(id, block.children);
      if (found) return found;
    }
  }
  return null;
}

// Usage in components
const block = findBlockById("123", appStore.state.blocks);
```

### 3. Adding Blocks to Tree

```typescript
/**
 * Adds a block to the tree at the specified parent.
 * ALWAYS use this instead of manual push/splice.
 */
export function addBlockToParent(
  block: DocumentBlock,
  parentId: string | null,
  blocks: DocumentBlock[]
): DocumentBlock[] {
  if (parentId === null) {
    // Add to root
    return [...blocks, block];
  }

  // Recursively find parent and add to its children
  return blocks.map((b) => {
    if (b.id === parentId) {
      return {
        ...b,
        children: [...(b.children || []), block],
      };
    }
    if (b.children) {
      return {
        ...b,
        children: addBlockToParent(block, parentId, b.children),
      };
    }
    return b;
  });
}

// Usage in MobX store
addBlock = (block: Omit<DocumentBlock, "id">, parentId: string | null) => {
  const newBlock: DocumentBlock = {
    ...block,
    id: generateId(),
    parentId,
    order: this.getNextOrder(parentId),
  };

  this.state.blocks = addBlockToParent(newBlock, parentId, this.state.blocks);
};
```

### 4. Removing Blocks (with children)

```typescript
/**
 * Removes a block and all its children recursively.
 * NEVER manually filter - this handles the entire subtree.
 */
export function removeBlock(
  blockId: string,
  blocks: DocumentBlock[]
): DocumentBlock[] {
  return blocks
    .filter((b) => b.id !== blockId)
    .map((b) => ({
      ...b,
      children: b.children ? removeBlock(blockId, b.children) : undefined,
    }));
}

// Usage in MobX store
removeBlock = (blockId: string) => {
  this.state.blocks = removeBlock(blockId, this.state.blocks);

  // Clean up selection if removed block was selected
  if (this.state.selectedBlockId === blockId) {
    this.state.selectedBlockId = null;
  }
};
```

### 5. Moving Blocks Between Parents

```typescript
/**
 * Moves a block from one parent to another.
 * Handles both root and nested moves.
 */
export function moveBlock(
  blockId: string,
  newParentId: string | null,
  newOrder: number,
  blocks: DocumentBlock[]
): DocumentBlock[] {
  // 1. Find and extract the block
  let movedBlock: DocumentBlock | null = null;

  const withoutBlock = removeBlock(blockId, blocks);
  movedBlock = findBlockById(blockId, blocks);

  if (!movedBlock) return blocks;

  // 2. Update parentId and order
  const updatedBlock = {
    ...movedBlock,
    parentId: newParentId,
    order: newOrder,
  };

  // 3. Add to new parent
  return addBlockToParent(updatedBlock, newParentId, withoutBlock);
}
```

### 6. Counting Total Nodes

```typescript
/**
 * Counts all nodes in the tree (including nested).
 * Use for validation against max 500 nodes limit.
 */
export function countNodes(blocks: DocumentBlock[]): number {
  let count = 0;

  function traverse(blocks: DocumentBlock[]) {
    for (const block of blocks) {
      count++;
      if (block.children) {
        traverse(block.children);
      }
    }
  }

  traverse(blocks);
  return count;
}

// Usage in validation
if (countNodes(this.state.blocks) >= 500) {
  throw new Error("Maximum 500 nodes exceeded");
}
```

### 7. Flattening Tree for Export

```typescript
/**
 * Flattens tree to array for serialization.
 * Preserves parentId and order for reconstruction.
 */
export function flattenTree(blocks: DocumentBlock[]): DocumentBlock[] {
  const result: DocumentBlock[] = [];

  function traverse(blocks: DocumentBlock[]) {
    for (const block of blocks) {
      // Add block (with parentId and order preserved)
      result.push(block);

      // Recursively add children
      if (block.children) {
        traverse(block.children);
      }
    }
  }

  traverse(blocks);
  return result;
}
```

### 8. Building Tree from Flat Array

```typescript
/**
 * Reconstructs tree from flat array (e.g., after import).
 * Uses parentId to rebuild hierarchy.
 */
export function buildTree(flatBlocks: DocumentBlock[]): DocumentBlock[] {
  const blockMap = new Map<string, DocumentBlock>();

  // Create map of all blocks
  flatBlocks.forEach((block) => {
    blockMap.set(block.id, { ...block, children: [] });
  });

  const roots: DocumentBlock[] = [];

  // Build hierarchy
  flatBlocks.forEach((block) => {
    const node = blockMap.get(block.id)!;

    if (!block.parentId) {
      // Root block
      roots.push(node);
    } else {
      // Add to parent
      const parent = blockMap.get(block.parentId);
      if (parent) {
        parent.children = parent.children || [];
        parent.children.push(node);
      }
    }
  });

  // Sort by order
  const sortByOrder = (blocks: DocumentBlock[]) => {
    blocks.sort((a, b) => (a.order || 0) - (b.order || 0));
    blocks.forEach((block) => {
      if (block.children) {
        sortByOrder(block.children);
      }
    });
  };

  sortByOrder(roots);
  return roots;
}
```

### 9. Tree Validation

```typescript
/**
 * Validates tree integrity.
 * Call after mutations to ensure consistency.
 */
export function validateTree(blocks: DocumentBlock[]): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  const ids = new Set<string>();

  function traverse(blocks: DocumentBlock[], depth: number = 0) {
    if (depth > 10) {
      errors.push("Maximum depth (10) exceeded");
      return;
    }

    for (const block of blocks) {
      // Check unique IDs
      if (ids.has(block.id)) {
        errors.push(`Duplicate ID: ${block.id}`);
      }
      ids.add(block.id);

      // Check valid type
      const validTypes = [
        "text",
        "code",
        "section",
        "image",
        "quote",
        "table",
        "comparison",
        "diagram",
      ];
      if (!validTypes.includes(block.type)) {
        errors.push(`Invalid type: ${block.type}`);
      }

      // Check children consistency
      if (block.children) {
        block.children.forEach((child) => {
          if (child.parentId !== block.id) {
            errors.push(`Child ${child.id} has incorrect parentId`);
          }
        });

        traverse(block.children, depth + 1);
      }
    }
  }

  traverse(blocks);

  // Check total nodes limit
  const totalNodes = countNodes(blocks);
  if (totalNodes > 500) {
    errors.push(`Too many nodes: ${totalNodes} > 500`);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
```

---

## ❌ Incorrect Patterns (NEVER DO THIS)

### 1. Flat Array Storage

```typescript
// WRONG ❌
interface AppState {
  blocks: DocumentBlock[]; // All blocks in flat array
}

// Trying to find children manually
const children = blocks.filter((b) => b.parentId === parentId);
```

**Why Wrong:** Loses tree structure, makes operations O(n) instead of O(log n), breaks reactivity.

### 2. Manual Tree Traversal

```typescript
// WRONG ❌
function findBlock(id: string) {
  for (const block of this.state.blocks) {
    if (block.id === id) return block;
    // Forgot to check children!
  }
}
```

**Why Wrong:** Doesn't search nested blocks, will fail for deep trees.

### 3. Direct Array Mutation

```typescript
// WRONG ❌
addBlock(block: DocumentBlock, parentId: string) {
  const parent = this.findParent(parentId);
  parent.children.push(block);  // Direct mutation!
}
```

**Why Wrong:** Breaks MobX observability, doesn't update parent reference, no validation.

### 4. Missing Recursion

```typescript
// WRONG ❌
function removeBlock(id: string) {
  this.state.blocks = this.state.blocks.filter((b) => b.id !== id);
  // Forgot to check children!
}
```

**Why Wrong:** Orphans nested blocks, corrupts tree structure.

---

## 🔄 Rendering Tree in Lit Components

```typescript
import { LitElement, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import type { DocumentBlock } from "../types/document";

@customElement("dc-block-tree")
export class BlockTree extends LitElement {
  @property({ type: Array })
  blocks: DocumentBlock[] = [];

  render() {
    return html`
      <div class="block-tree">
        ${this.blocks.map((block) => this.renderBlock(block))}
      </div>
    `;
  }

  private renderBlock(block: DocumentBlock) {
    return html`
      <div class="block-node" data-block-id="${block.id}">
        ${this.renderBlockContent(block)} ${block.children?.length
          ? html`
              <div class="block-children">
                ${block.children.map((child) => this.renderBlock(child))}
              </div>
            `
          : ""}
      </div>
    `;
  }

  private renderBlockContent(block: DocumentBlock) {
    // Render based on block type
    switch (block.type) {
      case "text":
        return html`<dc-text-block .block=${block}></dc-text-block>`;
      case "code":
        return html`<dc-code-block .block=${block}></dc-code-block>`;
      case "section":
        return html`<dc-section-block .block=${block}></dc-section-block>`;
      default:
        return html`<div>Unknown block type: ${block.type}</div>`;
    }
  }
}
```

---

## 📝 Testing Tree Operations

```typescript
import { describe, it, expect } from "vitest";
import {
  findBlockById,
  addBlockToParent,
  removeBlock,
  countNodes,
  validateTree,
} from "./tree-operations";

describe("Tree Operations", () => {
  const sampleTree: DocumentBlock[] = [
    {
      id: "1",
      type: "section",
      content: "Section 1",
      children: [
        { id: "2", type: "text", content: "Text 1", parentId: "1" },
        {
          id: "3",
          type: "section",
          content: "Subsection",
          parentId: "1",
          children: [{ id: "4", type: "code", content: "Code", parentId: "3" }],
        },
      ],
    },
  ];

  it("finds nested block", () => {
    const block = findBlockById("4", sampleTree);
    expect(block).toBeDefined();
    expect(block?.type).toBe("code");
  });

  it("counts all nodes including nested", () => {
    expect(countNodes(sampleTree)).toBe(4);
  });

  it("removes block with children", () => {
    const result = removeBlock("3", sampleTree);
    expect(countNodes(result)).toBe(2); // Only section and text remain
    expect(findBlockById("4", result)).toBeNull();
  });

  it("validates tree structure", () => {
    const { valid, errors } = validateTree(sampleTree);
    expect(valid).toBe(true);
    expect(errors).toHaveLength(0);
  });
});
```

---

## 🚨 Critical Rules Summary

1. **ALWAYS** use tree structure with `children` array
2. **NEVER** use flat arrays for storing blocks
3. **ALWAYS** use utility functions from `tree-operations.ts`
4. **NEVER** manually traverse trees - use provided functions
5. **ALWAYS** validate tree after mutations
6. **NEVER** directly mutate `children` arrays
7. **ALWAYS** handle recursion in tree operations
8. **NEVER** forget to update `parentId` and `order`
9. **ALWAYS** test tree operations with nested data
10. **NEVER** exceed 500 nodes limit

---

**Reference:** See `docs/GP.md` section "ARCH-005 - ARCH-009" for architecture requirements.

**Utilities Location:** `src/utils/tree-operations.ts`

**Type Definitions:** `src/types/document.ts`
