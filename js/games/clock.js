/**
 * 4math — ⏰ 디지털 시계 읽기 학습 모듈 + 모모의 자유 시계 놀이터
 * - 1~3단계: 한글로 제시된 시각("여섯 시를 나타내는 시계를 찾아 주세요!")을 보고 디지털 시계 고르기
 *   (문항에 아라비아 숫자를 노출하지 않아 진짜 시계 읽기 능력을 기름)
 * - 4단계: 한글로 제시된 시각으로 토끼 디지털 시계 직접 맞추기
 * - 자유 놀이: 무작위 디지털 시각을 보여주고 귀여운 모모 보이스로 읽어주기
 */

import { renderMomoSVG } from '../bunny.js';
import { sound } from '../sound.js';
import { store } from '../storage.js';

export const CLOCK_STAGES = [
  {
    id: 'clock_1',
    badge: '1단계',
    title: '정각 찾기 (:00)',
    desc: '한 시, 여섯 시, 열두 시처럼 정각을 나타내는 시계를 찾아요!',
    emoji: '⏰',
    kind: 'quiz',
  },
  {
    id: 'clock_2',
    badge: '2단계',
    title: '삼십 분 찾기 (:30)',
    desc: '일곱 시 삼십 분, 두 시처럼 정각과 삼십 분 시계를 찾아요!',
    emoji: '🌤️',
    kind: 'quiz',
  },
  {
    id: 'clock_3',
    badge: '3단계',
    title: '오 분 단위 찾기 (:05 ~ :55)',
    desc: '오 분, 십오 분, 사십 분 등 다양한 분 시계를 찾아 보아요!',
    emoji: '🦋',
    kind: 'quiz',
  },
  {
    id: 'clock_4',
    badge: '4단계',
    title: '시계 직접 맞추기',
    desc: '모모가 불러 주는 시각으로 토끼 시계를 직접 맞춰요!',
    emoji: '👑',
    kind: 'set',
  },
  {
    id: 'clock_explore',
    badge: '자유 놀이',
    title: '모모의 자유 시계 놀이터',
    desc: '무작위로 나오는 디지털 시각을 보고 모모의 목소리로 읽는 법을 배워요!',
    emoji: '🎀',
    kind: 'explore',
  },
];

const ROUND_LENGTH = 6;

const HOURS_KR = [
  '',
  '한 시',
  '두 시',
  '세 시',
  '네 시',
  '다섯 시',
  '여섯 시',
  '일곱 시',
  '여덟 시',
  '아홉 시',
  '열 시',
  '열한 시',
  '열두 시',
];

const DIGITS_SINO = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];

export function pad2(n) {
  return String(n).padStart(2, '0');
}

/** 분을 순수 한글로 변환 (0 -> '', 5 -> '오 분', 30 -> '삼십 분', 47 -> '사십칠 분') */
export function minuteToWordsKR(min) {
  if (min === 0) return '';
  const tens = Math.floor(min / 10);
  const ones = min % 10;
  const tensStr = tens === 0 ? '' : tens === 1 ? '십' : `${DIGITS_SINO[tens]}십`;
  const onesStr = ones === 0 ? '' : DIGITS_SINO[ones];
  return `${tensStr}${onesStr} 분`;
}

