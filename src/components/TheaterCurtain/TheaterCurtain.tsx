import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { usePointerDrag } from '../../hooks/usePointerDrag';
import { ViewportMetrics } from '../../utils/responsiveHelpers';
import { clamp } from '../../utils/animationHelpers';
import './TheaterCurtain.css';

interface TheaterCurtainProps {
  viewport: ViewportMetrics;
  isRevealingVideo: boolean;
  onFirstPull: () => void;
  onPullStart?: () => void;
  onCurtainClosed?: () => void;
  onBothOpened: () => void;
}

export const TheaterCurtain: React.FC<TheaterCurtainProps> = ({
  viewport,
  isRevealingVideo,
  onFirstPull,
  onPullStart,
  onCurtainClosed,
  onBothOpened,
}) => {
  const [pullProgress, setPullProgress] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const completedRef = useRef(false);
  const wasPulledRef = useRef(false);
  const closeTimerRef = useRef<number | null>(null);

  const maxPullDistance = Math.max(85, Math.min(220, viewport.height * 0.24));
  const maxRopeTravel = Math.max(55, Math.min(130, viewport.height * 0.16));

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const handleProgressChange = useCallback(
    (p: number) => {
      if (completedRef.current) return;
      setPullProgress(p);

      if (p > 0.04) {
        if (!wasPulledRef.current) {
          wasPulledRef.current = true;
          if (closeTimerRef.current !== null) {
            window.clearTimeout(closeTimerRef.current);
            closeTimerRef.current = null;
          }
          onFirstPull();
          onPullStart?.();
        }
      } else if (p === 0 && wasPulledRef.current) {
        wasPulledRef.current = false;
        // Trigger curtain-close sound once the spring return settles
        if (closeTimerRef.current !== null) {
          window.clearTimeout(closeTimerRef.current);
        }
        closeTimerRef.current = window.setTimeout(() => {
          closeTimerRef.current = null;
          onCurtainClosed?.();
        }, 280);
      }
    },
    [onFirstPull, onPullStart, onCurtainClosed]
  );

  const handleComplete = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (!wasPulledRef.current) {
      wasPulledRef.current = true;
      onPullStart?.();
    }
    setIsOpen(true);
    setPullProgress(1);
    onFirstPull();
  }, [onFirstPull, onPullStart]);

  const ropeDrag = usePointerDrag({
    axis: 'vertical',
    direction: 'down',
    maxDistance: maxPullDistance,
    threshold: 0.72,
    isLocked: isOpen || isRevealingVideo,
    onProgressChange: handleProgressChange,
    onComplete: handleComplete,
  });

  useEffect(() => {
    if (!isOpen) return;
    const id = window.setTimeout(() => {
      onBothOpened();
    }, 480);
    return () => window.clearTimeout(id);
  }, [isOpen, onBothOpened]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (isOpen || completedRef.current) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = clamp(pullProgress + 0.25, 0, 1);
      handleProgressChange(next);
      if (next >= 0.72) handleComplete();
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleComplete();
    }
  };

  const activeProgress = isOpen ? 1 : pullProgress;
  const leftTranslateX = isOpen ? -96 : -(activeProgress * 88);
  const rightTranslateX = isOpen ? 96 : activeProgress * 88;
  const curtainScaleX = isOpen ? 0.74 : 1 - activeProgress * 0.2;
  const ropeY = activeProgress * maxRopeTravel;

  return (
    <motion.div
      className="scene-layer theater-stage"
      initial={{ opacity: 0 }}
      animate={{ opacity: isRevealingVideo ? 0 : 1 }}
      transition={{ duration: 0.85, ease: 'easeInOut' }}
      style={{ pointerEvents: isRevealingVideo ? 'none' : 'auto' }}
    >
      <div className="stage-spotlight-rays" aria-hidden="true" />
      <div className="stage-heart-bokeh" aria-hidden="true" />
      <div className="curtain-valance" aria-hidden="true" />
      <div className="fairy-lights-garland" aria-hidden="true">
        {Array.from({ length: 12 }).map((_, i) => (
          <span key={i} className="fairy-bulb ambient-animated" />
        ))}
      </div>

      {!isOpen && activeProgress === 0 && (
        <div className="curtain-center-seam" aria-hidden="true" />
      )}

      {/* LEFT CURTAIN PANEL (opens horizontally to the LEFT) */}
      <motion.div
        className="curtain-panel curtain-panel--left"
        animate={{
          x: `${leftTranslateX}%`,
          scaleX: curtainScaleX,
        }}
        transition={
          ropeDrag.isDragging
            ? { type: 'tween', duration: 0 }
            : { type: 'spring', stiffness: 120, damping: 20 }
        }
      >
        <div className="curtain-gold-trim" aria-hidden="true" />
      </motion.div>

      {/* RIGHT CURTAIN PANEL (opens horizontally to the RIGHT) */}
      <motion.div
        className="curtain-panel curtain-panel--right"
        animate={{
          x: `${rightTranslateX}%`,
          scaleX: curtainScaleX,
        }}
        transition={
          ropeDrag.isDragging
            ? { type: 'tween', duration: 0 }
            : { type: 'spring', stiffness: 120, damping: 20 }
        }
      >
        <div className="curtain-gold-trim" aria-hidden="true" />
      </motion.div>

      {/* SINGLE CENTERED VERTICAL PULL ROPE */}
      <div className="vertical-rope-station--center">
        <div className="rope-pulley" aria-hidden="true" />
        <motion.div
          className="rope-assembly"
          animate={{ y: ropeY, opacity: isOpen ? 0.35 : 1 }}
          transition={
            ropeDrag.isDragging
              ? { type: 'tween', duration: 0 }
              : { type: 'spring', stiffness: 160, damping: 20 }
          }
        >
          <div
            className={`rope-cord ${ropeDrag.isDragging ? 'rope-cord--tension' : ''}`}
            aria-hidden="true"
          />
          <button
            type="button"
            className={`tassel-handle ${
              ropeDrag.isDragging ? 'tassel-handle--grabbed' : ''
            } ${isOpen ? 'tassel-handle--done' : ''}`}
            aria-label="Pull the golden rope downward to open the theatre curtains"
            aria-pressed={isOpen}
            disabled={isOpen}
            onKeyDown={handleKeyDown}
            {...ropeDrag.bind}
          >
            <span className="tassel-crown" aria-hidden="true" />
            <span className="tassel-collar" aria-hidden="true" />
            <span className="tassel-fringe" aria-hidden="true" />
            {!isOpen && (
              <span className="tassel-cue" aria-hidden="true">
                ↓ Pull Down
              </span>
            )}
          </button>
        </motion.div>
      </div>

      {!isOpen && (
        <motion.div
          className="curtain-instruction"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          Grab the golden rope and pull DOWN ↓ to open the curtains
        </motion.div>
      )}
    </motion.div>
  );
};
