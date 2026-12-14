import { BrowserStorageKey, dictionary } from '@packages/popup/constants'
import { type BrowserStorage } from '@packages/popup/definitions'
import { getBadgeState } from '@packages/popup/helpers'

console.log(dictionary.appName)

// Listen for runtime PAC script errors: syntax errors, fetch failures (URL PACs),
// or invalid return values. Persist the latest error to chrome.storage so the
// popup can surface it next time it opens.
chrome.proxy.onProxyError.addListener((details) => {
  const errorRecord = {
    error: details.error,
    details: details.details,
    fatal: details.fatal,
    timestamp: Date.now(),
  }

  console.error('[proxy-pac-switcher] PAC error:', errorRecord)
  void chrome.storage.local.set({ lastProxyError: errorRecord })
})

// ─── Toolbar badge: active PAC, or OFF when the tab's host is in the bypass list ───

const badgeStorageKeys = [BrowserStorageKey.pac, BrowserStorageKey.bypassList]

const updateBadges = async (tabs: chrome.tabs.Tab[]) => {
  const stored = await chrome.storage.sync.get<BrowserStorage>(badgeStorageKeys)

  await Promise.all(
    tabs.map(async (tab) => {
      if (tab.id === undefined) {
        return
      }
      const badge = getBadgeState(stored.pac, stored.bypassList ?? [], tab.url)
      await chrome.action.setBadgeText({ tabId: tab.id, text: badge.text })
      await chrome.action.setBadgeBackgroundColor({ tabId: tab.id, color: badge.color })
    }),
  )
}

const updateAllBadges = async () => updateBadges(await chrome.tabs.query({}))

chrome.tabs.onActivated.addListener(({ tabId }) => {
  void chrome.tabs.get(tabId).then((tab) => updateBadges([tab]))
})

chrome.tabs.onUpdated.addListener((_tabId, changeInfo, tab) => {
  // A navigation resets per-tab badges, so refresh on url changes and page loads.
  if (changeInfo.url || changeInfo.status === 'loading') {
    void updateBadges([tab])
  }
})

chrome.storage.sync.onChanged.addListener((changes) => {
  if (badgeStorageKeys.some((key) => key in changes)) {
    void updateAllBadges()
  }
})

void updateAllBadges()
