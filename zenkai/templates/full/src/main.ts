/**
 * Zenkai App Entry Point (Full Template)
 *
 * Includes:
 * - Router setup
 * - Store setup
 * - Multiple pages
 */

import { render, html } from '@zen/zenkai/dom'
import { createRouter, setRouter, Link } from '@zen/zenkai/router'
import { createStore } from '@zen/zenkai/store'

import { Home } from './pages/Home'
import { Counter } from './pages/Counter'
import { Users } from './pages/Users'
import { NotFound } from './pages/NotFound'

// Create store
export const appStore = createStore({
  state: {
    count: 0,
    users: [
      { id: 1, name: 'Alice', email: 'alice@example.com' },
      { id: 2, name: 'Bob', email: 'bob@example.com' },
    ],
  },
  actions: {
    increment(state) {
      state.count++
    },
    decrement(state) {
      state.count--
    },
    reset(state) {
      state.count = 0
    },
    addUser(state, user: { name: string; email: string }) {
      state.users = [...state.users, { id: Date.now(), ...user }]
    },
  },
  computed: {
    doubled: (state) => state.count * 2,
    userCount: (state) => state.users.length,
  },
})

// Create router
const router = createRouter({
  routes: [
    { path: '/', component: Home, name: 'home' },
    { path: '/counter', component: Counter, name: 'counter' },
    { path: '/users', component: Users, name: 'users' },
    { path: '*', component: NotFound },
  ],
})

// Set global router
setRouter(router)

// Main App component
function App() {
  return html`
    <div class="app">
      <nav>
        ${Link({ href: '/', children: 'Home', activeClass: 'active' })}
        ${Link({ href: '/counter', children: 'Counter', activeClass: 'active' })}
        ${Link({ href: '/users', children: 'Users', activeClass: 'active' })}
      </nav>

      <main>
        ${router.outlet()}
      </main>

      <div class="store-panel">
        <small>Store State: count = ${appStore.state.count}, users = ${appStore.computed.userCount}</small>
      </div>
    </div>
  `
}

// Mount the app
render(App, document.getElementById('app')!)
