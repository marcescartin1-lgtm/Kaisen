class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.11,
    delay = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playJump() {
    this.playTone(290, 560, 0.13, 'triangle', 0.09);
  }

  playDash() {
    this.playTone(420, 840, 0.11, 'sine', 0.08);
  }

  playCoin() {
    this.playTone(659.25, 987.77, 0.12, 'sine', 0.09, 0);
    this.playTone(987.77, 1318.5, 0.14, 'triangle', 0.07, 0.05);
  }

  playCollectItem() {
    this.playTone(523.25, 783.99, 0.16, 'sine', 0.1, 0);
  }

  playHurt() {
    this.playTone(210, 85, 0.24, 'sawtooth', 0.09, 0);
  }

  playTransform() {
    const notes = [392, 493.88, 587.33, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, n * 1.03, 0.2, 'triangle', 0.1, idx * 0.055);
    });
  }

  playCheckpoint() {
    this.playTone(440, 659.25, 0.16, 'triangle', 0.1, 0);
    this.playTone(659.25, 880, 0.2, 'sine', 0.1, 0.07);
  }

  playPowerMachine() {
    this.playTone(240, 480, 0.16, 'sawtooth', 0.06, 0);
    this.playTone(587.33, 880, 0.22, 'triangle', 0.09, 0.07);
  }

  playLaunch() {
    this.playTone(260, 960, 0.26, 'sine', 0.11, 0);
  }

  playQuizCorrect() {
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((n, idx) => {
      this.playTone(n, n, 0.28, 'triangle', 0.09, idx * 0.06);
    });
  }

  playQuizWrong() {
    this.playTone(220, 165, 0.2, 'triangle', 0.08, 0);
  }
}

export const sound = new SoundEngine();
