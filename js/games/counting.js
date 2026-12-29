/**
 * 4math — 🍓 숫자 세기 (0 ~ 20) 학습 모듈
 * - 1단계: 0~5 새싹 세기 (0 개념 포함)
 * - 2단계: 0~10 열 개 세기 (5-프레임 / 10-프레임)
 * - 3단계: 11~20 묶음 세기 (10개 묶음 + 낱개)
 * - 4단계: 바구니에 담아주기 (0~20 직접 담기 인터랙티브 놀이)
 */

import { renderMomoSVG } from '../bunny.js';
import { sound } from '../sound.js';
import { store } from '../storage.js';

export const COUNTING_STAGES = [
  {
    id: 'count_1',
    badge: '1단계',
    title: '0 ~ 5 새싹 세기',
    desc: '0부터 5까지 귀여운 간식을 톡톡 눌러 세어 보아요!',
    emoji: '🍓',
    min: 0,
    max: 5,
    mode: 'count',
  },
  {
    id: 'count_2',
    badge: '2단계',
    title: '0 ~ 10 열 개 세기',
    desc: '예쁜 10칸 접시에 담긴 0~10개 간식을 세어 보아요!',
    emoji: '🧁',
    min: 0,
    max: 10,
    mode: 'count',
  },
  {
    id: 'count_3',
    badge: '3단계',
    title: '11 ~ 20 묶음 세기',
    desc: '10개 한 묶음과 낱개를 보고 11~20까지 척척 읽어요!',
    emoji: '🎀',
    min: 11,
    max: 20,
    mode: 'count',
  },
  {
    id: 'count_4',
    badge: '4단계',
    title: '피크닉 바구니 담기 (0~20)',
    desc: '모모가 원하는 개수만큼 바구니에 직접 담아 주어요!',
    emoji: '🧺',
    min: 0,
    max: 20,
    mode: 'basket',
  },
];

