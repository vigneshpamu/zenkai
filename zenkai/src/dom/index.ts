/**
 * Zenkai DOM - Rendering Engine
 *
 * This module provides DOM rendering capabilities:
 * - html: Tagged template literal for templates
 * - render: Render components to DOM
 * - directives: Built-in template directives
 * - events: Event handling utilities
 */

// HTML and SVG template literals
export { html, svg, dynamic, isTemplateResult, resolveValue } from './html'

// Rendering
export {
  render,
  mount,
  unmount,
  hydrate,
  createPortal,
  createRef,
  createComponent,
} from './render'

// Directives
export {
  ifDirective,
  forDirective,
  classMap,
  styleMap,
  unsafeHtmlDirective,
  refDirective,
  showDirective,
  spreadDirective,
  asyncDirective,
  lazy,
  directives,
} from './directives'

// Events
export {
  withModifiers,
  withKeys,
  debounce,
  throttle,
  delegate,
  modifiers,
  keys,
  createEventBus,
} from './events'

// Re-export types
export type {
  TemplateResult,
  Component,
  Props,
  DirectiveFn,
  Directive,
  EventHandler,
  Ref,
  RenderOptions,
  ComponentInstance,
  Context,
  ErrorBoundaryHandler,
} from '../types'
