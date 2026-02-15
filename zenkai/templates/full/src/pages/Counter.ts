/**
 * Counter Page
 */

import { signal } from '@zen/zenkai'
import { computed } from '@zen/zenkai'
import { html } from '@zen/zenkai/dom'
import { appStore } from '../main'

export function Counter() {
  // Local state
  const localCount = signal(0)
  const localDoubled = computed(() => localCount() * 2)

  return html`
    <div>
      <h1>Counter</h1>

      <h2>Local State</h2>
      <p>Value: ${localCount}</p>
      <p>Doubled: ${localDoubled}</p>
      <button class="btn-primary" @click=${() => localCount.update(n => n + 1)}>+ Local</button>
      <button class="btn-primary" @click=${() => localCount.update(n => n - 1)}>- Local</button>

      <h2>Global Store</h2>
      <p>Store Value: ${appStore.state.count}</p>
      <p>Store Doubled: ${appStore.computed.doubled}</p>
      <button class="btn-primary" @click=${() => appStore.actions.increment()}>+ Store</button>
      <button class="btn-primary" @click=${() => appStore.actions.decrement()}>- Store</button>
      <button class="btn-primary" @click=${() => appStore.actions.reset()}>Reset</button>
    </div>
  `
}
