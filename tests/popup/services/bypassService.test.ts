// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockState } from '../../setup'

const axiosGet = vi.hoisted(() => vi.fn())
vi.mock('axios', () => ({ default: { get: axiosGet } }))

const textPac = 'function FindProxyForURL(url, host) { return "PROXY 10.0.0.1:3128" }'
const urlPac = 'https://example.com/proxy.pac'

// The storage binding is module state: reload modules so each test reads fresh storage.
const loadApplyPac = async () => {
  vi.resetModules()
  const { applyPac } = await import('../../../packages/popup/services/bypassService')
  return applyPac
}

// chrome.proxy settings are typed as unknown in the mock; narrow to the pac_script shape we set.
const appliedPacScript = () => mockState.proxy?.value as { pacScript: { data?: string, url?: string } } | undefined

describe('applyPac (issue #5: bypass list)', () => {
  beforeEach(() => {
    axiosGet.mockReset()
  })

  it('applies the PAC unchanged when the bypass list is empty', async () => {
    mockState.syncStorage = { bypassList: [] }
    const applyPac = await loadApplyPac()

    expect(await applyPac(urlPac)).toEqual({ ok: true })
    expect(appliedPacScript()?.pacScript).toMatchObject({ url: urlPac })
    expect(axiosGet).not.toHaveBeenCalled()
  })

  it('wraps a text PAC with the bypass list', async () => {
    mockState.syncStorage = { bypassList: ['google.com'] }
    const applyPac = await loadApplyPac()

    expect(await applyPac(textPac)).toEqual({ ok: true })
    const data = appliedPacScript()?.pacScript.data
    expect(data).toContain('["google.com"]')
    expect(data).toContain(textPac)
  })

  it('fetches a URL PAC and applies it as wrapped data', async () => {
    mockState.syncStorage = { bypassList: ['google.com'] }
    axiosGet.mockResolvedValue({ data: textPac })
    const applyPac = await loadApplyPac()

    expect(await applyPac(urlPac)).toEqual({ ok: true })
    expect(appliedPacScript()?.pacScript.url).toBeUndefined()
    expect(appliedPacScript()?.pacScript.data).toContain(textPac)
  })

  it('reports an error and leaves the proxy untouched when the URL cannot be fetched', async () => {
    mockState.syncStorage = { bypassList: ['google.com'] }
    axiosGet.mockRejectedValue(new Error('timeout of 6000ms exceeded'))
    const applyPac = await loadApplyPac()

    const applyResult = await applyPac(urlPac)

    expect(applyResult).toMatchObject({ ok: false })
    expect(applyResult.ok ? '' : applyResult.error).toContain('timeout of 6000ms exceeded')
    expect(mockState.proxy).toBeUndefined()
  })

  it('clears the proxy for System Default', async () => {
    mockState.syncStorage = { bypassList: ['google.com'] }
    const applyPac = await loadApplyPac()

    expect(await applyPac(undefined)).toEqual({ ok: true })
    expect(chrome.proxy.settings.clear).toHaveBeenCalled()
  })
})
