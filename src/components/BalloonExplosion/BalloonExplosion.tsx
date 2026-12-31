import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useParticleAnimation } from '../../hooks/useParticleAnimation';
import { SceneState } from '../../hooks/useSceneController';
import { ViewportMetrics, getParticleBudget } from '../../utils/responsiveHelpers';
import {
  BALLOON_PALETTE,
  BIRTHDAY_COLORS,
  randomBetween,
  randomPick,
} from '../../utils/animationHelpers';
import {
  BurstRing,
  ConfettiParticle,
  drawConfettiPiece,
  spawnBalloonBurstConfetti,
} from '../../utils/particlePhysics';
import './BalloonExplosion.css';

interface BalloonExplosionProps {
  scene: SceneState;
  viewport: ViewportMetrics;
  paused: boolean;
  onBalloonBurst?: (burstIndex: number) => void;
}

interface Balloon {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rx: number;
  ry: number;
  shape: 'oval' | 'heart';
  rotation: number;
  swayAmp: number;
  swayFreq: number;
  swayPhase: number;
  delay: number;
  burstDelay: number;
  burstStarted: boolean;
  bursted: boolean;
  expandScale: number;
  color: (typeof BALLOON_PALETTE)[number];
  stringLen: number;
}

/**
 * Draws a plump, symmetrical, romantic love-heart balloon silhouette.
 */
function drawHeartBalloonPath(
  ctx: CanvasRenderingContext2D,
  rx: number,
  ry: number
) {
  const w = rx * 1.18;
  const h = ry * 1.05;
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.34);
  // Left lobe: deep top cleft -> rounded top -> wide curve -> bottom point
  ctx.bezierCurveTo(-w * 0.22, -h * 0.96, -w * 1.05, -h * 0.92, -w * 1.05, -h * 0.22);
  ctx.bezierCurveTo(-w * 1.05, h * 0.32, -w * 0.42, h * 0.66, 0, h * 0.96);
  // Right lobe: bottom point -> wide curve -> rounded top -> back to cleft
  ctx.bezierCurveTo(w * 0.42, h * 0.66, w * 1.05, h * 0.32, w * 1.05, -h * 0.22);
  ctx.bezierCurveTo(w * 1.05, -h * 0.92, w * 0.22, -h * 0.96, 0, -h * 0.34);
  ctx.closePath();
}

