/** localStorage wrapper that never throws (private mode, blocked storage, SSR). */
export const storage = {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? fallback : (JSON.parse(raw) as T);
    } catch {
      return fallback;
    }
  },
  set(key: string, value: unknown): void {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage unavailable — preference simply isn't persisted */
    }
  },
};

export const STORAGE_KEYS = {
  tutorialDone: 'gv.tutorialDone.v1',
  settings: 'gv.settings.v1',
} as const;
