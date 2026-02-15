/**
 * Batch - Combine multiple updates into a single atomic update
 * Prevents unnecessary re-renders and effect runs
 */

import { startBatch, endBatch } from './context'

/**
 * Run multiple signal updates in a batch
 * Effects only run after all updates complete
 *
 * @param fn - Function containing the batched updates
 * @returns The return value of the function
 *
 * @example
 * const firstName = signal('John')
 * const lastName = signal('Doe')
 *
 * batch(() => {
 *   firstName.set('Jane')
 *   lastName.set('Smith')
 * })
 * // Effect only runs once, not twice
 */
export function batch<T>(fn: () => T): T {
  startBatch()
  try {
    return fn()
  } finally {
    endBatch()
  }
}

export { startBatch, endBatch } from './context'
