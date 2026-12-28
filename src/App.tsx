import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { INITIAL_TRACKS, type Track } from './data/tracks';
import { deleteAudioBlob } from './utils/localAudioDb';
import {
  decodeSyncState,
  encodeSyncState,
  loadContractions,
  loadCustomTracks,
  loadFavorites,
  loadHiddenIds,
  loadNotes,
  loadTheme,
  saveContractions,
  saveCustomTracks,
  saveFavorites,
  saveHiddenIds,
  saveNotes,
  saveTheme,
  type ContractionEntry,
  type SyncPayload
} from './utils/storage';
import { MusicView, type ActiveCategory } from './components/MusicView';
import { BreathingView } from './components/BreathingView';
import { ContractionTimerView } from './components/ContractionTimerView';
import { TehillimView } from './components/TehillimView';
import { YouTubePlayer } from './components/YouTubePlayer';
import {
  BookOpenIcon,
  LockIcon,
  MoonIcon,
  MusicIcon,
  ShareIcon,
  SunIcon,
  TimerIcon,
  WindIcon
} from './components/Icons';

type MainTab = 'music' | 'breathing' | 'timer' | 'tehillim';
type CompanionTab = 'breathing' | 'timer' | 'tehillim';

interface WakeLockSentinelLike {
  release: () => Promise<void>;
}

