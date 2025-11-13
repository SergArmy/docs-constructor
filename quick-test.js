/**
 * Быстрый тест функциональности Phase 1
 * Запустите в консоли браузера после загрузки приложения
 */

// Этот файл для справки - используйте команды в консоли браузера

console.log(`
🧪 БЫСТРЫЙ ТЕСТ PHASE 1
=====================

1. Откройте DevTools (F12)
2. Перейдите на вкладку Console
3. Скопируйте и выполните команды ниже:

// Импорт (если используете ES modules в консоли)
import { appStore } from './src/stores/app-store.js';
import { findBlockById, flattenBlocks, getBlockPath } from './src/utils/tree-operations.js';

// ТЕСТ 1: Создание дерева
const sectionId = appStore.addBlock({ type: 'section', content: '# Глава 1' }, null);
const textId = appStore.addBlock({ type: 'text', content: 'Вложенный текст' }, sectionId);
const codeId = appStore.addBlock({ type: 'code', content: 'console.log("test")', language: 'javascript' }, sectionId);

// ТЕСТ 2: Статистика
console.log('Всего блоков:', appStore.blocksCount);
console.log('Глубина:', appStore.treeDepth);

// ТЕСТ 3: Поиск
const found = findBlockById(textId, appStore.state.blocks);
console.log('Найденный блок:', found);

// ТЕСТ 4: Плоский список
const flat = flattenBlocks(appStore.state.blocks);
console.log('Все блоки:', flat);

// ТЕСТ 5: Путь
const path = getBlockPath(textId, appStore.state.blocks);
console.log('Путь:', path.map(b => b.content));

// ТЕСТ 6: Экспорт
const json = appStore.exportDocument();
console.log('JSON:', json.substring(0, 200));

// ТЕСТ 7: Валидация
const isValid = appStore.validateTree();
console.log('Валидно:', isValid);

// ТЕСТ 8: Полная статистика
appStore.printStats();
`);

