/**
 * Computed - Derived reactive values that automatically update
 * when their dependencies change
 */

import type { Computed, ReactiveNode } from '../types/signal'
import { generateNodeId, getActiveNode, trackDependency, setActiveNode } from './context'

/**
 * Computed node with internal methods
 */
interface ComputedNode<T> extends Computed<T>, ReactiveNode {
  _fn: () => T
  _value: T | undefined
  _initialized: boolean
  _running: boolean
  _dirty: boolean
  _recompute(): void
  _clearDependencies(): void
  _markDirty(): void
  _run(): void
}

/**
 * Create a computed value
 *
 * @param fn - The function to compute the value
 * @returns A computed getter
 *
 * @example
 * const count = signal(1)
 * const doubled = computed(() => count() * 2)
 * console.log(doubled()) // 2
 * count.set(2)
 * console.log(doubled()) // 4
 */
export function computed<T>(fn: () => T): Computed<T> {
  let value: T | undefined
  let initialized = false
  let running = false
  let _dirty = true
  const subscribers = new Set<ReactiveNode>()
  const dependencies = new Set<ReactiveNode>()
  const id = generateNodeId()

  const clearDependencies = (): void => {
    dependencies.forEach(dep => {
      dep.subscribers.delete(node)
    })
    dependencies.clear()
  }

  const markDirty = (): void => {
    if (!_dirty) {
      _dirty = true
      subscribers.forEach(sub => {
        if ('_markDirty' in sub && typeof (sub as { _markDirty?: () => void })._markDirty === 'function') {
          ;(sub as { _markDirty: () => void })._markDirty()
        }
      })
    }
  }

  const recompute = (): void => {
    if (running) {
      throw new Error('Circular dependency detected in computed')
    }

    clearDependencies()
    running = true

    try {
      const prevNode = getActiveNode()
      setActiveNode(node)

      value = fn()
      initialized = true
      _dirty = false

      setActiveNode(prevNode)
    } finally {
      running = false
    }
  }

  const run = (): void => {
    recompute()
  }

  const node: ComputedNode<T> = Object.assign(
    function computedGetter(): T {
      const activeNode = getActiveNode()
      if (activeNode && activeNode !== node) {
        trackDependency(node, activeNode)
      }

      if (_dirty || !initialized) {
        recompute()
      }

      return value as T
    } as ComputedNode<T>,
    {
      id,
      subscribers,
      dependencies,
      get dirty() {
        return _dirty
      },
      set dirty(v: boolean) {
        if (v && !_dirty) {
          markDirty()
        }
        _dirty = v
      },
      _fn: fn,
      _value: value,
      _initialized: initialized,
      _running: running,
      _dirty,

      get value(): T {
        return node()
      },

      _recompute: recompute,
      _clearDependencies: clearDependencies,
      _markDirty: markDirty,
      _run: run,

      dispose(): void {
        clearDependencies()
        subscribers.clear()
        value = undefined
        initialized = false
      },
    }
  )

  return node as unknown as Computed<T>
}

/**
 * Check if a value is a computed
 */
export function isComputed(value: unknown): value is Computed<unknown> {
  return typeof value === 'function' && 'value' in value && !('set' in value)
}

/**
 * Create a computed that only updates when accessed
 * (lazy computation)
 */
export function lazyComputed<T>(fn: () => T): Computed<T> {
  return computed(fn)
}