const THEMES = [
  { key: 'strawberry', emoji: '🍓', name: '딸기', hasBatchim: false },
  { key: 'cupcake', emoji: '🧁', name: '컵케이크', hasBatchim: false },
  { key: 'tulip', emoji: '🌷', name: '튤립', hasBatchim: true },
  { key: 'butterfly', emoji: '🦋', name: '나비', hasBatchim: false },
  { key: 'candy', emoji: '🍬', name: '사탕', hasBatchim: true },
  { key: 'ribbon', emoji: '🎀', name: '리본', hasBatchim: true },
  { key: 'peach', emoji: '🍑', name: '복숭아', hasBatchim: false },
  { key: 'star', emoji: '⭐', name: '별사탕', hasBatchim: true },
  { key: 'cherry', emoji: '🍒', name: '체리', hasBatchim: false },
  { key: 'carrot', emoji: '🥕', name: '당근', hasBatchim: true },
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

function buildNumberChoices(answer, min, max) {
  const set = new Set([answer]);
  const offsets = shuffle([-3, -2, -1, 1, 2, 3, -4, 4, -5, 5]);
  for (const d of offsets) {
    if (set.size >= 4) break;
    const cand = answer + d;
    if (cand >= Math.max(0, min) && cand <= Math.min(20, max)) {
      set.add(cand);
    }
  }
  let fallback = min;
  while (set.size < 4 && fallback <= 20) {
    set.add(fallback);
    fallback += 1;
  }
  return shuffle(Array.from(set));
}

function generateRound(stage) {
  const pool = [];
  for (let n = stage.min; n <= stage.max; n++) pool.push(n);

  let targets = [];
  if (stage.id === 'count_1') {
    // 0을 꼭 한 번 포함!
    const rest = shuffle(pool.filter((n) => n !== 0)).slice(0, ROUND_LENGTH - 1);
    targets = shuffle([0, ...rest]);
  } else if (stage.id === 'count_2') {
    const low = shuffle([0, 1, 2, 3, 4, 5]).slice(0, 2);
    const high = shuffle([6, 7, 8, 9, 10]).slice(0, 4);
    targets = shuffle([...low, ...high]);
  } else if (stage.id === 'count_4') {
    // 0, 1~10, 11~20 골고루
    const zeroOrSmall = shuffle([0, 2, 4, 5]).slice(0, 2);
    const mid = shuffle([6, 7, 8, 9, 10]).slice(0, 2);
    const teen = shuffle([11, 12, 13, 14, 15, 16, 18, 20]).slice(0, 2);
    targets = shuffle([...zeroOrSmall, ...mid, ...teen]);
  } else {
    targets = shuffle(pool).slice(0, ROUND_LENGTH);
  }

  const themes = shuffle(THEMES);
  return targets.map((answer, idx) => ({
    answer,
    theme: themes[idx % themes.length],
    choices: buildNumberChoices(answer, stage.min, stage.max),
  }));
}

export function startCountingStage({ stageId, container, onBack, onComplete, onCelebrate }) {
  const stage = COUNTING_STAGES.find((s) => s.id === stageId) || COUNTING_STAGES[0];
  const questions = generateRound(stage);

  let qIndex = 0;
  let earnedStars = 0;
  let streak = 0;
  let locked = false;
  let momoMood = 'thinking';
  let feedback = null; // { type: 'ok' | 'try', text }
  let countedMap = new Map(); // itemIdx -> countOrder
  let basketCount = 0;

  function currentQ() {
    return questions[qIndex];
  }

  function getPromptText(q) {
    if (stage.mode === 'basket') {
      if (q.answer === 0) {
        return `바구니를 텅 비워서 ${q.theme.name} 0개로 만들어 주세요!`;
      }
      const reul = q.theme.hasBatchim ? '을' : '를';
      return `모모의 바구니에 ${q.theme.name}${reul} ${q.answer}개 담아 주세요!`;
    }
    const ga = q.theme.hasBatchim ? '이' : '가';
    return `${q.theme.name}${ga} 모두 몇 개일까요?`;
  }

  function speakCurrentPrompt(force = false) {
    const q = currentQ();
    if (!q) return;
    const fallback = getPromptText(q);
    if (stage.mode === 'basket') {
      if (q.answer === 0) {
        sound.speakClip('cnt_bask_zero', { force, fallbackText: fallback });
      } else {
        sound.speakSequence([`cnt_bask_${q.theme.key}`, `cnt_${q.answer}`, 'cnt_bask_tail'], {
          force,
          fallbackText: fallback,
          gapSec: 0.025,
        });
      }
      return;
    }
    sound.speakClip(`cnt_ask_${q.theme.key}`, { force, fallbackText: fallback });
  }

  function renderCountGrid(q) {
    if (q.answer === 0) {
      return `
        <div class="empty-basket-box">
          <div class="empty-basket-icon">🧺</div>
          <div>어머! 접시가 텅 비어 있어요~</div>
        </div>
      `;
    }

    const renderItemBtn = (globalIdx) => {
      const order = countedMap.get(globalIdx);
      return `
        <button type="button" class="count-item-btn ${order ? 'counted' : ''}" data-item-idx="${globalIdx}" aria-label="${q.theme.name} ${globalIdx + 1}">
          <span>${q.theme.emoji}</span>
          ${order ? `<span class="count-badge">${order}</span>` : ''}
        </button>
      `;
    };

    if (q.answer <= 10) {
      const cells = [];
      for (let i = 0; i < q.answer; i++) cells.push(renderItemBtn(i));
      return `
        <div class="ten-frame-box">
          <div class="items-tray">${cells.join('')}</div>
        </div>
      `;
    }

    // 11 ~ 20: 10개 묶음 + 낱개
    const bundleCells = [];
    for (let i = 0; i < 10; i++) bundleCells.push(renderItemBtn(i));
    const extraCells = [];
    for (let i = 10; i < q.answer; i++) extraCells.push(renderItemBtn(i));

    return `
      <div class="ten-bundle-row">
        <div class="ten-frame-box bundle-full">
          <div class="ten-frame-label">🎀 10개 한 묶음!</div>
          <div class="items-tray">${bundleCells.join('')}</div>
        </div>
        <div class="ten-frame-box">
          <div class="ten-frame-label">✨ 낱개 ${q.answer - 10}개</div>
          <div class="items-tray">${extraCells.join('')}</div>
        </div>
      </div>
    `;
  }

  function renderBasketBoard(q) {
    const chips = [];
    for (let i = 0; i < basketCount; i++) {
      chips.push(`<span class="basket-chip" title="${i + 1}">${q.theme.emoji}</span>`);
    }

    return `
      <div class="basket-area">
        <div class="picnic-basket" aria-label="현재 담긴 개수 ${basketCount}개">
          ${chips.length ? chips.join('') : '<span style="color:#b45309;font-size:0.95rem;">🧺 바구니가 비어 있어요 (0개)</span>'}
        </div>

        <div class="helper-pill">
          현재 바구니: <strong style="font-size:1.18rem;color:#db2777;">${basketCount}개</strong>
        </div>

        <div class="basket-controls">
          <button type="button" class="candy-btn soft" id="btnBasketMinus" ${locked || basketCount <= 0 ? 'disabled' : ''}>➖ 1개 빼기</button>
          <button type="button" class="candy-btn" id="btnBasketPlus" ${locked || basketCount >= 20 ? 'disabled' : ''}>➕ ${q.theme.emoji} 1개 담기</button>
          ${q.answer >= 10 ? `<button type="button" class="candy-btn lav" id="btnBasketPlus5" ${locked || basketCount > 15 ? 'disabled' : ''}>➕ 5개 담기</button>` : ''}
        </div>

        <button type="button" class="candy-btn mint" id="btnBasketCheck" ${locked ? 'disabled' : ''}>
          🎀 다 담았어요! 확인하기
        </button>
      </div>
    `;
  }

  function handleCorrect(q) {
    locked = true;
    streak += 1;
    earnedStars += 2;
    momoMood = 'cheer';
    store.addStars(2);
    store.recordAnswer(true, streak);
    sound.playCorrect();
    onCelebrate?.('mini');

    const praise =
      q.answer === 0
        ? '맞아요! 하나도 없을 때는 숫자 0이에요! 최고예요 ⭐'
        : `딩동댕! 딱 ${q.answer}개예요! 별사탕 +2개 ⭐`;
    feedback = { type: 'ok', text: praise };
    sound.speakPraise({ force: false });
    render();
  }

  function handleWrong(pickedText) {
    streak = 0;
    momoMood = 'encourage';
    store.recordAnswer(false, 0);
    sound.playWrong();
    feedback = { type: 'try', text: pickedText };
    sound.speakClip('try_count', {
      force: false,
      fallbackText: '괜찮아! 그림을 하나씩 톡톡 눌러서 같이 세어 볼까?',
    });
    render();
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
        replay: () => startCountingStage({ stageId, container, onBack, onComplete, onCelebrate }),
        backToList: onBack,
      });
      return;
    }
    qIndex += 1;
    locked = false;
    momoMood = 'thinking';
    feedback = null;
    countedMap = new Map();
    basketCount = stage.mode === 'basket' && currentQ().answer === 0 ? 3 : 0;
    render();
    speakCurrentPrompt(false);
  }

  function render() {
    const q = currentQ();
    const dotsHtml = questions
      .map((_, i) => `<span class="q-dot ${i < qIndex ? 'done' : i === qIndex ? 'active' : ''}"></span>`)
      .join('');

    container.innerHTML = `
      <div class="sub-header">
        <button type="button" class="back-btn" id="btnBackStages">⬅ 단계 선택</button>
        <div class="sub-title-badge">${stage.emoji} ${stage.title}</div>
      </div>

      <section class="quiz-shell">
        <div class="quiz-progress-row">
          <div class="quiz-dots">${dotsHtml}</div>
          <span class="mini-chip">문제 ${qIndex + 1} / ${questions.length}</span>
        </div>

        <div class="momo-prompt-bar">
          <div class="momo-mini-wrap">${renderMomoSVG({ mood: momoMood, size: 78, showBg: true })}</div>
          <div class="prompt-text-wrap">
            <div class="prompt-main">${getPromptText(q)}</div>
            <div class="prompt-sub">
              ${stage.mode === 'basket'
                ? '버튼을 눌러 바구니에 알맞게 담아 보세요!'
                : q.answer === 0
                  ? '하나도 없을 때는 어떤 숫자일까요?'
                  : '그림을 손가락으로 톡톡 누르면 숫자를 세어 줘요!'}
            </div>
          </div>
          <button type="button" class="speak-btn" id="btnSpeakPrompt" title="다시 듣기">🔊</button>
        </div>

        <div class="count-stage">
          ${stage.mode === 'basket' ? renderBasketBoard(q) : renderCountGrid(q)}
          ${stage.mode === 'count' && q.answer > 0 ? `
            <div class="count-helper-bar">
              <span class="helper-pill">👆 지금까지 센 개수: <strong>${countedMap.size}</strong></span>
              ${countedMap.size > 0 ? `<button type="button" class="mini-chip lav clickable" id="btnResetCount">🔄 다시 세기</button>` : ''}
            </div>
          ` : ''}
        </div>

        ${stage.mode === 'count' ? `
          <div class="choices-grid" id="choicesGrid">
            ${q.choices
              .map(
                (num) => `
              <button type="button" class="choice-btn ${locked && num === q.answer ? 'correct' : ''}" data-choice="${num}" ${locked ? 'disabled' : ''}>
                ${num}
              </button>`
              )
              .join('')}
          </div>
        ` : ''}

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
      speakCurrentPrompt(true);
    });

    // Tap-to-count items
    container.querySelectorAll('.count-item-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.itemIdx);
        if (!countedMap.has(idx)) {
          const nextNum = countedMap.size + 1;
          countedMap.set(idx, nextNum);
          sound.playCountNote(nextNum);
          sound.speakClip(`n_${nextNum}`, { force: false, fallbackText: String(nextNum) });
          render();
        } else {
          const n = countedMap.get(idx);
          sound.playCountNote(n);
        }
      });
    });

    container.querySelector('#btnResetCount')?.addEventListener('click', () => {
      sound.playPop();
      countedMap = new Map();
      render();
    });

    // Choice buttons
    container.querySelectorAll('.choice-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        const picked = Number(btn.dataset.choice);
        if (picked === q.answer) {
          handleCorrect(q);
        } else {
          btn.classList.add('wrong');
          setTimeout(() => btn.classList.remove('wrong'), 360);
          handleWrong(`아쉬워요! ${picked}보다 ${picked < q.answer ? '더 많아요' : '조금 적어요'}. 하나씩 톡톡 세어 볼까요?`);
        }
      });
    });

    // Basket controls
    container.querySelector('#btnBasketPlus')?.addEventListener('click', () => {
      if (locked || basketCount >= 20) return;
      basketCount += 1;
      sound.playCountNote(basketCount);
      sound.speakClip(`n_${basketCount}`, { force: false, fallbackText: String(basketCount) });
      render();
    });

    container.querySelector('#btnBasketPlus5')?.addEventListener('click', () => {
      if (locked || basketCount > 15) return;
      basketCount += 5;
      sound.playSparkle();
      sound.speakClip(`cnt_${basketCount}`, { force: false, fallbackText: `${basketCount}개` });
      render();
    });

    container.querySelector('#btnBasketMinus')?.addEventListener('click', () => {
      if (locked || basketCount <= 0) return;
      basketCount -= 1;
      sound.playPop();
      render();
    });

    container.querySelector('#btnBasketCheck')?.addEventListener('click', () => {
      if (locked) return;
      if (basketCount === q.answer) {
        handleCorrect(q);
      } else if (basketCount < q.answer) {
        handleWrong(`지금은 ${basketCount}개예요! ${q.answer - basketCount}개 더 담아 볼까요? 🍓`);
      } else {
        handleWrong(`지금은 ${basketCount}개예요! ${basketCount - q.answer}개 빼 볼까요? 🍓`);
      }
    });

    container.querySelector('#btnNextQ')?.addEventListener('click', goNext);
  }

  // Initialize first basket count if answer is 0 so user can empty it!
  if (stage.mode === 'basket' && currentQ().answer === 0) {
    basketCount = 3;
  }

  render();
  speakCurrentPrompt(false);
}
