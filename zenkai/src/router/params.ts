/**
 * Route Params Hook
 *
 * Access route parameters in components
 */

import type { RouteParams, RouteLocation } from '../types'
import { signal, computed } from '../core'
import { getRouter } from './router'

/**
 * Access current route params
 *
 * @example
 * function UserProfile() {
 *   const { id } = useParams()
 *   return html`<h1>User ${id}</h1>`
 * }
 */
export function useParams(): RouteParams {
  const router = getRouter()

  if (!router) {
    console.warn('Router not initialized')
    return {}
  }

  return router.current?.params || {}
}

/**
 * Access current route query parameters
 */
export function useQuery(): Record<string, string> {
  const router = getRouter()

  if (!router) {
    console.warn('Router not initialized')
    return {}
  }

  return router.current?.query || {}
}

/**
 * Access current route location
 */
export function useLocation(): RouteLocation | null {
  const router = getRouter()

  if (!router) {
    console.warn('Router not initialized')
    return null
  }

  return router.current
}

/**
 * Access current route hash
 */
export function useHash(): string {
  const router = getRouter()

  if (!router) {
    console.warn('Router not initialized')
    return ''
  }

  return router.current?.hash || ''
}

/**
 * Check if a route is active
 */
export function useIsActive(path: string, exact = false): boolean {
  const router = getRouter()

  if (!router) {
    return false
  }

  if (exact) {
    return router.current?.path === path
  }

  return router.isActive(path)
}

/**
 * Access route meta
 */
export function useMeta<T = unknown>(): Record<string, T> | undefined {
  const router = getRouter()

  if (!router) {
    console.warn('Router not initialized')
    return undefined
  }

  return router.current?.meta as Record<string, T> | undefined
}

/**
 * Access matched routes
 */
export function useMatched(): import('../types').Route[] {
  const router = getRouter()

  if (!router) {
    return []
  }

  return router.current?.matched || []
}

/**
 * Create a reactive route param
 */
export function useReactiveParams(): ReturnType<typeof computed<RouteParams>> {
  const router = getRouter()

  return computed(() => {
    if (!router) {
      return {}
    }
    return router.current?.params || {}
  })
}

/**
 * Create a reactive query object
 */
export function useReactiveQuery(): ReturnType<typeof computed<Record<string, string>>> {
  const router = getRouter()

  return computed(() => {
    if (!router) {
      return {}
    }
    return router.current?.query || {}
  })
}
