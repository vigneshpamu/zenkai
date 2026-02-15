/**
 * Event Handling
 *
 * Utilities for handling DOM events
 */

import type { EventHandler } from '../types'

/**
 * Event modifier options
 */
interface EventModifiers {
  stop?: boolean
  prevent?: boolean
  capture?: boolean
  self?: boolean
  once?: boolean
  passive?: boolean
}

/**
 * Create an event handler with modifiers
 *
 * @example
 * html`<button @click=${withModifiers(handleClick, { prevent: true })}>`
 */
export function withModifiers<E extends Event>(
  handler: EventHandler<E>,
  modifiers: EventModifiers
): EventHandler<E> {
  return (event: E) => {
    // self modifier - only handle if event.target is the element itself
    if (modifiers.self && event.target !== event.currentTarget) {
      return
    }

    // preventDefault
    if (modifiers.prevent) {
      event.preventDefault()
    }

    // stopPropagation
    if (modifiers.stop) {
      event.stopPropagation()
    }

    handler(event)
  }
}

/**
 * Create a keyboard event handler with key filter
 *
 * @example
 * html`<input @keydown=${withKeys(handleEnter, ['Enter'])}>`
 */
export function withKeys<E extends KeyboardEvent>(
  handler: EventHandler<E>,
  keys: string[]
): EventHandler<E> {
  return (event: E) => {
    if (keys.includes(event.key)) {
      handler(event)
    }
  }
}

/**
 * Debounce an event handler
 *
 * @example
 * html`<input @input=${debounce(handleInput, 300)}>`
 */
export function debounce<E extends Event>(
  handler: EventHandler<E>,
  wait: number
): EventHandler<E> {
  let timeoutId: ReturnType<typeof setTimeout> | null = null

  return (event: E) => {
    if (timeoutId) {
      clearTimeout(timeoutId)
    }

    timeoutId = setTimeout(() => {
      handler(event)
      timeoutId = null
    }, wait)
  }
}

/**
 * Throttle an event handler
 *
 * @example
 * html`<div @scroll=${throttle(handleScroll, 100)}>`
 */
export function throttle<E extends Event>(
  handler: EventHandler<E>,
  limit: number
): EventHandler<E> {
  let inThrottle = false

  return (event: E) => {
    if (!inThrottle) {
      handler(event)
      inThrottle = true
      setTimeout(() => {
        inThrottle = false
      }, limit)
    }
  }
}

/**
 * Event delegation helper
 *
 * @example
 * html`<ul @click=${delegate('li', handleLiClick)}>`
 */
export function delegate<E extends Event>(
  selector: string,
  handler: EventHandler<E>
): EventHandler<E> {
  return (event: E) => {
    const target = event.target as Element
    const delegateTarget = target.closest(selector)

    if (delegateTarget) {
      // Attach delegate target to event
      Object.defineProperty(event, 'delegateTarget', {
        value: delegateTarget,
        enumerable: true,
      })
      handler(event)
    }
  }
}

/**
 * Common event modifiers
 */
export const modifiers = {
  stop: <E extends Event>(handler: EventHandler<E>) =>
    withModifiers(handler, { stop: true }),

  prevent: <E extends Event>(handler: EventHandler<E>) =>
    withModifiers(handler, { prevent: true }),

  capture: <E extends Event>(handler: EventHandler<E>) =>
    withModifiers(handler, { capture: true }),

  self: <E extends Event>(handler: EventHandler<E>) =>
    withModifiers(handler, { self: true }),

  once: <E extends Event>(handler: EventHandler<E>) =>
    withModifiers(handler, { once: true }),

  passive: <E extends Event>(handler: EventHandler<E>) =>
    withModifiers(handler, { passive: true }),
}

/**
 * Key constants
 */
export const keys = {
  enter: 'Enter',
  tab: 'Tab',
  escape: 'Escape',
  space: ' ',
  arrowUp: 'ArrowUp',
  arrowDown: 'ArrowDown',
  arrowLeft: 'ArrowLeft',
  arrowRight: 'ArrowRight',
  delete: 'Delete',
  backspace: 'Backspace',
}

/**
 * Create an event bus for custom events
 */
export function createEventBus<T extends Record<string, unknown[]>>() {
  const listeners = new Map<keyof T, Set<(...args: unknown[]) => void>>()

  return {
    on<K extends keyof T>(event: K, callback: (...args: T[K]) => void): () => void {
      if (!listeners.has(event)) {
        listeners.set(event, new Set())
      }
      listeners.get(event)!.add(callback as (...args: unknown[]) => void)

      return () => {
        listeners.get(event)?.delete(callback as (...args: unknown[]) => void)
      }
    },

    emit<K extends keyof T>(event: K, ...args: T[K]): void {
      listeners.get(event)?.forEach(callback => callback(...args))
    },

    off<K extends keyof T>(event: K, callback: (...args: T[K]) => void): void {
      listeners.get(event)?.delete(callback as (...args: unknown[]) => void)
    },

    clear(): void {
      listeners.clear()
    },
  }
}
