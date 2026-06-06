import { afterEach, describe, expect, test, vi } from 'vite-plus/test'

// Top-level afterEach mirrors real Vite+ / Cloudflare worker test suites.
// Fails at collection when react-doctor installs a second vitest instance.
afterEach(() => {
  vi.unstubAllGlobals()
})

describe('repro', () => {
  test('trivial assertion', () => {
    expect(1).toBe(1)
  })
})
