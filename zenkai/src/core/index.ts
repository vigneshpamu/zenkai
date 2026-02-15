/**
 * Zenkai Core - Reactivity Engine
 *
 * This module provides the core reactivity primitives:
 * - signal: Reactive values
 * - computed: Derived values
 * - effect: Side effects
 * - batch: Atomic updates
 */

// Signal
export { signal, signalWithEquals, isSignal, unwrap, readonly } from './signal'

// Computed
export { computed, isComputed, lazyComputed } from './computed'

// Effect
export { effect, effectOnce, watch, untrack, getActiveEffect } from './effect'

// Batch
export { batch, startBatch, endBatch } from './batch'

// Context (for advanced use)
export {
  generateNodeId,
  getActiveNode,
  setActiveNode,
  withActiveNode,
  isInBatch,
  getBatchDepth,
} from './context'

// Re-export types
export type {
  Signal,
  Computed,
  CleanupFn,
  EffectCallback,
  EffectOptions,
  ReactiveNode,
} from '../types/signal'
