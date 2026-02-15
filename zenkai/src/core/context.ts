/**
 * Context for tracking reactive dependencies
 * Manages the current effect/signal being tracked
 */

import type { ReactiveNode } from '../types/signal'

// Global state for dependency tracking
let activeNode: ReactiveNode | null = null
let batchDepth = 0
let batchQueue: Set<() => void> = new Set()

// Node ID counter
let nodeIdCounter = 0

/**
 * Generate a unique node ID
 */
export function generateNodeId(): number {
  return ++nodeIdCounter
}

/**
 * Get the currently active reactive node
 */
export function getActiveNode(): ReactiveNode | null {
  return activeNode
}

/**
 * Set the currently active reactive node
 */
export function setActiveNode(node: ReactiveNode | null): void {
  activeNode = node
}

/**
 * Check if we're currently in a batch
 */
export function isInBatch(): boolean {
  return batchDepth > 0
}

/**
 * Get batch depth
 */
export function getBatchDepth(): number {
  return batchDepth
}

/**
 * Start a batch
 */
export function startBatch(): void {
  batchDepth++
}

/**
 * End a batch and flush queue
 */
export function endBatch(): void {
  batchDepth--
  if (batchDepth === 0) {
    flushBatch()
  }
}

/**
 * Add a callback to the batch queue
 */
export function addToBatch(callback: () => void): void {
  batchQueue.add(callback)
}

/**
 * Flush the batch queue
 */
function flushBatch(): void {
  const queue = batchQueue
  batchQueue = new Set()

  queue.forEach(callback => {
    try {
      callback()
    } catch (error) {
      console.error('Error in batch callback:', error)
    }
  })
}

/**
 * Track a dependency between nodes
 */
export function trackDependency(dependency: ReactiveNode, subscriber: ReactiveNode): void {
  dependency.subscribers.add(subscriber)
  subscriber.dependencies.add(dependency)
}

/**
 * Remove a dependency between nodes
 */
export function untrackDependency(dependency: ReactiveNode, subscriber: ReactiveNode): void {
  dependency.subscribers.delete(subscriber)
  subscriber.dependencies.delete(dependency)
}

/**
 * Run a function with a node as active
 */
export function withActiveNode<T>(node: ReactiveNode | null, fn: () => T): T {
  const prevNode = activeNode
  activeNode = node
  try {
    return fn()
  } finally {
    activeNode = prevNode
  }
}
