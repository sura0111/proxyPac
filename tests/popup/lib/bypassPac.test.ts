import { describe, expect, it } from 'vitest'
import { parseBypassList, wrapPacWithBypass } from '../../../packages/popup/lib/bypassPac'

type FindProxyForURL = (url: string, host: string) => string

// Minimal versions of Chrome's PAC helpers, enough to run the generated script.
const shExpMatch = (value: string, pattern: string) => {
  const source = pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.')
  return new RegExp(`^${source}$`).test(value)
}
const dnsDomainIs = (host: string, domain: string) => host.endsWith(domain)

const loadPac = (script: string): FindProxyForURL => {
  const factory = new Function('shExpMatch', 'dnsDomainIs', `${script}\nreturn FindProxyForURL;`)
  return factory(shExpMatch, dnsDomainIs)
}

const userPac = 'function FindProxyForURL(url, host) {\n  return "PROXY 10.0.0.1:3128"\n} // trailing comment'

describe('parseBypassList', () => {
  it('splits lines, drops blanks and comments, lower-cases and de-duplicates', () => {
    expect(parseBypassList('  Example.com \n\n# note\nexample.com\r\n*.Google.com')).toEqual(['example.com', '*.google.com'])
  })

  it('reduces a pasted URL to its host', () => {
    expect(parseBypassList('https://habr.com/ru/articles\nlocalhost:8080')).toEqual(['habr.com', 'localhost'])
  })
})

describe('wrapPacWithBypass', () => {
  it('returns the script untouched when the list is empty', () => {
    expect(wrapPacWithBypass(userPac, [])).toBe(userPac)
  })

  it('sends a bypassed domain and its subdomains DIRECT', () => {
    const findProxy = loadPac(wrapPacWithBypass(userPac, ['google.com']))

    expect(findProxy('https://google.com/', 'google.com')).toBe('DIRECT')
    expect(findProxy('https://mail.google.com/', 'mail.google.com')).toBe('DIRECT')
    expect(findProxy('https://Mail.Google.com/', 'Mail.Google.com')).toBe('DIRECT')
  })

  it('does not bypass look-alike domains', () => {
    const findProxy = loadPac(wrapPacWithBypass(userPac, ['google.com']))

    expect(findProxy('https://notgoogle.com/', 'notgoogle.com')).toBe('PROXY 10.0.0.1:3128')
  })

  it('matches wildcard entries with shExpMatch', () => {
    const findProxy = loadPac(wrapPacWithBypass(userPac, ['*.ru']))

    expect(findProxy('https://bestchange.ru/', 'bestchange.ru')).toBe('DIRECT')
    expect(findProxy('https://habr.com/', 'habr.com')).toBe('PROXY 10.0.0.1:3128')
  })

  it('still runs the user PAC for every other host', () => {
    const findProxy = loadPac(wrapPacWithBypass(userPac, ['google.com']))

    expect(findProxy('https://example.org/', 'example.org')).toBe('PROXY 10.0.0.1:3128')
  })

  it('keeps PAC scripts that declare FindProxyForURL as a variable', () => {
    const findProxy = loadPac(wrapPacWithBypass('var FindProxyForURL = function () { return "DIRECT; PROXY a:1" }', ['x.com']))

    expect(findProxy('https://y.com/', 'y.com')).toBe('DIRECT; PROXY a:1')
  })
})
