import React, { useEffect, useMemo, useState } from 'react';
import {
  formatDuration,
  formatIntervalHebrew,
  type ContractionEntry
} from '../utils/storage';
import { TrashIcon } from './Icons';

interface ContractionTimerViewProps {
  entries: ContractionEntry[];
  onAddEntry: (entry: ContractionEntry) => void;
  onDeleteEntry: (id: string) => void;
  onClearAll: () => void;
}

export const ContractionTimerView: React.FC<ContractionTimerViewProps> = ({
  entries,
  onAddEntry,
  onDeleteEntry,
  onClearAll
}) => {
  const [activeStart, setActiveStart] = useState<number | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    if (activeStart === null) {
      setElapsedSec(0);
      return;
    }
    const tick = () => setElapsedSec(Math.floor((Date.now() - activeStart) / 1000));
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [activeStart]);

  const handleToggle = () => {
    if (activeStart === null) {
      setActiveStart(Date.now());
    } else {
      const end = Date.now();
      const durationSec = Math.max(1, Math.round((end - activeStart) / 1000));
      onAddEntry({
        id: `c-${end}`,
        startTime: activeStart,
        endTime: end,
        durationSec
      });
      setActiveStart(null);
    }
  };

  const stats = useMemo(() => {
    const lastFive = entries.slice(0, 5);
    const avgDuration =
      lastFive.length > 0
        ? Math.round(lastFive.reduce((sum, e) => sum + e.durationSec, 0) / lastFive.length)
        : 0;

    const intervals: number[] = [];
    for (let i = 0; i < Math.min(entries.length - 1, 5); i++) {
      const diff = (entries[i].startTime - entries[i + 1].startTime) / 1000;
      if (diff > 0 && diff < 7200) intervals.push(diff);
    }
    const avgInterval =
      intervals.length > 0
        ? Math.round(intervals.reduce((sum, v) => sum + v, 0) / intervals.length)
        : 0;

    const oneHourAgo = Date.now() - 3600 * 1000;
    const lastHourCount = entries.filter((e) => e.startTime >= oneHourAgo).length;

    return { avgDuration, avgInterval, lastHourCount };
  }, [entries]);

  const formatTime = (ts: number) =>
    new Date(ts).toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="timer-stack">
      <section className="panel-card" aria-label="מודד צירים">
        <h2 className="panel-heading">מודד צירים</h2>
        <p className="panel-subtext">
          לחיצה אחת בתחילת ציר ולחיצה נוספת בסיומו. הנתונים נשמרים מקומית במכשיר בלבד.
        </p>

        <div className="timer-hero">
          <div className="timer-readout tabular">{formatDuration(elapsedSec)}</div>
          <button
            type="button"
            className={`timer-trigger ${activeStart !== null ? 'is-running' : ''}`}
            onClick={handleToggle}
          >
            {activeStart !== null ? 'הציר הסתיים' : 'התחיל ציר'}
          </button>
        </div>

        <div className="metrics-grid" style={{ marginTop: 14 }}>
          <div className="metric-box">
            <div className="metric-val tabular">
              {stats.avgDuration > 0 ? `${stats.avgDuration} שנ׳` : '—'}
            </div>
            <div className="metric-label">משך ממוצע (5 אחרונים)</div>
          </div>

          <div className="metric-box">
            <div className="metric-val tabular">
              {stats.avgInterval > 0 ? formatIntervalHebrew(stats.avgInterval) : '—'}
            </div>
            <div className="metric-label">מרווח ממוצע</div>
          </div>

          <div className="metric-box">
            <div className="metric-val tabular">{stats.lastHourCount}</div>
            <div className="metric-label">בשעה האחרונה</div>
          </div>
        </div>
      </section>

      <section className="panel-card" aria-label="היסטוריית צירים">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <h3 className="panel-heading" style={{ fontSize: '1.1rem', margin: 0 }}>
            רישום קודם ({entries.length})
          </h3>
          {entries.length > 0 && (
            <button type="button" className="btn btn-sm btn-subtle" onClick={onClearAll}>
              נקה רשימה
            </button>
          )}
        </div>

        {entries.length === 0 ? (
          <div className="empty-state" style={{ padding: '20px 14px' }}>
            עדיין לא נרשמו צירים.
          </div>
        ) : (
          <div className="history-list">
            <div className="history-row history-head">
              <span>שעה</span>
              <span>משך</span>
              <span>מרווח</span>
              <span aria-hidden="true" />
            </div>
            {entries.map((entry, idx) => {
              const prev = entries[idx + 1];
              const gapSec = prev ? Math.max(0, Math.round((entry.startTime - prev.startTime) / 1000)) : 0;
              return (
                <div key={entry.id} className="history-row tabular">
                  <span>{formatTime(entry.startTime)}</span>
                  <span>{formatDuration(entry.durationSec)}</span>
                  <span>{prev ? formatIntervalHebrew(gapSec) : 'ראשון'}</span>
                  <button
                    type="button"
                    className="icon-btn"
                    style={{ width: 30, height: 30 }}
                    onClick={() => onDeleteEntry(entry.id)}
                    aria-label="מחק רשומה"
                  >
                    <TrashIcon size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
