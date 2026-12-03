// Audio Engine — Strict Broadcast Silence Policy
// NO AI announcer voice, NO music, NO crowd noise, NO bid/sold chimes.
// ONLY optional, subtle, very low-volume countdown tick at final 10s / 5s / last seconds.

export interface AudioSettings {
  soundEnabled: boolean;        // Master audio toggle (false = 100% silent)
  countdownTickEnabled: boolean; // Optional subtle tick at 10s, 5s, <=3s
  volume: number;               // 0.0 to 1.0 (very low default)
}

const STORAGE_KEY = 'ipl_auction_audio_settings_v2';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private settings: AudioSettings = {
    soundEnabled: false,        // Muted by default per strict audio policy
    countdownTickEnabled: false,
    volume: 0.25,
  };

  constructor() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        this.settings = {
          soundEnabled: Boolean(parsed.soundEnabled),
          countdownTickEnabled: Boolean(parsed.countdownTickEnabled),
          volume: typeof parsed.volume === 'number' ? Math.max(0, Math.min(1, parsed.volume)) : 0.25,
        };
      }
    } catch {
      // ignore storage errors
    }
  }

  private initContext(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public getSettings(): AudioSettings {
    return { ...this.settings };
  }

  public updateSettings(partial: Partial<AudioSettings>): AudioSettings {
    this.settings = {
      ...this.settings,
      ...partial,
      volume: partial.volume !== undefined ? Math.max(0, Math.min(1, partial.volume)) : this.settings.volume,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settings));
    } catch {
      // ignore storage errors
    }
    return this.getSettings();
  }

  // Subtle, very quiet optional countdown tick ONLY at 10s, 5s, and 3-1s
  public playCountdownTick(secondsLeft: number): void {
    if (!this.settings.soundEnabled || !this.settings.countdownTickEnabled) return;
    if (secondsLeft !== 10 && secondsLeft !== 5 && !(secondsLeft <= 3 && secondsLeft >= 1)) {
      return;
    }

    this.initContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    const freq = secondsLeft <= 3 ? 880 : 620;
    osc.frequency.setValueAtTime(freq, now);

    // Very soft and short click (max 0.08 gain)
    const peakGain = 0.08 * this.settings.volume;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }
}

export const soundEngine = new SoundEngine();
