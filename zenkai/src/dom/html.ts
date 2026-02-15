/**
 * HTML Tagged Template Literal
 *
 * Parses template strings and creates efficient DOM updates
 */

import type { TemplateResult, DirectiveFn, Signal } from '../types'
import { isSignal } from '../core/signal'
import { effect } from '../core/effect'

// Template cache for performance
const templateCache = new WeakMap<TemplateStringsArray, HTMLTemplateElement>()

// Unique marker for template parts
const MARKER = `__zen_${Math.random().toString(36).slice(2)}__`

/**
 * Create a template result from tagged template literal
 *
 * @example
 * const name = signal('World')
 * const template = html`<h1>Hello, ${name}!</h1>`
 */
export function html(
  strings: TemplateStringsArray,
  ...values: unknown[]
): TemplateResult {
  return {
    strings,
    values,
  }
}

/**
 * Create a cached template element from strings
 */
function getTemplate(strings: TemplateStringsArray): HTMLTemplateElement {
  let template = templateCache.get(strings)
  if (template) return template

  // Build template HTML with markers
  const html = strings.join(MARKER)
  template = document.createElement('template')
  template.innerHTML = html

  templateCache.set(strings, template)
  return template
}

/**
 * Find all marker nodes in a template
 */
function findMarkers(
  node: Node,
  markers: Array<{ node: Node; type: 'text' | 'attr' | 'prop'; attrName?: string }> = []
): Array<{ node: Node; type: 'text' | 'attr' | 'prop'; attrName?: string }> {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent || ''
    if (text.includes(MARKER)) {
      markers.push({ node, type: 'text' })
    }
  } else if (node.nodeType === Node.ELEMENT_NODE) {
    const element = node as Element

    // Check attributes
    for (const attr of Array.from(element.attributes)) {
      if (attr.value.includes(MARKER)) {
        // Special directives
        if (attr.name.startsWith('@')) {
          markers.push({ node, type: 'attr', attrName: attr.name })
        } else if (attr.name.startsWith('.')) {
          markers.push({ node, type: 'prop', attrName: attr.name.slice(1) })
        } else if (attr.name.startsWith('#')) {
          markers.push({ node, type: 'attr', attrName: attr.name })
        } else {
          markers.push({ node, type: 'attr', attrName: attr.name })
        }
      }
    }

    // Check children
    for (const child of Array.from(node.childNodes)) {
      findMarkers(child, markers)
    }
  } else if (node.nodeType === Node.DOCUMENT_FRAGMENT_NODE) {
    for (const child of Array.from(node.childNodes)) {
      findMarkers(child, markers)
    }
  }

  return markers
}

/**
 * Process a template result into a DOM node
 */
