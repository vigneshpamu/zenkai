import { signal } from 'zenkai-js'
import { html, render } from 'zenkai-js/dom'

function App() {
  const count = signal(0)

  return html`
    <div>
      <h1>Hello Zenkai!</h1>
      <p>Count: ${count}</p>
      <button @click=${() => count.update(n => n + 1)}>
        Increment
      </button>
    </div>
  `
}

render(App, document.getElementById('app')!)
