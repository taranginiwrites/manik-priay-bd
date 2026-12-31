import React, { useCallback, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AudioManager } from './audio/AudioManager';
import { useSceneController } from './hooks/useSceneController';
import { useViewport } from './hooks/useViewport';
import { DreamyBackground } from './components/DreamyBackground/DreamyBackground';
import { BalloonExplosion } from './components/BalloonExplosion/BalloonExplosion';
import { BirthdayGifScene } from './components/BirthdayGifScene/BirthdayGifScene';
import { MilkMochaAudience } from './components/MilkMochaAudience/MilkMochaAudience';
import { TheaterCurtain } from './components/TheaterCurtain/TheaterCurtain';
import { BirthdayVideo } from './components/BirthdayVideo/BirthdayVideo';
import { FinalCelebration } from './components/FinalCelebration/FinalCelebration';

export const App: React.FC = () => {
  const viewport = useViewport();
  const {
    scene,
    runId,
    isTabHidden,
    startSurprise,
    startCurtainOpening,
    revealVideo,
    finishCelebration,
    replay,
  } = useSceneController();

  const curtainPullCycleRef = useRef(0);

  // Reset pull cycle counter on replay
  useEffect(() => {
    curtainPullCycleRef.current = 0;
  }, [runId]);

  // Exact Scene -> Audio Event Mapping + Video Audio Isolation
  useEffect(() => {
    if (scene === 'BALLOON_INVASION') {
      AudioManager.playSound('balloonsArrive', `balloonsArrive-${runId}`);
    } else if (scene === 'CONFETTI_EXPLOSION') {
      AudioManager.playSound('confettiBurst', `confettiBurst-${runId}`);
      AudioManager.playSound('party', `party-${runId}`);
    } else if (scene === 'CURTAIN_CLOSED') {
      AudioManager.playSound('curtainClose', `curtainClose-enter-${runId}`);
    } else if (scene === 'VIDEO_REVEAL' || scene === 'VIDEO_PLAYING') {
      AudioManager.stopAllEffects();
      AudioManager.stopMusic('happyBirthdayMusic');
    } else if (scene === 'FINAL_CELEBRATION') {
      AudioManager.stopAllEffects();
      AudioManager.playMusic('happyBirthdayMusic', {
        loop: true,
        fadeInMs: 1200,
        eventKey: `happyBirthdayMusic-${runId}`,
      });
    }
  }, [scene, runId]);

  useEffect(() => {
    return () => {
      AudioManager.dispose();
    };
  }, []);

  const handleBalloonBurst = useCallback((burstIndex: number) => {
    AudioManager.playBalloonBurst(burstIndex);
  }, []);

  const handleCurtainPullStart = useCallback(() => {
    curtainPullCycleRef.current += 1;
    AudioManager.playSound(
      'curtainOpen',
      `curtainOpen-${runId}-${curtainPullCycleRef.current}`
    );
  }, [runId]);

  const handleCurtainClosed = useCallback(() => {
    if (scene === 'CURTAIN_CLOSED' || scene === 'CURTAIN_OPENING') {
      AudioManager.playSound('curtainClose');
    }
  }, [scene]);

  const isIntroCelebration =
    scene === 'BALLOON_INVASION' ||
    scene === 'BALLOON_EXPLOSION' ||
    scene === 'CONFETTI_EXPLOSION' ||
    scene === 'CONFETTI_FALLING' ||
    scene === 'AUDIENCE_PRESENTATION';

  // GIF appears only AFTER the balloons blast
  const showBirthdayGif =
    scene === 'CONFETTI_EXPLOSION' ||
    scene === 'CONFETTI_FALLING' ||
    scene === 'AUDIENCE_PRESENTATION';

  const isGifRevealed =
    scene === 'CONFETTI_FALLING' || scene === 'AUDIENCE_PRESENTATION';

  const showAudience =
    scene === 'CONFETTI_EXPLOSION' ||
    scene === 'CONFETTI_FALLING' ||
    scene === 'AUDIENCE_PRESENTATION';

  const showStageAndVideo =
    scene === 'CURTAIN_CLOSED' ||
    scene === 'CURTAIN_OPENING' ||
    scene === 'VIDEO_REVEAL' ||
    scene === 'VIDEO_PLAYING';

  const showCurtains =
    scene === 'CURTAIN_CLOSED' ||
    scene === 'CURTAIN_OPENING' ||
    scene === 'VIDEO_REVEAL';

  const shouldPlayVideo =
    scene === 'VIDEO_REVEAL' || scene === 'VIDEO_PLAYING';

  return (
    <main className="app-viewport">
      <DreamyBackground viewport={viewport} paused={isTabHidden} />

      <AnimatePresence>
        {scene === 'WELCOME_GATE' && (
          <motion.section
            key="welcome-gate"
            className="scene-layer welcome-gate"
            aria-label="Birthday surprise welcome"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.04, transition: { duration: 0.55, ease: 'easeInOut' } }}
          >
            <motion.div
              className="welcome-card"
              initial={{ opacity: 0, y: 20, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="welcome-badge">🎀 A Special Surprise 🎀</span>
              <h1 className="welcome-title">For You</h1>
              <p className="welcome-subtitle">
                Turn up your volume and tap below to begin your birthday celebration.
              </p>
              <button
                type="button"
                className="welcome-start-btn"
                onClick={startSurprise}
              >
                <span>Open Your Surprise ✨</span>
              </button>
            </motion.div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* HappyBirthdaySoni.gif appears after balloons blast, behind falling confetti */}
      <AnimatePresence>
        {showBirthdayGif && (
          <BirthdayGifScene
            key={`soni-gif-${runId}`}
            isRevealed={isGifRevealed}
          />
        )}
      </AnimatePresence>

      {/* Balloon Invasion -> Actual Burst (4 SFX) -> Confetti Explosion -> Floor Accumulation */}
      <AnimatePresence>
        {isIntroCelebration && (
          <BalloonExplosion
            key={`balloons-confetti-${runId}`}
            scene={scene}
            viewport={viewport}
            paused={isTabHidden}
            onBalloonBurst={handleBalloonBurst}
          />
        )}
      </AnimatePresence>

      {/* Milk & Mocha Theatre Audience on Left and Right */}
      <AnimatePresence>
        {showAudience && <MilkMochaAudience key={`audience-${runId}`} />}
      </AnimatePresence>

      {/* Birthday Video behind Blush Velvet Curtains */}
      {showStageAndVideo && (
        <BirthdayVideo
          key={`video-${runId}`}
          shouldPlay={shouldPlayVideo}
          onVideoEnded={finishCelebration}
        />
      )}

      {/* Single Centered Vertical Pull-Down Rope Theatre Curtains */}
      {showCurtains && (
        <TheaterCurtain
          key={`curtain-${runId}`}
          viewport={viewport}
          isRevealingVideo={scene === 'VIDEO_REVEAL'}
          onFirstPull={startCurtainOpening}
          onPullStart={handleCurtainPullStart}
          onCurtainClosed={handleCurtainClosed}
          onBothOpened={revealVideo}
        />
      )}

      {/* Post-Video HappyBirthday.gif + Final Celebration + Replay */}
      {scene === 'FINAL_CELEBRATION' && (
        <FinalCelebration
          key={`celebration-${runId}`}
          viewport={viewport}
          paused={isTabHidden}
          onReplay={replay}
        />
      )}
    </main>
  );
};

export default App;