export const BalloonExplosion: React.FC<BalloonExplosionProps> = ({
  scene,
  viewport,
  paused,
  onBalloonBurst,
}) => {
  const balloonsRef = useRef<Balloon[]>([]);
  const confettiRef = useRef<ConfettiParticle[]>([]);
  const settledRef = useRef<ConfettiParticle[]>([]);
  const ringsRef = useRef<BurstRing[]>([]);
  const explosionStartRef = useRef<number | null>(null);
  const lastSceneRef = useRef<SceneState>(scene);
  const burstAudioCountRef = useRef(0);
  const lastBurstAudioAtRef = useRef(0);
  const onBalloonBurstRef = useRef(onBalloonBurst);
  onBalloonBurstRef.current = onBalloonBurst;

  useEffect(() => {
    const { width, height, isMobile } = viewport;
    const totalBalloons = getParticleBudget(viewport, 118);
    const perSide = Math.ceil(totalBalloons / 2);
    const baseRadius = isMobile
      ? Math.max(18, Math.min(width, height) * 0.058)
      : Math.max(24, Math.min(width, height) * 0.044);

    const created: Balloon[] = [];

    const spawnSide = (side: 'left' | 'right', count: number) => {
      for (let i = 0; i < count; i++) {
        const wave = i / count;
        const delay = wave * 1.95 + randomBetween(0, 0.2);
        const scale = randomBetween(0.75, 1.42);
        const rx = baseRadius * scale;
        const ry = rx * randomBetween(1.16, 1.26);

        const fromCorner = Math.random() < 0.42;
        const startX = fromCorner
          ? side === 'left'
            ? randomBetween(-rx, width * 0.16)
            : randomBetween(width * 0.84, width + rx)
          : side === 'left'
          ? -rx * 1.3
          : width + rx * 1.3;

        const startY = fromCorner
          ? height + ry * 1.2
          : randomBetween(height * 0.18, height * 0.92);

        const targetX =
          side === 'left'
            ? randomBetween(width * 0.08, width * 0.68)
            : randomBetween(width * 0.32, width * 0.92);
        const targetY = randomBetween(height * 0.1, height * 0.82);

        const travelTime = randomBetween(1.3, 2.2);
        const vx = (targetX - startX) / travelTime;
        const vy = (targetY - startY) / travelTime;

        const distFromCenter = Math.abs(targetX - width * 0.5) / (width * 0.5);
        const burstDelay = (1 - distFromCenter) * 0.65 + randomBetween(0.05, 0.32);

        created.push({
          x: startX,
          y: startY,
          vx,
          vy,
          rx,
          ry,
          // 75% romantic love-heart balloons, 25% glossy oval balloons
          shape: i % 4 === 0 ? 'oval' : 'heart',
          rotation: side === 'left' ? randomBetween(0.06, 0.22) : randomBetween(-0.22, -0.06),
          swayAmp: randomBetween(12, 30),
          swayFreq: randomBetween(1.5, 2.8),
          swayPhase: randomBetween(0, Math.PI * 2),
          delay,
          burstDelay,
          burstStarted: false,
          bursted: false,
          expandScale: 1,
          color: randomPick(BALLOON_PALETTE),
          stringLen: ry * randomBetween(1.4, 2.1),
        });
      }
    };

    spawnSide('left', perSide);
    spawnSide('right', perSide);

    balloonsRef.current = created;
    confettiRef.current = [];
    settledRef.current = [];
    ringsRef.current = [];
    explosionStartRef.current = null;
    burstAudioCountRef.current = 0;
    lastBurstAudioAtRef.current = 0;
  }, [viewport.width, viewport.height, viewport.isMobile, viewport.reducedMotion]);

  useEffect(() => {
    lastSceneRef.current = scene;
    if (scene === 'BALLOON_EXPLOSION' && explosionStartRef.current === null) {
      explosionStartRef.current = performance.now();
    }
  }, [scene]);

  const maxActiveConfetti = getParticleBudget(viewport, 680);
  const maxSettledConfetti = getParticleBudget(viewport, 320);
  const perBalloonConfetti = viewport.isMobile ? 6 : 9;
  const sizeScale = viewport.isMobile ? 0.85 : 1.05;

  const canvasRef = useParticleAnimation({
    active: true,
    paused,
    width: viewport.width,
    height: viewport.height,
    dpr: viewport.dpr,
    onFrame: (ctx, dt, elapsed) => {
      const { width, height } = viewport;
      ctx.clearRect(0, 0, width, height);

      const currentScene = lastSceneRef.current;
      const isExploding =
        currentScene === 'BALLOON_EXPLOSION' ||
        currentScene === 'CONFETTI_EXPLOSION' ||
        currentScene === 'CONFETTI_FALLING' ||
        currentScene === 'AUDIENCE_PRESENTATION';

      const now = performance.now();
      const explosionElapsed =
        explosionStartRef.current !== null
          ? (now - explosionStartRef.current) / 1000
          : 0;

      // 1. Settled confetti on floor
      for (const s of settledRef.current) {
        drawConfettiPiece(ctx, s);
      }

      // 2. Balloons (love-heart & glossy oval balloons)
      for (const b of balloonsRef.current) {
        if (b.bursted || elapsed < b.delay) continue;

        if (isExploding && explosionElapsed >= b.burstDelay) {
          b.burstStarted = true;
          b.expandScale += dt * 2.8;
          if (b.expandScale >= 1.28) {
            b.bursted = true;

            // Trigger staggered burst SFX across all 4 variants naturally
            if (
              burstAudioCountRef.current < 12 &&
              now - lastBurstAudioAtRef.current >= 85
            ) {
              lastBurstAudioAtRef.current = now;
              onBalloonBurstRef.current?.(burstAudioCountRef.current);
              burstAudioCountRef.current += 1;
            }

            ringsRef.current.push({
              x: b.x,
              y: b.y,
              radius: b.rx * 0.6,
              maxRadius: b.rx * 3.1,
              color: b.color.highlight,
              life: 0,
              maxLife: 0.36,
            });

            if (confettiRef.current.length < maxActiveConfetti) {
              const room = maxActiveConfetti - confettiRef.current.length;
              const spawnCount = Math.min(perBalloonConfetti, room);
              const pieces = spawnBalloonBurstConfetti(
                b.x,
                b.y,
                spawnCount,
                height,
                sizeScale
              );
              confettiRef.current.push(...pieces);
            }
            continue;
          }
        } else {
          b.vx *= 1 - 0.55 * dt;
          b.vy *= 1 - 0.55 * dt;
          const swayX = Math.cos(elapsed * b.swayFreq + b.swayPhase) * b.swayAmp * dt;
          const bobY = Math.sin(elapsed * b.swayFreq * 0.8 + b.swayPhase) * 14 * dt;

          b.x += b.vx * dt + swayX;
          b.y += b.vy * dt + bobY;

          if (b.y < b.ry * 1.1) b.vy = Math.abs(b.vy) * 0.5;
          if (b.y > height - b.ry * 1.2 && elapsed > b.delay + 0.8) {
            b.vy = -Math.abs(b.vy) * 0.6;
          }
          b.rotation = Math.sin(elapsed * 1.6 + b.swayPhase) * 0.14;
        }

        const rx = b.rx * b.expandScale;
        const ry = b.ry * b.expandScale;

        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rotation);

        // Soft pastel curling ribbon
        const ribbonTop = b.shape === 'heart' ? ry * 1.01 : ry + 3;
        ctx.beginPath();
        ctx.moveTo(0, ribbonTop);
        const waveX = Math.sin(elapsed * 3 + b.swayPhase) * 10;
        ctx.quadraticCurveTo(
          waveX,
          ribbonTop + b.stringLen * 0.5,
          waveX * 0.4,
          ribbonTop + b.stringLen
        );
        ctx.strokeStyle = 'rgba(217, 160, 168, 0.72)';
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Knot
        ctx.beginPath();
        ctx.moveTo(-4, ribbonTop + 2);
        ctx.lineTo(4, ribbonTop + 2);
        ctx.lineTo(0, ribbonTop - 4);
        ctx.closePath();
        ctx.fillStyle = b.color.shade;
        ctx.fill();

        // Soft drop shadow
        ctx.shadowColor = 'rgba(155, 73, 107, 0.22)';
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 6;

        // 3D pastel radial gradient
        const grad = ctx.createRadialGradient(
          -rx * 0.32,
          -ry * 0.34,
          rx * 0.08,
          0,
          0,
          ry * 1.18
        );
        grad.addColorStop(0, b.color.highlight);
        grad.addColorStop(0.46, b.color.body);
        grad.addColorStop(1, b.color.shade);

        ctx.fillStyle = grad;
        if (b.shape === 'heart') {
          drawHeartBalloonPath(ctx, rx, ry);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // Specular gloss highlight (positioned on left lobe for heart)
        ctx.shadowColor = 'transparent';
        ctx.beginPath();
        if (b.shape === 'heart') {
          ctx.ellipse(
            -rx * 0.46,
            -ry * 0.38,
            rx * 0.19,
            ry * 0.22,
            -0.5,
            0,
            Math.PI * 2
          );
        } else {
          ctx.ellipse(
            -rx * 0.34,
            -ry * 0.28,
            rx * 0.17,
            ry * 0.26,
            -0.45,
            0,
            Math.PI * 2
          );
        }
        ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
        ctx.fill();

        ctx.restore();
      }

      // 3. Soft magical burst rings
      for (let i = ringsRef.current.length - 1; i >= 0; i--) {
        const ring = ringsRef.current[i];
        ring.life += dt;
        if (ring.life >= ring.maxLife) {
          ringsRef.current.splice(i, 1);
          continue;
        }
        const t = ring.life / ring.maxLife;
        const r = ring.radius + (ring.maxRadius - ring.radius) * t;
        ctx.save();
        ctx.globalAlpha = (1 - t) * 0.85;
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = 2.8 * (1 - t);
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, r, 0, Math.PI * 2);
        ctx.stroke();

        if (t < 0.35) {
          ctx.fillStyle = randomPick(BIRTHDAY_COLORS);
          ctx.globalAlpha = (1 - t / 0.35) * 0.55;
          ctx.beginPath();
          ctx.arc(ring.x, ring.y, r * 0.34, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 4. Active falling confetti
      for (let i = confettiRef.current.length - 1; i >= 0; i--) {
        const p = confettiRef.current[i];
        p.vx += (p.wind + Math.sin(elapsed * 2.2 + p.tilt) * 42) * dt;
        p.vx *= 1 - 0.8 * dt;
        p.vy += p.gravity * dt;
        p.vy = Math.min(p.vy, 540);

        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rotation += p.spin * dt;
        p.tilt += p.tiltSpeed * dt;

        if (p.x < -30) p.x = width + 20;
        if (p.x > width + 30) p.x = -20;

        if (p.y >= p.floorY) {
          if (!p.bounced && Math.random() < 0.35) {
            p.y = p.floorY;
            p.vy = -Math.abs(p.vy) * 0.22;
            p.vx *= 0.45;
            p.bounced = true;
          } else {
            p.y = p.floorY;
            p.settled = true;
            p.vx = 0;
            p.vy = 0;
            p.spin = 0;
            if (settledRef.current.length >= maxSettledConfetti) {
              settledRef.current.shift();
            }
            settledRef.current.push(p);
            confettiRef.current.splice(i, 1);
            continue;
          }
        }

        drawConfettiPiece(ctx, p);
      }
    },
  });

  const veilOpacity =
    scene === 'BALLOON_INVASION' || scene === 'BALLOON_EXPLOSION'
      ? 1
      : scene === 'CONFETTI_EXPLOSION'
      ? 0.45
      : 0;

  return (
    <motion.div
      className="scene-layer balloon-confetti-layer"
      aria-hidden="true"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.75, ease: 'easeInOut' } }}
    >
      <motion.div
        className="balloon-backdrop-veil"
        animate={{ opacity: veilOpacity }}
        transition={{ duration: 1.1, ease: 'easeInOut' }}
      />
      <canvas ref={canvasRef} className="balloon-confetti-canvas" />
    </motion.div>
  );
};
