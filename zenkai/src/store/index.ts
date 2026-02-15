/**
 * Zenkai Store - State Management
 *
 * This module provides state management:
 * - createStore: Create reactive stores
 * - Actions: Define and dispatch actions
 * - Middleware: Intercept and modify actions
 * - DevTools: Debug your state
 */

// Store
export {
  createStore,
  getStore,
  getAllStores,
  resetStore,
  subscribeToStore,
} from './store'

// Actions
export {
  createAction,
  createAsyncAction,
  mapActions,
  bindAction,
  batchActions,
  defineAction,
  createReducer,
  type ActionContext,
} from './actions'

// Middleware
export {
  loggerMiddleware,
  thunkMiddleware,
  persistMiddleware,
  debounceMiddleware,
  validationMiddleware,
  immerMiddleware,
  errorMiddleware,
  timingMiddleware,
  composeMiddleware,
  conditionalMiddleware,
} from './middleware'

// DevTools
export {
  enableDevTools,
  disableDevTools,
  sendToDevTools,
  timeTravel,
  createSnapshot,
  exportState,
  importState,
  debugStore,
} from './devtools'

// Re-export types
export type {
  StoreOptions,
  Middleware,
  MiddlewareContext,
  MiddlewareResult,
  DevToolsConfig,
} from '../types'
