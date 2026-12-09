class RetroSoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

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

  public setMuted(m: boolean) {
    this.muted = m;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private tone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'square',
    volume = 0.08,
    endFreq?: number,
    delaySec = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + durationSec);
    }

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public playStamp() {
    this.tone(110, 0.14, 'sawtooth', 0.14, 42);
    this.tone(240, 0.08, 'square', 0.08, 90, 0.04);
  }

  public playSpinStart() {
    this.tone(220, 0.06, 'square', 0.06, 440);
    this.tone(330, 0.06, 'square', 0.06, 520, 0.05);
  }

  public playReelStop(lineIdx = 0) {
    this.tone(180 + lineIdx * 55, 0.05, 'square', 0.05, 120);
  }

  public playCoin() {
    this.tone(784, 0.06, 'square', 0.06);
    this.tone(1046, 0.1, 'square', 0.06, undefined, 0.055);
  }

  public playHit() {
    this.tone(180, 0.1, 'sawtooth', 0.11, 55);
    this.tone(95, 0.12, 'square', 0.09, 40, 0.02);
  }

  public playPlayerHurt() {
    this.tone(140, 0.18, 'sawtooth', 0.14, 38);
    this.tone(90, 0.18, 'square', 0.1, 30, 0.03);
  }

  public playShield() {
    this.tone(360, 0.08, 'triangle', 0.09, 580);
  }

  public playHeal() {
    this.tone(440, 0.08, 'triangle', 0.08);
    this.tone(660, 0.12, 'triangle', 0.08, undefined, 0.07);
  }

  public playCounter() {
    this.tone(520, 0.07, 'square', 0.09, 980);
    this.tone(980, 0.1, 'square', 0.08, 1240, 0.06);
  }

  public playCoinFlip(win: boolean) {
    if (win) {
      this.tone(587, 0.07, 'square', 0.09);
      this.tone(880, 0.08, 'square', 0.09, undefined, 0.06);
      this.tone(1174, 0.15, 'square', 0.1, undefined, 0.12);
    } else {
      this.tone(240, 0.12, 'sawtooth', 0.11, 120);
      this.tone(130, 0.2, 'sawtooth', 0.12, 55, 0.1);
    }
  }

  public playBossAppear() {
    this.tone(120, 0.25, 'sawtooth', 0.14, 55);
    this.tone(85, 0.35, 'square', 0.12, 42, 0.15);
    this.tone(60, 0.4, 'sawtooth', 0.14, 35, 0.32);
  }

  public playPauseShatter() {
    this.tone(920, 0.06, 'square', 0.1, 260);
    this.tone(640, 0.08, 'sawtooth', 0.1, 140, 0.04);
    this.tone(320, 0.15, 'square', 0.09, 70, 0.08);
  }

  public playPauseRepair() {
    this.tone(440, 0.07, 'square', 0.08);
    this.tone(554, 0.07, 'square', 0.08, undefined, 0.07);
    this.tone(659, 0.09, 'square', 0.08, undefined, 0.14);
    this.tone(880, 0.16, 'square', 0.1, undefined, 0.21);
  }

  public playPhase2() {
    this.tone(300, 0.15, 'sawtooth', 0.12, 620);
    this.tone(320, 0.15, 'sawtooth', 0.12, 740, 0.16);
  }

  public playLaser() {
    this.tone(820, 0.05, 'square', 0.05, 220);
  }

  public playBossDefeat() {
    this.tone(330, 0.12, 'square', 0.11);
    this.tone(440, 0.12, 'square', 0.11, undefined, 0.1);
    this.tone(554, 0.12, 'square', 0.11, undefined, 0.2);
    this.tone(659, 0.25, 'square', 0.12, undefined, 0.3);
    this.tone(100, 0.35, 'sawtooth', 0.12, 35, 0.35);
  }

  public playDeath() {
    this.tone(220, 0.22, 'sawtooth', 0.12, 160);
    this.tone(160, 0.24, 'sawtooth', 0.12, 110, 0.2);
    this.tone(110, 0.45, 'sawtooth', 0.14, 48, 0.42);
  }
}

export const sound = new RetroSoundEngine();
