import { ASSET_CONFIG } from '../config/assets';

export type SoundName =
  | 'balloonsArrive'
  | 'balloonBurst'
  | 'confettiBurst'
  | 'party'
  | 'curtainOpen'
  | 'curtainClose';

export type MusicName = 'happyBirthdayMusic';
export type AudioTrackName = SoundName | MusicName;

interface TrackEntry {
  audio: HTMLAudioElement;
  src: string;
  volume: number;
  unavailable: boolean;
  priming: boolean;
  fadeTimer: number | null;
}

const SOUND_REGISTRY: Record<AudioTrackName, { src: string; defaultVolume: number }> = {
  balloonsArrive: { src: ASSET_CONFIG.audio.balloonsArrive, defaultVolume: 0.7 },
  balloonBurst: { src: ASSET_CONFIG.audio.balloonBurst, defaultVolume: 0.8 },
  confettiBurst: { src: ASSET_CONFIG.audio.confettiBurst, defaultVolume: 0.75 },
  party: { src: ASSET_CONFIG.audio.party, defaultVolume: 0.78 },
  curtainOpen: { src: ASSET_CONFIG.audio.curtainOpen, defaultVolume: 0.75 },
  curtainClose: { src: ASSET_CONFIG.audio.curtainClose, defaultVolume: 0.7 },
  happyBirthdayMusic: {
    src: ASSET_CONFIG.audio.happyBirthdayMusic,
    defaultVolume: 0.65,
  },
};

const SFX_NAMES: readonly SoundName[] = [
  'balloonsArrive',
  'balloonBurst',
  'confettiBurst',
  'party',
  'curtainOpen',
  'curtainClose',
];

type StateListener = (state: { isMuted: boolean; autoplayBlocked: boolean }) => void;

class ModularAudioManager {
  private tracks = new Map<AudioTrackName, TrackEntry>();
  private burstPool: TrackEntry[][] = [];
  private burstPoolCursor: number[] = [0, 0, 0, 0];
  private playedKeys = new Set<string>();
  private listeners = new Set<StateListener>();
  private _isMuted = false;
  private _autoplayBlocked = false;

  get isMuted(): boolean {
    return this._isMuted;
  }

  get autoplayBlocked(): boolean {
    return this._autoplayBlocked;
  }

  subscribe(listener: StateListener): () => void {
    this.listeners.add(listener);
    listener({ isMuted: this._isMuted, autoplayBlocked: this._autoplayBlocked });
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    const snapshot = {
      isMuted: this._isMuted,
      autoplayBlocked: this._autoplayBlocked,
    };
    this.listeners.forEach((fn) => fn(snapshot));
  }

  private createEntry(src: string, defaultVolume: number): TrackEntry | null {
    if (typeof Audio === 'undefined' || !src) return null;

    const audio = new Audio();
    audio.preload = 'none';
    audio.src = src;
    audio.volume = this._isMuted ? 0 : defaultVolume;

    const entry: TrackEntry = {
      audio,
      src,
      volume: defaultVolume,
      unavailable: false,
      priming: false,
      fadeTimer: null,
    };

    audio.addEventListener(
      'error',
      () => {
        entry.unavailable = true;
      },
      { once: true }
    );

    return entry;
  }

  private getOrCreateTrack(name: AudioTrackName): TrackEntry | null {
    const existing = this.tracks.get(name);
    if (existing) return existing;

    const def = SOUND_REGISTRY[name];
    const entry = this.createEntry(def.src, def.defaultVolume);
    if (!entry) return null;

    this.tracks.set(name, entry);
    return entry;
  }

  private getOrCreateBurstVoice(variantIdx: number): TrackEntry | null {
    const srcs = ASSET_CONFIG.audio.balloonBursts;
    const safeVariant = ((variantIdx % srcs.length) + srcs.length) % srcs.length;

    if (!this.burstPool[safeVariant]) {
      this.burstPool[safeVariant] = [];
    }

    const voices = this.burstPool[safeVariant];
    const cursor = this.burstPoolCursor[safeVariant] ?? 0;

    // 2 overlapping voices per burst variant (max 8 Audio objects total)
    if (voices.length < 2) {
      const entry = this.createEntry(srcs[safeVariant], 0.78);
      if (!entry) return null;
      voices.push(entry);
      this.burstPoolCursor[safeVariant] = (voices.length) % 2;
      return entry;
    }

    const chosen = voices[cursor % voices.length];
    this.burstPoolCursor[safeVariant] = (cursor + 1) % voices.length;
    return chosen;
  }

