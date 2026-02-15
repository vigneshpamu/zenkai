/**
 * Router Types
 */

import type { Component, TemplateResult } from './component'

/**
 * Route definition
 */
export interface Route {
  path: string
  component: Component
  children?: Route[]
  guard?: RouteGuard
  redirect?: string
  name?: string
  meta?: Record<string, unknown>
}

/**
 * Route parameters
 */
export type RouteParams = Record<string, string>

/**
 * Route guard function
 */
export type RouteGuard = (
  to: RouteLocation,
  from: RouteLocation | null
) => boolean | string | void | Promise<boolean | string | void>

/**
 * Route location information
 */
export interface RouteLocation {
  path: string
  params: RouteParams
  query: Record<string, string>
  hash: string
  matched: Route[]
  name?: string
  meta?: Record<string, unknown>
}

/**
 * Router options
 */
export interface RouterOptions {
  routes: Route[]
  mode?: 'history' | 'hash'
  base?: string
  linkActiveClass?: string
  scrollBehavior?: (to: RouteLocation, from: RouteLocation | null) => { top: number; left: number } | false
}

/**
 * Router instance
 */
export interface RouterInstance {
  routes: Route[]
  current: RouteLocation
  outlet(): TemplateResult | string | Node | null | undefined
  push(path: string, options?: NavigationOptions): void
  replace(path: string, options?: NavigationOptions): void
  go(delta: number): void
  back(): void
  forward(): void
  beforeEach(guard: RouteGuard): () => void
  afterEach(callback: (to: RouteLocation, from: RouteLocation | null) => void): () => void
  resolve(path: string): RouteLocation | null
  isActive(path: string): boolean
}

/**
 * Navigation options
 */
export interface NavigationOptions {
  replace?: boolean
  state?: unknown
}
