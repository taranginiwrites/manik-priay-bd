const DEFAULT_VIDEO_URL =
  'https://res.cloudinary.com/in3tzffn/video/upload/v1798514028/HappyBirthdayWish.mp4';

function resolveVideoUrl(): string {
  const envUrl = import.meta.env.VITE_BIRTHDAY_VIDEO_URL?.trim();
  if (!envUrl) {
    if (import.meta.env.DEV) {
      console.warn(
        '[assets] VITE_BIRTHDAY_VIDEO_URL is not set; falling back to default video URL.'
      );
    }
    return DEFAULT_VIDEO_URL;
  }
  return envUrl;
}

function resolveEnvAsset(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : fallback;
}

export const ASSET_CONFIG = {
  video: {
    birthdayWish: resolveVideoUrl(),
  },
  gifs: {
    soni: '/assets/gifs/HappyBirthdaySoni.gif',
    milkMocha: '/assets/gifs/milk-mocha.gif',
    happyBirthday: '/assets/gifs/HappyBirthday.gif',
  },
  audio: {
    balloonsArrive: resolveEnvAsset(
      import.meta.env.VITE_AUDIO_BALLOONS_ARRIVE,
      '/assets/audio/balloons-arrive.mp3'
    ),
    balloonBurst: resolveEnvAsset(
      import.meta.env.VITE_AUDIO_BALLOON_BURST,
      '/assets/audio/balloon-burst.mp3'
    ),
    balloonBursts: [
      resolveEnvAsset(
        import.meta.env.VITE_AUDIO_BALLOON_BURST_1,
        '/assets/audio/balloon-burst.mp3'
      ),
      resolveEnvAsset(
        import.meta.env.VITE_AUDIO_BALLOON_BURST_2,
        '/assets/audio/balloon-burst2.mp3'
      ),
      resolveEnvAsset(
        import.meta.env.VITE_AUDIO_BALLOON_BURST_3,
        '/assets/audio/balloon-burst3.mp3'
      ),
      resolveEnvAsset(
        import.meta.env.VITE_AUDIO_BALLOON_BURST_4,
        '/assets/audio/balloon-burst4.mp3'
      ),
    ] as const,
    confettiBurst: resolveEnvAsset(
      import.meta.env.VITE_AUDIO_CONFETTI_BURST,
      '/assets/audio/confetti-burst.mp3'
    ),
    party: resolveEnvAsset(
      import.meta.env.VITE_AUDIO_PARTY,
      '/assets/audio/party.m4a'
    ),
    curtainOpen: resolveEnvAsset(
      import.meta.env.VITE_AUDIO_CURTAIN_OPEN,
      '/assets/audio/curtain-open.mp3'
    ),
    curtainClose: resolveEnvAsset(
      import.meta.env.VITE_AUDIO_CURTAIN_CLOSE,
      '/assets/audio/curtain-close.mp3'
    ),
    happyBirthdayMusic: resolveEnvAsset(
      import.meta.env.VITE_AUDIO_HAPPY_BIRTHDAY,
      '/assets/audio/happy-birthday-music.mp3'
    ),
  },
} as const;

export const BIRTHDAY_VIDEO_URL = ASSET_CONFIG.video.birthdayWish;
