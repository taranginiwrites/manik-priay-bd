import { useCallback, useRef, useState } from 'react';
import { clamp } from '../utils/animationHelpers';

interface UsePointerDragOptions {
  axis?: 'vertical' | 'horizontal';
  direction?: 'down' | 'left' | 'right';
  maxDistance: number;
  threshold?: number;
  isLocked: boolean;
  onProgressChange: (progress: number) => void;
  onComplete: () => void;
}

export function usePointerDrag({
  axis = 'vertical',
  direction = 'down',
  maxDistance,
  threshold = 0.72,
  isLocked,
  onProgressChange,
  onComplete,
}: UsePointerDragOptions) {
  const [isDragging, setIsDragging] = useState(false);
  const startCoordRef = useRef<number>(0);
  const baseProgressRef = useRef<number>(0);
  const currentProgressRef = useRef<number>(0);
  const activePointerIdRef = useRef<number | null>(null);

  const resetDrag = useCallback(() => {
    setIsDragging(false);
    activePointerIdRef.current = null;
    baseProgressRef.current = 0;
    currentProgressRef.current = 0;
    onProgressChange(0);
  }, [onProgressChange]);

  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (isLocked) return;
      e.preventDefault();
      e.stopPropagation();

      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unsupported
      }

      activePointerIdRef.current = e.pointerId;
      startCoordRef.current = axis === 'vertical' ? e.clientY : e.clientX;
      baseProgressRef.current = currentProgressRef.current;
      setIsDragging(true);
    },
    [isLocked, axis]
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (isLocked || !isDragging || activePointerIdRef.current !== e.pointerId) {
        return;
      }
      e.preventDefault();

      const coord = axis === 'vertical' ? e.clientY : e.clientX;
      const rawDelta = coord - startCoordRef.current;
      const directionalDelta = direction === 'left' ? -rawDelta : rawDelta;
      const safeMax = Math.max(70, maxDistance);
      const nextProgress = clamp(
        baseProgressRef.current + directionalDelta / safeMax,
        0,
        1
      );

      currentProgressRef.current = nextProgress;
      onProgressChange(nextProgress);

      if (nextProgress >= threshold) {
        setIsDragging(false);
        activePointerIdRef.current = null;
        try {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
        } catch {
          // Ignore
        }
        onComplete();
      }
    },
    [
      isLocked,
      isDragging,
      axis,
      direction,
      maxDistance,
      threshold,
      onProgressChange,
      onComplete,
    ]
  );

  const endDrag = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (activePointerIdRef.current !== e.pointerId) return;
      setIsDragging(false);
      activePointerIdRef.current = null;

      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }

      // If released before reaching threshold, smoothly return rope & curtain to closed
      if (currentProgressRef.current < threshold) {
        baseProgressRef.current = 0;
        currentProgressRef.current = 0;
        onProgressChange(0);
      }
    },
    [threshold, onProgressChange]
  );

  return {
    isDragging,
    resetDrag,
    bind: {
      onPointerDown,
      onPointerMove,
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
    },
  };
}
