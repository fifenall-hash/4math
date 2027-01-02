/**
 * 4math (토끼네 수학 놀이터) — 귀엽고 부드러운 효과음(Web Audio) + 밝고 귀여운 토끼 '모모' 음성 엔진
 * - 1순위: 사전 제작된 밝고 귀여운 토끼 보이스 MP3 클립을 Web Audio API로 끊김 없이 재생
 * - 2순위(폴백): 자연스러운 신경망 한국어 Web Speech 음성
 */

import { bgm } from './bgm.js';

const SOUND_PREF_KEY = '4math_momo_sound_v1';

const COUNT_SCALE = [
  523.25, 587.33, 659.25, 698.46, 783.99,
  880.0, 987.77, 1046.5, 1174.66, 1318.51,
  587.33, 659.25, 739.99, 783.99, 880.0,
  987.77, 1108.73, 1174.66, 1318.51, 1479.98,
];

const PRAISE_CLIPS = ['ok_0', 'ok_1', 'ok_2', 'ok_3'];

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.sfxEnabled = true;
    this.autoRead = true;
    this.bufferCache = new Map();
    this.activeSources = [];
    this.activeAudios = [];
    this.voiceToken = 0;
    this.voices = [];
    this._load();
    this._initSpeechVoices();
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

  _initSpeechVoices() {
    if (!('speechSynthesis' in window)) return;
    const refresh = () => {
      try {
        this.voices = window.speechSynthesis.getVoices?.() || [];
      } catch {
        this.voices = [];
      }
    };
    refresh();
    window.speechSynthesis.addEventListener?.('voiceschanged', refresh);
  }

  _ensureCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        bgm.attachContext(this.ctx);
      }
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
    this.playTone(587.33, 0.13, 'triangle', 0.17, 0);
    this.playTone(739.99, 0.13, 'triangle', 0.17, 0.08);
    this.playTone(880.0, 0.16, 'triangle', 0.18, 0.16);
    this.playTone(1174.66, 0.28, 'sine', 0.16, 0.24);
  }

  playWrong() {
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

  async _loadClipBuffer(clipId) {
    if (this.bufferCache.has(clipId)) {
      return this.bufferCache.get(clipId);
    }
    const ctx = this._ensureCtx();
    if (!ctx) return null;

    const promise = (async () => {
      const res = await fetch(`./audio/${clipId}.mp3`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const arr = await res.arrayBuffer();
      return await ctx.decodeAudioData(arr);
    })();

    this.bufferCache.set(clipId, promise);
    try {
      return await promise;
    } catch (err) {
      this.bufferCache.delete(clipId);
      throw err;
    }
  }

  /**
   * 모모의 귀여운 토끼 보이스 클립을 자연스럽게 이어서 재생
   */
  async speakSequence(clipIds, { force = false, fallbackText = '', gapSec = 0.03 } = {}) {
    if (!force && !this.autoRead) return;
    if (!Array.isArray(clipIds) || clipIds.length === 0) {
      if (fallbackText) this.speak(fallbackText, { force });
      return;
    }

    this.stopSpeak();
    const token = ++this.voiceToken;
    const ctx = this._ensureCtx();

    if (!ctx) {
      if (fallbackText) this.speak(fallbackText, { force });
      return;
    }

    try {
      const buffers = await Promise.all(clipIds.map((id) => this._loadClipBuffer(id)));
      if (token !== this.voiceToken) return;

      if (ctx.state === 'suspended') {
        await ctx.resume().catch(() => {});
      }
      if (token !== this.voiceToken) return;

      let cursor = ctx.currentTime + 0.02;
      const startTime = cursor;
      for (const buf of buffers) {
        if (!buf) continue;
        const src = ctx.createBufferSource();
        const gain = ctx.createGain();
        src.buffer = buf;
        gain.gain.value = 0.96;
        src.connect(gain);
        gain.connect(ctx.destination);
        src.start(cursor);
        this.activeSources.push(src);
        src.onended = () => {
          const idx = this.activeSources.indexOf(src);
          if (idx >= 0) this.activeSources.splice(idx, 1);
        };
        cursor += Math.max(0.05, buf.duration + gapSec);
      }
      const totalMs = Math.max(400, Math.round((cursor - startTime) * 1000) + 180);
      bgm.duckForVoice(totalMs);
    } catch {
      if (token === this.voiceToken && fallbackText) {
        this.speak(fallbackText, { force });
      }
    }
  }

  speakClip(clipId, { force = false, fallbackText = '' } = {}) {
    return this.speakSequence([clipId], { force, fallbackText });
  }

  speakPraise({ force = false } = {}) {
    const id = PRAISE_CLIPS[Math.floor(Math.random() * PRAISE_CLIPS.length)];
    return this.speakClip(id, { force, fallbackText: '딩동댕! 정말 잘했어!' });
  }

  _pickBestKoreanVoice() {
    const list = this.voices.length ? this.voices : (window.speechSynthesis.getVoices?.() || []);
    const ko = list.filter((v) => v.lang && v.lang.toLowerCase().startsWith('ko'));
    if (!ko.length) return null;

    // 기계적인 Windows Heami 대신 자연스러운 신경망/여성 음성 우선 선택
    const preferredPatterns = [
      /seohyeon/i,
      /sunhi/i,
      /jimin/i,
      /yujin/i,
      /natural/i,
      /google/i,
      /yuna/i,
      /sora/i,
      /siri/i,
    ];
    for (const pat of preferredPatterns) {
      const match = ko.find((v) => pat.test(v.name));
      if (match) return match;
    }
    return ko.find((v) => !v.localService) || ko[0];
  }

  speak(text, { force = false, rate = 1.0, pitch = 1.24 } = {}) {
    if (!('speechSynthesis' in window)) return;
    if (!force && !this.autoRead) return;
    if (!text) return;

    this.stopSpeak();

    try {
      const cleaned = String(text)
        .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '')
        .replace(/\s+/g, ' ')
        .trim();
      if (!cleaned) return;

      const utter = new SpeechSynthesisUtterance(cleaned);
      utter.lang = 'ko-KR';
      utter.rate = rate;
      utter.pitch = pitch;

      const best = this._pickBestKoreanVoice();
      if (best) utter.voice = best;

      bgm.duckForVoice(Math.min(5000, Math.max(1200, cleaned.length * 140)));
      utter.onend = () => bgm.unduck();
      utter.onerror = () => bgm.unduck();
      window.speechSynthesis.speak(utter);
    } catch {
      // ignore TTS errors
    }
  }

  stopSpeak() {
    this.voiceToken += 1;
    for (const src of this.activeSources) {
      try {
        src.stop();
      } catch {
        // ignore
      }
    }
    this.activeSources = [];
    for (const a of this.activeAudios) {
      try {
        a.pause();
      } catch {
        // ignore
      }
    }
    this.activeAudios = [];
    try {
      window.speechSynthesis?.cancel();
    } catch {
      // ignore
    }
    bgm.unduck();
  }
}

export const sound = new SoundEngine();
