/**
 * 4math (토끼네 수학 놀이터) — 15종 맞춤형 파스텔 Web Audio BGM 신시사이저
 * - 메인 화면, 꾸미기/도감, 그리고 13개 모든 학습 스테이지마다 서로 다른 멜로디·장르·악기 편성!
 * - 모모 음성(TTS) 재생 시 자동으로 BGM 볼륨을 부드럽게 낮춰(덕킹) 음성이 또렷하게 들리도록 처리
 */

const BGM_PREF_KEY = '4math_momo_bgm_v1';

// 음이름 -> MIDI 번호 변환 (예: 'C5' -> 72, 'F#4' -> 66, 'Bb4' -> 70)
const NOTE_SEMITONES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function noteToFreq(note) {
  if (!note || note === '-' || note === '.') return 0;
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(note);
  if (!m) return 0;
  let semi = NOTE_SEMITONES[m[1]];
  if (m[2] === '#') semi += 1;
  else if (m[2] === 'b') semi -= 1;
  const midi = (Number(m[3]) + 1) * 12 + semi;
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * 15개 트랙 정의
 * - stepBeats: 1스텝당 박자 길이 (0.5 = 8분음표, 0.25 = 16분음표)
 * - melody / harmony / bass: 음이름 배열 ('-'는 쉼표, '~'는 이전 음 유지 개념으로 휴지)
 * - perc: 'tick'(높은 우드블록), 'tock'(낮은 우드블록), 'kick'(부드러운 킥), 'hat'(살짝 셰이커), 'bell'(트라이앵글)
 */
export const BGM_TRACKS = {
  home: {
    title: '모모의 딸기우유 오르골',
    emoji: '🍓',
    bpm: 108,
    stepBeats: 0.5, // 3/4 왈츠 (1마디 = 6스텝, 총 8마디 = 48스텝)
    leadInst: 'musicbox',
    harmInst: 'harp',
    bassInst: 'pizz',
    leadVol: 0.24,
    harmVol: 0.13,
    bassVol: 0.16,
    melody: [
      'E5', '-', 'G5', '-', 'C6', '-',   'B5', '-', 'A5', '-', 'G5', '-',
      'A5', '-', 'F5', '-', 'D5', '-',   'E5', '-', 'G5', '-', '-', '-',
      'F5', '-', 'A5', '-', 'C6', '-',   'E5', '-', 'G5', '-', 'B5', '-',
      'D5', '-', 'F5', '-', 'A5', '-',   'G5', '-', 'E5', '-', 'C5', '-',
    ],
    harmony: [
      '-', 'C5', 'E5', '-', 'C5', 'E5',  '-', 'B4', 'E5', '-', 'B4', 'E5',
      '-', 'A4', 'C5', '-', 'A4', 'C5',  '-', 'C5', 'E5', '-', 'C5', 'E5',
      '-', 'A4', 'C5', '-', 'A4', 'C5',  '-', 'G4', 'C5', '-', 'G4', 'C5',
      '-', 'A4', 'D5', '-', 'B4', 'D5',  '-', 'G4', 'C5', '-', 'E5', '-',
    ],
    bass: [
      'C3', '-', '-', '-', '-', '-',     'G3', '-', '-', '-', '-', '-',
      'F3', '-', '-', '-', '-', '-',     'C3', '-', '-', '-', '-', '-',
      'F3', '-', '-', '-', '-', '-',     'C3', '-', '-', '-', '-', '-',
      'D3', '-', '-', 'G3', '-', '-',    'C3', '-', '-', '-', '-', '-',
    ],
    perc: [
      'bell', '-', '-', '-', '-', '-',   '-', '-', '-', '-', '-', '-',
      'bell', '-', '-', '-', '-', '-',   '-', '-', '-', '-', '-', '-',
      'bell', '-', '-', '-', '-', '-',   '-', '-', '-', '-', '-', '-',
      'bell', '-', '-', '-', '-', '-',   'bell', '-', '-', '-', '-', '-',
    ],
  },

  count_1: {
    title: '새싹 톡톡 피크닉',
    emoji: '🌱',
    bpm: 114,
    stepBeats: 0.5, // 4/4 (1마디 = 8스텝, 4마디 = 32스텝)
    leadInst: 'marimba',
    harmInst: 'flute',
    bassInst: 'pizz',
    leadVol: 0.27,
    harmVol: 0.14,
    bassVol: 0.17,
    melody: [
      'F5', '-', 'A5', 'G5', 'F5', '-', 'C5', '-',
      'D5', 'F5', 'A5', '-', 'G5', '-', '-', '-',
      'Bb5', '-', 'A5', 'G5', 'A5', '-', 'F5', '-',
      'G5', 'A5', 'G5', 'E5', 'F5', '-', '-', '-',
    ],
    harmony: [
      'A4', '-', '-', '-', 'C5', '-', '-', '-',
      'Bb4', '-', '-', '-', 'C5', '-', 'E5', '-',
      'D5', '-', '-', '-', 'C5', '-', '-', '-',
      'Bb4', '-', 'C5', '-', 'A4', '-', '-', '-',
    ],
    bass: [
      'F3', '-', 'C4', '-', 'F3', '-', 'C4', '-',
      'Bb3', '-', 'F3', '-', 'C3', '-', 'G3', '-',
      'Bb3', '-', 'F3', '-', 'F3', '-', 'C3', '-',
      'G3', '-', 'C3', '-', 'F3', '-', 'C3', '-',
    ],
    perc: [
      'kick', '-', 'hat', '-', 'tick', '-', 'hat', '-',
      'kick', '-', 'hat', '-', 'tock', '-', 'hat', '-',
      'kick', '-', 'hat', '-', 'tick', '-', 'hat', '-',
      'kick', '-', 'tock', '-', 'bell', '-', '-', '-',
    ],
  },

  count_2: {
    title: '컵케이크 베이커리',
    emoji: '🧁',
    bpm: 118,
    stepBeats: 0.5, // G Major 4/4 (32스텝)
    leadInst: 'celesta',
    harmInst: 'epiano',
    bassInst: 'pizz',
    leadVol: 0.24,
    harmVol: 0.15,
    bassVol: 0.18,
    melody: [
      'G5', 'B5', 'D6', '-', 'B5', 'A5', 'G5', '-',
      'E5', 'G5', 'C6', '-', 'B5', '-', '-', '-',
      'A5', 'B5', 'C6', 'A5', 'B5', 'G5', 'E5', '-',
      'D5', 'F#5', 'A5', 'F#5', 'G5', '-', '-', '-',
    ],
    harmony: [
      'B4', '-', 'D5', '-', 'B4', '-', 'D5', '-',
      'C5', '-', 'E5', '-', 'B4', '-', 'D5', '-',
      'C5', '-', 'E5', '-', 'B4', '-', 'G4', '-',
      'A4', '-', 'C5', '-', 'B4', '-', 'D5', '-',
    ],
    bass: [
      'G3', '-', 'B3', '-', 'D4', '-', 'B3', '-',
      'C3', '-', 'E3', '-', 'G3', '-', 'D3', '-',
      'A3', '-', 'C4', '-', 'E3', '-', 'B3', '-',
      'D3', '-', 'A3', '-', 'G3', '-', 'D3', '-',
    ],
    perc: [
      'kick', '-', 'hat', 'hat', 'tock', '-', 'hat', '-',
      'kick', '-', 'hat', 'hat', 'tick', '-', 'hat', '-',
      'kick', '-', 'hat', 'hat', 'tock', '-', 'hat', '-',
      'kick', '-', 'tick', '-', 'bell', '-', 'hat', '-',
    ],
  },

  count_3: {
    title: '리본 상자 퍼레이드',
    emoji: '🎀',
    bpm: 124,
    stepBeats: 0.5, // Bb Major 경쾌한 행진곡 (32스텝)
    leadInst: 'flute',
    harmInst: 'marimba',
    bassInst: 'pizz',
    leadVol: 0.23,
    harmVol: 0.18,
    bassVol: 0.19,
    melody: [
      'Bb5', '-', 'F5', 'G5', 'A5', 'Bb5', 'C6', '-',
      'D6', '-', 'C6', 'Bb5', 'A5', '-', '-', '-',
      'G5', 'A5', 'Bb5', 'G5', 'F5', 'G5', 'A5', 'F5',
      'G5', 'Bb5', 'C6', 'A5', 'Bb5', '-', '-', '-',
    ],
    harmony: [
      'D5', '-', 'D5', '-', 'F5', '-', 'F5', '-',
      'F5', '-', 'F5', '-', 'C5', '-', 'F5', '-',
      'Eb5', '-', 'Eb5', '-', 'D5', '-', 'D5', '-',
      'C5', '-', 'Eb5', '-', 'D5', '-', 'F5', '-',
    ],
    bass: [
      'Bb2', '-', 'F3', '-', 'Bb2', '-', 'F3', '-',
      'Bb2', '-', 'D3', '-', 'F3', '-', 'C3', '-',
      'Eb3', '-', 'Bb3', '-', 'Bb2', '-', 'F3', '-',
      'C3', '-', 'F3', '-', 'Bb2', '-', 'F3', '-',
    ],
    perc: [
      'kick', '-', 'hat', '-', 'kick', '-', 'hat', 'hat',
      'kick', '-', 'hat', '-', 'tick', '-', 'tock', '-',
      'kick', '-', 'hat', '-', 'kick', '-', 'hat', 'hat',
      'kick', '-', 'tick', '-', 'bell', '-', '-', '-',
    ],
  },

  count_4: {
    title: '꽃밭 소풍 길',
    emoji: '🧺',
    bpm: 112,
    stepBeats: 0.5, // D Major 햇살 피크닉 (32스텝)
    leadInst: 'kalimba',
    harmInst: 'harp',
    bassInst: 'pizz',
    leadVol: 0.26,
    harmVol: 0.15,
    bassVol: 0.16,
    melody: [
      'D5', 'F#5', 'A5', '-', 'B5', 'A5', 'F#5', '-',
      'G5', 'B5', 'D6', '-', 'A5', '-', '-', '-',
      'B5', 'A5', 'G5', 'F#5', 'E5', 'F#5', 'G5', '-',
      'F#5', 'A5', 'E5', 'G5', 'D5', '-', '-', '-',
    ],
    harmony: [
      'F#4', 'A4', 'D5', '-', 'F#4', 'A4', 'D5', '-',
      'G4', 'B4', 'D5', '-', 'F#4', 'A4', 'D5', '-',
      'G4', 'B4', 'D5', '-', 'E4', 'G4', 'B4', '-',
      'A4', 'C#5', 'E5', '-', 'F#4', 'A4', 'D5', '-',
    ],
    bass: [
      'D3', '-', 'A3', '-', 'D3', '-', 'A3', '-',
      'G3', '-', 'D3', '-', 'D3', '-', 'A3', '-',
      'G3', '-', 'D3', '-', 'E3', '-', 'B3', '-',
      'A3', '-', 'E3', '-', 'D3', '-', 'A3', '-',
    ],
    perc: [
      'kick', '-', '-', 'hat', 'tock', '-', 'hat', '-',
      'kick', '-', '-', 'hat', 'bell', '-', 'hat', '-',
      'kick', '-', '-', 'hat', 'tock', '-', 'hat', '-',
      'kick', '-', 'hat', '-', 'bell', '-', '-', '-',
    ],
  },

  add_1: {
    title: '튤립 요정 왈츠',
    emoji: '🌷',
    bpm: 102,
    stepBeats: 0.5, // Eb Major 3/4 왈츠 (48스텝)
    leadInst: 'flute',
    harmInst: 'harp',
    bassInst: 'pizz',
    leadVol: 0.22,
    harmVol: 0.14,
    bassVol: 0.15,
    melody: [
      'G5', '-', 'Bb5', '-', 'Eb6', '-',   'D6', '-', 'C6', '-', 'Bb5', '-',
      'C6', '-', 'Ab5', '-', 'F5', '-',    'G5', '-', 'Bb5', '-', '-', '-',
      'Ab5', '-', 'C6', '-', 'Eb6', '-',   'G5', '-', 'Bb5', '-', 'D6', '-',
      'F5', '-', 'Ab5', '-', 'G5', '-',    'Eb5', '-', '-', '-', '-', '-',
    ],
    harmony: [
      '-', 'G4', 'Bb4', '-', 'G4', 'Bb4',  '-', 'F4', 'Bb4', '-', 'F4', 'Bb4',
      '-', 'Ab4', 'C5', '-', 'Ab4', 'C5',  '-', 'G4', 'Bb4', '-', 'G4', 'Bb4',
      '-', 'Ab4', 'C5', '-', 'Ab4', 'C5',  '-', 'G4', 'Bb4', '-', 'G4', 'Bb4',
      '-', 'Ab4', 'C5', '-', 'Bb4', 'D5',  '-', 'G4', 'Bb4', '-', 'Eb5', '-',
    ],
    bass: [
      'Eb3', '-', '-', '-', '-', '-',      'Bb3', '-', '-', '-', '-', '-',
      'Ab3', '-', '-', '-', '-', '-',      'Eb3', '-', '-', '-', '-', '-',
      'Ab3', '-', '-', '-', '-', '-',      'Eb3', '-', '-', '-', '-', '-',
      'F3', '-', '-', 'Bb3', '-', '-',     'Eb3', '-', '-', '-', '-', '-',
    ],
    perc: [
      'bell', '-', '-', '-', '-', '-',     '-', '-', '-', '-', '-', '-',
      'bell', '-', '-', '-', '-', '-',     '-', '-', '-', '-', '-', '-',
      'bell', '-', '-', '-', '-', '-',     '-', '-', '-', '-', '-', '-',
      'bell', '-', '-', '-', '-', '-',     'bell', '-', '-', '-', '-', '-',
    ],
  },

  add_2: {
    title: '사탕 가게 보사노바',
    emoji: '🍬',
    bpm: 114,
    stepBeats: 0.5, // A Major 탱탱한 파스텔 보사노바 (32스텝)
    leadInst: 'marimba',
    harmInst: 'epiano',
    bassInst: 'pizz',
    leadVol: 0.26,
    harmVol: 0.16,
    bassVol: 0.18,
    melody: [
      'C#5', '-', 'E5', 'F#5', '-', 'E5', 'A5', '-',
      'G#5', '-', 'F#5', 'E5', '-', 'C#5', '-', '-',
      'B4', '-', 'D5', 'F#5', '-', 'E5', 'D5', '-',
      'C#5', 'E5', 'B4', 'D5', 'A4', '-', '-', '-',
    ],
    harmony: [
      'A4', '-', '-', 'C#5', '-', '-', 'E5', '-',
      'G#4', '-', '-', 'B4', '-', '-', 'E5', '-',
      'B4', '-', '-', 'D5', '-', '-', 'F#5', '-',
      'G#4', '-', '-', 'B4', 'A4', '-', 'C#5', '-',
    ],
    bass: [
      'A2', '-', '-', 'E3', 'A2', '-', 'E3', '-',
      'E3', '-', '-', 'B3', 'E3', '-', 'B2', '-',
      'B2', '-', '-', 'F#3', 'D3', '-', 'A3', '-',
      'E3', '-', '-', 'B2', 'A2', '-', 'E3', '-',
    ],
    perc: [
      'kick', 'hat', 'hat', 'tick', 'hat', 'hat', 'tock', 'hat',
      'kick', 'hat', 'hat', 'tick', 'hat', 'tock', 'hat', 'hat',
      'kick', 'hat', 'hat', 'tick', 'hat', 'hat', 'tock', 'hat',
      'kick', 'hat', 'tick', 'hat', 'bell', 'hat', 'hat', '-',
    ],
  },

  add_3: {
    title: '별빛 요술봉 마법',
    emoji: '🪄',
    bpm: 120,
    stepBeats: 0.5, // D Lydian (G# 반짝임!) 마법 소녀 아르페지오 (32스텝)
    leadInst: 'celesta',
    harmInst: 'harp',
    bassInst: 'epiano',
    leadVol: 0.25,
    harmVol: 0.16,
    bassVol: 0.15,
    melody: [
      'F#5', 'A5', 'D6', '-', 'C#6', 'B5', 'A5', '-',
      'G#5', 'A5', 'B5', 'D6', 'C#6', '-', '-', '-',
      'B5', 'C#6', 'D6', 'F#6', 'E6', 'D6', 'C#6', 'B5',
      'A5', 'G#5', 'A5', 'C#6', 'D6', '-', '-', '-',
    ],
    harmony: [
      'D5', 'F#5', 'A5', 'F#5', 'D5', 'F#5', 'A5', 'F#5',
      'E5', 'G#5', 'B5', 'G#5', 'E5', 'A5', 'C#6', 'A5',
      'G5', 'B5', 'D6', 'B5', 'F#5', 'A5', 'D6', 'A5',
      'E5', 'G#5', 'B5', 'E5', 'F#5', 'A5', 'D6', '-',
    ],
    bass: [
      'D3', '-', '-', '-', 'A3', '-', '-', '-',
      'E3', '-', '-', '-', 'A3', '-', '-', '-',
      'G3', '-', '-', '-', 'F#3', '-', '-', '-',
      'E3', '-', 'A3', '-', 'D3', '-', '-', '-',
    ],
    perc: [
      'bell', '-', 'hat', '-', '-', '-', 'bell', '-',
      '-', '-', 'hat', '-', 'bell', '-', '-', '-',
      'bell', '-', 'hat', '-', '-', '-', 'bell', '-',
      '-', '-', 'hat', '-', 'bell', '-', 'bell', '-',
    ],
  },

  add_4: {
    title: '무지개 슈퍼스타 팝',
    emoji: '🌟',
    bpm: 128,
    stepBeats: 0.5, // C Major 신나는 파스텔 칩튠 팝 (32스텝)
    leadInst: 'pastelpop',
    harmInst: 'celesta',
    bassInst: 'pizz',
    leadVol: 0.21,
    harmVol: 0.14,
    bassVol: 0.19,
    melody: [
      'C6', 'G5', 'E5', 'G5', 'A5', 'G5', 'E5', '-',
      'F5', 'A5', 'C6', 'B5', 'G5', '-', '-', '-',
      'E6', 'D6', 'C6', 'A5', 'G5', 'A5', 'C6', '-',
      'D6', 'C6', 'B5', 'D6', 'C6', '-', '-', '-',
    ],
    harmony: [
      'E5', '-', 'G5', '-', 'C5', '-', 'E5', '-',
      'F5', '-', 'A5', '-', 'D5', '-', 'G5', '-',
      'E5', '-', 'G5', '-', 'F5', '-', 'A5', '-',
      'G5', '-', 'B5', '-', 'E5', '-', 'G5', '-',
    ],
    bass: [
      'C3', 'C3', 'G3', '-', 'A2', 'A2', 'E3', '-',
      'F3', 'F3', 'C4', '-', 'G3', 'G3', 'D3', '-',
      'C3', 'C3', 'G3', '-', 'F3', 'F3', 'C4', '-',
      'G3', 'G3', 'B3', '-', 'C3', '-', 'G3', '-',
    ],
    perc: [
      'kick', '-', 'hat', '-', 'tock', '-', 'hat', 'hat',
      'kick', '-', 'hat', '-', 'tick', '-', 'hat', '-',
      'kick', '-', 'hat', '-', 'tock', '-', 'hat', 'hat',
      'kick', 'kick', 'tick', '-', 'bell', '-', 'hat', '-',
    ],
  },

  clock_1: {
    title: '째깍째깍 토끼 시계방',
    emoji: '⏰',
    bpm: 116,
    stepBeats: 0.5, // G Major 똑딱똑딱 시계방 (32스텝)
    leadInst: 'pizz',
    harmInst: 'musicbox',
    bassInst: 'pizz',
    leadVol: 0.25,
    harmVol: 0.17,
    bassVol: 0.16,
    melody: [
      'D5', '-', 'G5', '-', 'B5', 'A5', 'G5', '-',
      'F#5', '-', 'A5', '-', 'D5', '-', '-', '-',
      'E5', 'F#5', 'G5', 'A5', 'B5', '-', 'G5', '-',
      'A5', '-', 'F#5', '-', 'G5', '-', '-', '-',
    ],
    harmony: [
      'G5', '-', '-', '-', 'B5', '-', '-', '-',
      'A5', '-', '-', '-', 'F#5', '-', '-', '-',
      'G5', '-', 'E5', '-', 'D5', '-', 'B5', '-',
      'C6', '-', 'A5', '-', 'B5', '-', 'G5', '-',
    ],
    bass: [
      'G3', '-', 'D3', '-', 'G3', '-', 'D3', '-',
      'D3', '-', 'A3', '-', 'D3', '-', 'A3', '-',
      'C3', '-', 'G3', '-', 'G3', '-', 'E3', '-',
      'A3', '-', 'D3', '-', 'G3', '-', 'D3', '-',
    ],
    perc: [
      'tick', '-', 'tock', '-', 'tick', '-', 'tock', '-',
      'tick', '-', 'tock', '-', 'bell', '-', 'tock', '-',
      'tick', '-', 'tock', '-', 'tick', '-', 'tock', '-',
      'tick', '-', 'tock', '-', 'bell', '-', '-', '-',
    ],
  },

  clock_2: {
    title: '솜사탕 오후 산책',
    emoji: '🌤️',
    bpm: 106,
    stepBeats: 0.5, // F Major 산뜻한 오후 칼림바 (32스텝)
    leadInst: 'kalimba',
    harmInst: 'epiano',
    bassInst: 'pizz',
    leadVol: 0.26,
    harmVol: 0.16,
    bassVol: 0.15,
    melody: [
      'A5', '-', 'C6', 'A5', 'G5', '-', 'F5', '-',
      'G5', 'A5', 'Bb5', '-', 'A5', '-', '-', '-',
      'C6', '-', 'D6', 'C6', 'Bb5', 'A5', 'G5', '-',
      'A5', 'G5', 'F5', 'E5', 'F5', '-', '-', '-',
    ],
    harmony: [
      'F4', '-', 'A4', '-', 'C5', '-', 'A4', '-',
      'G4', '-', 'Bb4', '-', 'C5', '-', 'E5', '-',
      'A4', '-', 'C5', '-', 'Bb4', '-', 'D5', '-',
      'C5', '-', 'Bb4', '-', 'A4', '-', 'C5', '-',
    ],
    bass: [
      'F3', '-', '-', '-', 'C3', '-', '-', '-',
      'G3', '-', '-', '-', 'C3', '-', '-', '-',
      'A3', '-', '-', '-', 'Bb3', '-', '-', '-',
      'C3', '-', 'G3', '-', 'F3', '-', '-', '-',
    ],
    perc: [
      'tick', '-', '-', 'hat', 'tock', '-', 'hat', '-',
      'tick', '-', '-', 'hat', 'tock', '-', 'hat', '-',
      'tick', '-', '-', 'hat', 'tock', '-', 'hat', '-',
      'tick', '-', 'tock', '-', 'bell', '-', '-', '-',
    ],
  },

  clock_3: {
    title: '나비의 반짝 비행',
    emoji: '🦋',
    bpm: 126,
    stepBeats: 0.5, // E Major 팔랑팔랑 나비 플루트+하프 (32스텝)
    leadInst: 'flute',
    harmInst: 'harp',
    bassInst: 'pizz',
    leadVol: 0.23,
    harmVol: 0.16,
    bassVol: 0.15,
    melody: [
      'B5', 'G#5', 'E5', 'G#5', 'B5', 'C#6', 'B5', '-',
      'A5', 'F#5', 'D#5', 'F#5', 'A5', 'B5', 'G#5', '-',
      'E6', 'D#6', 'C#6', 'B5', 'A5', 'B5', 'C#6', '-',
      'B5', 'A5', 'G#5', 'F#5', 'E5', '-', '-', '-',
    ],
    harmony: [
      'E5', 'G#5', 'B5', 'G#5', 'E5', 'G#5', 'B5', 'G#5',
      'F#5', 'A5', 'B5', 'A5', 'E5', 'G#5', 'B5', 'G#5',
      'A5', 'C#6', 'E6', 'C#6', 'F#5', 'A5', 'C#6', 'A5',
      'G#5', 'B5', 'A5', 'F#5', 'E5', 'G#5', 'B5', '-',
    ],
    bass: [
      'E3', '-', 'B3', '-', 'E3', '-', 'B3', '-',
      'B2', '-', 'F#3', '-', 'E3', '-', 'B3', '-',
      'A2', '-', 'E3', '-', 'F#3', '-', 'C#3', '-',
      'B2', '-', 'F#3', '-', 'E3', '-', 'B3', '-',
    ],
    perc: [
      'hat', '-', 'tick', '-', 'hat', '-', 'tock', '-',
      'hat', '-', 'tick', '-', 'bell', '-', 'hat', '-',
      'hat', '-', 'tick', '-', 'hat', '-', 'tock', '-',
      'hat', '-', 'tick', '-', 'bell', '-', '-', '-',
    ],
  },

  clock_4: {
    title: '프린세스 시계탑 미뉴에트',
    emoji: '👑',
    bpm: 114,
    stepBeats: 0.5, // D Major 3/4 우아하고 귀여운 공주 미뉴에트 (48스텝)
    leadInst: 'harpsichord',
    harmInst: 'celesta',
    bassInst: 'pizz',
    leadVol: 0.21,
    harmVol: 0.16,
    bassVol: 0.17,
    melody: [
      'A5', '-', 'D5', 'E5', 'F#5', 'G5',   'A5', '-', 'D5', '-', 'D5', '-',
      'B5', '-', 'G5', 'A5', 'B5', 'C#6',   'D6', '-', 'A5', '-', '-', '-',
      'G5', '-', 'A5', 'G5', 'F#5', 'E5',   'F#5', '-', 'G5', 'F#5', 'E5', 'D5',
      'E5', '-', 'F#5', 'G5', 'E5', 'C#5',  'D5', '-', '-', '-', '-', '-',
    ],
    harmony: [
      'F#5', '-', '-', 'D5', '-', '-',      'F#5', '-', '-', 'A4', '-', '-',
      'G5', '-', '-', 'D5', '-', '-',       'F#5', '-', '-', 'A5', '-', '-',
      'B4', '-', '-', 'G4', '-', '-',       'A4', '-', '-', 'F#4', '-', '-',
      'G4', '-', '-', 'A4', '-', '-',       'F#4', '-', 'A4', '-', 'D5', '-',
    ],
    bass: [
      'D3', '-', '-', 'F#3', '-', '-',      'D3', '-', '-', 'A3', '-', '-',
      'G3', '-', '-', 'B3', '-', '-',       'D3', '-', '-', 'F#3', '-', '-',
      'G3', '-', '-', 'E3', '-', '-',       'D3', '-', '-', 'B2', '-', '-',
      'E3', '-', '-', 'A3', '-', '-',       'D3', '-', '-', '-', '-', '-',
    ],
    perc: [
      'bell', '-', '-', '-', '-', '-',      '-', '-', 'tick', '-', '-', '-',
      'bell', '-', '-', '-', '-', '-',      '-', '-', 'tock', '-', '-', '-',
      'bell', '-', '-', '-', '-', '-',      '-', '-', 'tick', '-', '-', '-',
      'bell', '-', '-', '-', '-', '-',      'bell', '-', '-', '-', '-', '-',
    ],
  },

  clock_explore: {
    title: '구름 위 자유 여행',
    emoji: '☁️',
    bpm: 96,
    stepBeats: 0.5, // Ab Major 포근한 로파이 파스텔 오르골 (32스텝)
    leadInst: 'musicbox',
    harmInst: 'epiano',
    bassInst: 'epiano',
    leadVol: 0.23,
    harmVol: 0.16,
    bassVol: 0.14,
    melody: [
      'C6', '-', 'Bb5', 'Ab5', '-', 'Eb5', 'G5', '-',
      'Ab5', '-', 'C6', '-', 'Bb5', '-', '-', '-',
      'Db6', '-', 'C6', 'Bb5', 'Ab5', '-', 'F5', '-',
      'G5', 'Ab5', 'Bb5', 'G5', 'Ab5', '-', '-', '-',
    ],
    harmony: [
      'Ab4', '-', 'C5', '-', 'Eb5', '-', 'G5', '-',
      'F4', '-', 'Ab4', '-', 'C5', '-', 'Eb5', '-',
      'Db4', '-', 'F4', '-', 'Ab4', '-', 'C5', '-',
      'Eb4', '-', 'G4', '-', 'Ab4', '-', 'C5', '-',
    ],
    bass: [
      'Ab2', '-', '-', '-', 'Eb3', '-', '-', '-',
      'F2', '-', '-', '-', 'C3', '-', '-', '-',
      'Db3', '-', '-', '-', 'Ab2', '-', '-', '-',
      'Eb3', '-', 'Bb2', '-', 'Ab2', '-', '-', '-',
    ],
    perc: [
      '-', '-', 'hat', '-', 'tock', '-', 'hat', '-',
      '-', '-', 'hat', '-', 'bell', '-', 'hat', '-',
      '-', '-', 'hat', '-', 'tock', '-', 'hat', '-',
      '-', '-', 'hat', '-', 'bell', '-', '-', '-',
    ],
  },

  boutique: {
    title: '핑크 부티크 런웨이',
    emoji: '🎀',
    bpm: 116,
    stepBeats: 0.5, // Eb Major 반짝이는 파리지앵 꾸미기 테마 (32스텝)
    leadInst: 'celesta',
    harmInst: 'pizz',
    bassInst: 'pizz',
    leadVol: 0.24,
    harmVol: 0.15,
    bassVol: 0.17,
    melody: [
      'Bb5', 'G5', 'Eb5', 'G5', 'C6', '-', 'Bb5', '-',
      'Ab5', 'F5', 'D5', 'F5', 'Bb5', '-', '-', '-',
      'Eb6', 'D6', 'C6', 'Bb5', 'Ab5', 'G5', 'F5', '-',
      'G5', 'Bb5', 'F5', 'Ab5', 'Eb5', '-', '-', '-',
    ],
    harmony: [
      '-', 'G4', 'Bb4', '-', '-', 'G4', 'Bb4', '-',
      '-', 'F4', 'Ab4', '-', '-', 'F4', 'Bb4', '-',
      '-', 'G4', 'C5', '-', '-', 'Ab4', 'C5', '-',
      '-', 'G4', 'Bb4', '-', 'F4', 'Ab4', 'G4', '-',
    ],
    bass: [
      'Eb3', '-', 'Bb3', '-', 'C3', '-', 'G3', '-',
      'F3', '-', 'C3', '-', 'Bb2', '-', 'F3', '-',
      'C3', '-', 'G3', '-', 'Ab2', '-', 'Eb3', '-',
      'Bb2', '-', 'F3', '-', 'Eb3', '-', 'Bb2', '-',
    ],
    perc: [
      'kick', '-', 'hat', '-', 'tick', '-', 'hat', '-',
      'kick', '-', 'hat', '-', 'bell', '-', 'hat', '-',
      'kick', '-', 'hat', '-', 'tick', '-', 'hat', '-',
      'kick', '-', 'tock', '-', 'bell', '-', '-', '-',
    ],
  },
};

class BGMEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.duckGain = null;
    this.bgmBus = null;
    this.noiseBuffer = null;

    this.enabled = true;
    this.currentTrackId = null;
    this.stepIndex = 0;
    this.nextNoteTime = 0;
    this.timerId = null;
    this.isDucked = false;
    this.duckTimer = null;
    this.userUnlocked = false;
    this.listeners = new Set();

    this._load();
    this._setupAutoUnlock();
    this._setupVisibility();
  }

  _load() {
    try {
      const saved = JSON.parse(localStorage.getItem(BGM_PREF_KEY) || '{}');
      if (typeof saved.enabled === 'boolean') this.enabled = saved.enabled;
    } catch {
      // ignore
    }
  }

  _save() {
    try {
      localStorage.setItem(BGM_PREF_KEY, JSON.stringify({ enabled: this.enabled }));
    } catch {
      // ignore
    }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  _notify() {
    const info = this.getCurrentTrackInfo();
    this.listeners.forEach((fn) => fn(info));
  }

  getCurrentTrackInfo() {
    const t = BGM_TRACKS[this.currentTrackId];
    return {
      id: this.currentTrackId,
      enabled: this.enabled,
      title: t ? t.title : '',
      emoji: t ? t.emoji : '🎵',
    };
  }

  _setupAutoUnlock() {
    const unlock = () => {
      this.userUnlocked = true;
      if (this.enabled && this.currentTrackId) {
        this._ensureGraph();
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        if (!this.timerId) this._startLoop();
      }
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('keydown', unlock, true);
    };
    window.addEventListener('pointerdown', unlock, { capture: true });
    window.addEventListener('keydown', unlock, { capture: true });
  }

  _setupVisibility() {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this._stopLoop();
      } else if (this.enabled && this.currentTrackId && this.userUnlocked) {
        this._ensureGraph();
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        this._startLoop();
      }
    });
  }

  attachContext(sharedCtx) {
    if (sharedCtx && !this.ctx) {
      this.ctx = sharedCtx;
      this._buildGraph();
    }
  }

  _ensureGraph() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (!this.masterGain) {
      this._buildGraph();
    }
    return this.ctx;
  }

  _buildGraph() {
    const ctx = this.ctx;
    if (!ctx || this.masterGain) return;

    this.bgmBus = ctx.createGain();
    this.bgmBus.gain.value = 1.0;

    // 부드러운 고음 필터 (귀엽고 포근한 음색 유지)
    const warmth = ctx.createBiquadFilter();
    warmth.type = 'lowpass';
    warmth.frequency.value = 6800;

    // 은은한 오르골 에코 (매우 부드러운 공간감)
    const delay = ctx.createDelay(0.5);
    delay.delayTime.value = 0.24;
    const fb = ctx.createGain();
    fb.gain.value = 0.16;
    const wet = ctx.createGain();
    wet.gain.value = 0.18;

    this.duckGain = ctx.createGain();
    this.duckGain.gain.value = 1.0;

    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = this.enabled ? 0.22 : 0.0001;

    this.bgmBus.connect(warmth);
    warmth.connect(this.duckGain);

    warmth.connect(delay);
    delay.connect(fb);
    fb.connect(delay);
    delay.connect(wet);
    wet.connect(this.duckGain);

    this.duckGain.connect(this.masterGain);
    this.masterGain.connect(ctx.destination);

    // 셰이커용 초미세 화이트노이즈 버퍼
    const len = Math.floor(ctx.sampleRate * 0.08);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    this.noiseBuffer = buf;
  }

  toggle() {
    this.enabled = !this.enabled;
    this._save();
    this.userUnlocked = true;
    const ctx = this._ensureGraph();

    if (this.enabled) {
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
      if (this.masterGain && ctx) {
        const now = ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(0.22, now, 0.08);
      }
      if (this.currentTrackId && !this.timerId) this._startLoop();
    } else {
      if (this.masterGain && ctx) {
        const now = ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(0.0001, now, 0.06);
      }
      this._stopLoop();
    }

    this._notify();
    return this.enabled;
  }

  /**
   * 모모 음성이 나올 때 BGM을 살짝 낮추어 또렷하게 들리게 함
   */
  duckForVoice(durationMs = 2400) {
    if (!this.enabled || !this.ctx || !this.duckGain) return;
    const now = this.ctx.currentTime;
    this.duckGain.gain.cancelScheduledValues(now);
    this.duckGain.gain.setTargetAtTime(0.26, now, 0.07);
    this.isDucked = true;

    clearTimeout(this.duckTimer);
    this.duckTimer = setTimeout(() => this.unduck(), Math.max(400, durationMs));
  }

  unduck() {
    clearTimeout(this.duckTimer);
    if (!this.isDucked || !this.ctx || !this.duckGain) return;
    const now = this.ctx.currentTime;
    this.duckGain.gain.cancelScheduledValues(now);
    this.duckGain.gain.setTargetAtTime(1.0, now, 0.18);
    this.isDucked = false;
  }

  playTrack(trackId) {
    const resolved = BGM_TRACKS[trackId] ? trackId : 'home';
    if (this.currentTrackId === resolved) {
      if (this.enabled && this.userUnlocked && !this.timerId) {
        this._ensureGraph();
        this._startLoop();
      }
      return;
    }

    this.currentTrackId = resolved;
    this.stepIndex = 0;
    this._notify();

    if (!this.enabled) return;

    const ctx = this._ensureGraph();
    if (!ctx) return;

    // 부드러운 크로스페이드
    if (this.masterGain) {
      const now = ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.001, this.masterGain.gain.value), now);
      this.masterGain.gain.linearRampToValueAtTime(0.03, now + 0.09);
      this.masterGain.gain.linearRampToValueAtTime(0.22, now + 0.28);
    }

    if (ctx.state === 'suspended') {
      ctx.resume().then(() => {
        if (this.enabled && this.currentTrackId === resolved) {
          this.userUnlocked = true;
          this._startLoop();
        }
      }).catch(() => {});
    } else {
      this.userUnlocked = true;
      this._startLoop();
    }
  }

  _startLoop() {
    this._stopLoop();
    if (!this.enabled || !this.currentTrackId || !this.ctx) return;
    this.nextNoteTime = this.ctx.currentTime + 0.06;
    this.timerId = setInterval(() => this._scheduler(), 50);
  }

  _stopLoop() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  _scheduler() {
    if (!this.ctx || !this.enabled || !this.currentTrackId) return;
    if (this.ctx.state !== 'running') return;
    const track = BGM_TRACKS[this.currentTrackId];
    if (!track) return;

    const stepDur = (60 / track.bpm) * track.stepBeats;
    const lookAhead = 0.16;

    // 탭 복귀 등으로 시간이 크게 튄 경우 리셋
    if (this.nextNoteTime < this.ctx.currentTime - 0.35) {
      this.nextNoteTime = this.ctx.currentTime + 0.05;
    }

    while (this.nextNoteTime < this.ctx.currentTime + lookAhead) {
      this._scheduleStep(track, this.stepIndex, this.nextNoteTime, stepDur);
      this.nextNoteTime += stepDur;
      this.stepIndex = (this.stepIndex + 1) % track.melody.length;
    }
  }

  _scheduleStep(track, idx, time, stepDur) {
    const mNote = track.melody[idx];
    if (mNote && mNote !== '-') {
      const f = noteToFreq(mNote);
      if (f) this._playInstrument(track.leadInst, f, time, stepDur * 1.45, track.leadVol);
    }

    const hNote = track.harmony?.[idx % track.harmony.length];
    if (hNote && hNote !== '-') {
      const f = noteToFreq(hNote);
      if (f) this._playInstrument(track.harmInst, f, time, stepDur * 1.6, track.harmVol);
    }

    const bNote = track.bass?.[idx % track.bass.length];
    if (bNote && bNote !== '-') {
      const f = noteToFreq(bNote);
      if (f) this._playInstrument(track.bassInst, f, time, stepDur * 1.5, track.bassVol);
    }

    const pHit = track.perc?.[idx % track.perc.length];
    if (pHit && pHit !== '-') {
      this._playPerc(pHit, time);
    }
  }

  _playInstrument(inst, freq, time, dur, vol) {
    const ctx = this.ctx;
    if (!ctx || !this.bgmBus) return;

    if (inst === 'musicbox' || inst === 'celesta') {
      const o1 = ctx.createOscillator();
      const o2 = ctx.createOscillator();
      const g1 = ctx.createGain();
      const g2 = ctx.createGain();
      o1.type = 'sine';
      o2.type = 'triangle';
      o1.frequency.setValueAtTime(freq, time);
      o2.frequency.setValueAtTime(freq * (inst === 'musicbox' ? 3 : 2), time);

      const d = Math.max(0.32, dur * 1.4);
      g1.gain.setValueAtTime(0.0001, time);
      g1.gain.linearRampToValueAtTime(vol, time + 0.008);
      g1.gain.exponentialRampToValueAtTime(0.0008, time + d);

      g2.gain.setValueAtTime(0.0001, time);
      g2.gain.linearRampToValueAtTime(vol * 0.24, time + 0.006);
      g2.gain.exponentialRampToValueAtTime(0.0008, time + d * 0.45);

      o1.connect(g1); g1.connect(this.bgmBus);
      o2.connect(g2); g2.connect(this.bgmBus);
      o1.start(time); o2.start(time);
      o1.stop(time + d + 0.03); o2.stop(time + d * 0.5);
      return;
    }

    if (inst === 'marimba' || inst === 'kalimba') {
      const o1 = ctx.createOscillator();
      const o2 = ctx.createOscillator();
      const g1 = ctx.createGain();
      const g2 = ctx.createGain();
      o1.type = 'sine';
      o2.type = 'sine';
      o1.frequency.setValueAtTime(freq, time);
      o2.frequency.setValueAtTime(freq * (inst === 'kalimba' ? 2.95 : 4.0), time);

      const d = inst === 'kalimba' ? Math.max(0.38, dur * 1.4) : Math.max(0.22, dur * 0.95);
      g1.gain.setValueAtTime(0.0001, time);
      g1.gain.linearRampToValueAtTime(vol, time + 0.007);
      g1.gain.exponentialRampToValueAtTime(0.0008, time + d);

      g2.gain.setValueAtTime(0.0001, time);
      g2.gain.linearRampToValueAtTime(vol * 0.22, time + 0.004);
      g2.gain.exponentialRampToValueAtTime(0.0008, time + 0.08);

      o1.connect(g1); g1.connect(this.bgmBus);
      o2.connect(g2); g2.connect(this.bgmBus);
      o1.start(time); o2.start(time);
      o1.stop(time + d + 0.03); o2.stop(time + 0.1);
      return;
    }

    if (inst === 'flute') {
      const o = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(freq, time);
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(freq * 2.4, time);

      const d = Math.max(0.25, dur * 1.1);
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(vol, time + 0.04);
      g.gain.setValueAtTime(vol * 0.85, time + d * 0.65);
      g.gain.exponentialRampToValueAtTime(0.0008, time + d);

      o.connect(flt); flt.connect(g); g.connect(this.bgmBus);
      o.start(time); o.stop(time + d + 0.03);
      return;
    }

    if (inst === 'harp' || inst === 'pizz' || inst === 'harpsichord') {
      const o = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      o.type = inst === 'harpsichord' ? 'sawtooth' : 'triangle';
      o.frequency.setValueAtTime(freq, time);

      flt.type = 'lowpass';
      const startCut = inst === 'harpsichord' ? 3600 : 2400;
      const endCut = inst === 'pizz' ? 420 : 750;
      const d = inst === 'pizz' ? Math.max(0.18, dur * 0.75) : Math.max(0.32, dur * 1.3);
      flt.frequency.setValueAtTime(startCut, time);
      flt.frequency.exponentialRampToValueAtTime(endCut, time + d);

      const scale = inst === 'harpsichord' ? 0.52 : 0.9;
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(vol * scale, time + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0008, time + d);

      o.connect(flt); flt.connect(g); g.connect(this.bgmBus);
      o.start(time); o.stop(time + d + 0.03);
      return;
    }

    if (inst === 'pastelpop') {
      const o = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(freq, time);
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(2200, time);

      const d = Math.max(0.18, dur * 0.85);
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(vol * 0.42, time + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0008, time + d);

      o.connect(flt); flt.connect(g); g.connect(this.bgmBus);
      o.start(time); o.stop(time + d + 0.03);
      return;
    }

    // epiano (warm Rhodes)
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const g = ctx.createGain();
    o1.type = 'sine';
    o2.type = 'sine';
    o1.frequency.setValueAtTime(freq, time);
    o2.frequency.setValueAtTime(freq * 2, time);

    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.18, time);
    g2.gain.exponentialRampToValueAtTime(0.01, time + 0.14);

    const d = Math.max(0.36, dur * 1.5);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0008, time + d);

    o1.connect(g);
    o2.connect(g2); g2.connect(g);
    g.connect(this.bgmBus);
    o1.start(time); o2.start(time);
    o1.stop(time + d + 0.03); o2.stop(time + 0.18);
  }

  _playPerc(kind, time) {
    const ctx = this.ctx;
    if (!ctx || !this.bgmBus) return;

    if (kind === 'tick' || kind === 'tock') {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      const f = kind === 'tick' ? 980 : 740;
      o.frequency.setValueAtTime(f, time);
      o.frequency.exponentialRampToValueAtTime(f * 0.72, time + 0.035);
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(0.09, time + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0008, time + 0.045);
      o.connect(g); g.connect(this.bgmBus);
      o.start(time); o.stop(time + 0.055);
      return;
    }

    if (kind === 'kick') {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(135, time);
      o.frequency.exponentialRampToValueAtTime(52, time + 0.09);
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(0.16, time + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0008, time + 0.11);
      o.connect(g); g.connect(this.bgmBus);
      o.start(time); o.stop(time + 0.13);
      return;
    }

    if (kind === 'bell') {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(2637, time); // E7 작은 트라이앵글 반짝임
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(0.055, time + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0008, time + 0.35);
      o.connect(g); g.connect(this.bgmBus);
      o.start(time); o.stop(time + 0.38);
      return;
    }

    if (kind === 'hat' && this.noiseBuffer) {
      const src = ctx.createBufferSource();
      const hp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      src.buffer = this.noiseBuffer;
      hp.type = 'highpass';
      hp.frequency.value = 5200;
      g.gain.setValueAtTime(0.032, time);
      g.gain.exponentialRampToValueAtTime(0.0008, time + 0.045);
      src.connect(hp); hp.connect(g); g.connect(this.bgmBus);
      src.start(time); src.stop(time + 0.05);
    }
  }
}

export const bgm = new BGMEngine();
