/**
 * 4math — ⏰ 디지털 시계 읽기 학습 모듈 + 자유 시계 놀이터
 * - 1단계: 정각 읽기 (:00)
 * - 2단계: 30분(반) 읽기 (:00, :30)
 * - 3단계: 5분·10분 단위 읽기 (:05 ~ :55, 앞의 0 읽기 연습 포함!)
 * - 4단계: 디지털 시계 직접 맞추기 (시/분 버튼 조작)
 * - 보너스: 🎀 모모의 자유 시계 놀이터 (아무 시간이나 맞추고 음성으로 들어보기)
 */

import { renderMomoSVG } from '../bunny.js';
import { sound } from '../sound.js';
import { store } from '../storage.js';

export const CLOCK_STAGES = [
  {
    id: 'clock_1',
    badge: '1단계',
    title: '정각 읽기 (:00)',
    desc: '분이 00일 때는 정각! 3시, 8시처럼 깔끔하게 읽어요.',
    emoji: '⏰',
    kind: 'quiz',
  },
  {
    id: 'clock_2',
    badge: '2단계',
    title: '30분(반) 읽기 (:30)',
    desc: '7시 30분, 12시 30분처럼 정각과 30분을 익혀요!',
    emoji: '🌤️',
    kind: 'quiz',
  },
  {
    id: 'clock_3',
    badge: '3단계',
    title: '5분 단위 읽기 (:05 ~ :55)',
    desc: '05는 5분! 15분, 25분, 40분 등 다양한 분을 읽어요.',
    emoji: '🦋',
    kind: 'quiz',
  },
  {
    id: 'clock_4',
    badge: '4단계',
    title: '시계 직접 맞추기',
    desc: '토끼 시계의 시·분 버튼을 눌러 약속 시간을 맞춰요!',
    emoji: '👑',
    kind: 'set',
  },
  {
    id: 'clock_explore',
    badge: '자유 놀이',
    title: '모모의 자유 시계 놀이터',
    desc: '시계를 마음대로 돌려 보고 모모가 읽어 주는 시간을 들어요!',
    emoji: '🎀',
    kind: 'explore',
  },
];

const ROUND_LENGTH = 6;

export function pad2(n) {
  return String(n).padStart(2, '0');
}

export function formatTimeKR(hour, min) {
  if (min === 0) return `${hour}시`;
  return `${hour}시 ${min}분`;
}

