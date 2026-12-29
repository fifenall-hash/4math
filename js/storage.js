/**
 * 4math (토끼네 수학 놀이터) — 로컬 저장소 · 보상 · 모모 꾸미기 · 스티커 도감 관리
 */

const STORAGE_KEY = '4math_momo_state_v1';

export const BUNNY_ITEMS = [
  // 머리 장식 (head)
  { id: 'ribbon', slot: 'head', name: '딸기 리본', emoji: '🎀', cost: 0, desc: '모모가 제일 좋아하는 핑크 리본' },
  { id: 'starpin', slot: 'head', name: '별빛 머리핀', emoji: '⭐', cost: 8, desc: '반짝반짝 노란 별 머리핀' },
  { id: 'flower', slot: 'head', name: '벚꽃 화관', emoji: '🌸', cost: 14, desc: '봄꽃이 활짝 핀 꽃화관' },
  { id: 'strawberry_hat', slot: 'head', name: '딸기 베레모', emoji: '🍓', cost: 20, desc: '달콤한 딸기 모자' },
  { id: 'crown', slot: 'head', name: '프린세스 왕관', emoji: '👑', cost: 30, desc: '반짝이는 보석 공주 왕관' },

  // 소품 / 날개 (prop)
  { id: 'none_prop', slot: 'prop', name: '소품 벗기', emoji: '✨', cost: 0, desc: '깔끔한 기본 모습' },
  { id: 'carrot_plush', slot: 'prop', name: '미니 당근', emoji: '🥕', cost: 6, desc: '모모의 간식 당근' },
  { id: 'tulip_basket', slot: 'prop', name: '튤립 꽃다발', emoji: '🌷', cost: 12, desc: '향기로운 핑크 튤립' },
  { id: 'wand', slot: 'prop', name: '하트 요술봉', emoji: '🪄', cost: 18, desc: '마법을 부리는 하트 요술봉' },
  { id: 'wings', slot: 'prop', name: '요정 나비날개', emoji: '🦋', cost: 28, desc: '반짝이는 파스텔 요정 날개' },

  // 얼굴 / 목 장식 (acc)
  { id: 'none_acc', slot: 'acc', name: '장식 벗기', emoji: '🤍', cost: 0, desc: '자연스러운 모모 얼굴' },
  { id: 'pearl_necklace', slot: 'acc', name: '진주 리본목걸이', emoji: '📿', cost: 10, desc: '하트 진주가 달린 목걸이' },
  { id: 'muffler', slot: 'acc', name: '포근 목도리', emoji: '🧣', cost: 15, desc: '보들보들 라벤더 목도리' },
  { id: 'heart_glasses', slot: 'acc', name: '하트 선글라스', emoji: '🕶️', cost: 22, desc: '멋쟁이 핑크 하트 안경' },

  // 배경 테마 (bg)
  { id: 'pastel_pink', slot: 'bg', name: '딸기우유 방', emoji: '🍓', cost: 0, desc: '포근한 핑크빛 기본 배경' },
  { id: 'cherry_blossom', slot: 'bg', name: '벚꽃 정원', emoji: '🌸', cost: 12, desc: '꽃잎이 흩날리는 정원' },
  { id: 'rainbow', slot: 'bg', name: '무지개 구름', emoji: '🌈', cost: 18, desc: '솜사탕 구름과 무지개' },
  { id: 'starry', slot: 'bg', name: '별빛 꿈나라', emoji: '🌙', cost: 25, desc: '반짝이는 달과 별빛 하늘' },
];

export const STICKERS = [
  { id: 'count_1', title: '새싹 세기 왕', emoji: '🍓', desc: '숫자 세기 1단계(0~5) 완료' },
  { id: 'count_2', title: '열 개 척척박사', emoji: '🧁', desc: '숫자 세기 2단계(0~10) 완료' },
  { id: 'count_3', title: '스무 개 묶음 달인', emoji: '🎀', desc: '숫자 세기 3단계(11~20) 완료' },
  { id: 'count_4', title: '피크닉 바구니 요정', emoji: '🧺', desc: '숫자 세기 바구니 담기 완료' },
  { id: 'add_1', title: '꼬마 덧셈 새싹', emoji: '🌷', desc: '한 자릿수 덧셈 1단계(5 이하) 완료' },
  { id: 'add_2', title: '열까지 덧셈 공주', emoji: '🍭', desc: '한 자릿수 덧셈 2단계(10 이하) 완료' },
  { id: 'add_3', title: '받아올림 마법사', emoji: '🪄', desc: '한 자릿수 덧셈 3단계(10 넘기) 완료' },
  { id: 'add_4', title: '덧셈 슈퍼스타', emoji: '🌟', desc: '한 자릿수 덧셈 전체 도전 완료' },
  { id: 'clock_1', title: '정각 시계 지킴이', emoji: '⏰', desc: '디지털 시계 1단계(정각) 완료' },
  { id: 'clock_2', title: '30분 반짝 시계', emoji: '🌤️', desc: '디지털 시계 2단계(30분) 완료' },
  { id: 'clock_3', title: '5분 단위 척척', emoji: '🦋', desc: '디지털 시계 3단계(5분 단위) 완료' },
  { id: 'clock_4', title: '시간 마스터 토끼', emoji: '👑', desc: '디지털 시계 4단계(직접 맞추기) 완료' },
];

