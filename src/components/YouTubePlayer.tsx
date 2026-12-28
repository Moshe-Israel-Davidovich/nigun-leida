import React, { useEffect, useRef, useState } from 'react';
import type { Track } from '../data/tracks';
import { getAudioBlob } from '../utils/localAudioDb';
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
  const ytPlayerRef = useRef<YTPlayerInstance | null>(null);
  const ytReadyRef = useRef(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  const [expanded, setExpanded] = useState(false);
  const [ytError, setYtError] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const [forceYouTubeId, setForceYouTubeId] = useState<string | null>(null);

  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const [sleepMinutes, setSleepMinutes] = useState<number>(0);
  const [sleepRemainingSec, setSleepRemainingSec] = useState<number>(0);

  const onNextRef = useRef(onNext);
  const onPrevRef = useRef(onPrev);
  const loopRef = useRef(loopEnabled);
  const onPlayStateChangeRef = useRef(onPlayStateChange);

  useEffect(() => {
    onNextRef.current = onNext;
  }, [onNext]);

  useEffect(() => {
    onPrevRef.current = onPrev;
  }, [onPrev]);

  useEffect(() => {
    loopRef.current = loopEnabled;
  }, [loopEnabled]);

  useEffect(() => {
    onPlayStateChangeRef.current = onPlayStateChange;
  }, [onPlayStateChange]);

  // Reset forced YouTube fallback whenever switching tracks
  useEffect(() => {
    setForceYouTubeId(null);
    setAudioError(false);
    setYtError(false);
    setCurrentTime(0);
    setDuration(0);
  }, [currentTrack?.id, playTrigger]);

  const hasDirectAudio = Boolean(currentTrack && (currentTrack.localBlobKey || currentTrack.audioUrl));
  const useNativeAudio = Boolean(
    currentTrack && hasDirectAudio && forceYouTubeId !== currentTrack.id
  );
  const useYouTube = Boolean(currentTrack && currentTrack.videoId && !useNativeAudio);

  // Cleanup any object URL on unmount
  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };
  }, []);

  // === Native HTML5 <audio> Engine (Ad-free MP3 & local IndexedDB files) ===
  useEffect(() => {
    const audioEl = audioRef.current;
    if (!currentTrack || !useNativeAudio || !audioEl) {
      if (audioEl) {
        audioEl.pause();
      }
      return;
    }

    // Silence YouTube player if it was playing
    if (ytPlayerRef.current && ytReadyRef.current) {
      try {
        ytPlayerRef.current.pauseVideo();
      } catch {
        // ignore
      }
    }
    setExpanded(false);

    let cancelled = false;

    const loadAndPlay = async () => {
      let src = currentTrack.audioUrl ?? '';

      if (currentTrack.localBlobKey) {
        const blob = await getAudioBlob(currentTrack.localBlobKey);
        if (cancelled) return;
        if (!blob) {
          setAudioError(true);
          onPlayStateChangeRef.current(false);
          return;
        }
        if (objectUrlRef.current) {
          URL.revokeObjectURL(objectUrlRef.current);
        }
        src = URL.createObjectURL(blob);
        objectUrlRef.current = src;
      } else if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }

      if (!src) {
        setAudioError(true);
        onPlayStateChangeRef.current(false);
        return;
      }

      setAudioError(false);
      audioEl.src = src;
      audioEl.currentTime = 0;
      try {
        await audioEl.play();
        if (!cancelled) onPlayStateChangeRef.current(true);
      } catch {
        if (!cancelled) onPlayStateChangeRef.current(false);
      }
    };

    void loadAndPlay();

    // Register Lock-Screen Media Session controls
    if ('mediaSession' in navigator) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: currentTrack.title,
          artist: currentTrack.artist,
          album: 'ניגון לידה'
        });
        navigator.mediaSession.setActionHandler('play', () => {
          void audioEl.play();
          onPlayStateChangeRef.current(true);
        });
        navigator.mediaSession.setActionHandler('pause', () => {
          audioEl.pause();
          onPlayStateChangeRef.current(false);
        });
        navigator.mediaSession.setActionHandler('nexttrack', () => onNextRef.current());
        navigator.mediaSession.setActionHandler('previoustrack', () => onPrevRef.current());
      } catch {
        // Ignore unsupported media session actions
      }
    }

    return () => {
      cancelled = true;
    };
  }, [currentTrack?.id, useNativeAudio, playTrigger]);

  // === YouTube IFrame API Engine ===
  useEffect(() => {
    if (!currentTrack || !useYouTube || !currentTrack.videoId) return;
    let cancelled = false;
    setYtError(false);

    const videoId = currentTrack.videoId;

    void loadYouTubeApi().then(() => {
      if (cancelled || !hostRef.current || !window.YT) return;

      if (!ytPlayerRef.current) {
        const inner = document.createElement('div');
        hostRef.current.innerHTML = '';
        hostRef.current.appendChild(inner);

        ytPlayerRef.current = new window.YT.Player(inner, {
          videoId,
          playerVars: {
            autoplay: 1,
            playsinline: 1,
            rel: 0,
            modestbranding: 1,
            hl: 'he'
          },
          events: {
            onReady: () => {
              ytReadyRef.current = true;
              if (!cancelled) {
                ytPlayerRef.current?.playVideo();
              }
            },
            onStateChange: (event) => {
              if (event.data === 1) {
                setYtError(false);
                onPlayStateChangeRef.current(true);
              } else if (event.data === 2) {
                onPlayStateChangeRef.current(false);
              } else if (event.data === 0) {
                if (loopRef.current) {
                  ytPlayerRef.current?.playVideo();
                } else {
                  onNextRef.current();
                }
              }
            },
            onError: () => {
              setYtError(true);
              onPlayStateChangeRef.current(false);
            }
          }
        });
      } else if (ytReadyRef.current) {
        ytPlayerRef.current.loadVideoById(videoId);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [currentTrack?.id, currentTrack?.videoId, useYouTube, playTrigger]);

  // Sleep timer pauses BOTH native audio and YouTube
  useEffect(() => {
    if (sleepMinutes === 0) {
      setSleepRemainingSec(0);
      return;
    }
    setSleepRemainingSec(sleepMinutes * 60);
    const id = window.setInterval(() => {
      setSleepRemainingSec((prev) => {
        if (prev <= 1) {
          audioRef.current?.pause();
          try {
            ytPlayerRef.current?.pauseVideo();
          } catch {
            // ignore
          }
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
    if (!currentTrack) return;
    if (useNativeAudio && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        onPlayStateChange(false);
      } else {
        void audioRef.current.play();
        onPlayStateChange(true);
      }
      return;
    }
    if (useYouTube && ytPlayerRef.current && ytReadyRef.current) {
      if (isPlaying) {
        ytPlayerRef.current.pauseVideo();
        onPlayStateChange(false);
      } else {
        ytPlayerRef.current.playVideo();
        onPlayStateChange(true);
      }
    }
  };

  const handleSeek = (nextTime: number) => {
    setCurrentTime(nextTime);
    if (audioRef.current) {
      audioRef.current.currentTime = nextTime;
    }
  };

  if (!currentTrack) {
    return null;
  }

  const youtubeUrl = currentTrack.videoId
    ? `https://www.youtube.com/watch?v=${currentTrack.videoId}`
    : null;

  return (
    <aside className="player-dock" aria-label="נגן מוזיקה">
      <div className="player-dock-inner">
        {/* Hidden native audio element for ad-free & local playback */}
        <audio
          ref={audioRef}
          preload="metadata"
          onPlay={() => {
            if (useNativeAudio) onPlayStateChange(true);
          }}
          onPause={() => {
            if (useNativeAudio) onPlayStateChange(false);
          }}
          onLoadedMetadata={(e) => {
            setDuration(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0);
          }}
          onTimeUpdate={(e) => {
            setCurrentTime(e.currentTarget.currentTime);
            if (Number.isFinite(e.currentTarget.duration) && e.currentTarget.duration > 0) {
              setDuration(e.currentTarget.duration);
            }
          }}
          onEnded={() => {
            if (!useNativeAudio) return;
            if (loopRef.current && audioRef.current) {
              audioRef.current.currentTime = 0;
              void audioRef.current.play();
            } else {
              onNextRef.current();
            }
          }}
          onError={() => {
            if (useNativeAudio) {
              setAudioError(true);
              onPlayStateChange(false);
            }
          }}
        />

        {/* YouTube IFrame container (always kept in DOM while YouTube track exists) */}
        {currentTrack.videoId && (
          <div className={expanded && useYouTube ? 'yt-stage-wrapper' : 'yt-stage-wrapper is-collapsed'}>
            <div ref={hostRef} />
          </div>
        )}

        {useNativeAudio && audioError && (
          <div className="player-error-strip">
            <span>
              {currentTrack.localBlobKey
                ? 'לא ניתן לטעון את הקובץ המקומי במכשיר.'
                : 'שידור השמע הישיר לא נטען כרגע.'}
            </span>
            {currentTrack.videoId && (
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => {
                  setAudioError(false);
                  setForceYouTubeId(currentTrack.id);
                }}
              >
                עבור לנגן יוטיוב
              </button>
            )}
          </div>
        )}

        {useYouTube && ytError && youtubeUrl && (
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
            <div className="player-title-line">
              <span className="player-title">{currentTrack.title}</span>
              {useNativeAudio && (
                <span className="badge badge-inst player-mode-badge">
                  {currentTrack.localBlobKey ? 'קובץ מהמכשיר · אופליין' : 'ניגון ישיר · ללא פרסומות'}
                </span>
              )}
            </div>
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

        {/* Native Audio Seek Bar */}
        {useNativeAudio && (
          <div className="audio-progress-row">
            <span className="tabular audio-time">{formatDuration(currentTime)}</span>
            <input
              type="range"
              className="audio-slider"
              min={0}
              max={duration > 0 ? duration : 1}
              step={1}
              value={Math.min(currentTime, duration > 0 ? duration : 1)}
              onChange={(e) => handleSeek(Number(e.target.value))}
              aria-label="מיקום ניגון בקטע"
            />
            <span className="tabular audio-time">
              {duration > 0 ? formatDuration(duration) : currentTrack.duration}
            </span>
          </div>
        )}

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

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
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

            {useYouTube && (
              <button
                type="button"
                className={`btn btn-sm ${expanded ? 'btn-primary' : 'btn-subtle'}`}
                onClick={() => setExpanded((v) => !v)}
                aria-expanded={expanded}
              >
                <VideoIcon size={14} />
                {expanded ? 'הסתר וידאו' : 'וידאו'}
              </button>
            )}

            {youtubeUrl && (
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
            )}
          </div>
        </div>
      </div>
    </aside>
  );
};
