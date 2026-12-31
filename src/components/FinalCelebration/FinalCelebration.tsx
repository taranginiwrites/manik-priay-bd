import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ASSET_CONFIG } from '../../config/assets';
import { useParticleAnimation } from '../../hooks/useParticleAnimation';
import { ViewportMetrics, getParticleBudget } from '../../utils/responsiveHelpers';
import {
  BIRTHDAY_COLORS,
  randomBetween,
  randomPick,
} from '../../utils/animationHelpers';
import './FinalCelebration.css';

interface FinalCelebrationProps {
  viewport: ViewportMetrics;
  paused: boolean;
  onReplay: () => void;
}

interface ConfettiBit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  spin: number;
  color: string;
  isPetal: boolean;
}

interface FloatingSymbol {
  x: number;
  y: number;
  vy: number;
  size: number;
  kind: 'heart' | 'star' | 'bow';
  color: string;
  phase: number;
}

export const FinalCelebration: React.FC<FinalCelebrationProps> = ({
  viewport,
  paused,
  onReplay,
}) => {
  const confettiRef = useRef<ConfettiBit[]>([]);
  const symbolsRef = useRef<FloatingSymbol[]>([]);

  useEffect(() => {
    const { width, height } = viewport;

    const confettiCount = getParticleBudget(viewport, 95);
    confettiRef.current = Array.from({ length: confettiCount }, (_, idx) => ({
      x: randomBetween(0, width),
      y: randomBetween(-height, height),
      vx: randomBetween(-24, 24),
      vy: randomBetween(36, 98),
      size: randomBetween(6, 12),
      rotation: randomBetween(0, Math.PI * 2),
      spin: randomBetween(-3, 3),
      color: randomPick(BIRTHDAY_COLORS),
      isPetal: idx % 3 === 0,
    }));

    const symbolCount = getParticleBudget(viewport, 36);
    const kinds: readonly FloatingSymbol['kind'][] = ['heart', 'star', 'bow'];
    symbolsRef.current = Array.from({ length: symbolCount }, (_, idx) => ({
      x: randomBetween(0, width),
      y: randomBetween(0, height),
      vy: -randomBetween(20, 46),
      size: randomBetween(7, 13),
      kind: kinds[idx % kinds.length],
      color: idx % 2 === 0 ? '#F4AFC8' : '#FFF9F7',
      phase: randomBetween(0, Math.PI * 2),
    }));
  }, [viewport.width, viewport.height, viewport.reducedMotion]);

  const canvasRef = useParticleAnimation({
    active: true,
    paused,
    width: viewport.width,
    height: viewport.height,
    dpr: viewport.dpr,
    onFrame: (ctx, dt, elapsed) => {
      const { width, height } = viewport;
      ctx.clearRect(0, 0, width, height);

      // Soft pink & white hearts, twinkling stars, and tiny bows floating upward
      for (const s of symbolsRef.current) {
        s.y += s.vy * dt;
        if (s.y < -25) s.y = height + 25;

        const alpha = 0.5 + 0.35 * Math.sin(elapsed * 2.2 + s.phase);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.translate(s.x, s.y);

        if (s.kind === 'heart') {
          const r = s.size * 0.55;
          ctx.beginPath();
          ctx.moveTo(0, r * 0.35);
          ctx.bezierCurveTo(-r, -r * 0.45, -r * 1.4, r * 0.6, 0, r * 1.45);
          ctx.bezierCurveTo(r * 1.4, r * 0.6, r, -r * 0.45, 0, r * 0.35);
          ctx.fill();
        } else if (s.kind === 'star') {
          const r = s.size * 0.55;
          ctx.beginPath();
          ctx.moveTo(0, -r * 1.4);
          ctx.lineTo(r * 0.38, -r * 0.38);
          ctx.lineTo(r * 1.4, 0);
          ctx.lineTo(r * 0.38, r * 0.38);
          ctx.lineTo(0, r * 1.4);
          ctx.lineTo(-r * 0.38, r * 0.38);
          ctx.lineTo(-r * 1.4, 0);
          ctx.lineTo(-r * 0.38, -r * 0.38);
          ctx.closePath();
          ctx.fill();
        } else {
          const w = s.size * 0.65;
          const h = s.size * 0.38;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-w, -h);
          ctx.lineTo(-w, h);
          ctx.closePath();
          ctx.moveTo(0, 0);
          ctx.lineTo(w, -h);
          ctx.lineTo(w, h);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // Gentle pastel confetti and flower petals falling
      for (const c of confettiRef.current) {
        c.x += (c.vx + Math.sin(elapsed * 2 + c.rotation) * 16) * dt;
        c.y += c.vy * dt;
        c.rotation += c.spin * dt;

        if (c.y > height + 20) {
          c.y = -20;
          c.x = randomBetween(0, width);
        }

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rotation);
        ctx.fillStyle = c.color;
        if (c.isPetal) {
          ctx.beginPath();
          ctx.ellipse(0, 0, c.size * 0.55, c.size * 0.3, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-c.size * 0.5, -c.size * 0.28, c.size, c.size * 0.56);
        }
        ctx.restore();
      }
    },
  });

  return (
    <motion.section
      className="scene-layer celebration-scene"
      aria-label="Final birthday celebration"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.9, ease: 'easeOut' }}
    >
      <canvas ref={canvasRef} className="celebration-canvas" />

      <motion.div
        className="celebration-content"
        initial={{ opacity: 0, scale: 0.88 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.15, duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      >
        <span className="celebration-bow-badge">🎀 Made With Love 🎀</span>

        <div className="final-gif-frame">
          <div className="final-gif-aura ambient-animated" aria-hidden="true" />
          <motion.img
            src={ASSET_CONFIG.gifs.happyBirthday}
            alt="Happy Birthday celebration GIF"
            className="final-gif-media"
            draggable={false}
            initial={{ opacity: 0, scale: 0.82 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>

        <h1 className="celebration-title">Happy Birthday!</h1>
        <p className="celebration-subtitle">
          May your day sparkle with sweetness, soft laughter, and all the love
          you deserve.
        </p>

        <button type="button" className="replay-btn" onClick={onReplay}>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="1 4 1 10 7 10" />
            <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
          </svg>
          <span>Replay Surprise</span>
        </button>
      </motion.div>
    </motion.section>
  );
};
