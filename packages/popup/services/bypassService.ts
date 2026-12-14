import { BrowserStorageKey, pacFetchTimeoutMs } from '@packages/popup/constants'
import { isUrl, wrapPacWithBypass } from '@packages/popup/lib'
import { createReactiveBrowserStorage } from '@packages/popup/repositories'
import { type SetProxyResult, setProxy } from '@packages/popup/utils'
import axios from 'axios'

// One shared storage binding: each createReactiveBrowserStorage call adds an onChanged listener.
let bypassListStorage: ReturnType<typeof createBypassListStorage> | null = null

const createBypassListStorage = () => createReactiveBrowserStorage(BrowserStorageKey.bypassList, { defaultValue: [] as string[] })

export const useBypassListStorage = () => {
  bypassListStorage ??= createBypassListStorage()
  return bypassListStorage
}

const fetchPacScript = async (url: string) => {
  const response = await axios.get<string>(url, { timeout: pacFetchTimeoutMs, responseType: 'text' })
  return response.data
}

/**
 * Applies a PAC together with the bypass list shared by every PAC.
 * With an empty list a URL PAC is left as a URL, so Chrome keeps fetching it itself;
 * with a list the URL is fetched once and wrapped, because a URL PAC cannot be wrapped.
 */
export const applyPac = async (pacValue?: string): Promise<SetProxyResult> => {
  if (!pacValue) {
    return setProxy()
  }

  const bypassList = (await useBypassListStorage()).value
  if (bypassList.length === 0) {
    return setProxy(pacValue)
  }

  let script = pacValue
  if (isUrl(pacValue)) {
    try {
      script = await fetchPacScript(pacValue)
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error)
      return { ok: false, error: `Could not load ${pacValue} to apply the bypass list: ${reason}` }
    }
  }

  return setProxy(wrapPacWithBypass(script, bypassList))
}
