import React, { useMemo, useRef, useState } from 'react';
import {
  buildYouTubePlaylistUrl,
  CATEGORIES,
  type CategoryId,
  type Track
} from '../data/tracks';
import { saveAudioBlob } from '../utils/localAudioDb';
import { extractYouTubeId } from '../utils/storage';
import {
  ExternalLinkIcon,
  EyeOffIcon,
  HeartIcon,
  InfoIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  SearchIcon,
  ShareIcon,
  TrashIcon,
  UploadIcon
} from './Icons';

export type ActiveCategory = CategoryId | 'favorites' | 'all';
type VocalFilter = 'all' | 'instrumental' | 'vocal';

interface MusicViewProps {
  tracks: Track[];
  activeCategory: ActiveCategory;
  onSelectCategory: (cat: ActiveCategory) => void;
  favorites: string[];
  hiddenIds: string[];
  currentTrack: Track | null;
  isPlaying: boolean;
  onPlayTrack: (track: Track, queue: Track[]) => void;
  onToggleFavorite: (trackId: string) => void;
  onHideTrack: (trackId: string) => void;
  onRestoreHidden: () => void;
  onAddCustomTrack: (track: Track) => void;
  onAddLocalTracks: (tracks: Track[]) => void;
  onDeleteLocalTrack: (track: Track) => void;
  onShareSync: () => void;
}

function stripExtension(filename: string): string {
  return filename.replace(/\.[^/.]+$/, '').replace(/[_]+/g, ' ').trim();
}

