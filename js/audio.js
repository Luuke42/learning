const MUTE_KEY = 'lernwelt_muted_v1';

class SoundFXManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
    try {
      this.muted = localStorage.getItem(MUTE_KEY) === '1';
    } catch {
      this.muted = false;
    }
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  unlock() {
    this.ensureContext();
  }

  isMuted() {
    return this.muted;
  }

  setMuted(nextMuted) {
    this.muted = Boolean(nextMuted);
    try {
      localStorage.setItem(MUTE_KEY, this.muted ? '1' : '0');
    } catch {
      // Ignore storage errors in private mode
    }
    if (this.muted && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore speech synthesis cancel errors
      }
    }
    return this.muted;
  }

  toggleMute() {
    return this.setMuted(!this.muted);
  }

  playTone(freq, { startOffset = 0, duration = 0.16, type = 'sine', gain = 0.14, endFreq = null } = {}) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.exponentialRampToValueAtTime(gain, now + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(amp);
    amp.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playSwipe() {
    this.playTone(300, {
      duration: 0.09,
      type: 'triangle',
      gain: 0.08,
      endFreq: 480
    });
  }

  playClick() {
    this.playTone(540, {
      duration: 0.06,
      type: 'triangle',
      gain: 0.07,
      endFreq: 420
    });
  }

  playCorrect(streak = 1) {
    if (streak > 0 && streak % 5 === 0) {
      const fanfare = [523.25, 659.25, 783.99, 1046.5, 880.0, 1046.5];
      fanfare.forEach((freq, idx) => {
        this.playTone(freq, {
          startOffset: idx * 0.075,
          duration: idx === fanfare.length - 1 ? 0.34 : 0.16,
          type: 'triangle',
          gain: 0.13
        });
      });
      return;
    }

    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, idx) => {
      this.playTone(freq, {
        startOffset: idx * 0.065,
        duration: idx === chord.length - 1 ? 0.28 : 0.16,
        type: 'triangle',
        gain: 0.12
      });
    });
  }

  playWrong() {
    // Gentle descending marimba notes -- friendly and encouraging for kids
    this.playTone(329.63, {
      startOffset: 0,
      duration: 0.18,
      type: 'sine',
      gain: 0.11,
      endFreq: 310
    });
    this.playTone(261.63, {
      startOffset: 0.14,
      duration: 0.26,
      type: 'sine',
      gain: 0.1,
      endFreq: 246.94
    });
  }

  playBonus() {
    this.playTone(880, { startOffset: 0, duration: 0.14, type: 'triangle', gain: 0.11 });
    this.playTone(1318.51, { startOffset: 0.08, duration: 0.22, type: 'triangle', gain: 0.11 });
  }

  playXyloNote(freq, duration = 0.42) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const amp = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.18, now);
    overtoneGain.gain.exponentialRampToValueAtTime(0.01, now + Math.min(0.14, duration * 0.4));

    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.exponentialRampToValueAtTime(0.22, now + 0.008);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc1.connect(amp);
    osc2.connect(overtoneGain);
    overtoneGain.connect(amp);
    amp.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.02);
    osc2.stop(now + duration + 0.02);
  }

  playCoin() {
    this.playTone(1180, { startOffset: 0, duration: 0.08, type: 'sine', gain: 0.11, endFreq: 1320 });
    this.playTone(1760, { startOffset: 0.06, duration: 0.18, type: 'sine', gain: 0.1 });
  }

  speakGerman(text) {
    if (this.muted || typeof window === 'undefined' || !('speechSynthesis' in window) || !text) {
      return;
    }
    try {
      const synth = window.speechSynthesis;
      synth.cancel();
      const utterance = new SpeechSynthesisUtterance(String(text));
      utterance.lang = 'de-DE';
      utterance.rate = 0.92;
      utterance.pitch = 1.05;
      const voices = synth.getVoices ? synth.getVoices() : [];
      const germanVoice =
        voices.find((v) => v.lang && v.lang.toLowerCase() === 'de-de') ||
        voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('de'));
      if (germanVoice) {
        utterance.voice = germanVoice;
      }
      synth.speak(utterance);
    } catch {
      // Ignore speech synthesis errors on unsupported browsers
    }
  }
}

export const SoundFX = new SoundFXManager();
