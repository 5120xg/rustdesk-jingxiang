const legacyAdminKey = 'access_token'
const webClientKey = 'wc-option:local:access_token'
const oidcCodeKey = 'oidc_code'
const oidcExpiryKey = 'oidc_code_expiry'

export function clearLegacyAdminSession() {
  const legacy = localStorage.getItem(legacyAdminKey)
  if (legacy && legacy === localStorage.getItem(webClientKey)) localStorage.removeItem(webClientKey)
  localStorage.removeItem(legacyAdminKey)
  localStorage.removeItem('user_info')
  localStorage.removeItem(oidcCodeKey)
  localStorage.removeItem(oidcExpiryKey)
}

export function setCode(code) {
  sessionStorage.setItem(oidcCodeKey, code)
  sessionStorage.setItem(oidcExpiryKey, String(Date.now() + 5 * 60 * 1000))
}

export function getCode() {
  const expiresAt = Number(sessionStorage.getItem(oidcExpiryKey))
  if (!expiresAt || Date.now() >= expiresAt) {
    removeCode()
    return null
  }
  return sessionStorage.getItem(oidcCodeKey)
}

export function removeCode() {
  sessionStorage.removeItem(oidcCodeKey)
  sessionStorage.removeItem(oidcExpiryKey)
}
