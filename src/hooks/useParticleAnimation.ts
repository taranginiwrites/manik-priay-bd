import { useEffect, useRef } from 'react';

interface UseParticleAnimationOptions {
  active: boolean;
  paused?: boolean;
  onFrame: (ctx: CanvasRenderingContext2D, dt: number, elapsed: number) => void;
  width: number;
  height: number;
  dpr: number;
}

export function useParticleAnimation({
  active,
  paused = false,
  onFrame,
  width,
  height,
  dpr,
}: UseParticleAnimationOptions) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onFrameRef = useRef(onFrame);
  onFrameRef.current = onFrame;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }, [width, height, dpr]);

  useEffect(() => {
    if (!active || paused) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    const loop = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const elapsed = (now - startTime) / 1000;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      onFrameRef.current(ctx, dt, elapsed);

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [active, paused, dpr]);

  return canvasRef;
}
