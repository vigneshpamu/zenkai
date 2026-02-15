/**
 * DOM Rendering
 *
 * Renders template results to the DOM with efficient updates
 */

import type { TemplateResult, Component, RenderOptions, Props, Signal, Ref } from '../types'
import { isSignal } from '../core/signal'
import { effect, untrack } from '../core/effect'
import { processTemplate, isTemplateResult, resolveValue } from './html'

// Component instance counter
let componentId = 0

// Active component instances (for hot module replacement)
const activeInstances = new Map<number, { dispose: () => void }>()

/**
 * Render a component or template to a container
 *
 * @example
 * render(App, document.getElementById('app'))
 * // or
 * render(html`<h1>Hello</h1>`, document.getElementById('app'))
 */
export function render(
  source: Component | TemplateResult | Node | string,
  container: Element | DocumentFragment | null,
  options: RenderOptions = {}
): () => void {
  if (!container) {
    throw new Error('Container element is required')
  }

  // Clear container if requested
  if (options.clear !== false) {
    clearContainer(container)
  }

  // Handle different source types
  if (typeof source === 'function') {
    // Component function
    return renderComponent(source, container)
  } else if (isTemplateResult(source)) {
    // Template result
    return renderTemplate(source, container)
  } else if (source instanceof Node) {
    // DOM node
    container.appendChild(source)
    return () => {
      container.removeChild(source)
    }
  } else {
    // String - treat as text
    const textNode = document.createTextNode(String(source))
    container.appendChild(textNode)
    return () => {
      container.removeChild(textNode)
    }
  }
}

/**
 * Render a component to a container
 */
function renderComponent(
  component: Component,
  container: Element | DocumentFragment
): () => void {
  const id = ++componentId

  const dispose = effect(() => {
    const result = component({})

    if (result === null || result === undefined) {
      clearContainer(container)
      return
    }

    if (isTemplateResult(result)) {
      const { fragment, bindings } = processTemplate(result)

      // Run initial bindings
      bindings.forEach(binding => binding())

      // Set up reactive bindings
      bindings.forEach(binding => {
        // Wrap in effect for reactivity
        effect(binding)
      })

      clearContainer(container)
      container.appendChild(fragment)
    } else if (result instanceof Node) {
      clearContainer(container)
      container.appendChild(result)
    } else {
      clearContainer(container)
      container.appendChild(document.createTextNode(String(result)))
    }
  })

  activeInstances.set(id, { dispose })
  return () => {
    activeInstances.delete(id)
    dispose()
  }
}

/**
 * Render a template result to a container
 */
function renderTemplate(
  template: TemplateResult,
  container: Element | DocumentFragment
): () => void {
  const { fragment, bindings } = processTemplate(template)

  // Run initial bindings
  bindings.forEach(binding => binding())

  // Set up reactive bindings
  const cleanups: Array<() => void> = []
  bindings.forEach(binding => {
    const cleanup = effect(binding)
    cleanups.push(cleanup)
  })

  container.appendChild(fragment)

  return () => {
    cleanups.forEach(cleanup => cleanup())
  }
}

/**
 * Clear a container
 */
function clearContainer(container: Element | DocumentFragment): void {
  while (container.firstChild) {
    container.removeChild(container.firstChild)
  }
}

/**
 * Create a component with props
 */
export function createComponent<P extends Props>(
  component: Component<P>,
  props: P
): TemplateResult {
  // Return a template that will call the component
  return {
    strings: ['{{component}}'] as unknown as TemplateStringsArray,
    values: [() => component(props)],
  }
}

/**
 * Mount a component to an element
 */
export function mount<P extends Props>(
  component: Component<P>,
  container: Element | string | null,
  props?: P
): () => void {
  const element =
    typeof container === 'string'
      ? document.querySelector(container)
      : container

  if (!element) {
    throw new Error(`Container not found: ${container}`)
  }

  return render(() => component(props || ({} as P)), element)
}

/**
 * Unmount a component from an element
 */
export function unmount(container: Element): void {
  clearContainer(container)
}

/**
 * Hydrate existing DOM with component
 * (For SSR compatibility)
 */
export function hydrate(
  source: Component | TemplateResult,
  container: Element
): () => void {
  // For now, just clear and re-render
  // In the future, this could reuse existing DOM
  return render(source, container, { clear: true })
}

/**
 * Create a portal to render into a different part of the DOM
 */
export function createPortal(
  children: TemplateResult | Node | string,
  container: Element | string
): TemplateResult {
  const element =
    typeof container === 'string'
      ? document.querySelector(container)
      : container

  if (!element) {
    throw new Error(`Portal container not found: ${container}`)
  }

  // Render children to container
  render(children, element, { clear: false })

  // Return empty template (portal content is rendered elsewhere)
  return {
    strings: [''] as unknown as TemplateStringsArray,
    values: [],
  }
}

/**
 * Create a ref for accessing DOM elements
 */
export function createRef<T = Element>(): Ref<T> {
  const ref: { value: T | null } = { value: null }
  return new Proxy(ref, {
    get(target, prop) {
      if (prop === 'value') return target.value
      return undefined
    },
    set(target, prop, value) {
      if (prop === 'value') {
        target.value = value
        return true
      }
      return false
    },
  }) as unknown as Ref<T>
}
