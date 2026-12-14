// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PacType } from '../../../packages/popup/constants'
import { type NewPac } from '../../../packages/popup/types'
import { mockState } from '../../setup'

const activePac: NewPac = { name: 'work', type: PacType.text, value: 'return "PROXY old:80"', selectedAt: 1 }

// browserStorageReactive is module state: reload modules so each test starts clean.
const loadPacService = async () => {
  vi.resetModules()
  const { usePacService } = await import('../../../packages/popup/services/pacService')
  return usePacService()
}

describe('usePacService (issue #9: editing the active PAC is lost)', () => {
  beforeEach(() => {
    // Node >= 22 ships an empty global localStorage that shadows happy-dom's.
    const memory = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => memory.get(key) ?? null,
      setItem: (key: string, value: string) => memory.set(key, value),
      removeItem: (key: string) => memory.delete(key),
    })
    mockState.syncStorage = { pacs: [activePac], pac: activePac }
  })

  it('keeps the edit after the popup returns to the switcher and re-applies the active PAC', async () => {
    const { editPac, usePac, pac, pacs } = await loadPacService()
    const edited: NewPac = { ...activePac, value: 'return "PROXY new:80"' }

    await editPac(edited, activePac)
    // pages/index.vue does this on every visit
    await usePac(pac.value)

    expect(pacs.value.find(({ name }) => name === 'work')).toMatchObject({ value: edited.value })
    expect(pac.value).toMatchObject({ name: 'work', value: edited.value })
    expect(mockState.proxy).toMatchObject({ value: { pacScript: { data: edited.value } } })
  })

  it('follows a rename of the active PAC', async () => {
    const { editPac, pac, pacs } = await loadPacService()
    const renamed: NewPac = { ...activePac, name: 'office', value: 'return "DIRECT"' }

    await editPac(renamed, activePac)

    expect(pacs.value.map(({ name }) => name)).toEqual(['office'])
    expect(pac.value).toMatchObject({ name: 'office', value: renamed.value })
  })

  it('leaves the active PAC alone when a different PAC is edited', async () => {
    const other: NewPac = { name: 'home', type: PacType.text, value: 'return "DIRECT"' }
    mockState.syncStorage = { pacs: [activePac, other], pac: activePac }
    const { editPac, pac } = await loadPacService()

    await editPac({ ...other, value: 'return "PROXY home:80"' }, other)

    expect(pac.value).toMatchObject({ name: 'work', value: activePac.value })
  })
})
