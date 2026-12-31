import { useCallback, useEffect, useRef, useState } from 'react';
import { AudioManager } from '../audio/AudioManager';

export type SceneState =
  | 'WELCOME_GATE'
  | 'BALLOON_INVASION'
  | 'BALLOON_EXPLOSION'
  | 'CONFETTI_EXPLOSION'
  | 'CONFETTI_FALLING'
  | 'AUDIENCE_PRESENTATION'
  | 'CURTAIN_CLOSED'
  | 'CURTAIN_OPENING'
  | 'VIDEO_REVEAL'
  | 'VIDEO_PLAYING'
  | 'FINAL_CELEBRATION';

const SCENE_DURATIONS: Partial<Record<SceneState, number>> = {
  BALLOON_INVASION: 3200,
  BALLOON_EXPLOSION: 1300,
  CONFETTI_EXPLOSION: 1200,
  CONFETTI_FALLING: 1800,
  AUDIENCE_PRESENTATION: 6200,
  VIDEO_REVEAL: 850,
};

const NEXT_TIMED_SCENE: Partial<Record<SceneState, SceneState>> = {
  BALLOON_INVASION: 'BALLOON_EXPLOSION',
  BALLOON_EXPLOSION: 'CONFETTI_EXPLOSION',
  CONFETTI_EXPLOSION: 'CONFETTI_FALLING',
  CONFETTI_FALLING: 'AUDIENCE_PRESENTATION',
  AUDIENCE_PRESENTATION: 'CURTAIN_CLOSED',
  VIDEO_REVEAL: 'VIDEO_PLAYING',
};

export function useSceneController() {
  const [scene, setScene] = useState<SceneState>('WELCOME_GATE');
  const [runId, setRunId] = useState<number>(1);
  const [isTabHidden, setIsTabHidden] = useState<boolean>(
    typeof document !== 'undefined' ? document.hidden : false
  );

  const timerRef = useRef<number | null>(null);
  const remainingRef = useRef<number>(0);
  const startedAtRef = useRef<number>(0);

  const clearTimers = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    const handleVisibility = () => {
      setIsTabHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  useEffect(() => {
    const duration = SCENE_DURATIONS[scene];
    const nextScene = NEXT_TIMED_SCENE[scene];
    if (!duration || !nextScene) {
      remainingRef.current = 0;
      return;
    }
    remainingRef.current = duration;
  }, [scene, runId]);

  useEffect(() => {
    clearTimers();
    const nextScene = NEXT_TIMED_SCENE[scene];
    if (!nextScene || isTabHidden) {
      return;
    }

    const duration = remainingRef.current;
    if (duration <= 0) {
      setScene(nextScene);
      return;
    }

    startedAtRef.current = performance.now();
    timerRef.current = window.setTimeout(() => {
      remainingRef.current = 0;
      setScene(nextScene);
    }, duration);

    return () => {
      const elapsed = performance.now() - startedAtRef.current;
      remainingRef.current = Math.max(0, remainingRef.current - elapsed);
      clearTimers();
    };
  }, [scene, runId, isTabHidden, clearTimers]);

  const startSurprise = useCallback(() => {
    AudioManager.unlockWithGesture();
    setScene('BALLOON_INVASION');
  }, []);

  const startCurtainOpening = useCallback(() => {
    setScene((prev) => (prev === 'CURTAIN_CLOSED' ? 'CURTAIN_OPENING' : prev));
  }, []);

  const revealVideo = useCallback(() => {
    setScene((prev) =>
      prev === 'CURTAIN_CLOSED' || prev === 'CURTAIN_OPENING' ? 'VIDEO_REVEAL' : prev
    );
  }, []);

  const finishCelebration = useCallback(() => {
    setScene('FINAL_CELEBRATION');
  }, []);

  const replay = useCallback(() => {
    clearTimers();
    AudioManager.resetAll();
    remainingRef.current = 0;
    setRunId((id) => id + 1);
    setScene('BALLOON_INVASION');
  }, [clearTimers]);

  return {
    scene,
    runId,
    isTabHidden,
    startSurprise,
    startCurtainOpening,
    revealVideo,
    finishCelebration,
    replay,
  };
}
