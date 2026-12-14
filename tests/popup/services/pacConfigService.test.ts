// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { validateAndApplyPac } from '../../../packages/popup/services/pacConfigService'
import { mockState } from '../../setup'

const pac = 'function FindProxyForURL(url, host) { return "PROXY 127.0.0.1:9" }'

// The probe request is where Chrome reports proxy errors; the service worker stores them.
const probeReportsError = (error: string) => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => {
      mockState.storage.lastProxyError = { error, details: '', fatal: false, timestamp: Date.now() }
      throw new TypeError('Failed to fetch')
    }),
  )
}

describe('validateAndApplyPac', () => {
  beforeEach(() => {
    mockState.syncStorage = { bypassList: [] }
  })

  it('saves a PAC whose proxy server is unreachable', async () => {
    probeReportsError('net::ERR_PROXY_CONNECTION_FAILED')

    expect(await validateAndApplyPac(pac)).toEqual({ ok: true })
  })

  it('rejects a PAC whose script fails', async () => {
    probeReportsError('net::ERR_PAC_SCRIPT_FAILED')

    expect(await validateAndApplyPac(pac)).toMatchObject({ ok: false, error: expect.stringContaining('ERR_PAC_SCRIPT_FAILED') })
  })

  it('rejects a mandatory PAC that Chrome could not use', async () => {
    probeReportsError('net::ERR_MANDATORY_PROXY_CONFIGURATION_FAILED')

    expect(await validateAndApplyPac(pac)).toMatchObject({ ok: false })
  })
})
