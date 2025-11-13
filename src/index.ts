/**
 * Главная точка входа приложения docs-constructor
 * Инициализирует все необходимые зависимости и экспортирует API
 * 
 * @module index
 */

// Инициализация Shoelace UI
import { setupShoelace, configureDOMPurify } from './utils';

// Инициализируем Shoelace при загрузке модуля
setupShoelace();

// Конфигурируем DOMPurify для безопасности
configureDOMPurify();

// ==================== Экспорт компонентов ====================
export type * from './docs-constructor';
export type * from './components';

// ==================== Экспорт stores ====================
export * from './stores';

// ==================== Экспорт типов ====================
export type * from './types';

// ==================== Экспорт утилит ====================
export * from './utils';

// ==================== Экспорт стилей ====================
export type * from './styles';

// eslint-disable-next-line no-console -- Initialization log for debugging
console.log('[docs-constructor] Initialized successfully');
