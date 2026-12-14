import { badgeColors } from '@packages/popup/config'
import { badgeBypassColor, badgeBypassText, badgeUntaggedColor } from '@packages/popup/constants'
import { isHostBypassed } from '@packages/popup/lib'
import { type Pac } from '@packages/popup/types'

export interface BadgeState {
  text: string
  color: string
}

const getHost = (url: string | undefined) => {
  if (!url) {
    return null
  }
  try {
    return new URL(url).hostname
  } catch {
    return null
  }
}

/**
 * What the toolbar badge shows for one tab:
 * - System Default → nothing
 * - the tab's host is in the bypass list → "OFF" (this page connects directly)
 * - otherwise → first letter of the active PAC, in its tag colour
 */
export const getBadgeState = (pac: Pac | undefined, bypassList: string[], tabUrl: string | undefined): BadgeState => {
  if (!pac?.name) {
    return { text: '', color: badgeUntaggedColor }
  }

  const host = getHost(tabUrl)
  if (host && isHostBypassed(host, bypassList)) {
    return { text: badgeBypassText, color: badgeBypassColor }
  }

  const [initial = ''] = Array.from(pac.name.trim())
  return {
    text: initial.toUpperCase(),
    color: pac.color ? badgeColors[pac.color] : badgeUntaggedColor,
  }
}
