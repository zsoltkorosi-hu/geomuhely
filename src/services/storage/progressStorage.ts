const STORAGE_COMPLETED_KEY = 'geomuhely-completed-v1'
const STORAGE_THEME_KEY = 'geomuhely-dark-v1'
const STORAGE_MENU_MODE_KEY = 'geomuhely-menu-mode-v1'
const VALID_LESSON_ID_RE = /^[a-z0-9-]{1,64}$/

/**
 * Validates and deduplicates raw parsed storage data so corrupted or tampered
 * localStorage entries can never crash the UI or inject unexpected values.
 */
export function sanitizeCompletedLessons(raw: unknown): string[] {
  if (!Array.isArray(raw)) return []
  const unique = new Set<string>()
  for (const item of raw) {
    if (typeof item === 'string' && VALID_LESSON_ID_RE.test(item)) {
      unique.add(item)
      if (unique.size >= 200) break
    }
  }
  return Array.from(unique)
}

export function loadCompletedLessons(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_COMPLETED_KEY)
    if (!raw) return []
    return sanitizeCompletedLessons(JSON.parse(raw))
  } catch {
    return []
  }
}

export function saveCompletedLessons(ids: string[]): void {
  try {
    localStorage.setItem(STORAGE_COMPLETED_KEY, JSON.stringify(sanitizeCompletedLessons(ids)))
  } catch {
    // Ignore storage quota errors
  }
}

export function loadDarkMode(): boolean {
  try {
    return localStorage.getItem(STORAGE_THEME_KEY) === 'true'
  } catch {
    return false
  }
}

export function saveDarkMode(dark: boolean): void {
  try {
    localStorage.setItem(STORAGE_THEME_KEY, String(dark))
  } catch {
    // Ignore storage errors
  }
}

export function clearAllLocalData(): void {
  try {
    localStorage.removeItem(STORAGE_COMPLETED_KEY)
    localStorage.removeItem(STORAGE_THEME_KEY)
    localStorage.removeItem(STORAGE_MENU_MODE_KEY)
  } catch {
    // Ignore storage errors
  }
}
