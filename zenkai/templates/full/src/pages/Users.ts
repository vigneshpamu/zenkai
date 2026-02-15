/**
 * Users Page
 */

import { signal } from '@zen/zenkai'
import { html } from '@zen/zenkai/dom'
import { appStore } from '../main'

export function Users() {
  const newName = signal('')
  const newEmail = signal('')

  const addUser = () => {
    if (newName() && newEmail()) {
      appStore.actions.addUser({ name: newName(), email: newEmail() })
      newName.set('')
      newEmail.set('')
    }
  }

  return html`
    <div>
      <h1>Users (${appStore.computed.userCount})</h1>

      <div>
        ${() => {
          const users = appStore.state.users
          if (typeof users === 'function') {
            const userList = users() as Array<{ id: number; name: string; email: string }>
            return userList.map(user => html`
              <div class="user-card" key=${user.id}>
                <strong>${user.name}</strong>
                <br>
                <small>${user.email}</small>
              </div>
            `)
          }
          return ''
        }}
      </div>

      <h2>Add User</h2>
      <input
        type="text"
        placeholder="Name"
        value=${newName}
        @input=${(e: Event) => newName.set((e.target as HTMLInputElement).value)}
      />
      <input
        type="email"
        placeholder="Email"
        value=${newEmail}
        @input=${(e: Event) => newEmail.set((e.target as HTMLInputElement).value)}
      />
      <button class="btn-primary" @click=${addUser}>Add</button>
    </div>
  `
}