  private clearFade(entry: TrackEntry) {
    if (entry.fadeTimer !== null) {
      window.clearInterval(entry.fadeTimer);
      entry.fadeTimer = null;
    }
  }

  playBalloonBurst(burstIndex: number): void {
    if (this._isMuted) return;

    const variantIdx = burstIndex % ASSET_CONFIG.audio.balloonBursts.length;
    const entry = this.getOrCreateBurstVoice(variantIdx);
    if (!entry || entry.unavailable) return;

    try {
      entry.priming = false;
      entry.audio.muted = false;
      entry.audio.loop = false;
      entry.audio.currentTime = 0;
      // Slight natural pitch & volume variation so repeated pops feel organic
      const pitchJitter = 0.92 + ((burstIndex * 37) % 17) * 0.01;
      const volJitter = 0.68 + ((burstIndex * 23) % 11) * 0.02;
      entry.audio.playbackRate = pitchJitter;
      entry.audio.volume = volJitter;

      const playPromise = entry.audio.play();
      if (playPromise !== undefined) {
        playPromise.catch((err: unknown) => {
          const errName =
            err && typeof err === 'object' && 'name' in err
              ? String((err as { name: unknown }).name)
              : '';
          if (errName === 'NotAllowedError') {
            this._autoplayBlocked = true;
            this.notify();
          } else {
            entry.unavailable = true;
          }
        });
      }
    } catch {
      entry.unavailable = true;
    }
  }

