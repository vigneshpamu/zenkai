/**
 * Signal - A reactive value container
 */
export interface Signal<T> {
  (): T
  set(value: T): void
  update(fn: (prev: T) => T): void
  readonly value: T
}

/**
 * Computed - A derived reactive value
 */
export interface Computed<T> {
  (): T
  readonly value: T
}

/**
 * Effect cleanup function
 */
export type CleanupFn = () => void

/**
 * Effect callback
 */
export type EffectCallback = () => CleanupFn | void

/**
 * Effect options
 */
export interface EffectOptions {
  name?: string
  lazy?: boolean
}

/**
 * Reactive node for dependency tracking
 */
export interface ReactiveNode {
  id: number
  subscribers: Set<ReactiveNode>
  dependencies: Set<ReactiveNode>
  dirty: boolean
  dispose(): void
}

/**
 * Batch context
 */
export interface BatchContext {
  depth: number
  queue: Set<() => void>
}

/**
 * Store state type
 */
export type StoreState = Record<string, unknown>

/**
 * Store actions type
 */
export type StoreActions<T extends StoreState> = {
  [K: string]: (state: T, ...args: unknown[]) => void
}

/**
 * Store computed values
 */
export type StoreComputed<T extends StoreState> = {
  [K: string]: (state: T) => unknown
}

/**
 * Store definition
 */
export interface StoreDefinition<T extends StoreState, A extends StoreActions<T>, C extends StoreComputed<T>> {
  state: T
  actions?: A
  computed?: C
}

/**
 * Store instance
 */
export interface Store<T extends StoreState, A extends StoreActions<T>, C extends StoreComputed<T>> {
  state: { [K in keyof T]: Signal<T[K]> }
  actions: { [K in keyof A]: (...args: Parameters<A[K]> extends [T, ...infer R] ? R : never) => void }
  computed: { [K in keyof C]: Computed<ReturnType<C[K]>> }
  dispose(): void
}
