import React, { useEffect, useRef } from 'react';
import { useParticleAnimation } from '../../hooks/useParticleAnimation';
import { ViewportMetrics, getParticleBudget } from '../../utils/responsiveHelpers';
import { randomBetween, randomPick } from '../../utils/animationHelpers';
import './DreamyBackground.css';

interface DreamyBackgroundProps {
  viewport: ViewportMetrics;
  paused: boolean;
}

type DecorKind = 'heart' | 'star' | 'petal' | 'sparkle' | 'bow';

interface AmbientDecor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  spin: number;
  kind: DecorKind;
  color: string;
  alpha: number;
  phase: number;
}

const PASTEL_DECOR_COLORS = [
  '#F4AFC8',
  '#F8C8DC',
  '#FFF9F7',
  '#E8DDFB',
  '#FFDCCB',
  '#F4D9A6',
  '#EFA6BD',
];

export const DreamyBackground: React.FC<DreamyBackgroundProps> = ({
  viewport,
  paused,
}) => {
  const itemsRef = useRef<AmbientDecor[]>([]);

  useEffect(() => {
    const { width, height } = viewport;
    const count = getParticleBudget(viewport, 36);
    const kinds: readonly DecorKind[] = ['heart', 'star', 'petal', 'sparkle', 'bow'];

    itemsRef.current = Array.from({ length: count }, (_, i) => {
      const kind = kinds[i % kinds.length];
      return {
        x: randomBetween(0, width),
        y: randomBetween(0, height),
        vx: randomBetween(-8, 10),
        vy: kind === 'petal' ? randomBetween(10, 24) : -randomBetween(8, 22),
        size: randomBetween(6, 12),
        rotation: randomBetween(0, Math.PI * 2),
        spin: randomBetween(-0.6, 0.6),
        kind,
        color: randomPick(PASTEL_DECOR_COLORS),
        alpha: randomBetween(0.32, 0.68),
        phase: randomBetween(0, Math.PI * 2),
      };
    });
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

      for (const item of itemsRef.current) {
        item.x += (item.vx + Math.sin(elapsed * 0.9 + item.phase) * 7) * dt;
        item.y += item.vy * dt;
        item.rotation += item.spin * dt;

        if (item.vy < 0 && item.y < -24) item.y = height + 24;
        if (item.vy > 0 && item.y > height + 24) item.y = -24;
        if (item.x < -24) item.x = width + 24;
        if (item.x > width + 24) item.x = -24;

        const pulse = 0.65 + 0.35 * Math.sin(elapsed * 1.8 + item.phase);
        ctx.save();
        ctx.globalAlpha = item.alpha * pulse;
        ctx.translate(item.x, item.y);
        ctx.rotate(item.rotation);
        ctx.fillStyle = item.color;
        ctx.strokeStyle = item.color;

        if (item.kind === 'heart') {
          const r = item.size * 0.45;
          ctx.beginPath();
          ctx.moveTo(0, r * 0.35);
          ctx.bezierCurveTo(-r, -r * 0.45, -r * 1.4, r * 0.6, 0, r * 1.4);
          ctx.bezierCurveTo(r * 1.4, r * 0.6, r, -r * 0.45, 0, r * 0.35);
          ctx.fill();
        } else if (item.kind === 'star' || item.kind === 'sparkle') {
          const r = item.size * 0.5;
          ctx.beginPath();
          ctx.moveTo(0, -r * 1.4);
          ctx.lineTo(r * 0.35, -r * 0.35);
          ctx.lineTo(r * 1.4, 0);
          ctx.lineTo(r * 0.35, r * 0.35);
          ctx.lineTo(0, r * 1.4);
          ctx.lineTo(-r * 0.35, r * 0.35);
          ctx.lineTo(-r * 1.4, 0);
          ctx.lineTo(-r * 0.35, -r * 0.35);
          ctx.closePath();
          ctx.fill();
        } else if (item.kind === 'petal') {
          ctx.beginPath();
          ctx.ellipse(0, 0, item.size * 0.55, item.size * 0.28, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Cute tiny coquette bow
          const w = item.size * 0.65;
          const h = item.size * 0.4;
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
          ctx.beginPath();
          ctx.arc(0, 0, item.size * 0.16, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }
    },
  });

  return (
    <div className="dreamy-bg-layer" aria-hidden="true">
      <div className="dreamy-cloud dreamy-cloud--one ambient-animated" />
      <div className="dreamy-cloud dreamy-cloud--two ambient-animated" />
      <div className="dreamy-cloud dreamy-cloud--three ambient-animated" />
      <div className="dreamy-orb dreamy-orb--left ambient-animated" />
      <div className="dreamy-orb dreamy-orb--right ambient-animated" />
      <canvas ref={canvasRef} className="dreamy-bg-canvas" />
    </div>
  );
};
