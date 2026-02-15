/**
 * Signal - The core primitive for reactive state
 * Implements fine-grained reactivity with automatic dependency tracking
 */

import type { Signal, ReactiveNode } from '../types/signal'
import {
  generateNodeId,
  getActiveNode,
  trackDependency,
  isInBatch,
  addToBatch,
} from './context'

/**
 * Signal node with internal methods
 */
interface SignalNode<T> extends Signal<T>, ReactiveNode {
  _value: T
  _equals: (a: T, b: T) => boolean
  _notify(): void
  _trigger(subscriber: ReactiveNode): void
}

/**
 * Create a new signal
 *
 * @param initialValue - The initial value of the signal
 * @param options - Optional configuration
 * @returns A signal getter/setter
 *
 * @example
 * const count = signal(0)
 * console.log(count()) // 0
 * count.set(1)
 * console.log(count()) // 1
 */
export function signal<T>(initialValue: T): Signal<T> {
  let value = initialValue
  const equals = Object.is
  const subscribers = new Set<ReactiveNode>()
  const dependencies = new Set<ReactiveNode>()
  const id = generateNodeId()
  let dirty = false

  const notify = (): void => {
    if (isInBatch()) {
      subscribers.forEach(sub => {
        addToBatch(() => trigger(sub))
      })
    } else {
      subscribers.forEach(sub => trigger(sub))
    }
  }

  const trigger = (subscriber: ReactiveNode): void => {
    if ('_run' in subscriber && typeof (subscriber as { _run?: () => void })._run === 'function') {
      ;(subscriber as { _run: () => void })._run()
    } else {
      subscriber.dirty = true
    }
  }

  const node: SignalNode<T> = Object.assign(
    function signalGetter(): T {
      const activeNode = getActiveNode()
      if (activeNode && activeNode !== node) {
        trackDependency(node, activeNode)
      }
      return value
    } as SignalNode<T>,
    {
      id,
      subscribers,
      dependencies,
      dirty,
      _value: value,
      _equals: equals,

      get value(): T {
        return value
      },

      set(newValue: T): void {
        if (equals(value, newValue)) {
          return
        }
        value = newValue
        dirty = true
        node._value = value
        notify()
      },

      update(fn: (prev: T) => T): void {
        this.set(fn(value))
      },

      _notify: notify,
      _trigger: trigger,

      dispose(): void {
        dependencies.forEach(dep => {
          dep.subscribers.delete(node)
        })
        dependencies.clear()
        subscribers.clear()
      },
    }
  )

  return node as unknown as Signal<T>
}

/**
 * Create a signal with custom equality check
 */
export function signalWithEquals<T>(
  initialValue: T,
  equals: (a: T, b: T) => boolean
): Signal<T> {
  const s = signal(initialValue)
  const node = s as unknown as { _equals: (a: T, b: T) => boolean }
  node._equals = equals
  return s
}

/**
 * Check if a value is a signal
 */
export function isSignal(value: unknown): value is Signal<unknown> {
  return (
    typeof value === 'function' &&
    'set' in value &&
    'update' in value &&
    'value' in value
  )
}

/**
 * Unwrap a signal or return the value directly
 */
export function unwrap<T>(value: T | Signal<T>): T {
  return typeof value === 'function' && isSignal(value) ? value() : value
}

/**
 * Create a read-only signal view
 */
export function readonly<T>(sig: Signal<T>): Signal<T> {
  const readonlySignal = () => sig()
  Object.defineProperty(readonlySignal, 'value', {
    get: () => sig.value,
  })
  return readonlySignal as Signal<T>
}
