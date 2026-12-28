import React, { useState } from 'react';
import { TEHILLIM_CHAPTERS } from '../data/tehillim';
import { PlusIcon, TrashIcon } from './Icons';

interface TehillimViewProps {
  notes: string[];
  onAddNote: (note: string) => void;
  onDeleteNote: (index: number) => void;
}

export const TehillimView: React.FC<TehillimViewProps> = ({
  notes,
  onAddNote,
  onDeleteNote
}) => {
  const [chapterId, setChapterId] = useState(TEHILLIM_CHAPTERS[0].id);
  const [fontSize, setFontSize] = useState(1.22);
  const [newNote, setNewNote] = useState('');
  const [showNotes, setShowNotes] = useState(true);

  const chapter = TEHILLIM_CHAPTERS.find((c) => c.id === chapterId) ?? TEHILLIM_CHAPTERS[0];

  const handleSubmitNote = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newNote.trim();
    if (!cleaned) return;
    onAddNote(cleaned);
    setNewNote('');
  };

  return (
    <div className="tehillim-stack">
      <section className="panel-card" aria-label="פרקי תהילים">
        <div className="tehillim-tabs" role="tablist" aria-label="בחירת מזמור" style={{ marginBottom: 14 }}>
          {TEHILLIM_CHAPTERS.map((ch) => (
            <button
              key={ch.id}
              type="button"
              role="tab"
              aria-selected={ch.id === chapterId}
              className={`cat-pill ${ch.id === chapterId ? 'is-active' : ''}`}
              onClick={() => setChapterId(ch.id)}
            >
              {ch.title}
            </button>
          ))}
        </div>

        <div className="tehillim-controls">
          <div>
            <h2 className="panel-heading" style={{ margin: 0 }}>{chapter.title} — {chapter.subtitle}</h2>
            <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
              {chapter.openingPhrase}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
            <button
              type="button"
              className="btn btn-sm btn-subtle"
              onClick={() => setFontSize((s) => Math.max(0.95, Number((s - 0.1).toFixed(2))))}
              aria-label="הקטן גופן"
            >
              א-
            </button>
            <button
              type="button"
              className="btn btn-sm btn-subtle"
              onClick={() => setFontSize((s) => Math.min(1.65, Number((s + 0.1).toFixed(2))))}
              aria-label="הגדל גופן"
            >
              א+
            </button>
          </div>
        </div>

        <div className="tehillim-text" style={{ fontSize: `${fontSize}rem` }}>
          {chapter.verses.map((verse, idx) => (
            <p key={idx} className="tehillim-verse">
              {verse}
            </p>
          ))}
        </div>
      </section>

      <section className="panel-card" aria-label="פתקים ורשימת הכנה לחדר הלידה">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: showNotes ? 10 : 0 }}>
          <h3 className="panel-heading" style={{ fontSize: '1.15rem', margin: 0 }}>
            תזכורות לחדר הלידה ({notes.length})
          </h3>
          <button
            type="button"
            className="btn btn-sm btn-subtle"
            onClick={() => setShowNotes((v) => !v)}
          >
            {showNotes ? 'הסתר' : 'הצג'}
          </button>
        </div>

        {showNotes && (
          <>
            <ul className="note-list">
              {notes.map((note, idx) => (
                <li key={`${idx}-${note}`} className="note-item">
                  <span>{note}</span>
                  <button
                    type="button"
                    className="icon-btn"
                    style={{ width: 30, height: 30 }}
                    onClick={() => onDeleteNote(idx)}
                    aria-label="מחק תזכורת"
                  >
                    <TrashIcon size={14} />
                  </button>
                </li>
              ))}
            </ul>

            <form className="note-add-row" onSubmit={handleSubmitNote}>
              <input
                type="text"
                className="field-input"
                style={{ flex: 1 }}
                placeholder="הוספת תזכורת או בקשה..."
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                aria-label="טקסט תזכורת חדשה"
              />
              <button type="submit" className="btn btn-sm btn-sage">
                <PlusIcon size={15} />
                הוסף
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  );
};
