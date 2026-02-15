/**
 * Route Guards
 *
 * Navigation guards for route protection
 */

import type { RouteGuard, RouteLocation, Route } from '../types'
import { getRouter } from './router'

/**
 * Create a guard that requires authentication
 */
export function createAuthGuard(
  isAuthenticated: () => boolean,
  loginPath: string = '/login'
): RouteGuard {
  return (to: RouteLocation, _from: RouteLocation | null) => {
    // Check if route requires auth
    const requiresAuth = to.meta?.requiresAuth === true

    if (requiresAuth && !isAuthenticated()) {
      // Redirect to login
      return loginPath
    }

    return true
  }
}

/**
 * Create a guard that requires specific role/permission
 */
export function createRoleGuard(
  hasRole: (role: string) => boolean,
  forbiddenPath: string = '/forbidden'
): RouteGuard {
  return (to: RouteLocation, _from: RouteLocation | null) => {
    const requiredRole = to.meta?.role as string | undefined

    if (requiredRole && !hasRole(requiredRole)) {
      return forbiddenPath
    }

    return true
  }
}

/**
 * Create a guard that redirects based on condition
 */
export function createConditionalGuard(
  condition: (to: RouteLocation) => boolean,
  redirectPath: string
): RouteGuard {
  return (to: RouteLocation, _from: RouteLocation | null) => {
    if (condition(to)) {
      return redirectPath
    }
    return true
  }
}

/**
 * Create a guard that logs navigation
 */
export function createLoggerGuard(): RouteGuard {
  return (to: RouteLocation, from: RouteLocation | null) => {
    console.log(`[Router] Navigating from ${from?.path || 'null'} to ${to.path}`)
    return true
  }
}

/**
 * Create a guard with async validation
 */
export function createAsyncGuard(
  validator: (to: RouteLocation) => Promise<boolean>,
  onFail?: string
): RouteGuard {
  return async (to: RouteLocation, _from: RouteLocation | null) => {
    try {
      const valid = await validator(to)
      return valid ? true : (onFail || false)
    } catch (error) {
      console.error('Guard validation error:', error)
      return onFail || false
    }
  }
}

/**
 * Create a guard that prevents navigation to certain routes
 */
export function createBlocklistGuard(blockedPaths: string[]): RouteGuard {
  const blockSet = new Set(blockedPaths)

  return (to: RouteLocation, _from: RouteLocation | null) => {
    if (blockSet.has(to.path)) {
      console.warn(`Navigation to ${to.path} is blocked`)
      return false
    }
    return true
  }
}

/**
 * Create a guard that only allows certain routes
 */
export function createAllowlistGuard(allowedPaths: string[]): RouteGuard {
  const allowSet = new Set(allowedPaths)

  return (to: RouteLocation, _from: RouteLocation | null) => {
    // Always allow 404
    if (to.matched[0]?.path === '*') {
      return true
    }

    if (!allowSet.has(to.path)) {
      console.warn(`Navigation to ${to.path} is not allowed`)
      return false
    }
    return true
  }
}

/**
 * Compose multiple guards into one
 */
export function composeGuards(...guards: RouteGuard[]): RouteGuard {
  return async (to: RouteLocation, from: RouteLocation | null) => {
    for (const guard of guards) {
      const result = await guard(to, from)

      if (result !== true) {
        return result
      }
    }
    return true
  }
}

/**
 * Before enter guard factory
 */
export function beforeEnter(
  callback: (to: RouteLocation, from: RouteLocation | null) => boolean | string | void
): RouteGuard {
  return (to: RouteLocation, from: RouteLocation | null) => {
    const result = callback(to, from)
    return result === undefined ? true : result
  }
}

/**
 * Add meta to route
 */
export function withMeta<T extends Record<string, unknown>>(
  route: Route,
  meta: T
): Route & { meta: T } {
  return { ...route, meta: { ...route.meta, ...meta } }
}

/**
 * Mark route as requiring authentication
 */
export function requireAuth(route: Route): Route {
  return withMeta(route, { requiresAuth: true })
}

/**
 * Mark route with required role
 */
export function requireRole(route: Route, role: string): Route {
  return withMeta(route, { role })
}

/**
 * Example usage:
 *
 * const routes = [
 *   {
 *     path: '/dashboard',
 *     component: Dashboard,
 *     guard: createAuthGuard(() => userStore.isLoggedIn)
 *   },
 *   {
 *     path: '/admin',
 *     component: Admin,
 *     ...requireRole({ path: '/admin', component: Admin }, 'admin')
 *   }
 * ]
 */
