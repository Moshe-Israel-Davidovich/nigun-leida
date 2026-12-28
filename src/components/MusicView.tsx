import React, { useMemo, useState } from 'react';
import {
  buildYouTubePlaylistUrl,
  CATEGORIES,
  type CategoryId,
  type Track
} from '../data/tracks';
import { extractYouTubeId } from '../utils/storage';
import {
  ExternalLinkIcon,
  EyeOffIcon,
  HeartIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  SearchIcon,
  ShareIcon
} from './Icons';

export type ActiveCategory = CategoryId | 'favorites';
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
  onShareSync: () => void;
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
  onShareSync
}) => {
  const [search, setSearch] = useState('');
  const [vocalFilter, setVocalFilter] = useState<VocalFilter>('all');
  const [showAddForm, setShowAddForm] = useState(false);

  const [newUrl, setNewUrl] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newArtist, setNewArtist] = useState('');
  const [newCategory, setNewCategory] = useState<CategoryId>('personal');
  const [newInstrumental, setNewInstrumental] = useState(true);
  const [formError, setFormError] = useState('');

  const favSet = useMemo(() => new Set(favorites), [favorites]);
  const hiddenSet = useMemo(() => new Set(hiddenIds), [hiddenIds]);

  const visibleTracks = useMemo(
    () => tracks.filter((t) => !hiddenSet.has(t.id)),
    [tracks, hiddenSet]
  );

  const filteredTracks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return visibleTracks.filter((t) => {
      if (activeCategory === 'favorites') {
        if (!favSet.has(t.id)) return false;
      } else if (t.categoryId !== activeCategory) {
        return false;
      }
      if (vocalFilter === 'instrumental' && !t.isInstrumental) return false;
      if (vocalFilter === 'vocal' && t.isInstrumental) return false;
      if (q) {
        const hay = `${t.title} ${t.artist} ${t.musicalNote}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [visibleTracks, activeCategory, favSet, vocalFilter, search]);

  const activeCategoryMeta =
    activeCategory === 'favorites'
      ? {
          label: 'המועדפים שלי',
          description: 'הבחירות ששמרתם לחדר הלידה — זמינות לפתיחה מהירה או לשיתוף בין הטלפונים.'
        }
      : CATEGORIES.find((c) => c.id === activeCategory)!;

  const playlistUrl = buildYouTubePlaylistUrl(filteredTracks.map((t) => t.videoId));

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
            ({visibleTracks.filter((t) => favSet.has(t.id)).length})
          </span>
        </button>

        {CATEGORIES.map((cat) => {
          const count = visibleTracks.filter((t) => t.categoryId === cat.id).length;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat.id}
              className={`cat-pill ${activeCategory === cat.id ? 'is-active' : ''}`}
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
          <p className="category-intro-desc">{activeCategoryMeta.description}</p>
        </div>

        {filteredTracks.length > 0 && (
          <a
            href={playlistUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary btn-sm"
            title="פותח את כל הקטגוריה כפלייליסט באפליקציית YouTube (נוח למסך כבוי או רמקול בלוטות׳)"
          >
            <ExternalLinkIcon size={15} />
            פתח קטגוריה ביוטיוב
          </a>
        )}
      </div>

      {/* Search + Vocal Filter */}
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

      {/* Add Custom Link / Share / Restore Hidden */}
      <div className="utility-actions">
        <button
          type="button"
          className="btn btn-sm btn-subtle"
          onClick={() => setShowAddForm((v) => !v)}
          aria-expanded={showAddForm}
        >
          <PlusIcon size={15} />
          הוסף קישור מיוטיוב
        </button>

        <button type="button" className="btn btn-sm btn-subtle" onClick={onShareSync}>
          <ShareIcon size={15} />
          שתף רשימה עם בן הזוג
        </button>

        {hiddenIds.length > 0 && (
          <button type="button" className="btn btn-sm btn-subtle" onClick={onRestoreHidden}>
            שחזר שירים מוסתרים ({hiddenIds.length})
          </button>
        )}
      </div>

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
          {activeCategory === 'favorites'
            ? 'עדיין לא נבחרו מועדפים תחת המסננים הנוכחיים. לחצו על הלב ליד כל קטע כדי לשמור אותו כאן.'
            : 'לא נמצאו קטעים תואמים לחיפוש או למסנן שנבחר.'}
        </div>
      ) : (
        <div className="track-list">
          {filteredTracks.map((track) => {
            const isCurrent = currentTrack?.id === track.id;
            const isFav = favSet.has(track.id);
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
                    <span className={`badge ${track.isInstrumental ? 'badge-inst' : 'badge-vocal'}`}>
                      {track.isInstrumental ? 'ללא מילים' : 'עם מילים'}
                    </span>
                    {track.highlight && <span className="badge badge-pick">מומלץ</span>}
                  </div>

                  <p className="track-note">{track.musicalNote}</p>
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

                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => onHideTrack(track.id)}
                    aria-label="הסתר קטע מהרשימה"
                    title="הסתר קטע מהרשימה"
                  >
                    <EyeOffIcon size={16} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