/** 시각을 아라비아 숫자 없이 순수 한글로 변환 (예: 6, 0 -> '여섯 시', 7, 30 -> '일곱 시 삼십 분') */
export function formatTimeWordsKR(hour, min, { includeJeonggak = false } = {}) {
  const hWord = HOURS_KR[hour] || `${hour} 시`;
  if (min === 0) {
    return includeJeonggak ? `${hWord} 정각` : hWord;
  }
  return `${hWord} ${minuteToWordsKR(min)}`;
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function renderBunnyClockHTML({ hour, min, showLegend = true, clickable = false }) {
  return `
    <div class="bunny-clock-wrap">
      <div class="clock-ears" aria-hidden="true">
        <div class="clock-ear left"></div>
        <div class="clock-ear right"></div>
      </div>
      <div class="bunny-clock-body">
        <div class="clock-bow-badge" aria-hidden="true">🎀</div>
        <div class="clock-lcd ${clickable ? 'clickable-lcd' : ''}" id="bunnyClockLcd" role="img" aria-label="디지털 시계 ${pad2(hour)}:${pad2(min)}">
          <span class="lcd-hour">${pad2(hour)}</span>
          <span class="lcd-colon">:</span>
          <span class="lcd-min">${pad2(min)}</span>
        </div>
        ${showLegend ? `
          <div class="clock-legend-row">
            <span class="legend-hour">💗 앞 숫자 = <strong>시</strong></span>
            <span class="legend-min">💙 뒤 숫자 = <strong>분</strong></span>
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

function buildTimeChoices(answer, allowedMins) {
  const key = (t) => `${t.hour}:${t.min}`;
  const list = [answer];
  const used = new Set([key(answer)]);

  const candidates = [];
  for (const dh of [-2, -1, 1, 2, 3]) {
    const nh = ((answer.hour - 1 + dh + 12) % 12) + 1;
    candidates.push({ hour: nh, min: answer.min });
  }
  for (const m of allowedMins) {
    if (m !== answer.min) {
      candidates.push({ hour: answer.hour, min: m });
      const nh = (answer.hour % 12) + 1;
      candidates.push({ hour: nh, min: m });
    }
  }
  if (answer.min > 0 && answer.min <= 12 && answer.min !== answer.hour) {
    candidates.push({ hour: answer.min, min: answer.hour <= 55 ? answer.hour : 0 });
  }

  for (const c of shuffle(candidates)) {
    if (list.length >= 4) break;
    const k = key(c);
    if (!used.has(k)) {
      used.add(k);
      list.push(c);
    }
  }
  return shuffle(list);
}

function generateClockQuestions(stageId) {
  const hours = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);

  let allowedMins = [0];
  if (stageId === 'clock_2') allowedMins = [0, 30];
  else if (stageId === 'clock_3') allowedMins = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
  else if (stageId === 'clock_4') allowedMins = [0, 10, 15, 20, 30, 45, 5];

  const questions = [];
  for (let i = 0; i < ROUND_LENGTH; i++) {
    const hour = hours[i % hours.length];
    let min = allowedMins[i % allowedMins.length];
    if (stageId === 'clock_2') {
      min = i < 4 ? 30 : 0;
    } else if (stageId === 'clock_3') {
      min = i === 0 ? 5 : shuffle(allowedMins)[0];
    } else if (stageId === 'clock_4') {
      min = [0, 30, 15, 45, 10, 5][i % 6];
    }

    const format = stageId === 'clock_4' ? 'set' : 'pickClock';
    const answer = { hour, min };
    questions.push({
      ...answer,
      format,
      choices: format === 'set' ? [] : buildTimeChoices(answer, stageId === 'clock_1' ? [0, 30] : allowedMins),
    });
  }
  return shuffle(questions);
}

function speakClockReading(hour, min, { force = true } = {}) {
  const fallback = `${formatTimeWordsKR(hour, min, { includeJeonggak: true })}이에요!`;
  if (min === 0) {
    sound.speakClip(`clk_read_${hour}_0`, { force, fallbackText: fallback });
  } else {
    sound.speakSequence([`h_${hour}`, `m_${min}`, 'clk_tail_iyeyo'], {
      force,
      fallbackText: fallback,
      gapSec: 0.02,
    });
  }
}

/* ==================== 🎀 모모의 자유 시계 놀이터 (무작위 시각 + 음성 읽기) ==================== */
function startClockExplorer({ container, onBack }) {
  let rangeMode = 'all'; // 'all' (0~59) | 'five' (5분 단위) | 'half' (정각/30분)
  let current = { hour: 1, min: 0 };

  function pickRandomTime() {
    let nextH = current.hour;
    let nextM = current.min;
    for (let tries = 0; tries < 10; tries++) {
      nextH = Math.floor(Math.random() * 12) + 1;
      if (rangeMode === 'half') {
        nextM = Math.random() < 0.5 ? 0 : 30;
      } else if (rangeMode === 'five') {
        nextM = Math.floor(Math.random() * 12) * 5;
      } else {
        nextM = Math.floor(Math.random() * 60);
      }
      if (nextH !== current.hour || nextM !== current.min) break;
    }
    current = { hour: nextH, min: nextM };
  }

  function render() {
    const readText = formatTimeWordsKR(current.hour, current.min, { includeJeonggak: true });

    container.innerHTML = `
      <div class="sub-header">
        <button type="button" class="back-btn" id="btnBackStages">⬅ 단계 선택</button>
        <div class="sub-title-badge">🎀 모모의 자유 시계 놀이터</div>
      </div>

      <section class="quiz-shell">
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
          <button type="button" class="mini-chip clickable ${rangeMode === 'all' ? 'active-chip' : ''}" data-range="all">🎲 모든 시각</button>
          <button type="button" class="mini-chip lav clickable ${rangeMode === 'five' ? 'active-chip' : ''}" data-range="five">✨ 오 분 단위</button>
          <button type="button" class="mini-chip clickable ${rangeMode === 'half' ? 'active-chip' : ''}" data-range="half">⏰ 정각 · 삼십 분</button>
        </div>

        <div class="momo-prompt-bar">
          <div class="momo-mini-wrap">${renderMomoSVG({ mood: 'cheer', size: 82, showBg: true })}</div>
          <div class="prompt-text-wrap">
            <div class="prompt-main" style="font-size:clamp(1.3rem, 4.2vw, 1.7rem);color:#db2777;">${readText}</div>
            <div class="prompt-sub">시계를 누르거나 아래 버튼으로 다른 시각을 들어 보아요!</div>
          </div>
          <button type="button" class="speak-btn" id="btnReadAgain" title="다시 듣기">🔊</button>
        </div>

        <div class="clock-stage">
          ${renderBunnyClockHTML({ hour: current.hour, min: current.min, showLegend: true, clickable: true })}

          <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center;margin-top:4px;">
            <button type="button" class="candy-btn" id="btnRandomNext">🎲 다른 시각 보기</button>
            <button type="button" class="candy-btn sky" id="btnHearAgain">🔊 다시 듣기</button>
          </div>
        </div>
      </section>
    `;

    container.querySelector('#btnBackStages')?.addEventListener('click', () => {
      sound.playPop();
      sound.stopSpeak();
      onBack();
    });

    const replay = () => {
      sound.playClockTick();
      speakClockReading(current.hour, current.min, { force: true });
    };

    container.querySelector('#btnReadAgain')?.addEventListener('click', replay);
    container.querySelector('#btnHearAgain')?.addEventListener('click', replay);
    container.querySelector('#bunnyClockLcd')?.addEventListener('click', replay);

    container.querySelector('#btnRandomNext')?.addEventListener('click', () => {
      sound.playSparkle();
      pickRandomTime();
      render();
      speakClockReading(current.hour, current.min, { force: true });
    });

    container.querySelectorAll('[data-range]').forEach((btn) => {
      btn.addEventListener('click', () => {
        rangeMode = btn.dataset.range;
        sound.playPop();
        pickRandomTime();
        render();
        speakClockReading(current.hour, current.min, { force: true });
      });
    });
  }

  pickRandomTime();
  render();
  speakClockReading(current.hour, current.min, { force: false });
}

/* ==================== 시계 퀴즈 / 맞추기 스테이지 ==================== */
export function startClockStage({ stageId, container, onBack, onComplete, onCelebrate }) {
  const stage = CLOCK_STAGES.find((s) => s.id === stageId) || CLOCK_STAGES[0];
  if (stage.kind === 'explore') {
    startClockExplorer({ container, onBack });
    return;
  }

  const questions = generateClockQuestions(stage.id);
  let qIndex = 0;
  let earnedStars = 0;
  let streak = 0;
  let locked = false;
  let momoMood = 'thinking';
  let feedback = null;

  let userHour = 12;
  let userMin = 0;

  function currentQ() {
    return questions[qIndex];
  }

  function resetUserClockForQuestion(q) {
    userHour = q.hour === 12 ? 1 : 12;
    userMin = q.min === 0 ? 30 : 0;
  }

  function getPromptText(q) {
    const words = formatTimeWordsKR(q.hour, q.min);
    if (q.format === 'set') {
      const josa = q.min === 0 ? '로' : '으로';
      return `토끼 시계를 ${words}${josa} 맞춰 주세요!`;
    }
    const josa = q.min === 0 ? '를' : '을';
    return `${words}${josa} 나타내는 시계를 찾아 주세요!`;
  }

  function speakPrompt(force = false) {
    const q = currentQ();
    if (!q) return;
    const fallback = getPromptText(q);

    if (q.format === 'set') {
      const seq = ['clk_head_set', `h_${q.hour}`];
      if (q.min === 0) {
        seq.push('clk_tail_set_si');
      } else {
        seq.push(`m_${q.min}`, 'clk_tail_set_bun');
      }
      sound.speakSequence(seq, { force, fallbackText: fallback, gapSec: 0.025 });
      return;
    }

    // pickClock
    if (q.min === 0) {
      sound.speakClip(`clk_find_${q.hour}_0`, { force, fallbackText: fallback });
    } else if (q.min === 30) {
      sound.speakClip(`clk_find_${q.hour}_30`, { force, fallbackText: fallback });
    } else {
      sound.speakSequence([`h_${q.hour}`, `m_${q.min}`, 'clk_tail_find_bun'], {
        force,
        fallbackText: fallback,
        gapSec: 0.02,
      });
    }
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

    const words = formatTimeWordsKR(q.hour, q.min, { includeJeonggak: q.min === 0 });
    feedback = {
      type: 'ok',
      text: `딩동댕! ${pad2(q.hour)}:${pad2(q.min)}는 ${words}이에요! 별사탕 +2개 ⭐`,
    };
    sound.speakPraise({ force: false });
    render();
  }

  function handleWrong(msg) {
    streak = 0;
    momoMood = 'encourage';
    store.recordAnswer(false, 0);
    sound.playWrong();
    feedback = { type: 'try', text: msg };
    sound.speakClip('try_clock', {
      force: false,
      fallbackText: '괜찮아! 분홍색 숫자가 시, 하늘색 숫자가 분이야! 다시 찾아 볼까?',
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
        replay: () => startClockStage({ stageId, container, onBack, onComplete, onCelebrate }),
        backToList: onBack,
      });
      return;
    }
    qIndex += 1;
    locked = false;
    momoMood = 'thinking';
    feedback = null;
    if (currentQ().format === 'set') resetUserClockForQuestion(currentQ());
    render();
    speakPrompt(false);
  }

  function render() {
    const q = currentQ();
    const dotsHtml = questions
      .map((_, i) => `<span class="q-dot ${i < qIndex ? 'done' : i === qIndex ? 'active' : ''}"></span>`)
      .join('');

    let boardHtml = '';
    if (q.format === 'pickClock') {
      boardHtml = `
        <div class="clock-legend-row" style="margin-top:2px;">
          <span class="legend-hour">💗 앞 숫자 = <strong>시</strong></span>
          <span class="legend-min">💙 뒤 숫자 = <strong>분</strong></span>
        </div>
        <div class="choices-grid">
          ${q.choices
            .map((c, idx) => {
              const isAns = c.hour === q.hour && c.min === q.min;
              return `
                <button type="button" class="choice-btn ${locked && isAns ? 'correct' : ''}" data-cidx="${idx}" ${locked ? 'disabled' : ''}>
                  <div class="mini-clock-card">
                    <div class="mini-lcd">
                      <span class="mh">${pad2(c.hour)}</span><span class="mc">:</span><span class="mm">${pad2(c.min)}</span>
                    </div>
                  </div>
                </button>
              `;
            })
            .join('')}
        </div>
      `;
    } else {
      boardHtml = `
        <div class="clock-stage">
          ${renderBunnyClockHTML({ hour: userHour, min: userMin, showLegend: true })}
          <div class="clock-adjusters">
            <div class="adj-group">
              <div class="adj-label">💗 시 조절</div>
              <div class="adj-btns">
                <button type="button" class="adj-btn" id="btnSetHDown" ${locked ? 'disabled' : ''}>▼</button>
                <button type="button" class="adj-btn" id="btnSetHUp" ${locked ? 'disabled' : ''}>▲</button>
              </div>
            </div>
            <div class="adj-group min">
              <div class="adj-label">💙 분 조절</div>
              <div class="adj-btns">
                <button type="button" class="adj-btn" id="btnSetMDown" ${locked ? 'disabled' : ''}>-5</button>
                <button type="button" class="adj-btn" id="btnSetMUp" ${locked ? 'disabled' : ''}>+5</button>
              </div>
            </div>
          </div>
          <button type="button" class="candy-btn sky" id="btnCheckSetClock" ${locked ? 'disabled' : ''}>
            ⏰ 시간 맞췄어요! 확인하기
          </button>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="sub-header">
        <button type="button" class="back-btn" id="btnBackStages">⬅ 단계 선택</button>
        <div class="sub-title-badge">${stage.emoji} ${stage.title}</div>
      </div>

      <section class="quiz-shell">
        <div class="quiz-progress-row">
          <div class="quiz-dots">${dotsHtml}</div>
          <span class="mini-chip" style="background:#e0f5ff;border-color:#93dcfb;color:#0284c7;">문제 ${qIndex + 1} / ${questions.length}</span>
        </div>

        <div class="momo-prompt-bar">
          <div class="momo-mini-wrap">${renderMomoSVG({ mood: momoMood, size: 78, showBg: true })}</div>
          <div class="prompt-text-wrap">
            <div class="prompt-main">${getPromptText(q)}</div>
            <div class="prompt-sub">
              ${q.format === 'set'
                ? '분홍색 시 버튼과 하늘색 분 버튼을 눌러 맞춰 보세요!'
                : '소리를 잘 듣고 알맞은 디지털 시계를 골라 보세요!'}
            </div>
          </div>
          <button type="button" class="speak-btn" id="btnSpeakPrompt" title="다시 듣기">🔊</button>
        </div>

        ${boardHtml}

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

    container.querySelectorAll('.choice-btn[data-cidx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        const c = q.choices[Number(btn.dataset.cidx)];
        if (c.hour === q.hour && c.min === q.min) {
          handleCorrect(q);
        } else {
          btn.classList.add('wrong');
          setTimeout(() => btn.classList.remove('wrong'), 350);
          handleWrong('아쉬워요! 💗 앞 숫자가 시, 💙 뒤 숫자가 분이에요. 다시 찾아 볼까요?');
        }
      });
    });

    container.querySelector('#btnSetHUp')?.addEventListener('click', () => {
      if (locked) return;
      userHour = (userHour % 12) + 1;
      sound.playClockTick();
      render();
    });
    container.querySelector('#btnSetHDown')?.addEventListener('click', () => {
      if (locked) return;
      userHour = ((userHour - 2 + 12) % 12) + 1;
      sound.playClockTick();
      render();
    });
    container.querySelector('#btnSetMUp')?.addEventListener('click', () => {
      if (locked) return;
      userMin = (userMin + 5) % 60;
      sound.playClockTick();
      render();
    });
    container.querySelector('#btnSetMDown')?.addEventListener('click', () => {
      if (locked) return;
      userMin = (userMin - 5 + 60) % 60;
      sound.playClockTick();
      render();
    });

    container.querySelector('#btnCheckSetClock')?.addEventListener('click', () => {
      if (locked) return;
      if (userHour === q.hour && userMin === q.min) {
        handleCorrect(q);
      } else if (userHour !== q.hour) {
        handleWrong(`지금 분홍색 시가 달라요! ${HOURS_KR[q.hour]}로 맞춰 볼까요? 💗`);
      } else {
        const targetMinWord = q.min === 0 ? '정각' : minuteToWordsKR(q.min);
        handleWrong(`시는 딱 맞았어요! 이제 하늘색 분을 ${targetMinWord}으로 맞춰 볼까요? 💙`);
      }
    });

    container.querySelector('#btnNextQ')?.addEventListener('click', goNext);
  }

  if (currentQ().format === 'set') resetUserClockForQuestion(currentQ());
  render();
  speakPrompt(false);
}
