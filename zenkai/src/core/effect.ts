/**
 * Effect - Run side effects when dependencies change
 * Automatically tracks dependencies and cleans up when disposed
 */

import type { EffectCallback, CleanupFn, ReactiveNode } from '../types/signal'
import { generateNodeId, getActiveNode, setActiveNode, startBatch, endBatch } from './context'

/**
 * Effect node with internal methods
 */
interface EffectNode extends ReactiveNode {
  _fn: EffectCallback
  _cleanup: CleanupFn | void
  _running: boolean
  _disposed: boolean
  _run(): void
  _clearDependencies(): void
}

// Track active effect for nested effects
let activeEffect: EffectNode | null = null

/**
 * Get the currently active effect
 */
export function getActiveEffect(): EffectNode | null {
  return activeEffect
}

/**
 * Create an effect that runs when dependencies change
 *
 * @param fn - The effect callback, can return a cleanup function
 * @returns A dispose function to clean up the effect
 *
 * @example
 * const count = signal(0)
 *
 * effect(() => {
 *   console.log(`Count is ${count()}`)
 *   return () => console.log('Cleanup')
 * })
 */
export function effect(fn: EffectCallback): () => void {
  let cleanup: CleanupFn | void = undefined
  let running = false
  let disposed = false
  const subscribers = new Set<ReactiveNode>()
  const dependencies = new Set<ReactiveNode>()
  const id = generateNodeId()

  const clearDependencies = (): void => {
    dependencies.forEach(dep => {
      dep.subscribers.delete(node)
    })
    dependencies.clear()
  }

  const runCleanup = (): void => {
    if (cleanup) {
      try {
        cleanup()
      } catch (error) {
        console.error('Error in effect cleanup:', error)
      }
      cleanup = undefined
    }
  }

  const run = (): void => {
    if (disposed || running) return

    runCleanup()
    clearDependencies()

    running = true
    const prevEffect = activeEffect
    const prevNode = getActiveNode()
    activeEffect = node
    setActiveNode(node)

    try {
      startBatch()
      cleanup = fn()
    } catch (error) {
      console.error('Error in effect:', error)
    } finally {
      endBatch()
      running = false
      activeEffect = prevEffect
      setActiveNode(prevNode)
    }
  }

  const node: EffectNode = {
    id,
    subscribers,
    dependencies,
    dirty: false,
    _fn: fn,
    _cleanup: cleanup,
    _running: running,
    _disposed: disposed,
    _run: run,
    _clearDependencies: clearDependencies,

    dispose(): void {
      if (disposed) return
      disposed = true
      runCleanup()
      clearDependencies()
      subscribers.clear()
    },
  }

  // Track dependencies when running
  const getter = function (): void {
    run()
  }

  // Copy properties to function
  Object.assign(getter, node)

  // Run effect immediately
  run()

  // Return dispose function
  return () => node.dispose()
}

/**
 * Create an effect that only runs once
 */
export function effectOnce(fn: EffectCallback): () => void {
  let disposed = false
  let cleanup: CleanupFn | void = undefined

  const run = (): void => {
    if (disposed) return
    cleanup = fn()
  }

  run()

  return () => {
    if (disposed) return
    disposed = true
    if (cleanup) cleanup()
  }
}

/**
 * Watch a specific signal and run callback when it changes
 */
export function watch<T>(
  sig: () => T,
  callback: (newValue: T, oldValue: T | undefined) => CleanupFn | void,
  options?: { immediate?: boolean }
): () => void {
  let oldValue: T | undefined = undefined
  let cleanup: CleanupFn | void = undefined

  return effect(() => {
    const newValue = sig()

    if (cleanup) {
      cleanup()
      cleanup = undefined
    }

    if (options?.immediate || oldValue !== undefined) {
      cleanup = callback(newValue, oldValue)
    }

    oldValue = newValue
  })
}

/**
 * Run a function without tracking dependencies
 */
export function untrack<T>(fn: () => T): T {
  const prevNode = getActiveNode()
  const prevEffect = activeEffect
  setActiveNode(null)
  activeEffect = null

  try {
    return fn()
  } finally {
    setActiveNode(prevNode)
    activeEffect = prevEffect
  }
}
