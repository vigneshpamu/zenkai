/**
 * Component Types
 */

import type { Signal } from './signal'

/**
 * Component function
 */
export type Component<P = {}> = (props: P) => TemplateResult | Node | string | null | undefined

/**
 * Props type for components
 */
export type Props = Record<string, unknown>

/**
 * Template result from html tagged template literal
 */
export interface TemplateResult {
  strings: TemplateStringsArray
  values: unknown[]
}

/**
 * Directive function type
 */
export type DirectiveFn = (node: Node, value: unknown) => void | (() => void)

/**
 * Directive definition
 */
export interface Directive {
  name: string
  fn: DirectiveFn
}

/**
 * Event handler type
 */
export type EventHandler<E = Event> = (event: E) => void

/**
 * Ref type
 */
export type Ref<T = Element> = Signal<T | null>

/**
 * Render options
 */
export interface RenderOptions {
  clear?: boolean
}

/**
 * Component instance
 */
export interface ComponentInstance {
  id: number
  component: Component
  props: Props
  node: Node | null
  dispose: () => void
}

/**
 * Context type for dependency injection
 */
export interface Context<T> {
  id: symbol
  defaultValue: T
  Provider: Component<{ value: T }>
}

/**
 * Error boundary handler
 */
export type ErrorBoundaryHandler = (error: Error, reset: () => void) => TemplateResult | Node | string | null
