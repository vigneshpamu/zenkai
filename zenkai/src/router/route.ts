/**
 * Route Matching
 *
 * Utilities for route matching and parsing
 */

import type { Route, RouteLocation, RouteParams } from '../types'

/**
 * Match a path against route definitions
 */
export function matchRoute(routes: Route[], path: string): Route | null {
  for (const route of routes) {
    if (isPathMatch(route.path, path)) {
      return route
    }

    // Check children
    if (route.children) {
      const childMatch = matchRoute(route.children, path)
      if (childMatch) {
        return childMatch
      }
    }
  }

  return null
}

/**
 * Check if a path matches a pattern
 */
export function isPathMatch(pattern: string, path: string): boolean {
  // Exact match
  if (pattern === path) {
    return true
  }

  // Wildcard
  if (pattern === '*') {
    return true
  }

  // Prefix wildcard
  if (pattern.endsWith('/*')) {
    const prefix = pattern.slice(0, -2)
    return path.startsWith(prefix)
  }

  // Parameter matching
  if (pattern.includes(':')) {
    return matchWithParams(pattern, path)
  }

  return false
}

/**
 * Match a path with parameters
 */
function matchWithParams(pattern: string, path: string): boolean {
  const patternParts = pattern.split('/')
  const pathParts = path.split('/')

  if (patternParts.length !== pathParts.length) {
    return false
  }

  for (let i = 0; i < patternParts.length; i++) {
    const patternPart = patternParts[i]
    const pathPart = pathParts[i]

    // Parameter segment matches anything
    if (patternPart.startsWith(':')) {
      continue
    }

    // Must match exactly
    if (patternPart !== pathPart) {
      return false
    }
  }

  return true
}

/**
 * Extract parameters from a path
 */
export function extractParams(pattern: string, path: string): RouteParams {
  const params: RouteParams = {}
  const patternParts = pattern.split('/')
  const pathParts = path.split('/')

  for (let i = 0; i < patternParts.length; i++) {
    const patternPart = patternParts[i]
    const pathPart = pathParts[i]

    if (patternPart.startsWith(':')) {
      const paramName = patternPart.slice(1)
      // Remove optional marker
      const cleanName = paramName.endsWith('?')
        ? paramName.slice(0, -1)
        : paramName
      params[cleanName] = pathPart || ''
    }
  }

  return params
}

/**
 * Build a path from a pattern and params
 */
export function buildPath(pattern: string, params: RouteParams): string {
  const parts = pattern.split('/')

  return parts
    .map(part => {
      if (part.startsWith(':')) {
        const paramName = part.slice(1).replace('?', '')
        return params[paramName] || ''
      }
      return part
    })
    .join('/')
}

/**
 * Parse query string
 */
export function parseQuery(queryString: string): Record<string, string> {
  const query: Record<string, string> = {}

  if (!queryString) {
    return query
  }

  // Remove leading ?
  const str = queryString.startsWith('?') ? queryString.slice(1) : queryString

  str.split('&').forEach(pair => {
    const [key, value] = pair.split('=')
    if (key) {
      query[decodeURIComponent(key)] = decodeURIComponent(value || '')
    }
  })

  return query
}

/**
 * Build query string
 */
export function buildQuery(params: Record<string, string | number | boolean>): string {
  const pairs = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)

  return pairs.length > 0 ? '?' + pairs.join('&') : ''
}

/**
 * Normalize a path
 */
export function normalizePath(path: string): string {
  // Remove duplicate slashes
  let normalized = path.replace(/\/+/g, '/')

  // Ensure leading slash
  if (!normalized.startsWith('/')) {
    normalized = '/' + normalized
  }

  // Remove trailing slash (except for root)
  if (normalized.length > 1 && normalized.endsWith('/')) {
    normalized = normalized.slice(0, -1)
  }

  return normalized
}

/**
 * Join path segments
 */
export function joinPaths(...segments: string[]): string {
  return normalizePath(segments.join('/'))
}

/**
 * Check if a route has a guard
 */
export function hasGuard(route: Route): boolean {
  return typeof route.guard === 'function'
}

/**
 * Check if a route redirects
 */
export function isRedirect(route: Route): boolean {
  return typeof route.redirect === 'string'
}

/**
 * Flatten nested routes
 */
export function flattenRoutes(routes: Route[], parentPath = ''): Route[] {
  const flat: Route[] = []

  routes.forEach(route => {
    const fullPath = joinPaths(parentPath, route.path)
    flat.push({ ...route, path: fullPath })

    if (route.children) {
      flat.push(...flattenRoutes(route.children, fullPath))
    }
  })

  return flat
}
