/**
 * Router Core
 *
 * Client-side routing with history management
 */

import type { RouterOptions, RouterInstance, RouteLocation, Route, NavigationOptions, RouteGuard } from '../types'
import { signal, computed } from '../core'
import { html, isTemplateResult } from '../dom/html'

/**
 * Create a router instance
 *
 * @example
 * const router = createRouter({
 *   routes: [
 *     { path: '/', component: Home },
 *     { path: '/users/:id', component: UserProfile }
 *   ]
 * })
 */
export function createRouter(options: RouterOptions): RouterInstance {
  const {
    routes,
    mode = 'history',
    base = '',
    linkActiveClass = 'active',
  } = options

  // Current route signal
  const currentRoute = signal<RouteLocation | null>(null)

  // Route change callbacks
  const beforeGuards: RouteGuard[] = []
  const afterCallbacks: Array<(to: RouteLocation, from: RouteLocation | null) => void> = []

  // Parse URL into route location
  function parseUrl(url: string): RouteLocation | null {
    const parsed = parsePath(url)
    const matched = matchRoutes(routes, parsed.path)

    if (matched.length === 0) {
      return null
    }

    return {
      path: parsed.path,
      params: extractParams(matched[0].path, parsed.path),
      query: parsed.query,
      hash: parsed.hash,
      matched,
      name: matched[0].name,
      meta: matched[0].meta,
    }
  }

  // Parse path into components
  function parsePath(url: string): { path: string; query: Record<string, string>; hash: string } {
    let path = url
    let query: Record<string, string> = {}
    let hash = ''

    // Extract hash
    const hashIndex = path.indexOf('#')
    if (hashIndex !== -1) {
      hash = path.slice(hashIndex + 1)
      path = path.slice(0, hashIndex)
    }

    // Extract query
    const queryIndex = path.indexOf('?')
    if (queryIndex !== -1) {
      const queryString = path.slice(queryIndex + 1)
      path = path.slice(0, queryIndex)

      queryString.split('&').forEach(pair => {
        const [key, value] = pair.split('=')
        if (key) {
          query[decodeURIComponent(key)] = decodeURIComponent(value || '')
        }
      })
    }

    // Normalize path
    if (!path.startsWith('/')) {
      path = '/' + path
    }

    return { path, query, hash }
  }

  // Match routes against path
  function matchRoutes(routes: Route[], path: string): Route[] {
    for (const route of routes) {
      const match = matchRoute(route, path)
      if (match) {
        return match
      }
    }
    return []
  }

  // Match a single route against path
  function matchRoute(route: Route, path: string): Route[] | null {
    // Exact match
    if (route.path === path) {
      return [route]
    }

    // Parameter match
    if (route.path.includes(':')) {
      const paramNames = route.path.split('/').filter(p => p.startsWith(':'))
      const regex = routePathToRegex(route.path)

      if (regex.test(path)) {
        return [route]
      }
    }

    // Wildcard match
    if (route.path === '*') {
      return [route]
    }

    // Prefix match with *
    if (route.path.endsWith('/*')) {
      const prefix = route.path.slice(0, -2)
      if (path.startsWith(prefix)) {
        return [route]
      }
    }

    // Check children
    if (route.children) {
      for (const child of route.children) {
        const match = matchRoute(child, path)
        if (match) {
          return [route, ...match]
        }
      }
    }

    return null
  }

  // Convert route path to regex
  function routePathToRegex(path: string): RegExp {
    const segments = path.split('/').map(segment => {
      if (segment.startsWith(':')) {
        return '([^/]+)'
      }
      if (segment === '*') {
        return '.*'
      }
      return segment
    })

    return new RegExp('^' + segments.join('/') + '$')
  }

  // Extract params from path
  function extractParams(pattern: string, path: string): Record<string, string> {
    const params: Record<string, string> = {}
    const patternParts = pattern.split('/')
    const pathParts = path.split('/')

    patternParts.forEach((part, i) => {
      if (part.startsWith(':')) {
        const paramName = part.slice(1)
        params[paramName] = pathParts[i] || ''
      }
    })

    return params
  }

  // Navigate to a new route
  async function navigate(
    path: string,
    navOptions?: NavigationOptions
  ): Promise<boolean> {
    const to = parseUrl(base + path)
    const from = currentRoute()

    if (!to) {
      console.warn(`No route matched for path: ${path}`)
      return false
    }

    // Run before guards
    for (const guard of beforeGuards) {
      const result = await guard(to, from)

      if (result === false) {
        return false
      }

      if (typeof result === 'string') {
        return navigate(result, { replace: true })
      }
    }

    // Run route-specific guard
    if (to.matched[0]?.guard) {
      const result = await to.matched[0].guard(to, from)

      if (result === false) {
        return false
      }

      if (typeof result === 'string') {
        return navigate(result, { replace: true })
      }
    }

    // Handle redirect
    if (to.matched[0]?.redirect) {
      return navigate(to.matched[0].redirect, { replace: true })
    }

    // Update history
    const urlWithPath = mode === 'hash' ? `#${path}` : path
    if (navOptions?.replace) {
      history.replaceState(navOptions.state, '', urlWithPath)
    } else {
      history.pushState(navOptions?.state, '', urlWithPath)
    }

    // Update current route
    currentRoute.set(to)

    // Run after callbacks
    afterCallbacks.forEach(cb => cb(to, from))

    return true
  }

  // Router outlet - renders current route component
  function outlet() {
    const route = currentRoute()

    if (!route || route.matched.length === 0) {
      return html``
    }

    const component = route.matched[route.matched.length - 1].component
    return component({ params: route.params, route })
  }

  // Handle popstate events
  function handlePopState() {
    const path = mode === 'hash'
      ? window.location.hash.slice(1) || '/'
      : window.location.pathname

    const to = parseUrl(path)
    if (to) {
      currentRoute.set(to)
    }
  }

  // Initialize router
  function init() {
    // Listen for popstate
    window.addEventListener('popstate', handlePopState)

    // Set initial route
    const initialPath = mode === 'hash'
      ? window.location.hash.slice(1) || '/'
      : window.location.pathname

    const initial = parseUrl(initialPath)
    if (initial) {
      currentRoute.set(initial)
    } else {
      // Try to find 404 route
      const notFound = routes.find(r => r.path === '*')
      if (notFound) {
        currentRoute.set({
          path: initialPath,
          params: {},
          query: {},
          hash: '',
          matched: [notFound],
        })
      }
    }
  }

  // Initialize
  init()

  return {
    routes,

    get current() {
      return currentRoute()!
    },

    outlet,

    push(path: string, navOptions?: NavigationOptions): void {
      navigate(path, navOptions)
    },

    replace(path: string, navOptions?: NavigationOptions): void {
      navigate(path, { ...navOptions, replace: true })
    },

    go(delta: number): void {
      history.go(delta)
    },

    back(): void {
      history.back()
    },

    forward(): void {
      history.forward()
    },

    beforeEach(guard: RouteGuard): () => void {
      beforeGuards.push(guard)
      return () => {
        const index = beforeGuards.indexOf(guard)
        if (index > -1) {
          beforeGuards.splice(index, 1)
        }
      }
    },

    afterEach(
      callback: (to: RouteLocation, from: RouteLocation | null) => void
    ): () => void {
      afterCallbacks.push(callback)
      return () => {
        const index = afterCallbacks.indexOf(callback)
        if (index > -1) {
          afterCallbacks.splice(index, 1)
        }
      }
    },

    resolve(path: string): RouteLocation | null {
      return parseUrl(base + path)
    },

    isActive(path: string): boolean {
      const current = currentRoute()
      if (!current) return false

      if (path === '/') {
        return current.path === '/'
      }

      return current.path.startsWith(path)
    },
  }
}

/**
 * Global router instance (for convenience)
 */
let globalRouter: RouterInstance | null = null

/**
 * Set the global router
 */
export function setRouter(router: RouterInstance): void {
  globalRouter = router
}

/**
 * Get the global router
 */
export function getRouter(): RouterInstance | null {
  return globalRouter
}
