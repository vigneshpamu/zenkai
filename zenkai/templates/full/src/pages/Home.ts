/**
 * Home Page
 */

import { html } from '@zen/zenkai/dom'
import { Link } from '@zen/zenkai/router'

export function Home() {
  return html`
    <div>
      <h1>Welcome to Zenkai!</h1>
      <p>The code you read is the code that runs.</p>

      <h2>Features</h2>
      <ul>
        <li>Signals-based reactivity</li>
        <li>Template string syntax</li>
        <li>Built-in router</li>
        <li>Built-in state management</li>
        <li>TypeScript native</li>
        <li>~12KB gzipped</li>
      </ul>

      <h2>Get Started</h2>
      <p>
        ${Link({ href: '/counter', children: 'Try the Counter →' })}
      </p>
      <p>
        ${Link({ href: '/users', children: 'View Users →' })}
      </p>
    </div>
  `
}
