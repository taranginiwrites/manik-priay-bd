export interface ViewportMetrics {
  width: number;
  height: number;
  dpr: number;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isLandscape: boolean;
  isShortLandscape: boolean;
  isLowPower: boolean;
  reducedMotion: boolean;
}

export function getViewportMetrics(): ViewportMetrics {
  if (typeof window === 'undefined') {
    return {
      width: 1280,
      height: 720,
      dpr: 1,
      isMobile: false,
      isTablet: false,
      isDesktop: true,
      isLandscape: true,
      isShortLandscape: false,
      isLowPower: false,
      reducedMotion: false,
    };
  }

  const vv = window.visualViewport;
  const width = Math.round(vv ? vv.width : window.innerWidth);
  const height = Math.round(vv ? vv.height : window.innerHeight);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const minDim = Math.min(width, height);
  const isLandscape = width > height;
  const isMobile = minDim < 600 || (width < 768 && !isLandscape);
  const isTablet = !isMobile && width <= 1180;
  const isDesktop = !isMobile && !isTablet;
  const isShortLandscape = isLandscape && height < 500;

  const cores = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 4 : 4;
  const isLowPower = isMobile && cores <= 4;

  const reducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return {
    width,
    height,
    dpr,
    isMobile,
    isTablet,
    isDesktop,
    isLandscape,
    isShortLandscape,
    isLowPower,
    reducedMotion,
  };
}

export function getParticleBudget(
  metrics: ViewportMetrics,
  baseCount: number
): number {
  if (metrics.reducedMotion) {
    return Math.max(24, Math.round(baseCount * 0.25));
  }
  if (metrics.isLowPower) {
    return Math.round(baseCount * 0.5);
  }
  if (metrics.isMobile) {
    return Math.round(baseCount * 0.65);
  }
  if (metrics.isTablet) {
    return Math.round(baseCount * 0.85);
  }
  return baseCount;
}
