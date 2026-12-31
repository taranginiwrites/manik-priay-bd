import { BIRTHDAY_COLORS, randomBetween, randomPick } from './animationHelpers';

export type ConfettiShape = 'rect' | 'square' | 'circle' | 'ribbon' | 'fragment';

export interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  wind: number;
  width: number;
  height: number;
  rotation: number;
  spin: number;
  tilt: number;
  tiltSpeed: number;
  shape: ConfettiShape;
  color: string;
  curveOffset: number;
  settled: boolean;
  bounced: boolean;
  floorY: number;
}

export interface BurstRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
  maxLife: number;
}

const SHAPES: readonly ConfettiShape[] = [
  'rect',
  'square',
  'circle',
  'ribbon',
  'fragment',
];

export function spawnBalloonBurstConfetti(
  x: number,
  y: number,
  count: number,
  viewportHeight: number,
  sizeScale: number
): ConfettiParticle[] {
  const pieces: ConfettiParticle[] = [];
  for (let i = 0; i < count; i++) {
    const angle = randomBetween(0, Math.PI * 2);
    const speed = randomBetween(140, 680);
    const shape = randomPick(SHAPES);
    const baseW =
      shape === 'rect'
        ? randomBetween(12, 24)
        : shape === 'ribbon'
        ? randomBetween(16, 30)
        : shape === 'fragment'
        ? randomBetween(5, 10)
        : randomBetween(8, 16);
    const baseH =
      shape === 'rect'
        ? randomBetween(6, 12)
        : shape === 'ribbon'
        ? randomBetween(5, 9)
        : baseW;

    pieces.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - randomBetween(60, 220),
      gravity: randomBetween(240, 520),
      wind: randomBetween(-55, 55),
      width: baseW * sizeScale,
      height: baseH * sizeScale,
      rotation: randomBetween(0, Math.PI * 2),
      spin: randomBetween(-8, 8),
      tilt: randomBetween(0, Math.PI * 2),
      tiltSpeed: randomBetween(3, 9),
      shape,
      color: randomPick(BIRTHDAY_COLORS),
      curveOffset: randomBetween(-7, 7),
      settled: false,
      bounced: false,
      floorY: viewportHeight - randomBetween(4, 34),
    });
  }
  return pieces;
}

export function drawConfettiPiece(
  ctx: CanvasRenderingContext2D,
  p: ConfettiParticle
) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation);
  if (!p.settled) {
    const flutterScaleY = 0.35 + 0.65 * Math.abs(Math.cos(p.tilt));
    ctx.scale(1, flutterScaleY);
  } else {
    ctx.scale(1, 0.55);
  }
  ctx.fillStyle = p.color;

  if (p.shape === 'circle') {
    ctx.beginPath();
    ctx.arc(0, 0, p.width * 0.44, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.shape === 'fragment') {
    ctx.beginPath();
    ctx.moveTo(-p.width * 0.5, -p.height * 0.3);
    ctx.lineTo(p.width * 0.45, -p.height * 0.45);
    ctx.lineTo(p.width * 0.25, p.height * 0.5);
    ctx.closePath();
    ctx.fill();
  } else if (p.shape === 'ribbon') {
    ctx.beginPath();
    ctx.moveTo(-p.width * 0.5, 0);
    ctx.quadraticCurveTo(0, p.curveOffset, p.width * 0.5, -p.curveOffset * 0.4);
    ctx.lineTo(p.width * 0.5, p.height * 0.6);
    ctx.quadraticCurveTo(
      0,
      p.curveOffset + p.height * 0.6,
      -p.width * 0.5,
      p.height * 0.6
    );
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillRect(-p.width * 0.5, -p.height * 0.5, p.width, p.height);
  }
  ctx.restore();
}
