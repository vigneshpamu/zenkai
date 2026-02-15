/**
 * Zenkai Router - Built-in Routing
 *
 * This module provides client-side routing:
 * - createRouter: Create router instance
 * - Link/NavLink: Navigation components
 * - useParams/useQuery: Access route data
 * - Guards: Route protection
 */

// Router
export {
  createRouter,
  setRouter,
  getRouter,
} from './router'

// Route utilities
export {
  matchRoute,
  isPathMatch,
  extractParams,
  buildPath,
  parseQuery,
  buildQuery,
  normalizePath,
  joinPaths,
  flattenRoutes,
} from './route'

// Navigation
export {
  Link,
  NavLink,
  navigate,
  goBack,
  goForward,
  go,
  defineLinkElement,
} from './link'

// Params hooks
export {
  useParams,
  useQuery,
  useLocation,
  useHash,
  useIsActive,
  useMeta,
  useMatched,
  useReactiveParams,
  useReactiveQuery,
} from './params'

// Guards
export {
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
} from './guards'

// Re-export types
export type {
  RouterOptions,
  Route,
  RouteParams,
  RouteGuard,
  RouteLocation,
  RouterInstance,
  NavigationOptions,
} from '../types'
