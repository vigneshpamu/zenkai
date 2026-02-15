/**
 * Actions - Action utilities for stores
 */

import type { StoreState, StoreActions, Store } from '../types'
import { batch } from '../core'

/**
 * Action context passed to actions
 */
export interface ActionContext<T extends StoreState> {
  state: T
  commit: (key: keyof T, value: T[keyof T]) => void
  dispatch: (action: string, ...args: unknown[]) => void
}

/**
 * Create an action that can be dispatched
 */
export function createAction<T extends StoreState, R = void>(
  name: string,
  handler: (context: ActionContext<T>, ...args: unknown[]) => R
): { name: string; handler: typeof handler } {
  return { name, handler }
}

/**
 * Create async action
 */
export function createAsyncAction<T extends StoreState, R = void>(
  name: string,
  handler: (context: ActionContext<T>, ...args: unknown[]) => Promise<R>
): { name: string; handler: typeof handler; async: true } {
  return { name, handler, async: true }
}

/**
 * Map actions to a component-friendly format
 */
export function mapActions<T extends StoreState, A extends StoreActions<T>>(
  store: Store<T, A, Record<string, (state: T) => unknown>>
): { [K in keyof A]: (...args: Parameters<A[K]> extends [T, ...infer R] ? R : never) => void } {
  return store.actions
}

/**
 * Create a bound action
 */
export function bindAction<T extends StoreState, A extends StoreActions<T>>(
  store: Store<T, A, Record<string, (state: T) => unknown>>,
  actionName: keyof A
): (...args: unknown[]) => void {
  const actions = store.actions as Record<string, (...args: unknown[]) => void>
  return (...args: unknown[]) => {
    actions[actionName as string](...args)
  }
}

/**
 * Batch multiple actions together
 */
export function batchActions<T extends StoreState, A extends StoreActions<T>>(
  store: Store<T, A, Record<string, (state: T) => unknown>>,
  actionsList: Array<{ name: keyof A; args: unknown[] }>
): void {
  const actions = store.actions as Record<string, (...args: unknown[]) => void>
  batch(() => {
    actionsList.forEach(({ name, args }) => {
      actions[name as string](...args)
    })
  })
}

/**
 * Action creator helper
 */
export function defineAction<T extends StoreState, Args extends unknown[], R = void>(
  fn: (state: T, ...args: Args) => R
): (state: T, ...args: Args) => R {
  return fn
}

/**
 * Create a reducer-style action handler
 */
export function createReducer<T extends StoreState>(
  initialState: T,
  handlers: Record<string, (state: T, payload: unknown) => void>
): {
  state: T
  actions: Record<string, (payload?: unknown) => void>
} {
  const state = { ...initialState }
  const actions: Record<string, (payload?: unknown) => void> = {}

  Object.keys(handlers).forEach(type => {
    actions[type] = (payload?: unknown) => {
      handlers[type](state, payload)
    }
  })

  return { state, actions }
}
