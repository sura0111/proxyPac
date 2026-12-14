import { bypassCommentPrefix, bypassWildcardPattern } from '@packages/popup/constants'

/**
 * Parses the bypass list textarea: one entry per line, `#` comments and blanks ignored.
 * Entries are lower-cased; a pasted URL is reduced to its host.
 */
export const parseBypassList = (text: string): string[] => {
  const entries = text
    .split(/\r?\n/)
    .map((line) => line.trim().toLowerCase())
    .filter((line) => line !== '' && !line.startsWith(bypassCommentPrefix))
    .map((line) => line.replace(/^[a-z]+:\/\//, '').replace(/[/:].*$/, ''))
    .filter((line) => line !== '')

  return [...new Set(entries)]
}

// shExpMatch semantics: `*` = any run of characters, `?` = one character.
const wildcardToRegExp = (pattern: string) => {
  const source = pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.')
  return new RegExp(`^${source}$`)
}

/** The same rules the wrapped PAC applies, for code that needs the answer outside the PAC. */
export const isHostBypassed = (host: string, bypassList: string[]): boolean => {
  const target = host.toLowerCase()

  return bypassList.some((entry) => {
    if (bypassWildcardPattern.test(entry)) {
      return wildcardToRegExp(entry).test(target)
    }
    return target === entry || target.endsWith(`.${entry}`)
  })
}

/**
 * Wraps a PAC script so that bypassed hosts return DIRECT before the user's PAC runs.
 * - `example.com`   → example.com and every subdomain
 * - `*.example.com` → wildcard, matched with shExpMatch
 * The user's script runs inside an IIFE, so its own FindProxyForURL stays private.
 */
export const wrapPacWithBypass = (script: string, bypassList: string[]): string => {
  if (bypassList.length === 0) {
    return script
  }

  const wildcards = bypassList.filter((entry) => bypassWildcardPattern.test(entry))
  const domains = bypassList.filter((entry) => !bypassWildcardPattern.test(entry))

  return `var FindProxyForURL = (function () {
${script}
;
var originalFindProxyForURL = FindProxyForURL;
var bypassDomains = ${JSON.stringify(domains)};
var bypassWildcards = ${JSON.stringify(wildcards)};

return function (url, host) {
  var target = String(host).toLowerCase();
  for (var i = 0; i < bypassDomains.length; i++) {
    if (target === bypassDomains[i] || dnsDomainIs(target, '.' + bypassDomains[i])) {
      return 'DIRECT';
    }
  }
  for (var j = 0; j < bypassWildcards.length; j++) {
    if (shExpMatch(target, bypassWildcards[j])) {
      return 'DIRECT';
    }
  }
  return originalFindProxyForURL(url, host);
};
})();
`
}