  playSound(name: SoundName, eventKey?: string): void {
    if (eventKey) {
      if (this.playedKeys.has(eventKey)) return;
      this.playedKeys.add(eventKey);
    }

    if (this._isMuted) return;

    const entry = this.getOrCreateTrack(name);
    if (!entry || entry.unavailable) return;

    try {
      this.clearFade(entry);
      entry.priming = false;
      entry.audio.muted = false;
      entry.audio.loop = false;
      entry.audio.currentTime = 0;
      entry.audio.volume = entry.volume;

      const playPromise = entry.audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            if (this._autoplayBlocked) {
              this._autoplayBlocked = false;
              this.notify();
            }
          })
          .catch((err: unknown) => {
            const errName =
              err && typeof err === 'object' && 'name' in err
                ? String((err as { name: unknown }).name)
                : '';
            if (errName === 'NotAllowedError') {
              this._autoplayBlocked = true;
              this.notify();
            } else {
              entry.unavailable = true;
            }
          });
      }
    } catch {
      entry.unavailable = true;
    }
  }

  stopSound(name: SoundName): void {
    const entry = this.tracks.get(name);
    if (!entry) return;
    this.clearFade(entry);
    try {
      entry.audio.pause();
      entry.audio.currentTime = 0;
    } catch {
      // Ignore
    }
  }

  stopAllEffects(): void {
    for (const name of SFX_NAMES) {
      this.stopSound(name);
    }
    for (const voices of this.burstPool) {
      if (!voices) continue;
      for (const entry of voices) {
        try {
          entry.audio.pause();
          entry.audio.currentTime = 0;
        } catch {
          // Ignore
        }
      }
    }
  }

  playMusic(
    name: MusicName,
    options: { loop?: boolean; fadeInMs?: number; eventKey?: string } = {}
  ): void {
    const { loop = true, fadeInMs = 1200, eventKey } = options;
    if (eventKey) {
      if (this.playedKeys.has(eventKey)) return;
      this.playedKeys.add(eventKey);
    }

    const entry = this.getOrCreateTrack(name);
    if (!entry || entry.unavailable) return;

    try {
      this.clearFade(entry);
      entry.audio.loop = loop;
      entry.audio.currentTime = 0;

      if (this._isMuted) {
        entry.audio.volume = 0;
        return;
      }

      const targetVol = entry.volume;
      entry.audio.volume = fadeInMs > 0 ? 0.02 : targetVol;

      const playPromise = entry.audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            if (this._autoplayBlocked) {
              this._autoplayBlocked = false;
              this.notify();
            }
            if (fadeInMs > 0 && !this._isMuted) {
              const steps = 20;
              const stepMs = Math.max(25, Math.round(fadeInMs / steps));
              let step = 0;
              entry.fadeTimer = window.setInterval(() => {
                step += 1;
                if (this._isMuted) {
                  entry.audio.volume = 0;
                  this.clearFade(entry);
                  return;
                }
                const ratio = Math.min(1, step / steps);
                entry.audio.volume = targetVol * ratio;
                if (ratio >= 1) {
                  this.clearFade(entry);
                }
              }, stepMs);
            }
          })
          .catch((err: unknown) => {
            const errName =
              err && typeof err === 'object' && 'name' in err
                ? String((err as { name: unknown }).name)
                : '';
            if (errName === 'NotAllowedError') {
              this._autoplayBlocked = true;
              this.notify();
            } else {
              entry.unavailable = true;
            }
          });
      }
    } catch {
      entry.unavailable = true;
    }
  }

  stopMusic(name: MusicName): void {
    const entry = this.tracks.get(name);
    if (!entry) return;
    this.clearFade(entry);
    try {
      entry.audio.pause();
      entry.audio.currentTime = 0;
    } catch {
      // Ignore
    }
  }

  setMuted(muted: boolean): void {
    this._isMuted = muted;
    this.tracks.forEach((entry) => {
      this.clearFade(entry);
      if (muted) {
        entry.audio.volume = 0;
        try {
          entry.audio.pause();
        } catch {
          // Ignore
        }
      } else {
        entry.audio.volume = entry.volume;
      }
    });
    for (const voices of this.burstPool) {
      if (!voices) continue;
      for (const entry of voices) {
        if (muted) {
          entry.audio.volume = 0;
          try {
            entry.audio.pause();
          } catch {
            // Ignore
          }
        }
      }
    }
    if (!muted) {
      this._autoplayBlocked = false;
    }
    this.notify();
  }

  setVolume(name: AudioTrackName, volume: number): void {
    const clamped = Math.max(0, Math.min(1, volume));
    const entry = this.getOrCreateTrack(name);
    if (!entry) return;
    entry.volume = clamped;
    if (!this._isMuted) {
      entry.audio.volume = clamped;
    }
  }

  unlock(): void {
    if (this._autoplayBlocked) {
      this._autoplayBlocked = false;
      this.notify();
    }
  }

  /**
   * Must be called synchronously inside a user gesture (click / tap / keydown)
   * so browsers (including iOS Safari & Chrome) allow subsequent audio playback.
   */
  unlockWithGesture(): void {
    this._autoplayBlocked = false;

    const entriesToPrime: TrackEntry[] = [];
    const arrives = this.getOrCreateTrack('balloonsArrive');
    if (arrives) entriesToPrime.push(arrives);

    for (let i = 0; i < ASSET_CONFIG.audio.balloonBursts.length; i++) {
      const burst = this.getOrCreateBurstVoice(i);
      if (burst) entriesToPrime.push(burst);
    }

    const confetti = this.getOrCreateTrack('confettiBurst');
    if (confetti) entriesToPrime.push(confetti);
    const party = this.getOrCreateTrack('party');
    if (party) entriesToPrime.push(party);
    const curtainOpen = this.getOrCreateTrack('curtainOpen');
    if (curtainOpen) entriesToPrime.push(curtainOpen);
    const curtainClose = this.getOrCreateTrack('curtainClose');
    if (curtainClose) entriesToPrime.push(curtainClose);
    const music = this.getOrCreateTrack('happyBirthdayMusic');
    if (music) entriesToPrime.push(music);

    for (const entry of entriesToPrime) {
      if (entry.unavailable) continue;
      try {
        const prevVol = entry.volume;
        entry.priming = true;
        entry.audio.muted = true;
        entry.audio.volume = 0;
        const p = entry.audio.play();
        if (p !== undefined) {
          p.then(() => {
            if (entry.priming) {
              entry.audio.pause();
              entry.audio.currentTime = 0;
              entry.audio.muted = false;
              entry.audio.volume = this._isMuted ? 0 : prevVol;
            }
            entry.priming = false;
          }).catch(() => {
            entry.priming = false;
            entry.audio.muted = false;
            entry.audio.volume = this._isMuted ? 0 : prevVol;
          });
        } else {
          entry.priming = false;
          entry.audio.muted = false;
          entry.audio.volume = this._isMuted ? 0 : prevVol;
        }
      } catch {
        entry.priming = false;
      }
    }

    this.notify();
  }

  resetAll(): void {
    this.stopAllEffects();
    this.stopMusic('happyBirthdayMusic');
    this.playedKeys.clear();
  }

  dispose(): void {
    this.resetAll();
    this.tracks.clear();
    this.burstPool = [];
    this.listeners.clear();
  }
}

export const AudioManager = new ModularAudioManager();
