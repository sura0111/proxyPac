import { describe, expect, it } from 'vitest'
import { badgeColors } from '../../../packages/popup/config'
import { Color, PacType, badgeBypassColor, badgeBypassText, badgeUntaggedColor } from '../../../packages/popup/constants'
import { getBadgeState } from '../../../packages/popup/helpers/badge'
import { isHostBypassed } from '../../../packages/popup/lib/bypassPac'
import { type NewPac } from '../../../packages/popup/types'

const workPac: NewPac = { name: 'work', type: PacType.text, value: 'return "PROXY a:1"', color: Color.green }

describe('getBadgeState', () => {
  it('shows nothing for System Default', () => {
    expect(getBadgeState({ name: null }, ['google.com'], 'https://google.com/')).toEqual({ text: '', color: badgeUntaggedColor })
  })

  it('shows the PAC initial in its tag colour', () => {
    expect(getBadgeState(workPac, [], 'https://example.com/')).toEqual({ text: 'W', color: badgeColors[Color.green] })
  })

  it('uses the neutral colour for an untagged PAC', () => {
    expect(getBadgeState({ ...workPac, color: null }, [], 'https://example.com/').color).toBe(badgeUntaggedColor)
  })

  it('shows OFF when the tab host is in the bypass list', () => {
    expect(getBadgeState(workPac, ['google.com'], 'https://mail.google.com/inbox')).toEqual({
      text: badgeBypassText,
      color: badgeBypassColor,
    })
  })

  it('falls back to the PAC badge for tabs without a readable URL', () => {
    expect(getBadgeState(workPac, ['google.com'], undefined).text).toBe('W')
    expect(getBadgeState(workPac, ['google.com'], 'not a url').text).toBe('W')
  })
})

describe('isHostBypassed', () => {
  it.each([
    ['google.com', ['google.com'], true],
    ['mail.google.com', ['google.com'], true],
    ['MAIL.Google.com', ['google.com'], true],
    ['notgoogle.com', ['google.com'], false],
    ['bestchange.ru', ['*.ru'], true],
    ['habr.com', ['*.ru'], false],
    ['host1.local', ['host?.local'], true],
  ])('%s with %j → %s', (host, bypassList, expected) => {
    expect(isHostBypassed(host, bypassList)).toBe(expected)
  })
})
