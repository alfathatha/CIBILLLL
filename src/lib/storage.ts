import type { PersistedState, Settings } from './types';

const KEY = 'untuk-nabila:v1';

function defaultSettings(): Settings {
  let systemReduce = false;
  try {
    systemReduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    systemReduce = false;
  }
  return {
    music: true,
    sfx: true,
    vibration: true,
    motion: systemReduce,
  };
}

export function createDefaultState(): PersistedState {
  return {
    version: 1,
    gateUnlocked: false,
    section: 0,
    favorites: [],
    giftsOpen: [],
    quizDone: false,
    letterFull: false,
    finaleDone: false,
    settings: defaultSettings(),
  };
}

function isSettings(value: unknown): value is Settings {
  if (!value || typeof value !== 'object') return false;
  const s = value as Record<string, unknown>;
  return typeof s.music === 'boolean' && typeof s.sfx === 'boolean' && typeof s.vibration === 'boolean' && typeof s.motion === 'boolean';
}

export function loadState(): PersistedState {
  const fallback = createDefaultState();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const section = Number.isFinite(parsed.section) ? Math.min(7, Math.max(0, Math.floor(parsed.section ?? 0))) : 0;
    const favorites = Array.isArray(parsed.favorites)
      ? parsed.favorites.filter((n): n is number => Number.isInteger(n) && n >= 0)
      : [];
    const giftsOpen = Array.isArray(parsed.giftsOpen)
      ? parsed.giftsOpen.filter((n): n is number => Number.isInteger(n) && n >= 0 && n < 3)
      : [];
    return {
      ...fallback,
      ...parsed,
      section,
      gateUnlocked: Boolean(parsed.gateUnlocked),
      favorites: Array.from(new Set(favorites)),
      giftsOpen: Array.from(new Set(giftsOpen)),
      quizDone: Boolean(parsed.quizDone),
      letterFull: Boolean(parsed.letterFull),
      finaleDone: Boolean(parsed.finaleDone),
      settings: isSettings(parsed.settings) ? parsed.settings : fallback.settings,
    };
  } catch {
    return fallback;
  }
}

export function saveState(state: PersistedState): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Penyimpanan tersedia tidak boleh menghentikan pengalaman.
  }
}

export function clearState(): void {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}