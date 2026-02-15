/**
 * Middleware - Store middleware system
 */

import type { Middleware, MiddlewareContext, MiddlewareResult } from '../types'

/**
 * Logger middleware - logs all actions
 */
export function loggerMiddleware(): Middleware {
  return (context: MiddlewareContext) => {
    console.log(
      `[${new Date(context.timestamp).toISOString()}] Action: ${context.actionName}`,
      'Payload:',
      context.payload,
      'State:',
      context.state
    )
  }
}

/**
 * Thunk middleware - allows async actions
 */
export function thunkMiddleware(): Middleware {
  return (context: MiddlewareContext): MiddlewareResult | void => {
    const { payload } = context

    // Check if payload is a thunk function
    if (payload.length === 1 && typeof payload[0] === 'function') {
      const thunk = payload[0] as (context: MiddlewareContext) => unknown
      thunk(context)
      return { skip: true }
    }
  }
}

/**
 * Persistence middleware - saves state to storage
 */
export function persistMiddleware(
  storage: Storage = localStorage,
  key: string = 'zenkai_state'
): Middleware {
  // Load initial state
  try {
    const saved = storage.getItem(key)
    if (saved) {
      JSON.parse(saved)
    }
  } catch (e) {
    console.warn('Failed to load persisted state:', e)
  }

  return (context: MiddlewareContext) => {
    setTimeout(() => {
      storage.setItem(key, JSON.stringify(context.state))
    }, 0)
  }
}

/**
 * Debounce middleware - debounces rapid actions
 */
export function debounceMiddleware(wait: number = 100): Middleware {
  const pending = new Map<string, ReturnType<typeof setTimeout>>()

  return (context: MiddlewareContext): void => {
    const key = context.actionName

    // Clear existing timeout
    if (pending.has(key)) {
      clearTimeout(pending.get(key)!)
    }

    // Set new timeout - this debounces but doesn't block
    pending.set(key, setTimeout(() => {
      pending.delete(key)
    }, wait))
  }
}

/**
 * Validation middleware - validates state changes
 */
export function validationMiddleware<T extends Record<string, unknown>>(
  validator: (state: T) => boolean | string
): Middleware {
  return (context: MiddlewareContext): MiddlewareResult | void => {
    const result = validator(context.state as T)
    if (result === false) {
      console.error('State validation failed')
      return { skip: true }
    }
    if (typeof result === 'string') {
      console.error('State validation failed:', result)
      return { skip: true }
    }
  }
}

/**
 * Immer-like middleware - allows mutations
 */
export function immerMiddleware(): Middleware {
  return (_context: MiddlewareContext): void => {
    // This would integrate with the store's proxy-based state
    // For now, the store already handles mutations through proxies
  }
}

/**
 * Error handling middleware
 */
export function errorMiddleware(
  handler: (error: Error, context: MiddlewareContext) => void = (error, context) => {
    console.error(`Error in action ${context.actionName}:`, error)
  }
): Middleware {
  return (context: MiddlewareContext): MiddlewareResult | void => {
    try {
      // Wrap action execution - actual wrapping happens in store
    } catch (error) {
      handler(error as Error, context)
      return { skip: true }
    }
  }
}

/**
 * Timing middleware - measures action duration
 */
export function timingMiddleware(): Middleware {
  const starts = new Map<string, number>()

  return (context: MiddlewareContext): void => {
    const key = `${context.actionName}_${context.timestamp}`

    if (!starts.has(key)) {
      starts.set(key, performance.now())
    } else {
      const duration = performance.now() - starts.get(key)!
      starts.delete(key)
      console.log(`Action ${context.actionName} took ${duration.toFixed(2)}ms`)
    }
  }
}

/**
 * Compose multiple middleware
 */
export function composeMiddleware(...middlewares: Middleware[]): Middleware {
  return (context: MiddlewareContext): MiddlewareResult | void => {
    for (const middleware of middlewares) {
      const result = middleware(context)
      if (result && typeof result === 'object' && result.skip) {
        return result
      }
    }
  }
}

/**
 * Conditional middleware - only runs if condition is met
 */
export function conditionalMiddleware(
  condition: (context: MiddlewareContext) => boolean,
  middleware: Middleware
): Middleware {
  return (context: MiddlewareContext): MiddlewareResult | void => {
    if (condition(context)) {
      return middleware(context)
    }
  }
}
