/**
 * Store Tests
 */

import { describe, it, expect, vi } from 'vitest'
import { createStore, resetStore, subscribeToStore } from '../src/store'
import { loggerMiddleware } from '../src/store/middleware'

describe('Store', () => {
  it('should create a store with state', () => {
    const store = createStore({
      state: { count: 0 },
    })

    expect(store.state.count()).toBe(0)
  })

  it('should update state with actions', () => {
    const store = createStore({
      state: { count: 0 },
      actions: {
        increment(state) {
          state.count++
        },
      },
    })

    store.actions.increment()
    expect(store.state.count()).toBe(1)
  })

  it('should support computed values', () => {
    const store = createStore({
      state: { count: 5 },
      computed: {
        doubled: state => state.count * 2,
      },
    })

    expect(store.computed.doubled()).toBe(10)
  })

  it('should notify subscribers on state change', () => {
    const store = createStore({
      state: { count: 0 },
      actions: {
        increment(state) {
          state.count++
        },
      },
    })

    const fn = vi.fn()
    subscribeToStore(store, fn)

    store.actions.increment()

    expect(fn).toHaveBeenCalled()
  })

  it('should support middleware', () => {
    const fn = vi.fn()
    const store = createStore({
      state: { count: 0 },
      actions: {
        increment(state) {
          state.count++
        },
      },
      middleware: [loggerMiddleware()],
    })

    const logSpy = vi.spyOn(console, 'log')

    store.actions.increment()

    expect(logSpy).toHaveBeenCalled()
    logSpy.mockRestore()
  })

  it('should reset store to initial state', () => {
    const store = createStore({
      state: { count: 0 },
      actions: {
        increment(state) {
          state.count++
        },
      },
    })

    store.actions.increment()
    expect(store.state.count()).toBe(1)

    resetStore(store, { count: 0 })
    expect(store.state.count()).toBe(0)
  })
})
