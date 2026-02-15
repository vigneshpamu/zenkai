/**
 * Store - State Management
 *
 * Built-in state management with signals
 */

import type { StoreState, StoreActions, StoreComputed, Store, Middleware, MiddlewareContext, MiddlewareResult } from '../types'
import { signal, computed, effect, batch } from '../core'

// Store instances for DevTools
const stores = new Map<string, StoreInstance<StoreState, StoreActions<StoreState>, StoreComputed<StoreState>>>()

/**
 * Store instance with additional methods
 */
interface StoreInstance<
  T extends StoreState,
  A extends StoreActions<T>,
  C extends StoreComputed<T>
> extends Store<T, A, C> {
  name: string
  middlewares: Middleware[]
  history: Array<{ action: string; payload: unknown[]; timestamp: number }>
}

/**
 * Create a store
 *
 * @example
 * const counterStore = createStore({
 *   state: { count: 0 },
 *   actions: {
 *     increment(state) { state.count++ },
 *     decrement(state) { state.count-- }
 *   },
 *   computed: {
 *     doubled: state => state.count * 2
 *   }
 * })
 */
export function createStore<
  T extends StoreState,
  A extends StoreActions<T>,
  C extends StoreComputed<T>
>(options: {
  name?: string
  state: T
  actions?: A
  computed?: C
  middleware?: Middleware[]
}): Store<T, A, C> {
  const { name = `store_${Date.now()}`, state, actions = {} as A, computed: computedFns = {} as C, middleware = [] } = options

  // Create signals for each state property
  const stateSignals: Record<string, ReturnType<typeof signal<unknown>>> = {}
  const stateGetters: Record<string, { (): unknown; set(value: unknown): void }> = {}

  Object.entries(state).forEach(([key, value]) => {
    const sig = signal(value)
    stateSignals[key] = sig

    // Create getter/setter
    stateGetters[key] = Object.assign(
      () => sig(),
      {
        set: (newValue: unknown) => sig.set(newValue),
      }
    )
  })

  // Create computed values
  const computedValues: Record<string, ReturnType<typeof computed<unknown>>> = {}

  Object.entries(computedFns).forEach(([key, fn]) => {
    // Create a reactive state proxy for computed
    const stateProxy = new Proxy(state, {
      get(_, prop) {
        return stateSignals[prop as string]?.()
      },
    }) as T

    computedValues[key] = computed(() => (fn as (state: T) => unknown)(stateProxy))
  })

  // Create wrapped actions
  const wrappedActions: Record<string, (...args: unknown[]) => void> = {}

  Object.entries(actions).forEach(([key, action]) => {
    const actionFn = action as (state: T, ...args: unknown[]) => void

    wrappedActions[key] = (...args: unknown[]) => {
      const context: MiddlewareContext<T> = {
        state,
        actionName: key,
        payload: args,
        timestamp: Date.now(),
      }

      // Run middleware before
      for (const mw of middleware) {
        const result = mw(context) as MiddlewareResult | void
        if (result && typeof result === 'object' && result.skip) {
          return
        }
        if (result && typeof result === 'object' && result.modify) {
          Object.assign(state, result.modify(state))
        }
      }

      // Execute action in batch
      batch(() => {
        // Create mutable state proxy
        const stateProxy = new Proxy(state, {
          get(_, prop) {
            return stateSignals[prop as string]?.()
          },
          set(_, prop, value) {
            const sig = stateSignals[prop as string]
            if (sig) {
              sig.set(value)
              return true
            }
            return false
          },
        }) as T

        actionFn(stateProxy, ...args)

        // Record in history
        storeInstance.history.push({
          action: key,
          payload: args,
          timestamp: Date.now(),
        })
      })

      // Run middleware after
      for (const mw of middleware) {
        mw(context)
      }
    }
  })

  // Store instance
  const storeInstance: StoreInstance<T, A, C> = {
    name,
    state: stateGetters as unknown as Store<T, A, C>['state'],
    actions: wrappedActions as unknown as Store<T, A, C>['actions'],
    computed: computedValues as unknown as Store<T, A, C>['computed'],
    middlewares: middleware,
    history: [],
    dispose: () => {
      stores.delete(name)
    },
  }

  // Register store
  stores.set(name, storeInstance as unknown as StoreInstance<StoreState, StoreActions<StoreState>, StoreComputed<StoreState>>)

  return storeInstance
}

/**
 * Get a store by name
 */
export function getStore(name: string): Store<StoreState, StoreActions<StoreState>, StoreComputed<StoreState>> | undefined {
  return stores.get(name)
}

/**
 * Get all stores
 */
export function getAllStores(): Map<string, Store<StoreState, StoreActions<StoreState>, StoreComputed<StoreState>>> {
  return new Map(stores)
}

/**
 * Reset a store to initial state
 */
export function resetStore<T extends StoreState, A extends StoreActions<T>, C extends StoreComputed<T>>(
  store: Store<T, A, C>,
  initialState: T
): void {
  batch(() => {
    Object.entries(initialState).forEach(([key, value]) => {
      const stateGetter = store.state[key as keyof typeof store.state]
      if (stateGetter) {
        const setter = (stateGetter as unknown as { set?: (v: unknown) => void }).set
        if (typeof setter === 'function') {
          setter(value)
        }
      }
    })
  })
}

/**
 * Subscribe to store changes
 */
export function subscribeToStore<T extends StoreState>(
  store: Store<T, StoreActions<T>, StoreComputed<T>>,
  callback: (state: T) => void
): () => void {
  return effect(() => {
    // Access all state properties to track dependencies
    const currentState = {} as Record<string, unknown>
    Object.keys(store.state).forEach(key => {
      const getter = store.state[key as keyof typeof store.state]
      if (typeof getter === 'function') {
        currentState[key] = getter()
      }
    })
    callback(currentState as T)
  })
}
