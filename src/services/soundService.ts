
/**
 * Simple 8-bit sound generator using Web Audio API
 */

class SoundService {
  private ctx: AudioContext | null = null;

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  private playTone(freq: number, duration: number, type: OscillatorType = 'square', volume = 0.1) {
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playScore() {
    this.playTone(880, 0.1, 'square', 0.05);
    setTimeout(() => this.playTone(1320, 0.1, 'square', 0.05), 50);
  }

  playGameOver() {
    this.playTone(440, 0.2, 'sawtooth', 0.1);
    setTimeout(() => this.playTone(330, 0.2, 'sawtooth', 0.1), 150);
    setTimeout(() => this.playTone(220, 0.4, 'sawtooth', 0.1), 300);
  }

  playClick() {
    this.playTone(1000, 0.05, 'sine', 0.05);
  }

  playMatch() {
    this.playTone(523.25, 0.1, 'square', 0.05); // C5
    setTimeout(() => this.playTone(659.25, 0.1, 'square', 0.05), 100); // E5
  }

  playMiss() {
    this.playTone(220, 0.1, 'triangle', 0.1);
  }
}

export const soundService = new SoundService();
