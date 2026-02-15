/**
 * Built-in Directives
 *
 * Special template directives for common patterns
 */

import type { Signal, TemplateResult, DirectiveFn } from '../types'
import { isSignal } from '../core/signal'
import { effect } from '../core/effect'
import { html, isTemplateResult } from './html'

/**
 * Conditional rendering directive
 *
 * @example
 * html`<div #if=${show}>Only shown when show is true</div>`
 */
export const ifDirective: DirectiveFn = (node, value) => {
  const element = node as Element
  const parent = element.parentNode
  if (!parent) return

  const placeholder = document.createComment('if')
  let isShowing = true

  return () => {
    const condition = isSignal(value) ? (value as Signal<unknown>)() : value
    const shouldShow = Boolean(condition)

    if (shouldShow && !isShowing) {
      parent.insertBefore(element, placeholder)
      parent.removeChild(placeholder)
      isShowing = true
    } else if (!shouldShow && isShowing) {
      parent.insertBefore(placeholder, element)
      parent.removeChild(element)
      isShowing = false
    }
  }
}

/**
 * List rendering directive
 *
 * @example
 * html`<ul #for=${items}>${item => html`<li>${item}</li>`}</ul>`
 */
export const forDirective: DirectiveFn = (node, value) => {
  const element = node as Element
  const parent = element.parentNode
  if (!parent) return

  const placeholder = document.createComment('for')
  parent.insertBefore(placeholder, element)
  parent.removeChild(element)

  const clones: Element[] = []

  return () => {
    // Clear previous clones
    clones.forEach(clone => clone.remove())
    clones.length = 0

    // Get items
    const items = isSignal(value) ? (value as Signal<unknown[]>)() : value

    if (!Array.isArray(items)) return

    // Render each item
    items.forEach((item, index) => {
      const clone = element.cloneNode(true) as Element
      clones.push(clone)
      parent.insertBefore(clone, placeholder)
    })
  }
}

/**
 * Dynamic class binding
 *
 * @example
 * html`<div class=${classMap({ active: isActive, disabled: isDisabled })}>`
 */
export function classMap(classes: Record<string, boolean | Signal<boolean>>): TemplateResult {
  const resolvedClasses: Record<string, boolean> = {}

  Object.entries(classes).forEach(([className, enabled]) => {
    resolvedClasses[className] = isSignal(enabled) ? (enabled as Signal<boolean>)() : enabled
  })

  return html`${Object.entries(resolvedClasses)
    .filter(([, enabled]) => enabled)
    .map(([className]) => className)
    .join(' ')}`
}

/**
 * Dynamic style binding
 *
 * @example
 * html`<div style=${styleMap({ color: 'red', fontSize: '16px' })}>`
 */
export function styleMap(styles: Record<string, string | Signal<string>>): string {
  const resolvedStyles: Record<string, string> = {}

  Object.entries(styles).forEach(([prop, value]) => {
    resolvedStyles[prop] = isSignal(value) ? (value as Signal<string>)() : value
  })

  return Object.entries(resolvedStyles)
    .map(([prop, value]) => `${camelToKebab(prop)}: ${value}`)
    .join('; ')
}

/**
 * Unsafe HTML directive (use with caution!)
 *
 * @example
 * html`<div #html=${userContent}></div>`
 */
export const unsafeHtmlDirective: DirectiveFn = (node, value) => {
  const element = node as Element

  return () => {
    const html = isSignal(value) ? (value as Signal<string>)() : value
    if (typeof html === 'string') {
      element.innerHTML = html
    }
  }
}

/**
 * Ref directive for accessing DOM elements
 *
 * @example
 * const inputRef = createRef()
 * html`<input ref=${inputRef}>`
 * // Later: inputRef.value.focus()
 */
export const refDirective: DirectiveFn = (node, value) => {
  const element = node as Element

  if (isSignal(value)) {
    ;(value as Signal<Element | null>).set(element)
  }

  return () => {
    if (isSignal(value)) {
      ;(value as Signal<Element | null>).set(null)
    }
  }
}

/**
 * Show directive (uses display: none instead of removing from DOM)
 *
 * @example
 * html`<div #show=${isVisible}>Content</div>`
 */
export const showDirective: DirectiveFn = (node, value) => {
  const element = node as HTMLElement

  return () => {
    const condition = isSignal(value) ? (value as Signal<boolean>)() : value
    element.style.display = condition ? '' : 'none'
  }
}

/**
 * Spread attributes directive
 *
 * @example
 * html`<div ...${{ class: 'foo', id: 'bar' }}>`
 */
export const spreadDirective: DirectiveFn = (node, value) => {
  const element = node as Element

  return () => {
    const props = isSignal(value) ? (value as Signal<Record<string, unknown>>)() : value

    if (typeof props === 'object' && props !== null) {
      Object.entries(props).forEach(([key, val]) => {
        if (key === 'style' && typeof val === 'object') {
          Object.entries(val as Record<string, string>).forEach(([prop, styleVal]) => {
            ;(element as HTMLElement).style.setProperty(camelToKebab(prop), styleVal)
          })
        } else if (key === 'class' && typeof val === 'object') {
          Object.entries(val as Record<string, boolean>).forEach(([className, enabled]) => {
            if (enabled) {
              element.classList.add(className)
            } else {
              element.classList.remove(className)
            }
          })
        } else if (key.startsWith('on') && typeof val === 'function') {
          const eventName = key.slice(2).toLowerCase()
          element.addEventListener(eventName, val as EventListener)
        } else {
          element.setAttribute(key, String(val))
        }
      })
    }
  }
}

/**
 * Async rendering directive
 *
 * @example
 * html`${async(promise, loading, error)}`
 */
export function asyncDirective<T>(
  promise: Promise<T> | Signal<Promise<T>>,
  loading?: TemplateResult | string,
  errorTemplate?: (error: Error) => TemplateResult | string
): TemplateResult {
  return html`${() => {
    // Return loading state
    return loading ?? ''
  }}`
}

/**
 * Lazy loading directive
 *
 * @example
 * html`${lazy(() => import('./HeavyComponent'))}`
 */
export function lazy<T extends { default: unknown }>(
  loader: () => Promise<T>
): () => Promise<T> {
  let cached: T | null = null

  return async () => {
    if (!cached) {
      cached = await loader()
    }
    return cached
  }
}

// Helper function
function camelToKebab(str: string): string {
  return str.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()
}

// Export all directives
export const directives = {
  if: ifDirective,
  for: forDirective,
  html: unsafeHtmlDirective,
  show: showDirective,
  ref: refDirective,
  spread: spreadDirective,
}
