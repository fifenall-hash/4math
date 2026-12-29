/**
 * 4math — 🧁 한 자릿수 덧셈 (0~9 + 0~9) 학습 모듈
 * - 1단계: 5 이하 덧셈 (0 더하기 포함)
 * - 2단계: 10 이하 덧셈
 * - 3단계: 10을 넘는 덧셈 (받아올림 · 10 만들기 힌트!)
 * - 4단계: 한 자릿수 전체 도전
 * + 보기 고르기 / 숫자 키패드 모드 전환 + 그림 톡톡 세기 지원
 */

import { renderMomoSVG } from '../bunny.js';
import { sound } from '../sound.js';
import { store } from '../storage.js';

export const ADDITION_STAGES = [
  {
    id: 'add_1',
    badge: '1단계',
    title: '5 이하 덧셈',
    desc: '1+2, 3+2, 0+4처럼 작은 수부터 차근차근 더해 보아요!',
    emoji: '🌷',
  },
  {
    id: 'add_2',
    badge: '2단계',
    title: '10 이하 덧셈',
    desc: '합이 10 이하인 한 자릿수 덧셈을 그림과 함께 풀어요!',
    emoji: '🧁',
  },
  {
    id: 'add_3',
    badge: '3단계',
    title: '10을 넘는 덧셈',
    desc: '7+5, 8+6처럼 10을 만들어 더하는 마법을 배워요!',
    emoji: '🪄',
  },
  {
    id: 'add_4',
    badge: '4단계',
    title: '한 자릿수 전체 도전',
    desc: '0~9까지의 모든 한 자릿수 덧셈을 신나게 도전해요!',
    emoji: '🌟',
  },
];

const TREATS = [
  { emoji: '🍓', name: '딸기', hasBatchim: false },
  { emoji: '🧁', name: '컵케이크', hasBatchim: false },
  { emoji: '🍬', name: '사탕', hasBatchim: true },
  { emoji: '🍑', name: '복숭아', hasBatchim: false },
  { emoji: '🍒', name: '체리', hasBatchim: false },
  { emoji: '🍪', name: '쿠키', hasBatchim: false },
  { emoji: '🌸', name: '꽃잎', hasBatchim: true },
  { emoji: '⭐', name: '별사탕', hasBatchim: true },
];

const ROUND_LENGTH = 6;

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function makeChoices(answer) {
  const set = new Set([answer]);
  const offsets = shuffle([-3, -2, -1, 1, 2, 3, -4, 4]);
  for (const d of offsets) {
    if (set.size >= 4) break;
    const cand = answer + d;
    if (cand >= 0 && cand <= 18) set.add(cand);
  }
  return shuffle(Array.from(set));
}

function generatePairs(stageId) {
  const pairs = [];
  for (let a = 0; a <= 9; a++) {
    for (let b = 0; b <= 9; b++) {
      const sum = a + b;
      if (stageId === 'add_1') {
        if (sum >= 1 && sum <= 5) pairs.push([a, b]);
      } else if (stageId === 'add_2') {
        if (a >= 1 && b >= 1 && sum >= 5 && sum <= 10) pairs.push([a, b]);
      } else if (stageId === 'add_3') {
        if (a >= 2 && b >= 2 && sum >= 11 && sum <= 18) pairs.push([a, b]);
      } else {
        if (sum >= 2 && sum <= 18) pairs.push([a, b]);
      }
    }
  }

  let picked = shuffle(pairs).slice(0, ROUND_LENGTH);
  if (stageId === 'add_1' && !picked.some(([a, b]) => a === 0 || b === 0)) {
    picked[0] = shuffle([[0, 3], [4, 0], [0, 5], [2, 0]])[0];
  }

  const treats = shuffle(TREATS);
  return picked.map(([a, b], idx) => ({
    a,
    b,
    answer: a + b,
    treat: treats[idx % treats.length],
    choices: makeChoices(a + b),
  }));
}

