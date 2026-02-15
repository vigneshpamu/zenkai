/**
 * DevTools - Integration with browser DevTools
 */

import type { StoreState, StoreActions, StoreComputed, Store } from '../types'
import { getAllStores } from './store'

/**
 * DevTools configuration
 */
interface DevToolsConfig {
  enabled: boolean
  name?: string
  maxHistory?: number
}

/**
 * DevTools connection
 */
interface DevToolsConnection {
  send: (action: string | { type: string; payload?: unknown }, state: unknown) => void
  subscribe: (listener: (message: unknown) => void) => () => void
  init: (state: unknown) => void
  unsubscribe?: () => void
}

// Global DevTools instance
let devTools: DevToolsConnection | null = null
let devToolsConfig: DevToolsConfig = { enabled: false }

/**
 * Enable DevTools integration
 */
export function enableDevTools(config: DevToolsConfig = { enabled: true }): void {
  devToolsConfig = { ...config, enabled: true }

  // Check for Redux DevTools extension
  const extension = (window as unknown as { __REDUX_DEVTOOLS_EXTENSION__?: unknown }).__REDUX_DEVTOOLS_EXTENSION__

  if (!extension) {
    console.warn('Redux DevTools extension not found')
    return
  }

  // Connect to DevTools
  const connect = (extension as { connect: (options?: unknown) => DevToolsConnection }).connect({
    name: config.name || 'Zenkai',
    maxAge: config.maxHistory || 50,
  })

  devTools = connect

  // Initialize with current state
  const initialState = collectState()
  devTools.init(initialState)

  // Subscribe to DevTools messages
  devTools.subscribe(handleDevToolsMessage)

  console.log('Zenkai DevTools connected')
}

/**
 * Disable DevTools integration
 */
export function disableDevTools(): void {
  if (devTools?.unsubscribe) {
    devTools.unsubscribe()
  }
  devTools = null
  devToolsConfig.enabled = false
}

/**
 * Send action to DevTools
 */
export function sendToDevTools(
  action: string,
  payload: unknown,
  state: unknown
): void {
  if (!devTools || !devToolsConfig.enabled) return

  devTools.send({ type: action, payload }, state)
}

/**
 * Collect state from all stores
 */
function collectState(): Record<string, unknown> {
  const stores = getAllStores()
  const state: Record<string, unknown> = {}

  stores.forEach((store, name) => {
    const storeState: Record<string, unknown> = {}
    Object.keys(store.state).forEach(key => {
      storeState[key] = (store.state[key as keyof typeof store.state] as () => unknown)()
    })
    state[name] = storeState
  })

  return state
}

/**
 * Handle messages from DevTools
 */
function handleDevToolsMessage(message: unknown): void {
  const msg = message as { type: string; state?: string; payload?: unknown }

  switch (msg.type) {
    case 'DISPATCH':
      if (msg.state) {
        try {
          const state = JSON.parse(msg.state)
          applyState(state)
        } catch (e) {
          console.error('Failed to parse DevTools state:', e)
        }
      }
      break

    case 'ACTION':
      // Handle custom actions from DevTools
      break
  }
}

/**
 * Apply state from DevTools
 */
function applyState(state: Record<string, unknown>): void {
  const stores = getAllStores()

  Object.entries(state).forEach(([name, storeState]) => {
    const store = stores.get(name)
    if (store && typeof storeState === 'object' && storeState !== null) {
      Object.entries(storeState as Record<string, unknown>).forEach(([key, value]) => {
        const stateKey = key as keyof typeof store.state
        if (store.state[stateKey]) {
          ;(store.state[stateKey] as { set: (v: unknown) => void }).set(value)
        }
      })
    }
  })
}

/**
 * Time travel to a specific state
 */
export function timeTravel(
  store: Store<StoreState, StoreActions<StoreState>, StoreComputed<StoreState>>,
  stateSnapshot: StoreState
): void {
  Object.entries(stateSnapshot).forEach(([key, value]) => {
    const stateKey = key as keyof typeof store.state
    if (store.state[stateKey]) {
      ;(store.state[stateKey] as { set: (v: unknown) => void }).set(value)
    }
  })
}

/**
 * Create a state snapshot
 */
export function createSnapshot(
  store: Store<StoreState, StoreActions<StoreState>, StoreComputed<StoreState>>
): StoreState {
  const snapshot: Record<string, unknown> = {}

  Object.keys(store.state).forEach(key => {
    snapshot[key] = (store.state[key as keyof typeof store.state] as () => unknown)()
  })

  return snapshot as StoreState
}

/**
 * Export store state as JSON
 */
export function exportState(): string {
  return JSON.stringify(collectState(), null, 2)
}

/**
 * Import store state from JSON
 */
export function importState(json: string): void {
  try {
    const state = JSON.parse(json)
    applyState(state)
  } catch (e) {
    console.error('Failed to import state:', e)
  }
}

/**
 * Debug helper - log store state
 */
export function debugStore(
  store: Store<StoreState, StoreActions<StoreState>, StoreComputed<StoreState>>
): void {
  const state: Record<string, unknown> = {}
  Object.keys(store.state).forEach(key => {
    state[key] = (store.state[key as keyof typeof store.state] as () => unknown)()
  })

  console.group('Store Debug')
  console.log('State:', state)
  console.log('Actions:', Object.keys(store.actions))
  console.log('Computed:', Object.keys(store.computed))
  console.groupEnd()
}
