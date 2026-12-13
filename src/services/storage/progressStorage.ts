import { EMPTY_GAME_STATS, type GameStats } from '../../data/gamesData'

const STORAGE_COMPLETED_KEY = 'geomuhely-completed-v1'
const STORAGE_MISSIONS_KEY = 'geomuhely-missions-v1'
const STORAGE_GAMES_KEY = 'geomuhely-games-v1'
const STORAGE_THEME_KEY = 'geomuhely-dark-v1'
const STORAGE_MENU_MODE_KEY = 'geomuhely-menu-mode-v1'
const VALID_LESSON_ID_RE = /^[a-z0-9-]{1,64}$/
const VALID_MISSION_KEY_RE = /^[a-z0-9-]{1,64}:[a-z0-9-]{1,64}$/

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

export function sanitizeCompletedMissions(raw: unknown): string[] {
  if (!Array.isArray(raw)) return []
  const unique = new Set<string>()
  for (const item of raw) {
    if (typeof item === 'string' && VALID_MISSION_KEY_RE.test(item)) {
      unique.add(item)
      if (unique.size >= 400) break
    }
  }
  return Array.from(unique)
}

function clampSafeScore(val: unknown, max: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val) || val < 0) return 0
  return Math.min(max, Math.floor(val))
}

export function sanitizeGameStats(raw: unknown): GameStats {
  if (!raw || typeof raw !== 'object') return { ...EMPTY_GAME_STATS }
  const obj = raw as Record<string, unknown>
  return {
    angleBest: clampSafeScore(obj.angleBest, 500),
    detectiveBest: clampSafeScore(obj.detectiveBest, 1000),
    netBest: clampSafeScore(obj.netBest, 600),
    gamesPlayed: clampSafeScore(obj.gamesPlayed, 10000),
  }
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

export function loadCompletedMissions(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_MISSIONS_KEY)
    if (!raw) return []
    return sanitizeCompletedMissions(JSON.parse(raw))
  } catch {
    return []
  }
}

export function saveCompletedMissions(keys: string[]): void {
  try {
    localStorage.setItem(STORAGE_MISSIONS_KEY, JSON.stringify(sanitizeCompletedMissions(keys)))
  } catch {
    // Ignore storage quota errors
  }
}

export function loadGameStats(): GameStats {
  try {
    const raw = localStorage.getItem(STORAGE_GAMES_KEY)
    if (!raw) return { ...EMPTY_GAME_STATS }
    return sanitizeGameStats(JSON.parse(raw))
  } catch {
    return { ...EMPTY_GAME_STATS }
  }
}

export function saveGameStats(stats: GameStats): void {
  try {
    localStorage.setItem(STORAGE_GAMES_KEY, JSON.stringify(sanitizeGameStats(stats)))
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
    localStorage.removeItem(STORAGE_MISSIONS_KEY)
    localStorage.removeItem(STORAGE_GAMES_KEY)
    localStorage.removeItem(STORAGE_THEME_KEY)
    localStorage.removeItem(STORAGE_MENU_MODE_KEY)
  } catch {
    // Ignore storage errors
  }
}
