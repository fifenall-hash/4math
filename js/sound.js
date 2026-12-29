/**
 * 4math (토끼네 수학 놀이터) — 귀엽고 부드러운 효과음(Web Audio) + 한국어 음성 안내(TTS)
 */

const SOUND_PREF_KEY = '4math_momo_sound_v1';

// 귀엽게 올라가는 실로폰/벨 음계 (숫자 세기 톡톡 터치용)
const COUNT_SCALE = [
  523.25, 587.33, 659.25, 698.46, 783.99,
  880.0, 987.77, 1046.5, 1174.66, 1318.51,
  587.33, 659.25, 739.99, 783.99, 880.0,
  987.77, 1108.73, 1174.66, 1318.51, 1479.98,
];

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.sfxEnabled = true;
    this.autoRead = true;
    this._load();
  }

  _load() {
    try {
      const saved = JSON.parse(localStorage.getItem(SOUND_PREF_KEY) || '{}');
      if (typeof saved.sfxEnabled === 'boolean') this.sfxEnabled = saved.sfxEnabled;
      if (typeof saved.autoRead === 'boolean') this.autoRead = saved.autoRead;
    } catch {
      // ignore
    }
  }

  _save() {
    try {
      localStorage.setItem(
        SOUND_PREF_KEY,
        JSON.stringify({ sfxEnabled: this.sfxEnabled, autoRead: this.autoRead })
      );
    } catch {
      // ignore
    }
  }

  _ensureCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleSfx() {
    this.sfxEnabled = !this.sfxEnabled;
    this._save();
    if (this.sfxEnabled) this.playPop();
    return this.sfxEnabled;
  }

  toggleAutoRead() {
    this.autoRead = !this.autoRead;
    this._save();
    if (!this.autoRead) this.stopSpeak();
    return this.autoRead;
  }

  playTone(freq, duration = 0.16, type = 'sine', volume = 0.16, delay = 0) {
    if (!this.sfxEnabled) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playPop() {
    this.playTone(660, 0.065, 'triangle', 0.13, 0);
    this.playTone(880, 0.075, 'sine', 0.1, 0.035);
  }

  playCountNote(index) {
    const freq = COUNT_SCALE[(Math.max(1, index) - 1) % COUNT_SCALE.length];
    this.playTone(freq, 0.18, 'triangle', 0.16, 0);
    this.playTone(freq * 2, 0.09, 'sine', 0.05, 0.01);
  }

  playClockTick() {
    this.playTone(740, 0.05, 'sine', 0.11, 0);
    this.playTone(988, 0.06, 'triangle', 0.08, 0.03);
  }

  playCorrect() {
    // 띠링~ 반짝이는 요정 벨 화음
    this.playTone(587.33, 0.13, 'triangle', 0.17, 0);
    this.playTone(739.99, 0.13, 'triangle', 0.17, 0.08);
    this.playTone(880.0, 0.16, 'triangle', 0.18, 0.16);
    this.playTone(1174.66, 0.28, 'sine', 0.16, 0.24);
  }

  playWrong() {
    // 다정하고 부드러운 뿅~ 소리
    this.playTone(350, 0.14, 'sine', 0.13, 0);
    this.playTone(295, 0.2, 'sine', 0.12, 0.1);
  }

  playSparkle() {
    const notes = [783.99, 987.77, 1174.66, 1567.98];
    notes.forEach((n, i) => {
      this.playTone(n, 0.15, 'sine', 0.12, i * 0.055);
    });
  }

  playFanfare() {
    const melody = [
      { f: 523.25, t: 0, d: 0.14 },
      { f: 659.25, t: 0.11, d: 0.14 },
      { f: 783.99, t: 0.22, d: 0.14 },
      { f: 1046.5, t: 0.34, d: 0.38 },
      { f: 880.0, t: 0.5, d: 0.14 },
      { f: 1046.5, t: 0.63, d: 0.48 },
    ];
    melody.forEach((m) => this.playTone(m.f, m.d, 'triangle', 0.19, m.t));
  }

  speak(text, { force = false, rate = 0.94, pitch = 1.15 } = {}) {
    if (!('speechSynthesis' in window)) return;
    if (!force && !this.autoRead) return;
    if (!text) return;

    try {
      window.speechSynthesis.cancel();
      const cleaned = String(text)
        .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '')
        .replace(/\s+/g, ' ')
        .trim();
      if (!cleaned) return;

      const utter = new SpeechSynthesisUtterance(cleaned);
      utter.lang = 'ko-KR';
      utter.rate = rate;
      utter.pitch = pitch;

      const voices = window.speechSynthesis.getVoices?.() || [];
      const koVoice =
        voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('ko') && v.localService) ||
        voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('ko'));
      if (koVoice) utter.voice = koVoice;

      window.speechSynthesis.speak(utter);
    } catch {
      // ignore TTS errors
    }
  }

  stopSpeak() {
    try {
      window.speechSynthesis?.cancel();
    } catch {
      // ignore
    }
  }
}

export const sound = new SoundEngine();
