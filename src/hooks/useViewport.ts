import { useEffect, useState } from 'react';
import { getViewportMetrics, ViewportMetrics } from '../utils/responsiveHelpers';

export function useViewport(): ViewportMetrics {
  const [metrics, setMetrics] = useState<ViewportMetrics>(() => getViewportMetrics());

  useEffect(() => {
    let rafId: number | null = null;

    const handleUpdate = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
      rafId = requestAnimationFrame(() => {
        setMetrics(getViewportMetrics());
        rafId = null;
      });
    };

    window.addEventListener('resize', handleUpdate, { passive: true });
    window.addEventListener('orientationchange', handleUpdate, { passive: true });
    window.visualViewport?.addEventListener('resize', handleUpdate, { passive: true });

    const motionQuery =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    motionQuery?.addEventListener('change', handleUpdate);

    return () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
      window.removeEventListener('resize', handleUpdate);
      window.removeEventListener('orientationchange', handleUpdate);
      window.visualViewport?.removeEventListener('resize', handleUpdate);
      motionQuery?.removeEventListener('change', handleUpdate);
    };
  }, []);

  return metrics;
}
