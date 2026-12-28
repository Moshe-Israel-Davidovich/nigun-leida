import type { Track } from '../data/tracks';

export interface ContractionEntry {
  id: string;
  startTime: number;
  endTime: number;
  durationSec: number;
}

export interface SyncPayload {
  favorites: string[];
  hiddenIds: string[];
  customTracks: Track[];
}

const KEYS = {
  favorites: 'nigun-leida:favorites',
  hiddenIds: 'nigun-leida:hidden',
  customTracks: 'nigun-leida:custom-tracks',
  contractions: 'nigun-leida:contractions',
  notes: 'nigun-leida:notes',
  theme: 'nigun-leida:theme'
} as const;

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadFavorites(): string[] {
  return safeRead<string[]>(KEYS.favorites, ['per-1', 'per-11', 'jew-1', 'cal-1', 'slp-1']);
}

export function saveFavorites(favorites: string[]): void {
  safeWrite(KEYS.favorites, favorites);
}

export function loadHiddenIds(): string[] {
  return safeRead<string[]>(KEYS.hiddenIds, []);
}

export function saveHiddenIds(ids: string[]): void {
  safeWrite(KEYS.hiddenIds, ids);
}

export function loadCustomTracks(): Track[] {
  return safeRead<Track[]>(KEYS.customTracks, []);
}

export function saveCustomTracks(tracks: Track[]): void {
  safeWrite(KEYS.customTracks, tracks);
}

export function loadContractions(): ContractionEntry[] {
  return safeRead<ContractionEntry[]>(KEYS.contractions, []);
}

export function saveContractions(entries: ContractionEntry[]): void {
  safeWrite(KEYS.contractions, entries);
}

export function loadNotes(): string[] {
  return safeRead<string[]>(KEYS.notes, [
    'מטען ארוך לטלפון + רמקול בלוטות׳',
    'אטמי אוזניים / כרית נוחה',
    'בקבוק מים עם קשית',
    'רשימת המועדפים פתוחה מראש'
  ]);
}

export function saveNotes(notes: string[]): void {
  safeWrite(KEYS.notes, notes);
}

export function loadTheme(): 'light' | 'dim' {
  try {
    const val = window.localStorage.getItem(KEYS.theme);
    return val === 'dim' ? 'dim' : 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme: 'light' | 'dim'): void {
  try {
    window.localStorage.setItem(KEYS.theme, theme);
  } catch {
    // ignore
  }
}

export function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }
  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, '').replace(/^m\./, '').replace(/^music\./, '');
    if (host === 'youtu.be') {
      const seg = url.pathname.split('/').filter(Boolean)[0];
      return seg && /^[A-Za-z0-9_-]{11}$/.test(seg) ? seg : null;
    }
    if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      const v = url.searchParams.get('v');
      if (v && /^[A-Za-z0-9_-]{11}$/.test(v)) return v;
      const parts = url.pathname.split('/').filter(Boolean);
      const markerIdx = parts.findIndex((p) => p === 'embed' || p === 'shorts' || p === 'live' || p === 'v');
      if (markerIdx >= 0 && parts[markerIdx + 1] && /^[A-Za-z0-9_-]{11}$/.test(parts[markerIdx + 1])) {
        return parts[markerIdx + 1];
      }
    }
  } catch {
    // Fallback regex
    const m = trimmed.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
    if (m) return m[1];
  }
  return null;
}

export function encodeSyncState(payload: SyncPayload): string {
  const shareable: SyncPayload = {
    favorites: payload.favorites,
    hiddenIds: payload.hiddenIds,
    // Keep private local audio files on device only
    customTracks: payload.customTracks.filter((t) => !t.localBlobKey && Boolean(t.videoId))
  };
  const json = JSON.stringify(shareable);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return encodeURIComponent(btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''));
}

export function decodeSyncState(hashFragment: string): SyncPayload | null {
  try {
    const raw = hashFragment.replace(/^#/, '');
    if (!raw.startsWith('sync=')) return null;
    const encoded = decodeURIComponent(raw.slice(5)).replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (encoded.length % 4)) % 4;
    const binary = atob(encoded + '='.repeat(padLen));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as Partial<SyncPayload>;
    if (!Array.isArray(parsed.favorites) && !Array.isArray(parsed.customTracks)) {
      return null;
    }
    return {
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites.filter((x) => typeof x === 'string') : [],
      hiddenIds: Array.isArray(parsed.hiddenIds) ? parsed.hiddenIds.filter((x) => typeof x === 'string') : [],
      customTracks: Array.isArray(parsed.customTracks)
        ? parsed.customTracks.filter(
            (t): t is Track =>
              Boolean(t) &&
              typeof t.id === 'string' &&
              typeof t.title === 'string' &&
              !t.localBlobKey &&
              (typeof t.videoId === 'string' || typeof t.audioUrl === 'string')
          )
        : []
    };
  } catch {
    return null;
  }
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function formatIntervalHebrew(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  if (mins === 0) return `${secs} שנ׳`;
  if (secs === 0) return `${mins} דק׳`;
  return `${mins}:${secs.toString().padStart(2, '0')} דק׳`;
}
