/**
 * Core Reactivity Tests
 */

import { describe, it, expect, vi } from 'vitest'
import { signal, computed, effect, batch } from '../src/core'

describe('Signal', () => {
  it('should create a signal with initial value', () => {
    const count = signal(0)
    expect(count()).toBe(0)
  })

  it('should update value with set', () => {
    const count = signal(0)
    count.set(5)
    expect(count()).toBe(5)
  })

  it('should update value with update', () => {
    const count = signal(5)
    count.update(n => n + 1)
    expect(count()).toBe(6)
  })

  it('should provide value property', () => {
    const count = signal(42)
    expect(count.value).toBe(42)
  })

  it('should not notify if value is same', () => {
    const count = signal(0)
    const fn = vi.fn()
    effect(() => fn(count()))
    fn.mockClear()

    count.set(0)
    expect(fn).not.toHaveBeenCalled()
  })
})

describe('Computed', () => {
  it('should compute derived value', () => {
    const count = signal(5)
    const doubled = computed(() => count() * 2)
    expect(doubled()).toBe(10)
  })

  it('should update when dependency changes', () => {
    const count = signal(5)
    const doubled = computed(() => count() * 2)

    count.set(10)
    expect(doubled()).toBe(20)
  })

  it('should support multiple dependencies', () => {
    const a = signal(2)
    const b = signal(3)
    const sum = computed(() => a() + b())

    expect(sum()).toBe(5)

    a.set(5)
    expect(sum()).toBe(8)

    b.set(10)
    expect(sum()).toBe(15)
  })

  it('should support nested computed', () => {
    const count = signal(2)
    const doubled = computed(() => count() * 2)
    const quadrupled = computed(() => doubled() * 2)

    expect(quadrupled()).toBe(8)

    count.set(3)
    expect(quadrupled()).toBe(12)
  })
})

describe('Effect', () => {
  it('should run effect immediately', () => {
    const fn = vi.fn()
    effect(fn)
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('should re-run when dependency changes', () => {
    const count = signal(0)
    const fn = vi.fn(() => count())

    effect(fn)
    expect(fn).toHaveBeenCalledTimes(1)

    count.set(1)
    expect(fn).toHaveBeenCalledTimes(2)
  })

  it('should support cleanup function', () => {
    const count = signal(0)
    const cleanup = vi.fn()

    effect(() => {
      count()
      return cleanup
    })

    expect(cleanup).not.toHaveBeenCalled()

    count.set(1)
    expect(cleanup).toHaveBeenCalledTimes(1)
  })

  it('should return dispose function', () => {
    const count = signal(0)
    const fn = vi.fn(() => count())

    const dispose = effect(fn)
    expect(fn).toHaveBeenCalledTimes(1)

    dispose()

    count.set(1)
    expect(fn).toHaveBeenCalledTimes(1)
  })
})

describe('Batch', () => {
  it('should batch multiple updates', () => {
    const a = signal(1)
    const b = signal(2)
    const fn = vi.fn(() => a() + b())

    effect(fn)
    expect(fn).toHaveBeenCalledTimes(1)

    batch(() => {
      a.set(10)
      b.set(20)
    })

    // Should only re-run once, not twice
    expect(fn).toHaveBeenCalledTimes(2)
    expect(fn).toHaveLastReturnedWith(30)
  })
})
