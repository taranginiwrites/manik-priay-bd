import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { BIRTHDAY_VIDEO_URL } from '../../config/media';
import './BirthdayVideo.css';

interface BirthdayVideoProps {
  shouldPlay: boolean;
  onVideoEnded: () => void;
}

export const BirthdayVideo: React.FC<BirthdayVideoProps> = ({
  shouldPlay,
  onVideoEnded,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hasStartedRef = useRef(false);

  const [isMuted, setIsMuted] = useState(true);
  const [isBuffering, setIsBuffering] = useState(false);
  const [needsManualPlay, setNeedsManualPlay] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !shouldPlay || hasStartedRef.current) return;

    hasStartedRef.current = true;
    video.muted = true;
    setIsMuted(true);
    setIsBuffering(true);

    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setIsBuffering(false);
        })
        .catch(() => {
          setIsBuffering(false);
          setNeedsManualPlay(true);
        });
    }
  }, [shouldPlay]);

  const handleToggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    if (!nextMuted) {
      video.volume = 1;
    }
    setIsMuted(nextMuted);
  };

  const handleManualPlay = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = false;
    setIsMuted(false);
    video
      .play()
      .then(() => {
        setNeedsManualPlay(false);
      })
      .catch(() => {
        video.muted = true;
        setIsMuted(true);
        video
          .play()
          .then(() => setNeedsManualPlay(false))
          .catch(() => setHasError(true));
      });
  };

  return (
    <motion.section
      className="scene-layer video-scene"
      aria-label="Birthday surprise video"
      initial={{ opacity: 0.9 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.7, ease: 'easeOut' }}
    >
      <div className="video-wrapper">
        <video
          ref={videoRef}
          className="birthday-video"
          src={shouldPlay ? BIRTHDAY_VIDEO_URL : undefined}
          preload="none"
          playsInline
          muted={isMuted}
          onWaiting={() => setIsBuffering(true)}
          onCanPlay={() => setIsBuffering(false)}
          onPlaying={() => setIsBuffering(false)}
          onEnded={onVideoEnded}
          onError={() => {
            setIsBuffering(false);
            setHasError(true);
          }}
        />

        {shouldPlay && isBuffering && !needsManualPlay && !hasError && (
          <div className="video-buffering-indicator" aria-live="polite">
            <div className="video-spinner" aria-hidden="true" />
            <span>Loading birthday video...</span>
          </div>
        )}

        {shouldPlay && !needsManualPlay && !hasError && (
          <button
            type="button"
            className="sound-toggle-btn"
            onClick={handleToggleSound}
            aria-label={isMuted ? 'Enable video sound' : 'Mute video sound'}
          >
            {isMuted ? (
              <>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M11 5L6 9H2v6h4l5 4V5z" />
                  <line x1="23" y1="9" x2="17" y2="15" />
                  <line x1="17" y1="9" x2="23" y2="15" />
                </svg>
                <span>Tap for Sound</span>
              </>
            ) : (
              <>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M11 5L6 9H2v6h4l5 4V5z" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                </svg>
                <span>Sound On</span>
              </>
            )}
          </button>
        )}

        {shouldPlay && needsManualPlay && !hasError && (
          <div className="video-fallback-overlay">
            <button
              type="button"
              className="video-play-btn"
              onClick={handleManualPlay}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
              <span>Play Birthday Video</span>
            </button>
          </div>
        )}

        {shouldPlay && hasError && (
          <div className="video-fallback-overlay">
            <p className="video-error-text">
              Unable to play the birthday video in this browser.
            </p>
            <button
              type="button"
              className="video-play-btn"
              onClick={onVideoEnded}
            >
              <span>Continue to Celebration</span>
            </button>
          </div>
        )}
      </div>
    </motion.section>
  );
};
