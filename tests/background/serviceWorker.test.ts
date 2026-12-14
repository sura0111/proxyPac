import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireProxyError, mockState } from '../setup'

// Force a fresh module evaluation per test so the SW re-registers its listener
// against the freshly-reset chrome mock. vi.resetModules() is the canonical
// pattern for "side-effectful module under test."
beforeEach(() => {
  vi.resetModules()
})

const importServiceWorker = () => import('../../packages/background/serviceWorker')

describe('service worker onProxyError listener', () => {
  it('registers an onProxyError listener at module load', async () => {
    await importServiceWorker()
    expect(chrome.proxy.onProxyError.addListener).toHaveBeenCalled()
    expect(mockState.proxyErrorListeners.length).toBeGreaterThan(0)
  })

  it('persists fired errors to chrome.storage.local under "lastProxyError"', async () => {
    await importServiceWorker()

    fireProxyError({
      error: 'net::ERR_PAC_SCRIPT_FAILED',
      details: 'PAC script returned undefined',
      fatal: false,
    })

    // chrome.storage.local.set is async (returns a Promise in MV3) — give it a tick.
    await new Promise((r) => setTimeout(r, 0))

    expect(mockState.storage.lastProxyError).toMatchObject({
      error: 'net::ERR_PAC_SCRIPT_FAILED',
      details: 'PAC script returned undefined',
      fatal: false,
      timestamp: expect.any(Number),
    })
  })
})

describe('service worker toolbar badge', () => {
  it('labels every open tab on start-up, with OFF for bypassed hosts', async () => {
    mockState.syncStorage = {
      pac: { name: 'work', type: 1, value: 'return "PROXY a:1"', color: 'green' },
      bypassList: ['google.com'],
    }
    mockState.tabs = [
      { id: 1, url: 'https://example.com/' },
      { id: 2, url: 'https://mail.google.com/' },
    ] as chrome.tabs.Tab[] // partial tabs: only the fields the badge reads

    await importServiceWorker()
    await new Promise((r) => setTimeout(r, 0))

    expect(mockState.badges[1]).toEqual({ text: 'W', color: '#5ab43c' })
    expect(mockState.badges[2]).toEqual({ text: 'OFF', color: '#555555' })
  })

  it('clears the badge when System Default is active', async () => {
    mockState.syncStorage = { pac: { name: null }, bypassList: [] }
    mockState.tabs = [{ id: 1, url: 'https://example.com/' }] as chrome.tabs.Tab[] // partial tab

    await importServiceWorker()
    await new Promise((r) => setTimeout(r, 0))

    expect(mockState.badges[1]?.text).toBe('')
  })
})
