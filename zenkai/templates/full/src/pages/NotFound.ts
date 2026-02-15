/**
 * 404 Not Found Page
 */

import { html } from 'zenkai-js/dom'
import { Link } from 'zenkai-js/router'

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