export function startAdditionStage({ stageId, container, onBack, onComplete, onCelebrate }) {
  const stage = ADDITION_STAGES.find((s) => s.id === stageId) || ADDITION_STAGES[0];
  const questions = generatePairs(stage.id);

  let qIndex = 0;
  let earnedStars = 0;
  let streak = 0;
  let locked = false;
  let momoMood = 'thinking';
  let feedback = null;
  let showHint = false;
  let countedKeys = new Map(); // 'a-0' -> order
  let typedValue = '';

  function currentQ() {
    return questions[qIndex];
  }

  function speakPrompt(force = false) {
    const q = currentQ();
    if (!q) return;
    const josa = [0, 1, 3, 6, 7, 8].includes(q.b) ? '은' : '는';
    sound.speakClip(`add_${q.a}_${q.b}`, {
      force,
      fallbackText: `${q.a} 더하기 ${q.b}${josa} 얼마일까요?`,
    });
  }

  function buildHintText(q) {
    if (q.a === 0 || q.b === 0) {
      return `💡 0을 더하면 원래 숫자 그대로! 정답은 ${q.answer}이에요.`;
    }
    if (q.answer > 10) {
      const big = Math.max(q.a, q.b);
      const small = Math.min(q.a, q.b);
      const need = 10 - big;
      const remain = small - need;
      return `🪄 <strong>10 만들기 마법!</strong> ${big}개에 노란 표시 ${need}개를 모아 <strong>10</strong>을 만들고, 남은 <strong>${remain}개</strong>를 더하면 <strong>10 + ${remain} = ${q.answer}</strong>!`;
    }
    return `💡 접시의 ${q.treat.name}를 하나씩 톡톡 눌러서 ${q.a}개와 ${q.b}개를 모두 세어 보아요!`;
  }

  function renderTrayDots(prefix, count, treatEmoji, highlightCount = 0) {
    if (count === 0) {
      return `<div style="color:#a16278;font-size:0.9rem;padding:8px;">0개 (텅!)</div>`;
    }
    const items = [];
    for (let i = 0; i < count; i++) {
      const key = `${prefix}-${i}`;
      const order = countedKeys.get(key);
      const isCarry = showHint && i < highlightCount;
      items.push(`
        <button type="button" class="add-dot-btn ${order ? 'counted' : ''} ${isCarry ? 'carry-highlight' : ''}" data-dot-key="${key}">
          <span>${treatEmoji}</span>
          ${order ? `<span class="count-badge" style="width:19px;height:19px;min-width:19px;font-size:0.7rem;top:-6px;right:-6px;">${order}</span>` : ''}
        </button>
      `);
    }
    return `<div class="add-tray-dots">${items.join('')}</div>`;
  }

  function checkAnswer(val) {
    if (locked) return;
    const q = currentQ();
    if (val === q.answer) {
      locked = true;
      streak += 1;
      earnedStars += 2;
      momoMood = 'cheer';
      store.addStars(2);
      store.recordAnswer(true, streak);
      sound.playCorrect();
      onCelebrate?.('mini');
      feedback = { type: 'ok', text: `완벽해요! ${q.a} + ${q.b} = ${q.answer}이에요! 별사탕 +2개 ⭐` };
      sound.speakPraise({ force: false });
      render();
    } else {
      streak = 0;
      momoMood = 'encourage';
      showHint = true;
      typedValue = '';
      store.recordAnswer(false, 0);
      sound.playWrong();
      feedback = { type: 'try', text: `조금 아쉬워요! 그림을 톡톡 세어 보거나 모모 힌트를 봐 볼까요?` };
      sound.speakClip('try_add', {
        force: false,
        fallbackText: '괜찮아! 그림을 하나씩 세어 보면서 다시 도전해 볼까?',
      });
      render();
    }
  }

  function goNext() {
    sound.playPop();
    if (qIndex + 1 >= questions.length) {
      const newlySticker = store.recordStageClear(stage.id, 5);
      earnedStars += 5;
      onComplete({
        stageTitle: `${stage.emoji} ${stage.title}`,
        earnedStars,
        newlySticker,
        replay: () => startAdditionStage({ stageId, container, onBack, onComplete, onCelebrate }),
        backToList: onBack,
      });
      return;
    }
    qIndex += 1;
    locked = false;
    momoMood = 'thinking';
    feedback = null;
    showHint = false;
    countedKeys = new Map();
    typedValue = '';
    render();
    speakPrompt(false);
  }

  function render() {
    const q = currentQ();
    const inputMode = store.state.prefs.additionInputMode || 'choice';
    const dotsHtml = questions
      .map((_, i) => `<span class="q-dot ${i < qIndex ? 'done' : i === qIndex ? 'active' : ''}"></span>`)
      .join('');

    // Highlight carry dots on the smaller operand tray when hint is active and sum > 10
    const highlightA = q.answer > 10 && q.a < q.b ? 10 - q.b : 0;
    const highlightB = q.answer > 10 && q.a >= q.b ? 10 - q.a : 0;

    container.innerHTML = `
      <div class="sub-header">
        <button type="button" class="back-btn" id="btnBackStages">⬅ 단계 선택</button>
        <div class="sub-title-badge">${stage.emoji} ${stage.title}</div>
      </div>

      <section class="quiz-shell">
        <div class="quiz-progress-row">
          <div class="quiz-dots">${dotsHtml}</div>
          <span class="mini-chip lav">문제 ${qIndex + 1} / ${questions.length}</span>
        </div>

        <div class="momo-prompt-bar">
          <div class="momo-mini-wrap">${renderMomoSVG({ mood: momoMood, size: 78, showBg: true })}</div>
          <div class="prompt-text-wrap">
            <div class="prompt-main">${q.a} + ${q.b}${[0, 1, 3, 6, 7, 8].includes(q.b) ? '은' : '는'} 얼마일까요?</div>
            <div class="prompt-sub">${q.treat.name}${q.treat.hasBatchim ? '을' : '를'} 합치면 모두 몇 개가 될까요?</div>
          </div>
          <button type="button" class="speak-btn" id="btnSpeakPrompt" title="다시 듣기">🔊</button>
        </div>

        <div class="add-equation-banner" aria-label="${q.a} 더하기 ${q.b}">
          <span class="eq-num-a">${q.a}</span>
          <span class="eq-plus">+</span>
          <span class="eq-num-b">${q.b}</span>
          <span class="eq-eq">=</span>
          <span class="eq-blank ${locked ? 'filled' : ''}">${locked ? q.answer : inputMode === 'keypad' && typedValue ? typedValue : '?'}</span>
        </div>

        <div class="add-trays-wrap">
          <div class="add-tray">
            <div class="ten-frame-label">🍓 ${q.a}개</div>
            ${renderTrayDots('a', q.a, q.treat.emoji, highlightA)}
          </div>
          <div class="add-plus-heart">+</div>
          <div class="add-tray second">
            <div class="ten-frame-label" style="background:#f3e8ff;color:#7e22ce;">💜 ${q.b}개</div>
            ${renderTrayDots('b', q.b, q.treat.emoji, highlightB)}
          </div>
        </div>

        <div class="mode-toggle-row">
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="mini-chip clickable" id="btnToggleHint">💡 모모 힌트 ${showHint ? '닫기' : '보기'}</button>
            ${countedKeys.size > 0 ? `<button type="button" class="mini-chip lav clickable" id="btnResetDots">🔄 세기 초기화 (${countedKeys.size})</button>` : ''}
          </div>
          <button type="button" class="mini-chip lav clickable" id="btnSwitchMode">
            ${inputMode === 'choice' ? '🔢 숫자 키패드로 풀기' : '🎀 보기 4개로 풀기'}
          </button>
        </div>

        ${showHint ? `<div class="hint-box">${buildHintText(q)}</div>` : ''}

        ${inputMode === 'choice'
          ? `
            <div class="choices-grid">
              ${q.choices
                .map(
                  (num) => `
                <button type="button" class="choice-btn ${locked && num === q.answer ? 'correct' : ''}" data-choice="${num}" ${locked ? 'disabled' : ''}>
                  ${num}
                </button>`
                )
                .join('')}
            </div>
          `
          : `
            <div class="keypad-grid">
              ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0]
                .map((d) => `<button type="button" class="key-btn" data-key="${d}" ${locked ? 'disabled' : ''}>${d}</button>`)
                .join('')}
              <button type="button" class="key-btn action-clear" id="btnKeyClear" ${locked ? 'disabled' : ''}>지우기</button>
              <button type="button" class="key-btn action-ok" id="btnKeyOk" ${locked ? 'disabled' : ''}>정답 확인 🎀</button>
            </div>
          `}

        ${feedback ? `
          <div class="feedback-bar ${feedback.type}">
            <span>${feedback.text}</span>
            ${feedback.type === 'ok' ? `<button type="button" class="candy-btn mint" id="btnNextQ">${qIndex + 1 >= questions.length ? '🎁 결과 보기' : '다음 문제 ➜'}</button>` : ''}
          </div>
        ` : ''}
      </section>
    `;

    container.querySelector('#btnBackStages')?.addEventListener('click', () => {
      sound.playPop();
      sound.stopSpeak();
      onBack();
    });

    container.querySelector('#btnSpeakPrompt')?.addEventListener('click', () => {
      sound.playPop();
      speakPrompt(true);
    });

    container.querySelector('#btnToggleHint')?.addEventListener('click', () => {
      sound.playPop();
      showHint = !showHint;
      render();
    });

    container.querySelector('#btnResetDots')?.addEventListener('click', () => {
      sound.playPop();
      countedKeys = new Map();
      render();
    });

    container.querySelector('#btnSwitchMode')?.addEventListener('click', () => {
      sound.playPop();
      const nextMode = inputMode === 'choice' ? 'keypad' : 'choice';
      store.setPref('additionInputMode', nextMode);
      typedValue = '';
      render();
    });

    // Tap dots to count
    container.querySelectorAll('.add-dot-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.dotKey;
        if (!countedKeys.has(key)) {
          const nextNum = countedKeys.size + 1;
          countedKeys.set(key, nextNum);
          sound.playCountNote(nextNum);
          sound.speakClip(`n_${nextNum}`, { force: false, fallbackText: String(nextNum) });
          render();
        } else {
          sound.playCountNote(countedKeys.get(key));
        }
      });
    });

    // Choice mode
    container.querySelectorAll('.choice-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const picked = Number(btn.dataset.choice);
        if (picked !== q.answer) {
          btn.classList.add('wrong');
          setTimeout(() => btn.classList.remove('wrong'), 350);
        }
        checkAnswer(picked);
      });
    });

    // Keypad mode
    container.querySelectorAll('.key-btn[data-key]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        sound.playPop();
        const digit = btn.dataset.key;
        if (typedValue.length < 2) {
          typedValue = typedValue === '0' ? digit : typedValue + digit;
          render();
        }
      });
    });

    container.querySelector('#btnKeyClear')?.addEventListener('click', () => {
      if (locked) return;
      sound.playPop();
      typedValue = '';
      render();
    });

    container.querySelector('#btnKeyOk')?.addEventListener('click', () => {
      if (locked || typedValue === '') return;
      checkAnswer(Number(typedValue));
    });

    container.querySelector('#btnNextQ')?.addEventListener('click', goNext);
  }

  render();
  speakPrompt(false);
}