function createDefaultState() {
  return {
    stars: 5, // 시작 선물 별사탕 5개!
    totalSolved: 0,
    totalCorrect: 0,
    bestStreak: 0,
    unlockedItems: ['ribbon', 'none_prop', 'none_acc', 'pastel_pink'],
    equipped: {
      head: 'ribbon',
      prop: 'none_prop',
      acc: 'none_acc',
      bg: 'pastel_pink',
    },
    stickers: [],
    stageClears: {}, // { 'count_1': 2, ... }
    prefs: {
      additionInputMode: 'choice', // 'choice' | 'keypad'
    },
  };
}

class ProgressStore {
  constructor() {
    this.state = this._load();
    this.listeners = new Set();
  }

  _load() {
    const def = createDefaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return def;
      const parsed = JSON.parse(raw);
      return {
        ...def,
        ...parsed,
        equipped: { ...def.equipped, ...(parsed.equipped || {}) },
        prefs: { ...def.prefs, ...(parsed.prefs || {}) },
        stageClears: { ...(parsed.stageClears || {}) },
        unlockedItems: Array.from(new Set([...def.unlockedItems, ...(parsed.unlockedItems || [])])),
        stickers: Array.from(new Set(parsed.stickers || [])),
      };
    } catch {
      return def;
    }
  }

  _save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // ignore quota errors
    }
    this.listeners.forEach((fn) => fn(this.state));
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  addStars(amount) {
    this.state.stars = Math.max(0, (this.state.stars || 0) + amount);
    this._save();
    return this.state.stars;
  }

  recordAnswer(isCorrect, currentStreak = 0) {
    this.state.totalSolved += 1;
    if (isCorrect) {
      this.state.totalCorrect += 1;
      if (currentStreak > this.state.bestStreak) {
        this.state.bestStreak = currentStreak;
      }
    }
    this._save();
  }

  recordStageClear(stageId, bonusStars = 5) {
    this.state.stageClears[stageId] = (this.state.stageClears[stageId] || 0) + 1;
    this.state.stars += bonusStars;
    let newlyEarnedSticker = null;
    if (STICKERS.some((s) => s.id === stageId) && !this.state.stickers.includes(stageId)) {
      this.state.stickers.push(stageId);
      newlyEarnedSticker = STICKERS.find((s) => s.id === stageId);
    }
    this._save();
    return newlyEarnedSticker;
  }

  isUnlocked(itemId) {
    return this.state.unlockedItems.includes(itemId);
  }

  buyOrEquipItem(itemId) {
    const item = BUNNY_ITEMS.find((i) => i.id === itemId);
    if (!item) return { ok: false, reason: 'not-found' };

    if (this.isUnlocked(itemId)) {
      this.state.equipped[item.slot] = itemId;
      this._save();
      return { ok: true, action: 'equipped', item };
    }

    if (this.state.stars < item.cost) {
      return { ok: false, reason: 'not-enough-stars', need: item.cost - this.state.stars, item };
    }

    this.state.stars -= item.cost;
    this.state.unlockedItems.push(itemId);
    this.state.equipped[item.slot] = itemId;
    this._save();
    return { ok: true, action: 'bought', item };
  }

  setPref(key, value) {
    this.state.prefs[key] = value;
    this._save();
  }

  getModuleProgress(prefix) {
    const ids = STICKERS.filter((s) => s.id.startsWith(prefix)).map((s) => s.id);
    const done = ids.filter((id) => (this.state.stageClears[id] || 0) > 0).length;
    return { done, total: ids.length };
  }

  resetAll() {
    this.state = createDefaultState();
    this._save();
  }
}

export const store = new ProgressStore();
