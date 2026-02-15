/**
 * Zenkai - A modern frontend library
 *
 * Philosophy: "The code you read is the code that runs"
 *
 * Features:
 * - Signals-based reactivity (fine-grained, no Virtual DOM)
 * - Template strings syntax (no build step required)
 * - Built-in routing + state management
 * - TypeScript native (full type inference)
 * - Target: 15-30KB gzipped
 */

// Core Reactivity
export {
  // Signals
  signal,
  signalWithEquals,
  isSignal,
  unwrap,
  readonly,

  // Computed
  computed,
  isComputed,
  lazyComputed,

  // Effects
  effect,
  effectOnce,
  watch,
  untrack,
  getActiveEffect,

  // Batching
  batch,
  startBatch,
  endBatch,

  // Context
  generateNodeId,
  getActiveNode,
  setActiveNode,
  withActiveNode,
  isInBatch,
  getBatchDepth,
} from './core'

// Types from core
export type {
  Signal,
  Computed,
  CleanupFn,
  EffectCallback,
  EffectOptions,
  ReactiveNode,
} from './core'

// DOM Rendering
export {
  // HTML & SVG
  html,
  svg,
  dynamic,
  isTemplateResult,
  resolveValue,

  // Rendering
  render,
  mount,
  unmount,
  hydrate,
  createPortal,
  createRef,
  createComponent,

  // Directives
  ifDirective,
  forDirective,
  classMap,
  styleMap,
  unsafeHtmlDirective,
  refDirective,
  showDirective,
  spreadDirective,
  asyncDirective,
  lazy,
  directives,

  // Events
  withModifiers,
  withKeys,
  debounce as debounceEvent,
  throttle as throttleEvent,
  delegate,
  modifiers,
  keys,
  createEventBus,
} from './dom'

// Types from dom
export type {
  TemplateResult,
  Component,
  Props,
  DirectiveFn,
  Directive,
  EventHandler,
  Ref,
  RenderOptions,
  ComponentInstance,
  Context,
  ErrorBoundaryHandler,
} from './dom'

// Router
export {
  // Router
  createRouter,
  setRouter,
  getRouter,

  // Route utilities
  matchRoute,
  isPathMatch,
  extractParams,
  buildPath,
  parseQuery,
  buildQuery,
  normalizePath,
  joinPaths,
  flattenRoutes,

  // Navigation
  Link,
  NavLink,
  navigate,
  goBack,
  goForward,
  go,
  defineLinkElement,

  // Params hooks
  useParams,
  useQuery,
  useLocation,
  useHash,
  useIsActive,
  useMeta,
  useMatched,
  useReactiveParams,
  useReactiveQuery,

  // Guards
  createAuthGuard,
  createRoleGuard,
  createConditionalGuard,
  createLoggerGuard,
  createAsyncGuard,
  createBlocklistGuard,
  createAllowlistGuard,
  composeGuards,
  beforeEnter,
  withMeta,
  requireAuth,
  requireRole,
} from './router'

// Types from router
export type {
  RouterOptions,
  Route,
  RouteParams,
  RouteGuard,
  RouteLocation,
  RouterInstance,
  NavigationOptions,
} from './router'

// Store
export {
  // Store
  createStore,
  getStore,
  getAllStores,
  resetStore,
  subscribeToStore,

  // Actions
  createAction,
  createAsyncAction,
  mapActions,
  bindAction,
  batchActions,
  defineAction,
  createReducer,

  // Middleware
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

  // DevTools
  enableDevTools,
  disableDevTools,
  sendToDevTools,
  timeTravel,
  createSnapshot,
  exportState,
  importState,
  debugStore,
} from './store'

// Types from store
export type {
  StoreOptions,
  Middleware,
  MiddlewareContext,
  MiddlewareResult,
  DevToolsConfig,
} from './store'

// Utilities
export {
  isBrowser,
  isFunction,
  isObject,
  isArray,
  isString,
  isNumber,
  isUndefined,
  isNull,
  isNil,
  deepClone,
  deepMerge,
  generateId,
  debounce,
  throttle,
  noop,
  identity,
  flatten,
  unique,
  groupBy,
} from './utils'

// Store state and actions types
export type {
  StoreState,
  StoreActions,
  StoreComputed,
  StoreDefinition,
  Store,
} from './types'

// Version
export const VERSION = '0.1.0'