export function getRoutineScene(ampm, hour) {
  if (ampm === '오전') {
    if (hour === 12 || hour <= 5) return { icon: '🌙', label: '코~ 새벽 꿈나라', mood: 'night' };
    if (hour <= 7) return { icon: '🌅', label: '일어나서 기지개!', mood: 'happy' };
    if (hour <= 9) return { icon: '🥞', label: '맛있는 아침 식사', mood: 'cheer' };
    return { icon: '🎨', label: '신나는 오전 놀이', mood: 'happy' };
  }
  // 오후
  if (hour === 12 || hour === 1) return { icon: '🍱', label: '냠냠 점심 시간', mood: 'cheer' };
  if (hour <= 4) return { icon: '🍓', label: '달콤한 간식 시간', mood: 'happy' };
  if (hour <= 6) return { icon: '🌷', label: '놀이터 산책 시간', mood: 'happy' };
  if (hour <= 8) return { icon: '🛁', label: '보글보글 목욕·저녁', mood: 'happy' };
  return { icon: '🌙', label: '별빛 보며 잘 시간', mood: 'night' };
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function renderBunnyClockHTML({ ampm, hour, min, showLegend = true }) {
  const scene = getRoutineScene(ampm, hour);
  return `
    <div class="bunny-clock-wrap">
      <div class="clock-ears" aria-hidden="true">
        <div class="clock-ear left"></div>
        <div class="clock-ear right"></div>
      </div>
      <div class="bunny-clock-body">
        <div class="clock-bow-badge" aria-hidden="true">🎀</div>
        <div class="clock-ampm-row ${ampm === '오후' ? 'pm' : ''}">
          <span>${scene.icon}</span>
          <strong>${ampm}</strong>
          <span>· ${scene.label}</span>
        </div>
        <div class="clock-lcd" role="img" aria-label="디지털 시계 ${pad2(hour)}시 ${pad2(min)}분">
          <span class="lcd-hour">${pad2(hour)}</span>
          <span class="lcd-colon">:</span>
          <span class="lcd-min">${pad2(min)}</span>
        </div>
        ${showLegend ? `
          <div class="clock-legend-row">
            <span class="legend-hour">💗 앞에는 <strong>시</strong> (${hour}시)</span>
            <span class="legend-min">💙 뒤에는 <strong>분</strong> (${min}분)</span>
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
  // 비슷한 시간 오답 생성
  for (const dh of [-2, -1, 1, 2, 3]) {
    let nh = ((answer.hour - 1 + dh + 12) % 12) + 1;
    candidates.push({ hour: nh, min: answer.min });
  }
  for (const m of allowedMins) {
    if (m !== answer.min) {
      candidates.push({ hour: answer.hour, min: m });
      let nh = ((answer.hour % 12) + 1);
      candidates.push({ hour: nh, min: m });
    }
  }
  // 시와 분 숫자 헷갈리기 유도 (교육적!)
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
  const ampms = ['오전', '오후'];

  let allowedMins = [0];
  if (stageId === 'clock_2') allowedMins = [0, 30];
  else if (stageId === 'clock_3') allowedMins = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
  else if (stageId === 'clock_4') allowedMins = [0, 10, 15, 20, 30, 45, 5];

  const questions = [];
  for (let i = 0; i < ROUND_LENGTH; i++) {
    const hour = hours[i % hours.length];
    let min = allowedMins[i % allowedMins.length];
    if (stageId === 'clock_2') {
      min = i < 4 ? 30 : 0; // 30분 위주로 출제
    } else if (stageId === 'clock_3') {
      // 05분 꼭 포함해서 앞자리 0 읽기 연습
      min = i === 0 ? 5 : shuffle(allowedMins)[0];
    } else if (stageId === 'clock_4') {
      min = [0, 30, 15, 45, 10, 5][i % 6];
    }

    const ampm = ampms[i % 2];
    // 퀴즈 스테이지에서는 '시계 보고 시간 고르기(read)'와 '시간 듣고 시계 고르기(pickClock)'를 섞음
    const format = stageId === 'clock_4' ? 'set' : i % 3 === 2 ? 'pickClock' : 'read';
    const answer = { hour, min, ampm };
    questions.push({
      ...answer,
      format,
      choices: format === 'set' ? [] : buildTimeChoices(answer, stageId === 'clock_1' ? [0, 30] : allowedMins),
    });
  }
  return shuffle(questions);
}

/* ==================== 자유 시계 놀이터 ==================== */
function startClockExplorer({ container, onBack }) {
  let ampm = '오전';
  let hour = 8;
  let min = 30;

  function speakCurrent(force = true) {
    const scene = getRoutineScene(ampm, hour);
    const timeStr = min === 0 ? `${ampm} ${hour}시 정각이에요!` : `${ampm} ${hour}시 ${min}분이에요!`;
    sound.speak(`${timeStr} ${scene.label}`, { force });
  }

  function render() {
    const scene = getRoutineScene(ampm, hour);
    const readLabel = min === 0 ? `${ampm} ${hour}시 (정각)` : `${ampm} ${hour}시 ${min}분${min === 30 ? ' (반)' : ''}`;

    container.innerHTML = `
      <div class="sub-header">
        <button type="button" class="back-btn" id="btnBackStages">⬅ 단계 선택</button>
        <div class="sub-title-badge">🎀 모모의 자유 시계 놀이터</div>
      </div>

      <section class="quiz-shell">
        <div class="momo-prompt-bar">
          <div class="momo-mini-wrap">${renderMomoSVG({ mood: scene.mood, size: 84, showBg: true })}</div>
          <div class="prompt-text-wrap">
            <div class="prompt-main">${readLabel}</div>
            <div class="prompt-sub">${scene.icon} 모모는 지금 <strong>${scene.label}</strong> 중이에요!</div>
          </div>
          <button type="button" class="speak-btn" id="btnReadClock" title="시간 읽어주기">🔊</button>
        </div>

        <div class="clock-stage">
          ${renderBunnyClockHTML({ ampm, hour, min, showLegend: true })}

          <div class="clock-adjusters">
            <div class="adj-group">
              <div class="adj-label">💗 시 바꾸기</div>
              <div class="adj-btns">
                <button type="button" class="adj-btn" id="btnHDown">▼</button>
                <button type="button" class="adj-btn" id="btnHUp">▲</button>
              </div>
            </div>

            <div class="adj-group min">
              <div class="adj-label">💙 분 (5분씩)</div>
              <div class="adj-btns">
                <button type="button" class="adj-btn" id="btnM5Down">-5</button>
                <button type="button" class="adj-btn" id="btnM5Up">+5</button>
              </div>
            </div>

            <div class="adj-group min">
              <div class="adj-label">✨ 분 (1분씩)</div>
              <div class="adj-btns">
                <button type="button" class="adj-btn" id="btnM1Down">-1</button>
                <button type="button" class="adj-btn" id="btnM1Up">+1</button>
              </div>
            </div>
          </div>

          <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
            <button type="button" class="candy-btn soft" id="btnToggleAmPm">${ampm === '오전' ? '☀️ 오전 → 🌙 오후' : '🌙 오후 → ☀️ 오전'}</button>
            <button type="button" class="candy-btn sky" id="btnPresetMorning">🌅 아침 08:00</button>
            <button type="button" class="candy-btn" id="btnPresetSnack">🍓 간식 03:30</button>
            <button type="button" class="candy-btn lav" id="btnPresetSleep">🌙 잘 시간 09:00</button>
          </div>
        </div>
      </section>
    `;

    container.querySelector('#btnBackStages')?.addEventListener('click', () => {
      sound.playPop();
      sound.stopSpeak();
      onBack();
    });

    container.querySelector('#btnReadClock')?.addEventListener('click', () => {
      sound.playClockTick();
      speakCurrent(true);
    });

    const adjustHour = (delta) => {
      hour = ((hour - 1 + delta + 12) % 12) + 1;
      sound.playClockTick();
      render();
      speakCurrent(false);
    };
    const adjustMin = (delta) => {
      min = (min + delta + 60) % 60;
      sound.playClockTick();
      render();
      speakCurrent(false);
    };

    container.querySelector('#btnHUp')?.addEventListener('click', () => adjustHour(1));
    container.querySelector('#btnHDown')?.addEventListener('click', () => adjustHour(-1));
    container.querySelector('#btnM5Up')?.addEventListener('click', () => adjustMin(5));
    container.querySelector('#btnM5Down')?.addEventListener('click', () => adjustMin(-5));
    container.querySelector('#btnM1Up')?.addEventListener('click', () => adjustMin(1));
    container.querySelector('#btnM1Down')?.addEventListener('click', () => adjustMin(-1));

    container.querySelector('#btnToggleAmPm')?.addEventListener('click', () => {
      ampm = ampm === '오전' ? '오후' : '오전';
      sound.playPop();
      render();
      speakCurrent(true);
    });

    container.querySelector('#btnPresetMorning')?.addEventListener('click', () => {
      ampm = '오전'; hour = 8; min = 0;
      sound.playSparkle(); render(); speakCurrent(true);
    });
    container.querySelector('#btnPresetSnack')?.addEventListener('click', () => {
      ampm = '오후'; hour = 3; min = 30;
      sound.playSparkle(); render(); speakCurrent(true);
    });
    container.querySelector('#btnPresetSleep')?.addEventListener('click', () => {
      ampm = '오후'; hour = 9; min = 0;
      sound.playSparkle(); render(); speakCurrent(true);
    });
  }

  render();
  speakCurrent(false);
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

  // For 'set' mode (4단계 시계 직접 맞추기)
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
    if (q.format === 'set') {
      return `토끼 시계를 ${formatTimeKR(q.hour, q.min)}으로 맞춰 주세요!`;
    }
    if (q.format === 'pickClock') {
      return `${formatTimeKR(q.hour, q.min)}을 나타내는 시계를 찾아 주세요!`;
    }
    return '모모의 토끼 시계는 지금 몇 시 몇 분일까요?';
  }

  function speakPrompt(force = false) {
    const q = currentQ();
    if (!q) return;
    sound.speak(getPromptText(q), { force });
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

    const extra = q.min === 0 ? ' (정각)' : q.min === 30 ? ' (반)' : '';
    feedback = {
      type: 'ok',
      text: `딩동댕! ${pad2(q.hour)}:${pad2(q.min)}는 ${formatTimeKR(q.hour, q.min)}${extra}이에요! 별사탕 +2개 ⭐`,
    };
    sound.speak(`정답이에요! ${formatTimeKR(q.hour, q.min)}이에요! 정말 잘했어요!`, { force: false });
    render();
  }

  function handleWrong(msg) {
    streak = 0;
    momoMood = 'encourage';
    store.recordAnswer(false, 0);
    sound.playWrong();
    feedback = { type: 'try', text: msg };
    sound.speak('괜찮아! 분홍색 숫자가 시, 하늘색 숫자가 분이야! 다시 볼까?', { force: false });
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
    if (q.format === 'read') {
      boardHtml = `
        <div class="clock-stage">
          ${renderBunnyClockHTML({ ampm: q.ampm, hour: q.hour, min: q.min, showLegend: false })}
          <div class="clock-legend-row">
            <span class="legend-hour">💗 앞 숫자 = 시</span>
            <span class="legend-min">💙 뒤 숫자 = 분</span>
          </div>
        </div>
        <div class="choices-grid">
          ${q.choices
            .map((c, idx) => {
              const isAns = c.hour === q.hour && c.min === q.min;
              return `
                <button type="button" class="choice-btn ${locked && isAns ? 'correct' : ''}" data-cidx="${idx}" ${locked ? 'disabled' : ''}>
                  ${formatTimeKR(c.hour, c.min)}
                </button>
              `;
            })
            .join('')}
        </div>
      `;
    } else if (q.format === 'pickClock') {
      const scene = getRoutineScene(q.ampm, q.hour);
      boardHtml = `
        <div class="clock-stage">
          <div class="clock-scene-chip">
            <span>${scene.icon}</span>
            <span>목표 시간: <strong style="color:#db2777;font-size:1.35rem;">${formatTimeKR(q.hour, q.min)}</strong></span>
          </div>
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
      // set mode
      boardHtml = `
        <div class="clock-stage">
          <div class="clock-scene-chip">
            <span>🎯</span>
            <span>맞출 시간: <strong style="color:#db2777;font-size:1.35rem;">${formatTimeKR(q.hour, q.min)}</strong></span>
          </div>
          ${renderBunnyClockHTML({ ampm: q.ampm, hour: userHour, min: userMin, showLegend: true })}
          <div class="clock-adjusters">
            <div class="adj-group">
              <div class="adj-label">💗 시 조절</div>
              <div class="adj-btns">
                <button type="button" class="adj-btn" id="btnSetHDown" ${locked ? 'disabled' : ''}>▼</button>
                <button type="button" class="adj-btn" id="btnSetHUp" ${locked ? 'disabled' : ''}>▲</button>
              </div>
            </div>
            <div class="adj-group min">
              <div class="adj-label">💙 분 조절 (5분)</div>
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
                : '분홍색 숫자가 "시", 하늘색 숫자가 "분"이에요!'}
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

    // Choice handlers
    container.querySelectorAll('.choice-btn[data-cidx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        const c = q.choices[Number(btn.dataset.cidx)];
        if (c.hour === q.hour && c.min === q.min) {
          handleCorrect(q);
        } else {
          btn.classList.add('wrong');
          setTimeout(() => btn.classList.remove('wrong'), 350);
          handleWrong(`아쉬워요! 💗 앞 숫자는 ${q.hour}시, 💙 뒤 숫자는 ${q.min}분인지 확인해 볼까요?`);
        }
      });
    });

    // Set clock handlers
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
        handleWrong(`지금은 ${userHour}시예요! 분홍색 시를 ${q.hour}시로 맞춰 볼까요? 💗`);
      } else {
        handleWrong(`시는 딱 맞았어요! 이제 하늘색 분을 ${pad2(q.min)}분으로 맞춰 볼까요? 💙`);
      }
    });

    container.querySelector('#btnNextQ')?.addEventListener('click', goNext);
  }

  if (currentQ().format === 'set') resetUserClockForQuestion(currentQ());
  render();
  speakPrompt(false);
}
