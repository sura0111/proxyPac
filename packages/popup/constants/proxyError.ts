// chrome.proxy.onProxyError codes that mean the PAC itself is broken (script error,
// URL could not be fetched). Anything else, e.g. net::ERR_PROXY_CONNECTION_FAILED,
// is a network problem with the proxy server and must not block saving the PAC.
export const pacScriptErrorPrefix = 'net::ERR_PAC_'
export const mandatoryPacFailedError = 'net::ERR_MANDATORY_PROXY_CONFIGURATION_FAILED'
