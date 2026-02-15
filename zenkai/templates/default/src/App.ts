/**
 * Main App Component
 *
 * This is the root component of your Zenkai application.
 */

import { signal, computed } from '@zen/zenkai'
import { html } from '@zen/zenkai/dom'
import { Counter } from './components/Counter'

export function App() {
  return html`
    <div class="app">
      <header>
        <h1>Zenkai App</h1>
        <p>The code you read is the code that runs</p>
      </header>

      <main>
        ${Counter()}
      </main>

      <footer>
        <p>
          Built with <a href="https://github.com/zenkai" target="_blank">Zenkai</a>
          • Edit <code>src/App.ts</code> to get started
        </p>
      </footer>
    </div>
  `
}
