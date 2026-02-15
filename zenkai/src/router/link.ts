/**
 * Link Component
 *
 * Navigation component for client-side routing
 */

import type { RouteLocation } from '../types'
import { signal, computed } from '../core'
import { html, isTemplateResult } from '../dom/html'
import { getRouter } from './router'

/**
 * Link props
 */
interface LinkProps {
  href: string
  replace?: boolean
  state?: unknown
  class?: string
  className?: string
  activeClass?: string
  exact?: boolean
  onClick?: (event: MouseEvent) => void
  children?: unknown
}

/**
 * Link component for navigation
 *
 * @example
 * html`<a is="zen-link" href="/users/123">User Profile</a>`
 * // or use the Link component
 * html`${Link({ href: '/users/123', children: 'User Profile' })}`
 */
export function Link(props: LinkProps) {
  const {
    href,
    replace = false,
    state,
    class: className = '',
    className: classNameAlt = '',
    activeClass = 'active',
    exact = false,
    onClick,
    children,
  } = props

  const router = getRouter()
  const combinedClass = className || classNameAlt

  const isActive = computed(() => {
    if (!router) return false
    if (exact) {
      return router.current?.path === href
    }
    return router.isActive(href)
  })

  const handleClick = (event: MouseEvent) => {
    // Ignore if modifier key is pressed
    if (event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) {
      return
    }

    // Ignore if not left click
    if (event.button !== 0) {
      return
    }

    // Ignore if target is specified
    const target = (event.currentTarget as HTMLAnchorElement).target
    if (target && target !== '_self') {
      return
    }

    // Prevent default browser navigation
    event.preventDefault()

    // Call custom onClick if provided
    if (onClick) {
      onClick(event)
    }

    // Navigate using router
    if (router) {
      if (replace) {
        router.replace(href, { state })
      } else {
        router.push(href, { state })
      }
    }
  }

  const linkClass = computed(() => {
    const classes = [combinedClass]
    if (isActive()) {
      classes.push(activeClass)
    }
    return classes.filter(Boolean).join(' ')
  })

  return html`
    <a href=${href} class=${linkClass} @click=${handleClick}>
      ${children}
    </a>
  `
}

/**
 * NavLink component with additional active state styling
 */
export function NavLink(props: LinkProps & {
  activeClassName?: string
  activeStyle?: Record<string, string>
}) {
  const {
    activeClass = 'active',
    activeClassName,
    activeStyle,
    ...linkProps
  } = props

  const router = getRouter()

  const isActive = computed(() => {
    if (!router) return false
    if (linkProps.exact) {
      return router.current?.path === linkProps.href
    }
    return router.isActive(linkProps.href)
  })

  // For now, just use Link - can be enhanced with activeStyle
  return Link({
    ...linkProps,
    activeClass: activeClassName || activeClass,
  })
}

/**
 * Programmatic navigation function
 */
export function navigate(
  path: string,
  options?: { replace?: boolean; state?: unknown }
): void {
  const router = getRouter()

  if (!router) {
    console.warn('Router not initialized. Call setRouter() first.')
    return
  }

  if (options?.replace) {
    router.replace(path, { state: options.state })
  } else {
    router.push(path, { state: options?.state })
  }
}

/**
 * Navigate back
 */
export function goBack(): void {
  const router = getRouter()
  if (router) {
    router.back()
  }
}

/**
 * Navigate forward
 */
export function goForward(): void {
  const router = getRouter()
  if (router) {
    router.forward()
  }
}

/**
 * Go to a specific history entry
 */
export function go(delta: number): void {
  const router = getRouter()
  if (router) {
    router.go(delta)
  }
}

/**
 * Custom element for zen-link
 */
export function defineLinkElement(): void {
  if (customElements.get('zen-link')) {
    return
  }

  class ZenLink extends HTMLAnchorElement {
    connectedCallback(): void {
      this.addEventListener('click', this.handleClick.bind(this))
    }

    disconnectedCallback(): void {
      this.removeEventListener('click', this.handleClick.bind(this))
    }

    private handleClick(event: MouseEvent): void {
      // Ignore if modifier key is pressed
      if (event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) {
        return
      }

      // Ignore if not left click
      if (event.button !== 0) {
        return
      }

      // Ignore if target is specified
      if (this.target && this.target !== '_self') {
        return
      }

      // Prevent default
      event.preventDefault()

      // Navigate
      const href = this.getAttribute('href')
      if (href) {
        navigate(href)
      }
    }
  }

  customElements.define('zen-link', ZenLink, { extends: 'a' })
}
