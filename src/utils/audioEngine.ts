import type { FilmScene } from '../data/filmData';

type Mood = FilmScene['musicMood'];

const MOOD_CHORDS: Record<Mood, number[]> = {
  dawn: [220.0, 277.18, 329.63, 440.0], // A major warm
  tension: [196.0, 233.08, 293.66, 349.23], // G minor 7 moody
  innovation: [246.94, 293.66, 369.99, 440.0], // B minor 7 uplifting
  pulse: [261.63, 329.63, 392.0, 493.88], // C maj 7 clean tech
  telemetry: [220.0, 261.63, 329.63, 392.0], // A min 7 analytical
  impact: [293.66, 369.99, 440.0, 554.37], // D maj 7 hopeful
  finale: [261.63, 329.63, 392.0, 523.25], // C major triumphant
};

class DocumentaryAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private padGain: GainNode | null = null;
  private pulseTimer: number | null = null;
  private padOscs: OscillatorNode[] = [];
  private currentMood: Mood = 'dawn';
  private musicVolume = 0.28;
  private musicMuted = false;
  private activeStudioAudio: HTMLAudioElement | null = null;
  private voiceMuted = false;
  private voiceVolume = 0.9;

  private ensureContext() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.musicMuted ? 0 : this.musicVolume;
      this.masterGain.connect(this.ctx.destination);

      this.padGain = this.ctx.createGain();
      this.padGain.gain.value = 0.35;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 780;
      filter.Q.value = 0.8;

      this.padGain.connect(filter);
      filter.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  public startScore(mood: Mood) {
    try {
      this.ensureContext();
      this.currentMood = mood;
      this.rebuildPad();
      this.startArpPulse();
    } catch {
      // Ignore Web Audio restriction errors before user gesture
    }
  }

  public updateMood(mood: Mood) {
    if (this.currentMood === mood && this.padOscs.length > 0) return;
    this.currentMood = mood;
    if (this.ctx && this.padOscs.length > 0) {
      const chord = MOOD_CHORDS[mood];
      const now = this.ctx.currentTime;
      this.padOscs.forEach((osc, i) => {
        const freq = chord[i % chord.length] * (i === 0 ? 0.5 : 1);
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq), now + 1.8);
      });
    }
  }

  private rebuildPad() {
    if (!this.ctx || !this.padGain) return;
    this.padOscs.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // noop
      }
    });
    this.padOscs = [];

    const chord = MOOD_CHORDS[this.currentMood];
    chord.forEach((freq, idx) => {
      if (!this.ctx || !this.padGain) return;
      const osc = this.ctx.createOscillator();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.value = idx === 0 ? freq * 0.5 : freq;
      osc.detune.value = (idx - 1.5) * 4;
      osc.connect(this.padGain);
      osc.start();
      this.padOscs.push(osc);
    });
  }

  private startArpPulse() {
    if (this.pulseTimer !== null) {
      window.clearInterval(this.pulseTimer);
    }
    let step = 0;
    this.pulseTimer = window.setInterval(() => {
      if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
      if (this.musicMuted) return;

      const chord = MOOD_CHORDS[this.currentMood];
      const noteFreq = chord[step % chord.length] * (step % 4 === 3 ? 2 : 1);
      step += 1;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = noteFreq;

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 1.4);
    }, 900);
  }

  public stopScore() {
    if (this.pulseTimer !== null) {
      window.clearInterval(this.pulseTimer);
      this.pulseTimer = null;
    }
    this.padOscs.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // noop
      }
    });
    this.padOscs = [];
  }

  public setMusicVolume(val: number) {
    this.musicVolume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.musicMuted ? 0 : this.musicVolume,
        this.ctx.currentTime,
        0.1
      );
    }
  }

  public setMusicMuted(muted: boolean) {
    this.musicMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        muted ? 0 : this.musicVolume,
        this.ctx.currentTime,
        0.1
      );
    }
  }

  public setVoiceMuted(muted: boolean) {
    this.voiceMuted = muted;
    if (muted) {
      this.stopVoice();
    }
  }

  public setVoiceVolume(val: number) {
    this.voiceVolume = Math.max(0, Math.min(1, val));
    if (this.activeStudioAudio) {
      this.activeStudioAudio.volume = this.voiceVolume;
    }
  }

  public stopVoice() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (this.activeStudioAudio) {
      this.activeStudioAudio.pause();
      this.activeStudioAudio.currentTime = 0;
      this.activeStudioAudio = null;
    }
  }

  public speakScene(
    text: string,
    playbackRate: number,
    studioAudioUrl?: string
  ) {
    this.stopVoice();
    if (this.voiceMuted) return;

    if (studioAudioUrl) {
      const audio = new Audio(studioAudioUrl);
      audio.volume = this.voiceVolume;
      audio.playbackRate = Math.min(2, Math.max(0.75, playbackRate));
      this.activeStudioAudio = audio;
      void audio.play().catch(() => {
        // Autoplay may wait for direct interaction
      });
      return;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = Math.min(1.8, Math.max(0.85, playbackRate * 0.96));
      utterance.pitch = 0.96;
      utterance.volume = this.voiceVolume;

      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find(
          (v) =>
            v.lang.startsWith('en') &&
            (v.name.includes('Natural') ||
              v.name.includes('Google') ||
              v.name.includes('Daniel') ||
              v.name.includes('Samantha'))
        ) || voices.find((v) => v.lang.startsWith('en'));

      if (preferred) {
        utterance.voice = preferred;
      }

      window.speechSynthesis.speak(utterance);
    }
  }
}

export const audioEngine = new DocumentaryAudioEngine();
