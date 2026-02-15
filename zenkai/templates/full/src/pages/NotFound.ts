/**
 * 404 Not Found Page
 */

import { html } from '@zen/zenkai/dom'
import { Link } from '@zen/zenkai/router'

export function NotFound() {
  return html`
    <div>
      <h1>404 - Page Not Found</h1>
      <p>The page you're looking for doesn't exist.</p>
      <p>
        ${Link({ href: '/', children: '← Go Home' })}
      </p>
    </div>
  `
}