export const App: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dim'>(() => loadTheme());
  const [mainTab, setMainTab] = useState<MainTab>('music');
  const [companionTab, setCompanionTab] = useState<CompanionTab>('breathing');
  const [activeCategory, setActiveCategory] = useState<ActiveCategory>('personal');

  const [favorites, setFavorites] = useState<string[]>(() => loadFavorites());
  const [hiddenIds, setHiddenIds] = useState<string[]>(() => loadHiddenIds());
  const [customTracks, setCustomTracks] = useState<Track[]>(() => loadCustomTracks());
  const [contractions, setContractions] = useState<ContractionEntry[]>(() => loadContractions());
  const [notes, setNotes] = useState<string[]>(() => loadNotes());

  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [queue, setQueue] = useState<Track[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loopEnabled, setLoopEnabled] = useState(false);
  const [playTrigger, setPlayTrigger] = useState(0);

  const [wakeLockOn, setWakeLockOn] = useState(false);
  const wakeLockRef = useRef<WakeLockSentinelLike | null>(null);

  const [toast, setToast] = useState<string | null>(null);
  const [pendingSync, setPendingSync] = useState<SyncPayload | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3200);
  }, []);

  // Apply light/dim theme to <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme(theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'dim' ? '#1C1917' : '#F7F5F0');
    }
  }, [theme]);

  // Persist local state
  useEffect(() => saveFavorites(favorites), [favorites]);
  useEffect(() => saveHiddenIds(hiddenIds), [hiddenIds]);
  useEffect(() => saveCustomTracks(customTracks), [customTracks]);
  useEffect(() => saveContractions(contractions), [contractions]);
  useEffect(() => saveNotes(notes), [notes]);

  // Check incoming #sync= hash on initial mount
  useEffect(() => {
    const decoded = decodeSyncState(window.location.hash);
    if (decoded) {
      setPendingSync(decoded);
    }
  }, []);

  // Keep Music visible when resizing from mobile sub-tab up to desktop split
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 960px)');
    const syncDesktop = () => {
      if (mq.matches && mainTab !== 'music') {
        setCompanionTab(mainTab);
        setMainTab('music');
      }
    };
    syncDesktop();
    mq.addEventListener('change', syncDesktop);
    return () => mq.removeEventListener('change', syncDesktop);
  }, [mainTab]);

  // Re-acquire wake lock when returning to foreground
  useEffect(() => {
    const handleVisibility = async () => {
      if (document.visibilityState === 'visible' && wakeLockOn && 'wakeLock' in navigator) {
        try {
          const nav = navigator as unknown as { wakeLock: { request: (type: 'screen') => Promise<WakeLockSentinelLike> } };
          wakeLockRef.current = await nav.wakeLock.request('screen');
        } catch {
          // Ignore silent re-acquire failures
        }
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [wakeLockOn]);

  const handleToggleWakeLock = async () => {
    if (wakeLockOn) {
      try {
        await wakeLockRef.current?.release();
      } catch {
        // ignore
      }
      wakeLockRef.current = null;
      setWakeLockOn(false);
      showToast('נעילת מסך חזרה לברירת המחדל.');
      return;
    }

    if (!('wakeLock' in navigator)) {
      showToast('הדפדפן אינו תומך בשמירת מסך דולק אוטומטית.');
      return;
    }

    try {
      const nav = navigator as unknown as { wakeLock: { request: (type: 'screen') => Promise<WakeLockSentinelLike> } };
      wakeLockRef.current = await nav.wakeLock.request('screen');
      setWakeLockOn(true);
      showToast('המסך יישאר דולק בזמן השימוש באפליקציה.');
    } catch {
      showToast('לא ניתן היה להפעיל שמירת מסך דולק.');
    }
  };

  const allTracks = useMemo(() => [...customTracks, ...INITIAL_TRACKS], [customTracks]);

  const handlePlayTrack = useCallback((track: Track, newQueue: Track[]) => {
    setQueue(newQueue.length > 0 ? newQueue : [track]);
    setCurrentTrack(track);
    setIsPlaying(true);
    setPlayTrigger((n) => n + 1);
  }, []);

  const handleNext = useCallback(() => {
    if (!currentTrack || queue.length === 0) return;
    const idx = queue.findIndex((t) => t.id === currentTrack.id);
    const nextIdx = (idx + 1) % queue.length;
    setCurrentTrack(queue[nextIdx]);
    setIsPlaying(true);
    setPlayTrigger((n) => n + 1);
  }, [currentTrack, queue]);

  const handlePrev = useCallback(() => {
    if (!currentTrack || queue.length === 0) return;
    const idx = queue.findIndex((t) => t.id === currentTrack.id);
    const prevIdx = (idx - 1 + queue.length) % queue.length;
    setCurrentTrack(queue[prevIdx]);
    setIsPlaying(true);
    setPlayTrigger((n) => n + 1);
  }, [currentTrack, queue]);

  const handleToggleFavorite = (trackId: string) => {
    setFavorites((prev) =>
      prev.includes(trackId) ? prev.filter((id) => id !== trackId) : [trackId, ...prev]
    );
  };

  const handleHideTrack = (trackId: string) => {
    setHiddenIds((prev) => (prev.includes(trackId) ? prev : [...prev, trackId]));
    showToast('הקטע הוסתר מהרשימה. ניתן לשחזר בכל עת.');
  };

  const handleRestoreHidden = () => {
    setHiddenIds([]);
    showToast('כל הקטעים שהוסתרו שוחזרו.');
  };

  const handleAddCustomTrack = (track: Track) => {
    setCustomTracks((prev) => [track, ...prev]);
    setFavorites((prev) => (prev.includes(track.id) ? prev : [track.id, ...prev]));
    setActiveCategory(track.categoryId);
    showToast('הקישור נוסף לספרייה ולמועדפים.');
  };

  const handleAddLocalTracks = (newTracks: Track[]) => {
    if (newTracks.length === 0) return;
    setCustomTracks((prev) => [...newTracks, ...prev]);
    setFavorites((prev) => {
      const next = new Set(prev);
      for (const t of newTracks) next.add(t.id);
      return Array.from(next);
    });
    setActiveCategory(newTracks[0].categoryId);
    showToast(
      newTracks.length === 1
        ? 'נוסף קובץ שמע אחד לניגון אופליין ללא פרסומות.'
        : `נוספו ${newTracks.length} קבצים לניגון אופליין ללא פרסומות.`
    );
  };

  const handleDeleteLocalTrack = (track: Track) => {
    if (track.localBlobKey) {
      void deleteAudioBlob(track.localBlobKey);
    }
    setCustomTracks((prev) => prev.filter((t) => t.id !== track.id));
    setFavorites((prev) => prev.filter((id) => id !== track.id));
    if (currentTrack?.id === track.id) {
      setCurrentTrack(null);
      setIsPlaying(false);
    }
    showToast('הקובץ המקומי נמחק מהמכשיר.');
  };

  const handleShareSync = async () => {
    const encoded = encodeSyncState({ favorites, hiddenIds, customTracks });
    const baseUrl = `${window.location.origin}${window.location.pathname}`;
    const url = `${baseUrl}#sync=${encoded}`;

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
        showToast('קישור סנכרון הועתק. שלחו לבן הזוג לפתיחה בטלפון השני.');
      } else {
        window.prompt('העתיקו את קישור הסנכרון:', url);
      }
    } catch {
      window.prompt('העתיקו את קישור הסנכרון:', url);
    }
  };

  const handleApplySync = () => {
    if (!pendingSync) return;
    setFavorites((prev) => Array.from(new Set([...pendingSync.favorites, ...prev])));
    setHiddenIds((prev) => Array.from(new Set([...prev, ...pendingSync.hiddenIds])));
    setCustomTracks((prev) => {
      const existing = new Set(prev.map((t) => t.id));
      const merged = [...pendingSync.customTracks.filter((t) => !existing.has(t.id)), ...prev];
      return merged;
    });
    setPendingSync(null);
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    showToast('רשימת המועדפים והקישורים האישיים יובאה בהצלחה.');
  };

  const handleDismissSync = () => {
    setPendingSync(null);
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  };

  const handleAddContraction = (entry: ContractionEntry) => {
    setContractions((prev) => [entry, ...prev]);
  };

  const handleDeleteContraction = (id: string) => {
    setContractions((prev) => prev.filter((e) => e.id !== id));
  };

  const handleClearContractions = () => {
    setContractions([]);
    showToast('היסטוריית הצירים אופסה.');
  };

  const handleAddNote = (note: string) => {
    setNotes((prev) => [...prev, note]);
  };

  const handleDeleteNote = (index: number) => {
    setNotes((prev) => prev.filter((_, idx) => idx !== index));
  };

  const renderCompanionTool = (tab: CompanionTab) => {
    if (tab === 'breathing') return <BreathingView />;
    if (tab === 'timer') {
      return (
        <ContractionTimerView
          entries={contractions}
          onAddEntry={handleAddContraction}
          onDeleteEntry={handleDeleteContraction}
          onClearAll={handleClearContractions}
        />
      );
    }
    return <TehillimView notes={notes} onAddNote={handleAddNote} onDeleteNote={handleDeleteNote} />;
  };

  return (
    <div className={`app-shell ${currentTrack ? 'has-player' : ''}`}>
      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}

      <header className="app-header">
        <div className="app-header-inner">
          <div className="brand-block">
            <h1 className="brand-title">ניגון לידה</h1>
            <p className="brand-subtitle">ספריית מוזיקה, נשימה ורוגע לחדר הלידה</p>
          </div>

          <div className="header-actions">
            <button
              type="button"
              className={`header-btn ${wakeLockOn ? 'is-active' : ''}`}
              onClick={() => void handleToggleWakeLock()}
              aria-pressed={wakeLockOn}
              title="השאר את המסך דולק"
            >
              <LockIcon size={15} />
              <span>{wakeLockOn ? 'מסך דולק' : 'שמור מסך'}</span>
            </button>

            <button
              type="button"
              className="header-btn"
              onClick={() => void handleShareSync()}
              title="שתף מועדפים עם בן הזוג"
            >
              <ShareIcon size={15} />
              <span>שתף</span>
            </button>

            <button
              type="button"
              className={`header-btn ${theme === 'dim' ? 'is-dim-active' : ''}`}
              onClick={() => setTheme((t) => (t === 'light' ? 'dim' : 'light'))}
              aria-pressed={theme === 'dim'}
              title="מעבר בין מצב יום למצב חדר עמום"
            >
              {theme === 'light' ? <MoonIcon size={15} /> : <SunIcon size={15} />}
              <span>{theme === 'light' ? 'חדר עמום' : 'מצב יום'}</span>
            </button>
          </div>
        </div>
      </header>

      {pendingSync && (
        <div className="sync-banner">
          <div className="sync-banner-card">
            <span>
              נמצא קישור משותף עם {pendingSync.favorites.length} מועדפים
              {pendingSync.customTracks.length > 0 ? ` ו-${pendingSync.customTracks.length} שירים אישיים` : ''}.
              למזג לספרייה שלך?
            </span>
            <div className="sync-banner-actions">
              <button type="button" className="btn btn-sm btn-sage" onClick={handleApplySync}>
                ייבא רשימה
              </button>
              <button type="button" className="btn btn-sm btn-subtle" onClick={handleDismissSync}>
                לא עכשיו
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="main-container">
        <div className="desktop-split">
          {/* Primary Column (Full-width mobile / Main reading column desktop) */}
          <div className="primary-col">
            {mainTab === 'music' ? (
              <MusicView
                tracks={allTracks}
                activeCategory={activeCategory}
                onSelectCategory={setActiveCategory}
                favorites={favorites}
                hiddenIds={hiddenIds}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                onPlayTrack={handlePlayTrack}
                onToggleFavorite={handleToggleFavorite}
                onHideTrack={handleHideTrack}
                onRestoreHidden={handleRestoreHidden}
                onAddCustomTrack={handleAddCustomTrack}
                onAddLocalTracks={handleAddLocalTracks}
                onDeleteLocalTrack={handleDeleteLocalTrack}
                onShareSync={() => void handleShareSync()}
              />
            ) : (
              renderCompanionTool(mainTab)
            )}
          </div>

          {/* Desktop Companion Column (Asymmetric split >= 960px) */}
          <aside className="desktop-companion" aria-label="כלי עזר לחדר הלידה">
            <div className="companion-tabs" role="tablist" aria-label="כלים מהירים">
              <button
                type="button"
                role="tab"
                aria-selected={companionTab === 'breathing'}
                className={`companion-tab ${companionTab === 'breathing' ? 'is-active' : ''}`}
                onClick={() => setCompanionTab('breathing')}
              >
                <WindIcon size={15} />
                <span>נשימה וסאונד</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={companionTab === 'timer'}
                className={`companion-tab ${companionTab === 'timer' ? 'is-active' : ''}`}
                onClick={() => setCompanionTab('timer')}
              >
                <TimerIcon size={15} />
                <span>מודד צירים</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={companionTab === 'tehillim'}
                className={`companion-tab ${companionTab === 'tehillim' ? 'is-active' : ''}`}
                onClick={() => setCompanionTab('tehillim')}
              >
                <BookOpenIcon size={15} />
                <span>תפילה</span>
              </button>
            </div>

            {renderCompanionTool(companionTab)}
          </aside>
        </div>
      </main>

      <YouTubePlayer
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        onPlayStateChange={setIsPlaying}
        onNext={handleNext}
        onPrev={handlePrev}
        loopEnabled={loopEnabled}
        onToggleLoop={() => setLoopEnabled((v) => !v)}
        playTrigger={playTrigger}
      />

      <nav className="bottom-nav" aria-label="ניווט ראשי">
        <button
          type="button"
          className={`nav-tab ${mainTab === 'music' ? 'is-active' : ''}`}
          onClick={() => setMainTab('music')}
        >
          <MusicIcon size={19} />
          <span>מוזיקה</span>
        </button>

        <button
          type="button"
          className={`nav-tab ${mainTab === 'breathing' ? 'is-active' : ''}`}
          onClick={() => setMainTab('breathing')}
        >
          <WindIcon size={19} />
          <span>נשימה וסאונד</span>
        </button>

        <button
          type="button"
          className={`nav-tab ${mainTab === 'timer' ? 'is-active' : ''}`}
          onClick={() => setMainTab('timer')}
        >
          <TimerIcon size={19} />
          <span>מודד צירים</span>
        </button>

        <button
          type="button"
          className={`nav-tab ${mainTab === 'tehillim' ? 'is-active' : ''}`}
          onClick={() => setMainTab('tehillim')}
        >
          <BookOpenIcon size={19} />
          <span>תפילה</span>
        </button>
      </nav>
    </div>
  );
};
