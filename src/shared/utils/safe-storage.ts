export function getSessionApiKey(provider: string): string | null {
  try {
    return sessionStorage.getItem(`apiKey:${provider}`)
  } catch {
    return null
  }
}

export function setSessionApiKey(provider: string, key: string): void {
  try {
    sessionStorage.setItem(`apiKey:${provider}`, key)
  } catch {
    // Silently fail if storage is disabled or full
  }
}
