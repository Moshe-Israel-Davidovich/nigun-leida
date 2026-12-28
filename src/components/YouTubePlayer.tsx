import React, { useEffect, useRef, useState } from 'react';
import type { Track } from '../data/tracks';
import { formatDuration } from '../utils/storage';
import {
  ClockIcon,
  ExternalLinkIcon,
  PauseIcon,
  PlayIcon,
  RepeatIcon,
  SkipNextIcon,
  SkipPrevIcon,
  VideoIcon
} from './Icons';

interface YTPlayerInstance {
  loadVideoById: (id: string) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  destroy: () => void;
}

interface YTGlobal {
  Player: new (
    el: HTMLElement | string,
    options: {
      videoId?: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: () => void;
        onStateChange?: (e: { data: number }) => void;
        onError?: () => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
  };
}

declare global {
  interface Window {
    YT?: YTGlobal;
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface YouTubePlayerProps {
  currentTrack: Track | null;
  isPlaying: boolean;
  onPlayStateChange: (playing: boolean) => void;
  onNext: () => void;
  onPrev: () => void;
  loopEnabled: boolean;
  onToggleLoop: () => void;
  playTrigger: number;
}

let apiLoadingPromise: Promise<void> | null = null;

function loadYouTubeApi(): Promise<void> {
  if (window.YT && window.YT.Player) return Promise.resolve();
  if (apiLoadingPromise) return apiLoadingPromise;

  apiLoadingPromise = new Promise<void>((resolve) => {
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prevReady?.();
      resolve();
    };
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    document.head.appendChild(script);
  });

  return apiLoadingPromise;
}

export const YouTubePlayer: React.FC<YouTubePlayerProps> = ({
  currentTrack,
  isPlaying,
  onPlayStateChange,
  onNext,
  onPrev,
  loopEnabled,
  onToggleLoop,
  playTrigger
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const readyRef = useRef(false);
  const [expanded, setExpanded] = useState(false);
  const [error, setError] = useState(false);
  const [sleepMinutes, setSleepMinutes] = useState<number>(0);
  const [sleepRemainingSec, setSleepRemainingSec] = useState<number>(0);

  const onNextRef = useRef(onNext);
  const loopRef = useRef(loopEnabled);
  const onPlayStateChangeRef = useRef(onPlayStateChange);

  useEffect(() => {
    onNextRef.current = onNext;
  }, [onNext]);

  useEffect(() => {
    loopRef.current = loopEnabled;
  }, [loopEnabled]);

  useEffect(() => {
    onPlayStateChangeRef.current = onPlayStateChange;
  }, [onPlayStateChange]);

  // Mount YouTube IFrame API when a track is first selected
  useEffect(() => {
    if (!currentTrack) return;
    let cancelled = false;
    setError(false);

    void loadYouTubeApi().then(() => {
      if (cancelled || !hostRef.current || !window.YT) return;

      if (!playerRef.current) {
        const inner = document.createElement('div');
        hostRef.current.innerHTML = '';
        hostRef.current.appendChild(inner);

        playerRef.current = new window.YT.Player(inner, {
          videoId: currentTrack.videoId,
          playerVars: {
            autoplay: 1,
            playsinline: 1,
            rel: 0,
            modestbranding: 1,
            hl: 'he'
          },
          events: {
            onReady: () => {
              readyRef.current = true;
              if (!cancelled) {
                playerRef.current?.playVideo();
              }
            },
            onStateChange: (event) => {
              if (event.data === 1) {
                setError(false);
                onPlayStateChangeRef.current(true);
              } else if (event.data === 2) {
                onPlayStateChangeRef.current(false);
              } else if (event.data === 0) {
                if (loopRef.current) {
                  playerRef.current?.playVideo();
                } else {
                  onNextRef.current();
                }
              }
            },
            onError: () => {
              setError(true);
              onPlayStateChangeRef.current(false);
            }
          }
        });
      } else if (readyRef.current) {
        playerRef.current.loadVideoById(currentTrack.videoId);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [currentTrack?.videoId, playTrigger]);

  // Sleep timer countdown
  useEffect(() => {
    if (sleepMinutes === 0) {
      setSleepRemainingSec(0);
      return;
    }
    setSleepRemainingSec(sleepMinutes * 60);
    const id = window.setInterval(() => {
      setSleepRemainingSec((prev) => {
        if (prev <= 1) {
          playerRef.current?.pauseVideo();
          onPlayStateChangeRef.current(false);
          setSleepMinutes(0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [sleepMinutes]);

  const handleTogglePlay = () => {
    if (!currentTrack || !playerRef.current || !readyRef.current) return;
    if (isPlaying) {
      playerRef.current.pauseVideo();
      onPlayStateChange(false);
    } else {
      playerRef.current.playVideo();
      onPlayStateChange(true);
    }
  };

  if (!currentTrack) {
    return null;
  }

  const youtubeUrl = `https://www.youtube.com/watch?v=${currentTrack.videoId}`;

  return (
    <aside className="player-dock" aria-label="נגן מוזיקה">
      <div className="player-dock-inner">
        <div className={expanded ? 'yt-stage-wrapper' : 'yt-stage-wrapper is-collapsed'}>
          <div ref={hostRef} />
        </div>

        {error && (
          <div className="player-error-strip">
            <span>לא ניתן לנגן כאן את הסרטון (ייתכן שמחייב פתיחה באפליקציה או שאין קליטה).</span>
            <a
              href={youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-sm btn-primary"
            >
              <ExternalLinkIcon size={14} />
              פתח ביוטיוב
            </a>
          </div>
        )}

        <div className="player-bar">
          <div className="player-info">
            <div className="player-title">{currentTrack.title}</div>
            <div className="player-artist">{currentTrack.artist}</div>
          </div>

          <div className="player-controls">
            <button
              type="button"
              className="icon-btn"
              onClick={onPrev}
              aria-label="הקודם"
              title="הקודם"
            >
              <SkipPrevIcon size={19} />
            </button>

            <button
              type="button"
              className="player-main-btn"
              onClick={handleTogglePlay}
              aria-label={isPlaying ? 'השהה' : 'נגן'}
              title={isPlaying ? 'השהה' : 'נגן'}
            >
              {isPlaying ? <PauseIcon size={19} /> : <PlayIcon size={19} />}
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={onNext}
              aria-label="הבא"
              title="הבא"
            >
              <SkipNextIcon size={19} />
            </button>
          </div>
        </div>

        <div className="player-extras">
          <div className="sleep-group">
            <ClockIcon size={14} />
            <label htmlFor="sleep-timer">כיבוי אוטומטי:</label>
            <select
              id="sleep-timer"
              className="sleep-select"
              value={sleepMinutes}
              onChange={(e) => setSleepMinutes(Number(e.target.value))}
            >
              <option value={0}>כבוי</option>
              <option value={15}>15 דק׳</option>
              <option value={30}>30 דק׳</option>
              <option value={45}>45 דק׳</option>
              <option value={60}>60 דק׳</option>
            </select>
            {sleepRemainingSec > 0 && (
              <span className="tabular">{formatDuration(sleepRemainingSec)}</span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              type="button"
              className={`btn btn-sm ${loopEnabled ? 'btn-sage' : 'btn-subtle'}`}
              onClick={onToggleLoop}
              aria-pressed={loopEnabled}
              title="נגן בלופ"
            >
              <RepeatIcon size={14} />
              לופ
            </button>

            <button
              type="button"
              className={`btn btn-sm ${expanded ? 'btn-primary' : 'btn-subtle'}`}
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
            >
              <VideoIcon size={14} />
              {expanded ? 'הסתר וידאו' : 'וידאו'}
            </button>

            <a
              href={youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-sm btn-subtle"
              title="פתח באפליקציית יוטיוב"
            >
              <ExternalLinkIcon size={14} />
              יוטיוב
            </a>
          </div>
        </div>
      </div>
    </aside>
  );
};
