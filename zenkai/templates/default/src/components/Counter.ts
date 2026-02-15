/**
 * Counter Component
 *
 * A simple counter demonstrating Zenkai's reactivity.
 * - signal: creates reactive state
 * - computed: creates derived state
 */

import { signal, computed } from '@zen/zenkai'
import { html } from '@zen/zenkai/dom'

export function Counter() {
  // Create reactive state
  const count = signal(0)

  // Create derived state (auto-updates when count changes)
  const doubled = computed(() => count() * 2)

  // Event handlers
  const increment = () => count.update(n => n + 1)
  const decrement = () => count.update(n => n - 1)
  const reset = () => count.set(0)

  return html`
    <div class="counter">
      <h2>Counter Example</h2>

      <div class="counter-value">
        ${count}
      </div>

      <div class="counter-doubled">
        Doubled: ${doubled}
      </div>

      <div class="buttons">
        <button class="btn-primary" @click=${increment}>
          + Increment
        </button>
        <button class="btn-secondary" @click=${decrement}>
          - Decrement
        </button>
        <button class="btn-danger" @click=${reset}>
          Reset
        </button>
      </div>
    </div>
  `
}
