import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { useLoaderData } from 'react-router';
import pausaIcon from '../../../assets/icons/nav-bar-pause.svg';
import playIcon from '../../../assets/icons/nav-bar-play.svg';
import { useHls, type HlsErrorReason, type HlsStatus } from '../../../hooks/useHls';

import '../../../styles/pages/public/LadoA/la-pelicula-page.css';
import { laPeliculaLoader } from './laPeliculaLoader';

/** React Router ejecuta este loader al generar la página (y en el servidor de desarrollo): pide la lista de reproducción al CMS. */
export const loader = laPeliculaLoader;

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds)) return '00:00:00';

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  return [hours, minutes, remainingSeconds]
    .map((part) => part.toString().padStart(2, '0'))
    .join(':');
}

/** Texto para el visitante cuando la película no se puede reproducir; null mientras todo va bien. */
function describePlayback(status: HlsStatus, error: HlsErrorReason | null): string | null {
  if (status === 'missing') {
    return 'La película no está disponible por ahora.';
  }

  if (status === 'loading') {
    return 'Cargando la película...';
  }

  if (status === 'unsupported') {
    return 'Este navegador no puede reproducir la película. Probá con otro.';
  }

  if (status !== 'error') return null;

  switch (error) {
    case 'network':
      return 'No pudimos cargar la película. Revisá tu conexión y recargá la página.';
    case 'media':
      return 'La película no se pudo reproducir en este navegador. Probá con otro.';
    case 'load':
      return 'No pudimos cargar el reproductor. Recargá la página para intentar de nuevo.';
    default:
      return 'No pudimos reproducir la película. Recargá la página para intentar de nuevo.';
  }
}

