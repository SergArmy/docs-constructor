/**
 * Экспорт всех утилит приложения
 * @module utils
 */

// Tree operations
export {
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

// Sanitization utilities
export {
  sanitizeHtml,
  sanitizeMarkdown,
  sanitizeCode,
  sanitizeUserInput,
  hasUnsafeContent,
  stripHtml,
  sanitizeUrl,
  configureDOMPurify,
  SANITIZE_CONFIGS
} from './sanitize';

// Shoelace setup
export {
  setupShoelace,
  loadShoelaceComponents,
  applyCustomTheme,
  getSystemTheme,
  watchSystemTheme,
  SHOELACE_THEMES
} from './shoelace-setup';

// Monaco loader
export { loadMonaco } from './monaco-loader';

