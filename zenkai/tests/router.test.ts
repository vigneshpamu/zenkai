/**
 * Router Tests
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createRouter, matchRoute, isPathMatch, extractParams, parseQuery, buildQuery, normalizePath, joinPaths } from '../src/router'
import { html } from '../src/dom'

// Mock window.history and window.location
const mockHistory: { pushState: ReturnType<typeof vi.fn>; replaceState: ReturnType<typeof vi.fn>; go: ReturnType<typeof vi.fn> } = {
  pushState: vi.fn(),
  replaceState: vi.fn(),
  go: vi.fn(),
}

const mockLocation = {
  pathname: '/',
  hash: '',
}

vi.stubGlobal('history', mockHistory)
vi.stubGlobal('location', mockLocation)

// Mock window.addEventListener
vi.spyOn(window, 'addEventListener').mockImplementation(() => {})
vi.spyOn(window, 'removeEventListener').mockImplementation(() => {})

describe('Router Utils', () => {
  describe('normalizePath', () => {
    it('should add leading slash', () => {
      expect(normalizePath('path')).toBe('/path')
    })

    it('should remove trailing slash', () => {
      expect(normalizePath('/path/')).toBe('/path')
    })

    it('should remove duplicate slashes', () => {
      expect(normalizePath('//path//to//page')).toBe('/path/to/page')
    })
  })

  describe('joinPaths', () => {
    it('should join paths correctly', () => {
      expect(joinPaths('a', 'b', 'c')).toBe('/a/b/c')
    })

    it('should normalize result', () => {
      expect(joinPaths('/a/', '/b/', '/c/')).toBe('/a/b/c')
    })
  })

  describe('parseQuery', () => {
    it('should parse query string', () => {
      const result = parseQuery('?foo=bar&baz=qux')
      expect(result).toEqual({ foo: 'bar', baz: 'qux' })
    })

    it('should handle empty query', () => {
      expect(parseQuery('')).toEqual({})
    })

    it('should decode values', () => {
      const result = parseQuery('?name=John%20Doe')
      expect(result).toEqual({ name: 'John Doe' })
    })
  })

  describe('buildQuery', () => {
    it('should build query string', () => {
      const result = buildQuery({ foo: 'bar', baz: 'qux' })
      expect(result).toBe('?foo=bar&baz=qux')
    })

    it('should return empty string for empty params', () => {
      expect(buildQuery({})).toBe('')
    })

    it('should encode values', () => {
      const result = buildQuery({ name: 'John Doe' })
      expect(result).toBe('?name=John%20Doe')
    })
  })

  describe('isPathMatch', () => {
    it('should match exact paths', () => {
      expect(isPathMatch('/users', '/users')).toBe(true)
      expect(isPathMatch('/users', '/posts')).toBe(false)
    })

    it('should match wildcard', () => {
      expect(isPathMatch('*', '/anything')).toBe(true)
    })

    it('should match prefix wildcard', () => {
      expect(isPathMatch('/admin/*', '/admin/users')).toBe(true)
      expect(isPathMatch('/admin/*', '/other')).toBe(false)
    })

    it('should match parameter paths', () => {
      expect(isPathMatch('/users/:id', '/users/123')).toBe(true)
      expect(isPathMatch('/users/:id', '/users/')).toBe(false)
    })
  })

  describe('extractParams', () => {
    it('should extract route params', () => {
      const params = extractParams('/users/:id', '/users/123')
      expect(params).toEqual({ id: '123' })
    })

    it('should extract multiple params', () => {
      const params = extractParams('/users/:userId/posts/:postId', '/users/1/posts/2')
      expect(params).toEqual({ userId: '1', postId: '2' })
    })
  })
})

describe('Router', () => {
  const Home = () => html`<div>Home</div>`
  const Users = () => html`<div>Users</div>`

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should create router with routes', () => {
    const router = createRouter({
      routes: [
        { path: '/', component: Home },
        { path: '/users', component: Users },
      ],
    })

    expect(router.routes).toHaveLength(2)
  })

  it('should resolve route by path', () => {
    const router = createRouter({
      routes: [
        { path: '/', component: Home },
        { path: '/users', component: Users },
      ],
    })

    const resolved = router.resolve('/users')
    expect(resolved?.path).toBe('/users')
  })

  it('should check if path is active', () => {
    const router = createRouter({
      routes: [
        { path: '/', component: Home },
        { path: '/users', component: Users },
      ],
    })

    expect(router.isActive('/')).toBe(true)
  })
})