export function processTemplate(
  result: TemplateResult
): { fragment: DocumentFragment; bindings: Array<() => void> } {
  const template = getTemplate(result.strings)
  const fragment = template.content.cloneNode(true) as DocumentFragment
  const markers = findMarkers(fragment)
  const bindings: Array<() => void> = []

  // Process each marker
  markers.forEach((marker, index) => {
    const value = result.values[index]

    if (marker.type === 'text') {
      const textNode = marker.node as Text
      const parent = textNode.parentNode

      // Split text node at marker
      const parts = (textNode.textContent || '').split(MARKER)
      textNode.textContent = parts[0] || ''

      // Create placeholder for value
      const valueNode = document.createTextNode('')
      parent?.insertBefore(valueNode, textNode.nextSibling)

      // Add text after marker
      if (parts[1]) {
        parent?.insertBefore(document.createTextNode(parts[1]), valueNode.nextSibling)
      }

      // Set up binding
      bindings.push(() => {
        const resolved = resolveValue(value)
        if (resolved instanceof Node) {
          valueNode.parentNode?.replaceChild(resolved, valueNode)
        } else if (isTemplateResult(resolved)) {
          const { fragment: childFrag } = processTemplate(resolved)
          valueNode.parentNode?.replaceChild(childFrag, valueNode)
        } else {
          valueNode.textContent = String(resolved ?? '')
        }
      })
    } else if (marker.type === 'attr') {
      const element = marker.node as Element
      const attrName = marker.attrName!

      // Remove the marker attribute
      element.removeAttribute(attrName)

      if (attrName.startsWith('@')) {
        // Event binding
        const eventName = attrName.slice(1)
        const handler = value as (event: Event) => void
        element.addEventListener(eventName, handler)
      } else if (attrName === '#if') {
        // Conditional rendering
        bindings.push(() => {
          const condition = resolveValue(value)
          const parent = element.parentNode
          const placeholder = document.createComment('if')

          if (!condition) {
            parent?.insertBefore(placeholder, element)
            parent?.removeChild(element)
          }
        })
      } else if (attrName === '#for') {
        // List rendering - handled by directive
        bindings.push(() => processForDirective(element, value))
      } else if (attrName === 'class:') {
        // Dynamic class
        bindings.push(() => {
          const classObj = resolveValue(value) as Record<string, boolean>
          Object.entries(classObj).forEach(([className, enabled]) => {
            if (enabled) {
              element.classList.add(className)
            } else {
              element.classList.remove(className)
            }
          })
        })
      } else if (attrName === 'style:') {
        // Dynamic style
        bindings.push(() => {
          const styleObj = resolveValue(value) as Record<string, string>
          Object.entries(styleObj).forEach(([prop, val]) => {
            (element as HTMLElement).style.setProperty(prop, val)
          })
        })
      } else {
        // Regular attribute
        bindings.push(() => {
          const resolved = resolveValue(value)
          if (resolved === null || resolved === undefined) {
            element.removeAttribute(attrName)
          } else if (typeof resolved === 'boolean') {
            if (resolved) {
              element.setAttribute(attrName, '')
            } else {
              element.removeAttribute(attrName)
            }
          } else {
            element.setAttribute(attrName, String(resolved))
          }
        })
      }
    } else if (marker.type === 'prop') {
      const element = marker.node as HTMLElement
      const propName = marker.attrName!

      bindings.push(() => {
        const resolved = resolveValue(value)
        ;(element as unknown as Record<string, unknown>)[propName] = resolved
      })
    }
  })

  return { fragment, bindings }
}

/**
 * Process #for directive
 */
function processForDirective(element: Element, value: unknown): void {
  const parent = element.parentNode
  if (!parent) return

  // Value should be an array or iterable
  const items = Array.isArray(value)
    ? value
    : typeof (value as Iterable<unknown>)[Symbol.iterator] === 'function'
    ? Array.from(value as Iterable<unknown>)
    : []

  const placeholder = document.createComment('for')
  parent.insertBefore(placeholder, element)
  parent.removeChild(element)

  items.forEach((item, index) => {
    const clone = element.cloneNode(true) as Element
    // Store item and index for access in template
    ;(clone as unknown as Record<string, unknown>).__forItem__ = item
    ;(clone as unknown as Record<string, unknown>).__forIndex__ = index
    parent.insertBefore(clone, placeholder)
  })
}

/**
 * Resolve a value, unwrapping signals and calling functions
 */
export function resolveValue(value: unknown): unknown {
  if (isSignal(value)) {
    return value()
  }
  if (typeof value === 'function') {
    return value
  }
  return value
}

/**
 * Check if a value is a template result
 */
export function isTemplateResult(value: unknown): value is TemplateResult {
  return (
    typeof value === 'object' &&
    value !== null &&
    'strings' in value &&
    'values' in value
  )
}

/**
 * SVG tagged template literal
 */
export function svg(
  strings: TemplateStringsArray,
  ...values: unknown[]
): TemplateResult {
  // Same as html for now, but could have SVG-specific handling
  return html(strings, ...values)
}

/**
 * Create a dynamic component
 */
export function dynamic(
  component: () => unknown,
  props?: Record<string, unknown>
): TemplateResult {
  return html`${() => {
    const cmp = component()
    if (typeof cmp === 'function') {
      return cmp(props || {})
    }
    return cmp
  }}`
}
