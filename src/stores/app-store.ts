import { makeObservable, observable, action, computed } from 'mobx';

export interface DocumentBlock {
  id: string;
  type: 'text' | 'code' | 'quote' | 'image' | 'section' | 'table' | 'comparison' | 'diagram';
  content: string;
  language?: string;
  level?: number;
  metadata?: Record<string, unknown>; // Заменяем any на unknown
}

export interface AppState {
  title: string;
  description: string;
  blocks: DocumentBlock[];
  selectedBlockId: string | null;
  isEditing: boolean;
}

class AppStore {
  state: AppState = {
    title: 'Новый документ',
    description: 'Описание документа',
    blocks: [
      {
        id: '1',
        type: 'text',
        content: 'Добро пожаловать в конструктор документации!',
        metadata: {}
      },
      {
        id: '2',
        type: 'code',
        content: 'function hello() {\n  console.log(\'Hello, Web Components!\');\n}',
        language: 'javascript',
        metadata: {}
      }
    ],
    selectedBlockId: null,
    isEditing: false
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
      setIsEditing: action,
      moveBlock: action,
      blocksCount: computed
    });
  }

  setTitle = (title: string) => {
    this.state.title = title;
  };

  setDescription = (description: string) => {
    this.state.description = description;
  };

  addBlock = (block: Omit<DocumentBlock, 'id'>) => {
    const newBlock: DocumentBlock = {
      ...block,
      id: Date.now().toString()
    };
    this.state.blocks.push(newBlock);
    const { id } = newBlock;
    this.state.selectedBlockId = id;
  };

  removeBlock = (blockId: string) => {
    this.state.blocks = this.state.blocks.filter(block => block.id !== blockId);
    if (this.state.selectedBlockId === blockId) {
      this.state.selectedBlockId = null;
    }
  };

  updateBlock = (blockId: string, updates: Partial<DocumentBlock>) => {
    const blockIndex = this.state.blocks.findIndex(block => block.id === blockId);
    if (blockIndex !== -1) {
      const currentBlock = this.state.blocks.at(blockIndex);
      if (currentBlock) {
        this.state.blocks[blockIndex] = { ...currentBlock, ...updates };
      }
    }
  };

  setSelectedBlock = (blockId: string | null) => {
    this.state.selectedBlockId = blockId;
  };

  setIsEditing = (isEditing: boolean) => {
    this.state.isEditing = isEditing;
  };

  moveBlock = (fromIndex: number, toIndex: number) => {
    if (fromIndex < 0 || fromIndex >= this.state.blocks.length || 
        toIndex < 0 || toIndex >= this.state.blocks.length) {
      return;
    }
    
    const blocks = [...this.state.blocks];
    const [movedBlock] = blocks.splice(fromIndex, 1);
    if (movedBlock) {
      blocks.splice(toIndex, 0, movedBlock);
      this.state.blocks = blocks;
    }
  };

  get blocksCount(): number {
    return this.state.blocks.length;
  }

  // Метод для экспорта документа в JSON
  exportDocument = (): string => JSON.stringify({
      title: this.state.title,
      description: this.state.description,
      blocks: this.state.blocks,
      version: '1.0',
      exportedAt: new Date().toISOString()
    }, null, 2);

  // Type guard для проверки структуры импортируемого документа
  private isValidDocumentData(data: unknown): data is {
    title: string;
    description?: string;
    blocks: DocumentBlock[];
  } {
    return (
      typeof data === 'object' &&
      data !== null &&
      'title' in data &&
      'blocks' in data &&
      typeof (data as { title: unknown }).title === 'string' &&
      Array.isArray((data as { blocks: unknown }).blocks)
    );
  }

  // Метод для импорта документа из JSON
  importDocument = (jsonString: string) => {
    try {
      const data = JSON.parse(jsonString) as unknown;
      
      // Проверяем структуру данных
      if (this.isValidDocumentData(data)) {
        const { title, description, blocks } = data;
        
        this.state.title = title;
        this.state.description = description ?? '';
        this.state.blocks = blocks;
        this.state.selectedBlockId = null;
        this.state.isEditing = false;
      } else {
        throw new Error('Неверная структура документа');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      throw new Error('Неверный формат документа: ' + errorMessage, { cause: error });
    }
  };
}

export const appStore = new AppStore();
export default appStore;
