/**
 * Indian Classical Wedding Ambience Engine (Raga Bhupali / Yaman)
 * Synthesizes a soothing Tanpura drone + plucked Sitar/Santoor melodic phrases
 * via Web Audio API so background music works reliably offline with zero broken links.
 * Optionally supports playing a user-supplied MP3/audio URL if configured.
 */

// Raga Bhupali auspicious evening/wedding scale in C (Sa, Re, Ga, Pa, Dha, Sa', Re', Ga')
const RAGA_NOTES = [
  261.63, // Sa (C4)
  293.66, // Re (D4)
  329.63, // Ga (E4)
  392.00, // Pa (G4)
  440.00, // Dha (A4)
  523.25, // Sa' (C5)
  587.33, // Re' (D5)
  659.25, // Ga' (E5)
];

// Gentle traditional melodic phrases (indices into RAGA_NOTES)
const MELODY_PHRASES = [
  [0, 1, 2, 4, 3, 2, 1, 0],
  [2, 3, 4, 5, 4, 3, 2, 1],
  [5, 6, 7, 5, 4, 3, 2, 0],
  [3, 4, 5, 4, 2, 1, 2, 0],
];

class IndianMusicEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.delayNode = null;
    this.droneNodes = [];
    this.melodyTimer = null;
    this.phraseIdx = 0;
    this.noteIdx = 0;
    this.isPlaying = false;
    this.audioEl = null;
    this.customUrl = '';
  }

  ensureAudioContext() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioCtx();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

    // Warm stereo-like delay tail for palace courtyard resonance
    const delay = this.ctx.createDelay(1.0);
    delay.delayTime.value = 0.38;
    const feedback = this.ctx.createGain();
    feedback.gain.value = 0.34;
    const wetFilter = this.ctx.createBiquadFilter();
    wetFilter.type = 'lowpass';
    wetFilter.frequency.value = 1800;

    delay.connect(wetFilter);
    wetFilter.connect(feedback);
    feedback.connect(delay);
    wetFilter.connect(this.masterGain);

    this.delayNode = delay;
    this.masterGain.connect(this.ctx.destination);
  }

  startDrone() {
    if (this.droneNodes.length > 0 || !this.ctx) return;

    // Tanpura tuning: Pa (G2), Sa (C3), Sa (C3 slightly detuned), Sa (C4)
    const freqs = [98.0, 130.81, 131.35, 261.63];
    const gains = [0.075, 0.095, 0.085, 0.04];

    freqs.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.value = freq;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 520;
      filter.Q.value = 1.4;

      const gain = this.ctx.createGain();
      gain.gain.value = gains[idx];

      // Gentle breathing LFO simulating cyclic tanpura pluck shimmer
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.value = 0.14 + idx * 0.05;
      lfoGain.gain.value = gains[idx] * 0.35;
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start();
      lfo.start();
      this.droneNodes.push(osc, lfo, gain, filter, lfoGain);
    });
  }

  stopDrone() {
    this.droneNodes.forEach((node) => {
      try {
        if (typeof node.stop === 'function') node.stop();
        node.disconnect();
      } catch {
        // Ignore already stopped oscillators
      }
    });
    this.droneNodes = [];
  }

  pluckSitarNote(freq) {
    if (!this.ctx || !this.isPlaying) return;
    const now = this.ctx.currentTime;

    // Fundamental + harmonic overtone for plucked string warmth
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc1.type = 'triangle';
    osc2.type = 'sine';

    // Subtle meend (graceful pitch glide) into the note
    osc1.frequency.setValueAtTime(freq * 0.985, now);
    osc1.frequency.exponentialRampToValueAtTime(freq, now + 0.09);
    osc2.frequency.setValueAtTime(freq * 2, now);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, now);
    filter.frequency.exponentialRampToValueAtTime(550, now + 2.1);

    const noteGain = this.ctx.createGain();
    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(0.14, now + 0.025);
    noteGain.gain.exponentialRampToValueAtTime(0.0008, now + 2.6);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.value = 0.28;

    osc1.connect(filter);
    osc2.connect(overtoneGain);
    overtoneGain.connect(filter);

    filter.connect(noteGain);
    noteGain.connect(this.masterGain);
    noteGain.connect(this.delayNode);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 2.7);
    osc2.stop(now + 2.7);
  }

  scheduleNextNote() {
    if (!this.isPlaying) return;
    const phrase = MELODY_PHRASES[this.phraseIdx % MELODY_PHRASES.length];
    const freq = RAGA_NOTES[phrase[this.noteIdx]];
    this.pluckSitarNote(freq);

    const isEndOfPhrase = this.noteIdx === phrase.length - 1;
    if (isEndOfPhrase) {
      this.noteIdx = 0;
      this.phraseIdx += 1;
    } else {
      this.noteIdx += 1;
    }

    const delayMs = isEndOfPhrase ? 1650 : 720 + Math.random() * 280;
    this.melodyTimer = window.setTimeout(() => this.scheduleNextNote(), delayMs);
  }

  async play(customUrl = '') {
    this.customUrl = customUrl?.trim() || '';

    if (this.customUrl) {
      try {
        if (!this.audioEl || this.audioEl.src !== this.customUrl) {
          this.audioEl = new Audio(this.customUrl);
          this.audioEl.loop = true;
          this.audioEl.volume = 0.45;
        }
        await this.audioEl.play();
        this.isPlaying = true;
        return true;
      } catch {
        // Fallback to Web Audio Raga synthesizer if custom URL fails
      }
    }

    this.ensureAudioContext();
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    this.isPlaying = true;
    this.startDrone();

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
    this.masterGain.gain.linearRampToValueAtTime(0.55, now + 1.1);

    if (!this.melodyTimer) {
      this.scheduleNextNote();
    }
    return true;
  }

  pause() {
    this.isPlaying = false;
    if (this.melodyTimer) {
      window.clearTimeout(this.melodyTimer);
      this.melodyTimer = null;
    }

    if (this.audioEl) {
      this.audioEl.pause();
    }

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.5);
      window.setTimeout(() => {
        if (!this.isPlaying) {
          this.stopDrone();
        }
      }, 550);
    }
  }
}

export const musicEngine = new IndianMusicEngine();
