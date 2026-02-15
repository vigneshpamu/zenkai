/**
 * Store Types
 */

import type { Signal, Computed } from './signal'
import type { StoreState, StoreActions, StoreComputed } from './signal'

/**
 * Store options for creating a store
 */
export interface StoreOptions<
  T extends StoreState,
  A extends StoreActions<T>,
  C extends StoreComputed<T>
> {
  state: T
  actions?: A
  computed?: C
  middleware?: Middleware[]
}

/**
 * Middleware function
 */
export type Middleware<T extends StoreState = StoreState> = (
  context: MiddlewareContext<T>
) => MiddlewareResult | void

/**
 * Middleware context
 */
export interface MiddlewareContext<T extends StoreState = StoreState> {
  state: T
  actionName: string
  payload: unknown[]
  timestamp: number
}

/**
 * Middleware result
 */
export interface MiddlewareResult {
  skip?: boolean
  modify?: (state: StoreState) => StoreState
}

/**
 * DevTools configuration
 */
export interface DevToolsConfig {
  enabled: boolean
  name?: string
  maxHistory?: number
}
