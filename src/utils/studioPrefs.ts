export interface StudioSensoryPrefs {
  musicEnabled: boolean;
  sfxEnabled: boolean;
  musicVolume: number; // 0..1
  liveAtmosphere: boolean; // optional WebGL shader (off by default to save battery)
}

export const DEFAULT_STUDIO_PREFS: StudioSensoryPrefs = {
  musicEnabled: false,
  sfxEnabled: false,
  musicVolume: 0.45,
  liveAtmosphere: false,
};

const STORAGE_KEY = 'storyloom_studio_sensory_v1';

export function loadStudioPrefs(): StudioSensoryPrefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STUDIO_PREFS;
    const parsed = JSON.parse(raw);
    return {
      musicEnabled: Boolean(parsed?.musicEnabled),
      sfxEnabled: Boolean(parsed?.sfxEnabled),
      musicVolume:
        typeof parsed?.musicVolume === 'number' &&
        Number.isFinite(parsed.musicVolume)
          ? Math.max(0.05, Math.min(1, parsed.musicVolume))
          : DEFAULT_STUDIO_PREFS.musicVolume,
      liveAtmosphere: Boolean(parsed?.liveAtmosphere),
    };
  } catch {
    return DEFAULT_STUDIO_PREFS;
  }
}

export function saveStudioPrefs(prefs: StudioSensoryPrefs): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage quota errors
  }
}