export const MusicView: React.FC<MusicViewProps> = ({
  tracks,
  activeCategory,
  onSelectCategory,
  favorites,
  hiddenIds,
  currentTrack,
  isPlaying,
  onPlayTrack,
  onToggleFavorite,
  onHideTrack,
  onRestoreHidden,
  onAddCustomTrack,
  onAddLocalTracks,
  onDeleteLocalTrack,
  onShareSync
}) => {
  const [search, setSearch] = useState('');
  const [adFreeOnly, setAdFreeOnly] = useState(false);
  const [vocalFilter, setVocalFilter] = useState<VocalFilter>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showImportPanel, setShowImportPanel] = useState(false);
  const [showAdFreeGuide, setShowAdFreeGuide] = useState(false);

  const [newUrl, setNewUrl] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newArtist, setNewArtist] = useState('');
  const [newCategory, setNewCategory] = useState<CategoryId>('personal');
  const [newInstrumental, setNewInstrumental] = useState(true);
  const [formError, setFormError] = useState('');

  const [importCategory, setImportCategory] = useState<CategoryId>('personal');
  const [importInstrumental, setImportInstrumental] = useState(true);
  const [importStatus, setImportStatus] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const favSet = useMemo(() => new Set(favorites), [favorites]);
  const hiddenSet = useMemo(() => new Set(hiddenIds), [hiddenIds]);

  const visibleTracks = useMemo(
    () => tracks.filter((t) => !hiddenSet.has(t.id)),
    [tracks, hiddenSet]
  );

  const isAdFreeTrack = (t: Track) => Boolean(t.audioUrl || t.localBlobKey);

  // Tracks matching current adFreeOnly + vocalFilter + search (used for dynamic category pill counts)
  const scopedTracks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return visibleTracks.filter((t) => {
      if (adFreeOnly && !isAdFreeTrack(t)) return false;
      if (vocalFilter === 'instrumental' && !t.isInstrumental) return false;
      if (vocalFilter === 'vocal' && t.isInstrumental) return false;
      if (q) {
        const hay = `${t.title} ${t.artist} ${t.musicalNote} ${t.audioSourceNote ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [visibleTracks, adFreeOnly, vocalFilter, search]);

  const filteredTracks = useMemo(() => {
    return scopedTracks.filter((t) => {
      if (activeCategory === 'all') return true;
      if (activeCategory === 'favorites') return favSet.has(t.id);
      return t.categoryId === activeCategory;
    });
  }, [scopedTracks, activeCategory, favSet]);

  const adFreeCountInCurrentScope = useMemo(() => {
    const q = search.trim().toLowerCase();
    return visibleTracks.filter((t) => {
      if (!isAdFreeTrack(t)) return false;
      if (activeCategory === 'favorites' && !favSet.has(t.id)) return false;
      if (activeCategory !== 'all' && activeCategory !== 'favorites' && t.categoryId !== activeCategory) {
        return false;
      }
      if (vocalFilter === 'instrumental' && !t.isInstrumental) return false;
      if (vocalFilter === 'vocal' && t.isInstrumental) return false;
      if (q) {
        const hay = `${t.title} ${t.artist} ${t.musicalNote} ${t.audioSourceNote ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).length;
  }, [visibleTracks, activeCategory, favSet, vocalFilter, search]);

  const adFreeTotalCount = useMemo(
    () => visibleTracks.filter(isAdFreeTrack).length,
    [visibleTracks]
  );

  const activeCategoryMeta =
    activeCategory === 'all'
      ? {
          label: 'כל הקטגוריות',
          description: 'כל השירים והנעימות בספרייה במקום אחד — ניתן לשלב עם סינון ללא פרסומות, אינסטרומנטלי או חיפוש.'
        }
      : activeCategory === 'favorites'
        ? {
            label: 'המועדפים שלי',
            description: 'הבחירות ששמרתם לחדר הלידה — זמינות לפתיחה מהירה או לשיתוף בין הטלפונים.'
          }
        : CATEGORIES.find((c) => c.id === activeCategory)!;

  const youtubeIds = filteredTracks.map((t) => t.videoId).filter((id): id is string => Boolean(id));
  const playlistUrl = buildYouTubePlaylistUrl(youtubeIds);

  const handleSubmitCustom = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const videoId = extractYouTubeId(newUrl);
    if (!videoId) {
      setFormError('לא זוהה קישור תקין של YouTube. אפשר להדביק כתובת מלאה או מזהה סרטון.');
      return;
    }
    const title = newTitle.trim();
    if (!title) {
      setFormError('נא להזין שם לקטע.');
      return;
    }
    const custom: Track = {
      id: `custom-${Date.now()}`,
      videoId,
      title,
      artist: newArtist.trim() || 'בחירה אישית',
      categoryId: newCategory,
      duration: 'אישי',
      isInstrumental: newInstrumental,
      musicalNote: 'נוסף על ידיכם לספרייה האישית.',
      isCustom: true
    };
    onAddCustomTrack(custom);
    setNewUrl('');
    setNewTitle('');
    setNewArtist('');
    setShowAddForm(false);
  };

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    setImportStatus('שומר קבצים באחסון המקומי של המכשיר...');
    const created: Track[] = [];
    const baseTime = Date.now();

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const blobKey = `local-audio-${baseTime}-${i}`;
        await saveAudioBlob(blobKey, file);
        created.push({
          id: blobKey,
          localBlobKey: blobKey,
          audioSourceNote: 'קובץ מקומי במכשיר',
          title: stripExtension(file.name) || `קטע מקומי ${i + 1}`,
          artist: 'קובץ שמע מהטלפון',
          categoryId: importCategory,
          duration: 'מהמכשיר',
          isInstrumental: importInstrumental,
          musicalNote: 'נשמר באופן פרטי במכשיר — מנגן ללא פרסומות וללא אינטרנט.',
          isCustom: true
        });
      }
      onAddLocalTracks(created);
      setImportStatus('');
      setShowImportPanel(false);
    } catch {
      setImportStatus('שמירת הקבצים נכשלה במכשיר זה (ייתכן שמצב גלישה פרטית חוסם אחסון מקומי).');
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <section className="music-view" aria-label="ספריית מוזיקה">
      {/* Horizontal Category Strip */}
      <div className="category-strip" role="tablist" aria-label="קטגוריות מוזיקה">
        <button
          type="button"
          role="tab"
          aria-selected={activeCategory === 'favorites'}
          className={`cat-pill ${activeCategory === 'favorites' ? 'is-active' : ''}`}
          onClick={() => onSelectCategory('favorites')}
        >
          <HeartIcon size={14} filled={activeCategory === 'favorites'} />
          <span>המועדפים שלי</span>
          <span className="cat-count tabular">
            ({scopedTracks.filter((t) => favSet.has(t.id)).length})
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeCategory === 'all'}
          className={`cat-pill ${activeCategory === 'all' ? 'is-active' : ''}`}
          onClick={() => onSelectCategory('all')}
        >
          <span>כל הקטגוריות</span>
          <span className="cat-count tabular">({scopedTracks.length})</span>
        </button>

        {CATEGORIES.map((cat) => {
          const count = scopedTracks.filter((t) => t.categoryId === cat.id).length;
          const isSelected = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              className={`cat-pill ${isSelected ? 'is-active' : ''}`}
              onClick={() => onSelectCategory(cat.id)}
            >
              <span>{cat.shortLabel}</span>
              <span className="cat-count tabular">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Category Intro + 1-tap Launch Playlist in YouTube App */}
      <div className="category-intro">
        <div>
          <h2 className="category-intro-title">{activeCategoryMeta.label}</h2>
          <p className="category-intro-desc">
            {activeCategoryMeta.description}
            {adFreeOnly && (
              <>
                {' '}
                <strong style={{ color: 'var(--sage)' }}>
                  (סינון פעיל: ללא פרסומות בלבד — {filteredTracks.length} קטעים)
                </strong>
              </>
            )}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {activeCategory === 'niggunim' && (
            <a
              href="https://www.chabad.org/multimedia/music_cdo/jewish/Chabad-Melodies.htm"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-sage btn-sm"
              title="ספריית ניגוני חב״ד אינסטרומנטליים בחינם וללא פרסומות"
            >
              <ExternalLinkIcon size={15} />
              ניגוני חב״ד אינסטרומנטליים (Chabad.org)
            </a>
          )}
          {youtubeIds.length > 0 && (
            <a
              href={playlistUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary btn-sm"
              title="פותח את הקטעים מיוטיוב כפלייליסט באפליקציית YouTube"
            >
              <ExternalLinkIcon size={15} />
              פתח קטגוריה ביוטיוב
            </a>
          )}
        </div>
      </div>

      {/* Search + Filters */}
      <div className="toolbar-row">
        <div className="search-input-wrap">
          <span className="search-icon">
            <SearchIcon size={16} />
          </span>
          <input
            type="search"
            className="search-input"
            placeholder="חיפוש שיר, מלחין או כלי..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="חיפוש בספריית המוזיקה"
          />
        </div>

        <div className="filter-pills" role="group" aria-label="סינון סוג ביצוע">
          <button
            type="button"
            className={`filter-btn ${adFreeOnly ? 'is-active' : ''}`}
            aria-pressed={adFreeOnly}
            onClick={() => setAdFreeOnly((v) => !v)}
            title="סינון משתלב עם כל קטגוריה, חיפוש וסינון אינסטרומנטלי/מילים"
          >
            ללא פרסומות בלבד ({adFreeCountInCurrentScope})
          </button>
          <button
            type="button"
            className={`filter-btn ${vocalFilter === 'all' ? 'is-active' : ''}`}
            onClick={() => setVocalFilter('all')}
          >
            הכל
          </button>
          <button
            type="button"
            className={`filter-btn ${vocalFilter === 'instrumental' ? 'is-active' : ''}`}
            onClick={() => setVocalFilter('instrumental')}
          >
            אינסטרומנטלי בלבד
          </button>
          <button
            type="button"
            className={`filter-btn ${vocalFilter === 'vocal' ? 'is-active' : ''}`}
            onClick={() => setVocalFilter('vocal')}
          >
            עם מילים
          </button>
        </div>
      </div>

      {/* Utility Actions */}
      <div className="utility-actions">
        <button
          type="button"
          className={`btn btn-sm ${showImportPanel ? 'btn-sage' : 'btn-subtle'}`}
          onClick={() => {
            setShowImportPanel((v) => !v);
            setShowAddForm(false);
          }}
          aria-expanded={showImportPanel}
        >
          <UploadIcon size={15} />
          ייבא קבצי שמע מהטלפון
        </button>

        <button
          type="button"
          className="btn btn-sm btn-subtle"
          onClick={() => {
            setShowAddForm((v) => !v);
            setShowImportPanel(false);
          }}
          aria-expanded={showAddForm}
        >
          <PlusIcon size={15} />
          הוסף קישור מיוטיוב
        </button>

        <button
          type="button"
          className={`btn btn-sm ${showAdFreeGuide ? 'btn-sage' : 'btn-subtle'}`}
          onClick={() => setShowAdFreeGuide((v) => !v)}
          aria-expanded={showAdFreeGuide}
        >
          <InfoIcon size={15} />
          איך בלי פרסומות?
        </button>

        <button type="button" className="btn btn-sm btn-subtle" onClick={onShareSync}>
          <ShareIcon size={15} />
          שתף רשימה
        </button>

        {hiddenIds.length > 0 && (
          <button type="button" className="btn btn-sm btn-subtle" onClick={onRestoreHidden}>
            שחזר מוסתרים ({hiddenIds.length})
          </button>
        )}
      </div>

      {/* Concise Ad-Free Guide */}
      {showAdFreeGuide && (
        <div className="adfree-guide-card">
          <div className="adfree-guide-title">דרכים לנגן בלי פרסומות בחדר הלידה</div>
          <ol className="adfree-guide-list">
            <li>
              הקטעים המסומנים <strong>״ללא פרסומות״</strong> ({adFreeTotalCount} יצירות קלאסיות, ניגוני כליזמר, גיטרה ופסנתר חופשיים + קבצים שייבאתם מהטלפון)
              מנגנים כאן ישירות בלי פרסומות ועם שליטה ממסך הנעילה.
            </li>
            <li>
              לשירי עקיבא, יובל דיין, ישי ריבו ושינפלד בלי פרסומות ובחינם: פתחו את הקישור של האתר בדפדפן{' '}
              <strong>Brave</strong> (והפעילו <em>Background Play</em> בהגדרות) — או ייבאו קבצי MP3 שיש לכם במכשיר דרך כפתור הייבוא למעלה.
            </li>
            <li>
              אפשרות נוספת לקראת הלידה: חודש ניסיון חינם של <strong>YouTube Premium</strong> (ולבטל אחרי הלידה), ואז גם כפתור ״פתח קטגוריה ביוטיוב״ מנגן ברצף עם מסך כבוי וללא פרסומות.
            </li>
            <li>
              ספריית ניגונים יהודיים חינמית נוספת ללא פרסומות:{' '}
              <a
                href="https://www.chabad.org/multimedia/music_cdo/jewish/Chabad-Melodies.htm"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: 'var(--sage)', fontWeight: 600 }}
              >
                Chabad.org — ניגוני חב״ד
              </a>{' '}
              (מומלצים האלבומים האינסטרומנטליים <em>My First Niggunim</em> בצ׳לו, נבל, חליל וקלרינט ו-<em>Soul Whispers</em> בפסנתר סולו).
            </li>
          </ol>
        </div>
      )}

      {/* Local Private Audio Importer */}
      {showImportPanel && (
        <div className="custom-form">
          <div style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)', lineHeight: 1.5 }}>
            בחרו קובצי <code>MP3 / M4A / WAV</code> מהטלפון. הקבצים נשמרים באופן פרטי במכשיר בלבד (לא מועלים לשום שרת), ומתנגנים <strong>ללא פרסומות וללא אינטרנט</strong>.
          </div>

          <div className="form-grid">
            <label className="field-label">
              לאיזו קטגוריה להוסיף
              <select
                className="field-input"
                value={importCategory}
                onChange={(e) => setImportCategory(e.target.value as CategoryId)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.shortLabel}
                  </option>
                ))}
              </select>
            </label>

            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                fontSize: '0.86rem',
                alignSelf: 'end',
                minHeight: 38
              }}
            >
              <input
                type="checkbox"
                checked={importInstrumental}
                onChange={(e) => setImportInstrumental(e.target.checked)}
              />
              אינסטרומנטלי (ללא מילים)
            </label>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            multiple
            onChange={(e) => void handleFilesSelected(e)}
            style={{ display: 'none' }}
          />

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              type="button"
              className="btn btn-sage btn-sm"
              onClick={() => fileInputRef.current?.click()}
            >
              <UploadIcon size={15} />
              בחרו קובצי שמע מהמכשיר
            </button>
            <button
              type="button"
              className="btn btn-subtle btn-sm"
              onClick={() => setShowImportPanel(false)}
            >
              סגור
            </button>
          </div>

          {importStatus && <div className="form-error" style={{ color: 'var(--sage)' }}>{importStatus}</div>}
        </div>
      )}

      {/* Add Custom YouTube Link Form */}
      {showAddForm && (
        <form className="custom-form" onSubmit={handleSubmitCustom}>
          <div className="form-grid">
            <label className="field-label">
              קישור YouTube
              <input
                type="url"
                className="field-input"
                placeholder="https://www.youtube.com/watch?v=..."
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                dir="ltr"
              />
            </label>
            <label className="field-label">
              שם השיר או הנעימה
              <input
                type="text"
                className="field-input"
                placeholder="לדוגמה: ניגון בוקר"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
              />
            </label>
            <label className="field-label">
              אמן / מבצע (רשות)
              <input
                type="text"
                className="field-input"
                placeholder="לדוגמה: פסנתר סולו"
                value={newArtist}
                onChange={(e) => setNewArtist(e.target.value)}
              />
            </label>
            <label className="field-label">
              קטגוריה
              <select
                className="field-input"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as CategoryId)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.shortLabel}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.86rem' }}>
            <input
              type="checkbox"
              checked={newInstrumental}
              onChange={(e) => setNewInstrumental(e.target.checked)}
            />
            אינסטרומנטלי (ללא מילים)
          </label>

          {formError && <div className="form-error">{formError}</div>}

          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" className="btn btn-primary btn-sm">
              שמור לספרייה
            </button>
            <button
              type="button"
              className="btn btn-subtle btn-sm"
              onClick={() => setShowAddForm(false)}
            >
              ביטול
            </button>
          </div>
        </form>
      )}

      {/* Tracks List */}
      {filteredTracks.length === 0 ? (
        <div className="empty-state">
          {adFreeOnly
            ? 'אין קטעים ללא פרסומות שמתאימים לשילוב הסינונים הנוכחי. אפשר לעבור ל״כל הקטגוריות״ או לכבות את סינון ״ללא פרסומות בלבד״.'
            : activeCategory === 'favorites'
              ? 'עדיין לא נבחרו מועדפים תחת המסננים הנוכחיים. לחצו על הלב ליד כל קטע כדי לשמור אותו כאן.'
              : 'לא נמצאו קטעים תואמים לחיפוש או למסנן שנבחר.'}
        </div>
      ) : (
        <div className="track-list">
          {filteredTracks.map((track) => {
            const isCurrent = currentTrack?.id === track.id;
            const isFav = favSet.has(track.id);
            const isLocal = Boolean(track.localBlobKey);
            const isAdFreeStream = Boolean(track.audioUrl) && !isLocal;

            return (
              <article
                key={track.id}
                className={`track-row ${isCurrent ? 'is-playing' : ''}`}
              >
                <button
                  type="button"
                  className="track-play-btn"
                  onClick={() => onPlayTrack(track, filteredTracks)}
                  aria-label={isCurrent && isPlaying ? `השהה ${track.title}` : `נגן ${track.title}`}
                >
                  {isCurrent && isPlaying ? <PauseIcon size={17} /> : <PlayIcon size={17} />}
                </button>

                <div className="track-main">
                  <div className="track-title-row">
                    <button
                      type="button"
                      className="track-title"
                      onClick={() => onPlayTrack(track, filteredTracks)}
                    >
                      {track.title}
                    </button>
                    <span className="track-duration tabular">{track.duration}</span>
                  </div>

                  <div className="track-meta">
                    <span>{track.artist}</span>
                    {isLocal && <span className="badge badge-inst">מהמכשיר · אופליין</span>}
                    {isAdFreeStream && <span className="badge badge-inst">ללא פרסומות</span>}
                    <span className={`badge ${track.isInstrumental ? 'badge-pick' : 'badge-vocal'}`}>
                      {track.isInstrumental ? 'ללא מילים' : 'עם מילים'}
                    </span>
                    {track.highlight && <span className="badge badge-pick">מומלץ</span>}
                  </div>

                  <p className="track-note">
                    {track.musicalNote}
                    {track.audioSourceNote ? ` · ${track.audioSourceNote}` : ''}
                  </p>
                </div>

                <div className="track-actions">
                  <button
                    type="button"
                    className={`icon-btn ${isFav ? 'is-fav' : ''}`}
                    onClick={() => onToggleFavorite(track.id)}
                    aria-label={isFav ? 'הסר ממועדפים' : 'הוסף למועדפים'}
                    title={isFav ? 'הסר ממועדפים' : 'הוסף למועדפים'}
                  >
                    <HeartIcon size={17} filled={isFav} />
                  </button>

                  {track.videoId && (
                    <a
                      href={`https://www.youtube.com/watch?v=${track.videoId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="icon-btn"
                      aria-label="פתח ביוטיוב"
                      title="פתח ביוטיוב"
                    >
                      <ExternalLinkIcon size={16} />
                    </a>
                  )}

                  {isLocal ? (
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => onDeleteLocalTrack(track)}
                      aria-label="מחק קובץ מהמכשיר"
                      title="מחק קובץ מהמכשיר"
                    >
                      <TrashIcon size={16} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => onHideTrack(track.id)}
                      aria-label="הסתר קטע מהרשימה"
                      title="הסתר קטע מהרשימה"
                    >
                      <EyeOffIcon size={16} />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