export default function LaPeliculaPage() {
  const playerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { video } = useLoaderData<typeof loader>();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPlaybackRequested, setIsPlaybackRequested] = useState(false);
  const [hasPlaybackIntent, setHasPlaybackIntent] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [areControlsVisible, setAreControlsVisible] = useState(true);
  const [volume, setVolume] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const previousVolumeRef = useRef(1);
  const controlsTimeoutRef = useRef<number | undefined>(undefined);
  const lastPointerTypeRef = useRef<string | null>(null);
  const suppressPointerUntilRef = useRef(0);

  // Conecta HLS solo después de que la persona elija reproducir.
  const { status, error } = useHls(videoRef, video?.hlsUrl, hasPlaybackIntent);
  const playbackMessage = describePlayback(status, error);

  useEffect(() => {
    if (!isPlaybackRequested) return;

    if (status === 'ready' || status === 'native') {
      const video = videoRef.current;
      if (!video) {
        setIsPlaybackRequested(false);
        return;
      }

      void video.play().then(
        () => setIsPlaybackRequested(false),
        () => {
          setIsPlaying(false);
          setIsPlaybackRequested(false);
        },
      );
      return;
    }

    if (status === 'missing' || status === 'unsupported' || status === 'error') {
      setIsPlaybackRequested(false);
    }
  }, [isPlaybackRequested, status]);

  useEffect(() => {
    const updateFullscreenState = () => {
      const fullscreen = document.fullscreenElement === playerRef.current;
      setIsFullscreen(fullscreen);
      setAreControlsVisible(false);
      window.clearTimeout(controlsTimeoutRef.current);
      suppressPointerUntilRef.current = fullscreen ? Date.now() + 350 : 0;
    };

    document.addEventListener('fullscreenchange', updateFullscreenState);
    return () => document.removeEventListener('fullscreenchange', updateFullscreenState);
  }, []);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      if (isPlaybackRequested) return;
      setIsPlaybackRequested(true);
      setHasPlaybackIntent(true);
    } else {
      video.pause();
    }
  };

  const toggleFullscreen = async () => {
    const player = playerRef.current;
    if (!player) return;

    try {
      if (document.fullscreenElement === player) {
        await document.exitFullscreen();
        return;
      }

      await player.requestFullscreen();

      if (window.matchMedia('(max-width: 768px)').matches) {
        try {
          await screen.orientation.lock('landscape');
        } catch {
          // Algunos navegadores móviles no permiten bloquear la orientación.
        }
      }
    } catch {
      // La API de pantalla completa puede no estar disponible en ciertos navegadores.
    }
  };

  const revealControls = (event: ReactPointerEvent<HTMLDivElement>) => {
    lastPointerTypeRef.current = event.pointerType;
    if (document.fullscreenElement && event.pointerType !== 'touch' && Date.now() < suppressPointerUntilRef.current) return;

    setAreControlsVisible(true);
    window.clearTimeout(controlsTimeoutRef.current);

    if (event.pointerType !== 'touch') return;

    controlsTimeoutRef.current = window.setTimeout(() => {
      setAreControlsVisible(false);
    }, 2500);
  };

  const hideControls = () => {
    if (lastPointerTypeRef.current === 'touch') return;

    window.clearTimeout(controlsTimeoutRef.current);
    setAreControlsVisible(false);
  };

  const seek = (value: string) => {
    const nextTime = Number(value);
    const video = videoRef.current;
    if (!video || !Number.isFinite(nextTime)) return;

    video.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const changeVolume = (value: string) => {
    const nextVolume = Number(value);
    const video = videoRef.current;
    if (!video || !Number.isFinite(nextVolume)) return;

    video.volume = nextVolume;
    video.muted = nextVolume === 0;
    setVolume(nextVolume);

    if (nextVolume > 0) previousVolumeRef.current = nextVolume;
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;

    if (volume > 0) {
      previousVolumeRef.current = volume;
      video.volume = 0;
      video.muted = true;
      setVolume(0);
      return;
    }

    const restoredVolume = previousVolumeRef.current || 1;
    video.volume = restoredVolume;
    video.muted = false;
    setVolume(restoredVolume);
  };

  return (
    <section className="la-pelicula-page">
      <h1 className="la-pelicula-page__sr-only">La película</h1>
      <div
        ref={playerRef}
        className="la-pelicula-page__player"
      >
        <video
          ref={videoRef}
          className="la-pelicula-page__video"
          playsInline
          preload="none"
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => setIsPlaying(false)}
          onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
          onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        >
          Tu navegador no pudo reproducir el video.
        </video>

        {playbackMessage && (
          <p className="la-pelicula-page__message" role="alert">
            {playbackMessage}
          </p>
        )}

        <div
          className="la-pelicula-page__controls-zone"
          onPointerEnter={revealControls}
          onPointerMove={revealControls}
          onPointerDown={revealControls}
          onPointerLeave={hideControls}
        >
          <div
            className={`la-pelicula-page__controls${areControlsVisible ? ' la-pelicula-page__controls--visible' : ''}`}
            role="group"
            aria-label="Controles de reproducción"
          >
            <label className="la-pelicula-page__timeline">
              <input
                className="la-pelicula-page__seek"
                type="range"
                min="0"
                max={duration || 0}
                step="1"
                value={Math.min(currentTime, duration || 0)}
                style={{
                  '--range-progress': `${duration ? (currentTime / duration) * 100 : 0}%`,
                } as CSSProperties & { '--range-progress': string }}
                onChange={(event) => seek(event.currentTarget.value)}
                disabled={!duration}
                aria-label="Posición de la película"
                aria-valuetext={`${formatTime(currentTime)} de ${formatTime(duration)}`}
              />
              <span className="la-pelicula-page__time">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </label>

            <div className="la-pelicula-page__action-controls">
              <button
                className="la-pelicula-page__control-button"
                type="button"
                onClick={togglePlayback}
                aria-disabled={isPlaybackRequested}
                aria-label={
                  isPlaybackRequested
                    ? 'Cargando película'
                    : isPlaying
                      ? 'Pausar película'
                      : 'Reproducir película'
                }
              >
                <img
                  className="la-pelicula-page__control-icon"
                  src={isPlaying ? pausaIcon : playIcon}
                  alt=""
                  aria-hidden="true"
                />
              </button>

              <div className="la-pelicula-page__volume-control">
                <button
                  className="la-pelicula-page__control-button la-pelicula-page__volume-button"
                  type="button"
                  onClick={toggleMute}
                  aria-label={volume === 0 ? 'Activar sonido' : 'Silenciar'}
                  title={volume === 0 ? 'Activar sonido' : 'Silenciar'}
                >
                  <svg
                    className="la-pelicula-page__volume-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path d="M4 10v4h4l5 4V6l-5 4H4Z" />
                    {volume > 0 ? (
                      <>
                        <path d="M16 9a5 5 0 0 1 0 6" />
                        <path d="M18.5 6.5a8.5 8.5 0 0 1 0 11" />
                      </>
                    ) : (
                      <path d="m16 9 5 6m0-6-5 6" />
                    )}
                  </svg>
                </button>
                <label className="la-pelicula-page__volume-label">
                  <span className="la-pelicula-page__sr-only">Volumen</span>
                  <input
                    className="la-pelicula-page__volume-slider"
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={volume}
                    style={{ '--range-progress': `${volume * 100}%` } as CSSProperties & {
                      '--range-progress': string;
                    }}
                    onChange={(event) => changeVolume(event.currentTarget.value)}
                    aria-label="Volumen"
                  />
                </label>
              </div>

              <button
                className="la-pelicula-page__control-button la-pelicula-page__fullscreen-button"
                type="button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? 'Salir de pantalla completa' : 'Ver en pantalla completa'}
                title={isFullscreen ? 'Salir de pantalla completa' : 'Ver en pantalla completa'}
              >
                <span aria-hidden="true">{isFullscreen ? '⛶' : '⛶'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}