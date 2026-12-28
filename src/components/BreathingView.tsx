import React, { useEffect, useRef, useState } from 'react';
import { soundscape, type SoundscapeMode } from '../utils/audioEngine';
import { PauseIcon, PlayIcon, VolumeIcon } from './Icons';

interface BreathPreset {
  id: string;
  label: string;
  pattern: string;
  subtitle: string;
  inhale: number;
  hold: number;
  exhale: number;
}

const PRESETS: BreathPreset[] = [
  { id: 'labor', label: 'נשימה לציר', pattern: '4-6', subtitle: 'הארכת נשיפה להרפיה', inhale: 4, hold: 0, exhale: 6 },
  { id: 'deep', label: 'הרפיה', pattern: '4-7-8', subtitle: 'למנוחה בין צירים', inhale: 4, hold: 7, exhale: 8 },
  { id: 'balance', label: 'איזון', pattern: '5-5', subtitle: 'קצב רגוע ואחיד', inhale: 5, hold: 0, exhale: 5 }
];

type PhaseKey = 'inhale' | 'hold' | 'exhale';

const PHASE_LABELS: Record<PhaseKey, string> = {
  inhale: 'שאיפה',
  hold: 'החזקה',
  exhale: 'נשיפה'
};

export const BreathingView: React.FC = () => {
  const [presetId, setPresetId] = useState<string>('labor');
  const [running, setRunning] = useState(false);
  const [chimeEnabled, setChimeEnabled] = useState(true);
  const [phase, setPhase] = useState<PhaseKey>('inhale');
  const [secondsLeft, setSecondsLeft] = useState(4);

  const [activeSound, setActiveSound] = useState<SoundscapeMode | null>(() => soundscape.getActiveMode());
  const [volume, setVolume] = useState(0.45);

  const preset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];
  const chimeRef = useRef(chimeEnabled);
  useEffect(() => {
    chimeRef.current = chimeEnabled;
  }, [chimeEnabled]);

  useEffect(() => {
    if (!running) {
      setPhase('inhale');
      setSecondsLeft(preset.inhale);
      return;
    }

    let currentPhase: PhaseKey = 'inhale';
    let remaining = preset.inhale;
    setPhase(currentPhase);
    setSecondsLeft(remaining);
    if (chimeRef.current) soundscape.playSoftChime('inhale');

    const intervalId = window.setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        if (currentPhase === 'inhale') {
          if (preset.hold > 0) {
            currentPhase = 'hold';
            remaining = preset.hold;
          } else {
            currentPhase = 'exhale';
            remaining = preset.exhale;
          }
        } else if (currentPhase === 'hold') {
          currentPhase = 'exhale';
          remaining = preset.exhale;
        } else {
          currentPhase = 'inhale';
          remaining = preset.inhale;
        }
        if (chimeRef.current) soundscape.playSoftChime(currentPhase);
      }
      setPhase(currentPhase);
      setSecondsLeft(remaining);
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [running, preset]);

  const phaseDuration =
    phase === 'inhale' ? preset.inhale : phase === 'hold' ? preset.hold : preset.exhale;
  const ringScale = !running ? 0.92 : phase === 'exhale' ? 0.78 : 1.38;

  const handleToggleSound = (mode: SoundscapeMode) => {
    if (activeSound === mode) {
      soundscape.stop();
      setActiveSound(null);
    } else {
      soundscape.start(mode, volume);
      setActiveSound(mode);
    }
  };

  const handleVolumeChange = (val: number) => {
    setVolume(val);
    soundscape.setVolume(val);
  };

  return (
    <div className="breathing-stack">
      <section className="panel-card" aria-label="מכוון נשימה">
        <h2 className="panel-heading">מכוון נשימה רגוע</h2>
        <p className="panel-subtext">
          עקבו אחרי התנועה השקטה של המעגל. אין צורך באינטרנט — הכלי זמין גם במצב טיסה.
        </p>

        <div className="preset-row" role="group" aria-label="תבניות נשימה">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`preset-btn ${presetId === p.id ? 'is-active' : ''}`}
              onClick={() => {
                setRunning(false);
                setPresetId(p.id);
              }}
            >
              <span>{p.label}</span>
              <span className="preset-pattern">{p.pattern}</span>
            </button>
          ))}
        </div>

        <div className="pacer-stage">
          <div className="pacer-ring-outer" aria-live="polite">
            <div
              className="pacer-ring-inner"
              style={{
                transform: `scale(${ringScale})`,
                transitionDuration: `${running ? Math.max(0.8, phaseDuration) : 0.45}s`
              }}
            >
              <span className="pacer-phase-label">{running ? PHASE_LABELS[phase] : 'מוכנים'}</span>
              <span className="pacer-count tabular">{secondsLeft}</span>
            </div>
          </div>

          <div style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
            {preset.subtitle}
          </div>

          <div className="pacer-controls">
            <button
              type="button"
              className={`btn ${running ? 'btn-primary' : 'btn-sage'}`}
              onClick={() => setRunning((v) => !v)}
            >
              {running ? <PauseIcon size={16} /> : <PlayIcon size={16} />}
              {running ? 'עצור' : 'התחל נשימה'}
            </button>

            <button
              type="button"
              className={`btn btn-sm ${chimeEnabled ? 'btn-subtle' : ''}`}
              onClick={() => setChimeEnabled((v) => !v)}
              aria-pressed={chimeEnabled}
            >
              <VolumeIcon size={15} />
              {chimeEnabled ? 'צליל מעבר פעיל' : 'ללא צליל מעבר'}
            </button>
          </div>
        </div>
      </section>

      <section className="panel-card" aria-label="צלילי רקע ללא אינטרנט">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 6 }}>
          <h2 className="panel-heading" style={{ margin: 0 }}>צלילי רקע אקוסטיים</h2>
          <span className="badge badge-inst">עובד ללא אינטרנט</span>
        </div>
        <p className="panel-subtext">
          גיבוי מיידי אם אין קליטה בחדר הלידה. הצלילים מופקים ישירות במכשיר ללא הורדה.
        </p>

        <div className="soundscape-grid">
          <button
            type="button"
            className={`sound-btn ${activeSound === 'drone' ? 'is-active' : ''}`}
            onClick={() => handleToggleSound('drone')}
            aria-pressed={activeSound === 'drone'}
          >
            <span>רעידת צ׳לו</span>
            <span style={{ fontSize: '0.72rem', opacity: 0.85 }}>קווינטה ברה מז׳ור</span>
          </button>

          <button
            type="button"
            className={`sound-btn ${activeSound === 'rain' ? 'is-active' : ''}`}
            onClick={() => handleToggleSound('rain')}
            aria-pressed={activeSound === 'rain'}
          >
            <span>גשם שקט</span>
            <span style={{ fontSize: '0.72rem', opacity: 0.85 }}>רעש ורוד מסונן</span>
          </button>

          <button
            type="button"
            className={`sound-btn ${activeSound === 'waves' ? 'is-active' : ''}`}
            onClick={() => handleToggleSound('waves')}
            aria-pressed={activeSound === 'waves'}
          >
            <span>גלי ים</span>
            <span style={{ fontSize: '0.72rem', opacity: 0.85 }}>קצב נשימה איטי</span>
          </button>
        </div>

        <div className="volume-row">
          <VolumeIcon size={16} />
          <label htmlFor="soundscape-vol">עוצמה</label>
          <input
            id="soundscape-vol"
            type="range"
            min={0.05}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => handleVolumeChange(Number(e.target.value))}
            className="volume-slider"
          />
          <span className="tabular">{Math.round(volume * 100)}%</span>
        </div>

        {activeSound && (
          <div style={{ marginTop: 12 }}>
            <button
              type="button"
              className="btn btn-sm btn-subtle"
              onClick={() => {
                soundscape.stop();
                setActiveSound(null);
              }}
            >
              כבה צליל רקע
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
