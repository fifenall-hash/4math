/**
 * 4math — 토끼네 수학 놀이터 (모모 토끼와 함께하는 숫자세기 · 한 자릿수 덧셈 · 디지털 시계)
 */

import { renderMomoSVG } from './bunny.js';
import { sound } from './sound.js';
import { bgm } from './bgm.js';
import { store, BUNNY_ITEMS, STICKERS } from './storage.js';
import { PWAManager } from './pwa.js';
import { COUNTING_STAGES, startCountingStage } from './games/counting.js';
import { ADDITION_STAGES, startAdditionStage } from './games/addition.js';
import { CLOCK_STAGES, startClockStage } from './games/clock.js';

const mainView = document.getElementById('mainView');
const totalStarsLabel = document.getElementById('totalStarsLabel');
const btnHomeBrand = document.getElementById('btnHomeBrand');
const btnStarsNav = document.getElementById('btnStarsNav');
const btnToggleRead = document.getElementById('btnToggleRead');
const btnToggleBgm = document.getElementById('btnToggleBgm');
const btnToggleSfx = document.getElementById('btnToggleSfx');
const btnToggleFullscreen = document.getElementById('btnToggleFullscreen');
const bgmNowPlaying = document.getElementById('bgmNowPlaying');
const btnHeaderInstall = document.getElementById('btnHeaderInstall');
const installBanner = document.getElementById('installBanner');
const btnBannerInstall = document.getElementById('btnBannerInstall');
const btnDismissBanner = document.getElementById('btnDismissBanner');
const btnFooterInstall = document.getElementById('btnFooterInstall');
const btnResetProgress = document.getElementById('btnResetProgress');
const installModal = document.getElementById('installModal');
const installModalBody = document.getElementById('installModalBody');
const btnCloseInstallModal = document.getElementById('btnCloseInstallModal');
const btnModalOk = document.getElementById('btnModalOk');
const btnModalNativeInstall = document.getElementById('btnModalNativeInstall');
const toastEl = document.getElementById('toastEl');
const confettiLayer = document.getElementById('confettiLayer');

const MOMO_GREETINGS = [
  '안녕! 오늘도 모모랑 같이 재미있게 수학 놀이하자~ 🍓',
  '별사탕 ⭐을 모으면 내 예쁜 왕관이랑 나비 날개를 꾸밀 수 있어! 🎀',
  '숫자 세기, 덧셈, 토끼 시계 중에 무엇부터 해 볼까? 🌷',
  '모모를 톡톡 누르면 기분이 좋아져요! 깡총깡총~ 💖',
  '천천히 해도 괜찮아! 모모가 옆에서 응원할게! ✨',
];

let greetingIdx = 0;
let homeMood = 'happy';
let toastTimer = null;
let bannerDismissed = false;
let currentClosetTab = 'head';

/* ================= Toast & Confetti ================= */
function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2600);
}

function launchConfetti(intensity = 'mini') {
  if (!confettiLayer) return;
  const emojis = ['🌸', '⭐', '💖', '🎀', '🍓', '✨', '🦋'];
  const count = intensity === 'big' ? 26 : 10;
  for (let i = 0; i < count; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    piece.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    piece.style.left = `${5 + Math.random() * 90}%`;
    piece.style.animationDelay = `${Math.random() * 0.45}s`;
    piece.style.animationDuration = `${1.3 + Math.random() * 0.9}s`;
    confettiLayer.appendChild(piece);
    setTimeout(() => piece.remove(), 2400);
  }
}

/* ================= Header Sync ================= */
function syncHeader() {
  if (totalStarsLabel) totalStarsLabel.textContent = String(store.state.stars);
  if (btnToggleRead) {
    btnToggleRead.classList.toggle('off', !sound.autoRead);
    btnToggleRead.setAttribute('aria-pressed', String(sound.autoRead));
    btnToggleRead.textContent = sound.autoRead ? '🗣️' : '🤫';
  }
  if (btnToggleSfx) {
    btnToggleSfx.classList.toggle('off', !sound.sfxEnabled);
    btnToggleSfx.setAttribute('aria-pressed', String(sound.sfxEnabled));
    btnToggleSfx.textContent = sound.sfxEnabled ? '🔊' : '🔇';
  }
  syncBgmUI(bgm.getCurrentTrackInfo());
}

function syncBgmUI(info) {
  if (btnToggleBgm) {
    btnToggleBgm.classList.toggle('off', !info.enabled);
    btnToggleBgm.setAttribute('aria-pressed', String(info.enabled));
    btnToggleBgm.textContent = info.enabled ? '🎵' : '🔕';
  }
  if (bgmNowPlaying) {
    if (!info.enabled) {
      bgmNowPlaying.textContent = '🔕 배경음악 꺼짐';
      bgmNowPlaying.classList.add('muted');
    } else {
      bgmNowPlaying.textContent = `🎵 ${info.emoji} ${info.title || '모모의 딸기우유 오르골'}`;
      bgmNowPlaying.classList.remove('muted');
    }
  }
}

store.subscribe(syncHeader);
bgm.subscribe(syncBgmUI);

/* ================= PWA Install & Fullscreen UI ================= */
function syncFullscreenBtn(isFs, supported = true) {
  if (!btnToggleFullscreen) return;
  if (!supported && isFs) {
    btnToggleFullscreen.classList.add('hidden');
    return;
  }
  btnToggleFullscreen.classList.remove('hidden');
  btnToggleFullscreen.setAttribute('aria-pressed', String(!!isFs));
  btnToggleFullscreen.textContent = isFs ? '🗗' : '⛶';
  btnToggleFullscreen.title = isFs ? '전체화면 나가기 (ESC)' : '전체화면 켜기';
  btnToggleFullscreen.classList.toggle('active-fs', !!isFs);
}

const pwa = new PWAManager({
  onToast: showToast,
  onFullscreenChange: syncFullscreenBtn,
  onStateChange: (st) => {
    if (!btnHeaderInstall || !installBanner) return;
    if (st.isInstalled) {
      btnHeaderInstall.classList.add('hidden');
      installBanner.classList.add('hidden');
    } else {
      btnHeaderInstall.classList.remove('hidden');
      installBanner.classList.toggle('hidden', bannerDismissed);
    }
  },
});

function openInstallModal() {
  const st = pwa.getState();
  if (btnModalNativeInstall) {
    btnModalNativeInstall.style.display = st.canNativePrompt ? 'inline-flex' : 'none';
  }
  let guideHtml = '';
  if (st.isIOS) {
    guideHtml = `
      <p>아이폰·아이패드(Safari)에서 홈 화면에 추가하면 귀여운 토끼 아이콘으로 바로 열 수 있어요!</p>
      <ol>
        <li>화면 아래 <strong>공유 버튼(⬆️)</strong>을 눌러 주세요.</li>
        <li>메뉴에서 <strong>“홈 화면에 추가”</strong>를 선택해요.</li>
        <li>오른쪽 위 <strong>“추가”</strong>를 누르면 완료! 🎀</li>
      </ol>
    `;
  } else if (st.isAndroid) {
    guideHtml = `
      <p>안드로이드(Chrome)에서 앱처럼 설치해 인터넷 없이도 공부할 수 있어요!</p>
      <ol>
        <li>브라우저 오른쪽 위 <strong>메뉴(⋮)</strong>를 눌러 주세요.</li>
        <li><strong>“앱 설치”</strong> 또는 <strong>“홈 화면에 추가”</strong>를 선택해요.</li>
        <li><strong>“설치”</strong>를 누르면 홈 화면에 토끼 앱이 짠! 🐰</li>
      </ol>
    `;
  } else {
    guideHtml = `
      <p>PC·태블릿 브라우저 주소창 오른쪽의 <strong>앱 설치(📲)</strong> 아이콘을 누르거나 아래 버튼을 눌러 간편하게 설치할 수 있어요!</p>
      <ol>
        <li>Chrome / Edge 주소창 오른쪽 끝의 <strong>설치 아이콘</strong> 클릭</li>
        <li><strong>“설치”</strong>를 누르면 바탕화면에서 바로 실행돼요! 🎀</li>
      </ol>
    `;
  }
  installModalBody.innerHTML = guideHtml;
  installModal.classList.remove('hidden');
}

async function handleInstallClick() {
  sound.playPop();
  const res = await pwa.triggerInstall();
  if (res.status === 'manual-guide') {
    openInstallModal();
  }
}

/* ================= Screens ================= */
function renderHome() {
  sound.stopSpeak();
  bgm.playTrack('home');
  const countProg = store.getModuleProgress('count_');
  const addProg = store.getModuleProgress('add_');
  const clockProg = store.getModuleProgress('clock_');
  const unlockedDecor = store.state.unlockedItems.length;
  const totalDecor = BUNNY_ITEMS.length;
  const stickerCount = store.state.stickers.length;

  mainView.innerHTML = `
    <section class="hero-card">
      <button type="button" class="hero-bunny-btn" id="btnPetMomo" title="모모 쓰다듬기">
        ${renderMomoSVG({ mood: homeMood, size: 138, showBg: true })}
      </button>
      <div class="hero-speech">
        <div class="speech-bubble" id="momoSpeechBubble">${MOMO_GREETINGS[greetingIdx]}</div>
        <div class="hero-meta-row">
          <span class="mini-chip">⭐ 별사탕 ${store.state.stars}개</span>
          <span class="mini-chip lav">🏅 스티커 ${stickerCount} / ${STICKERS.length}</span>
          <button type="button" class="mini-chip clickable" id="btnQuickDressup">🎀 모모 꾸미기</button>
        </div>
      </div>
    </section>

    <div class="section-label">✨ 모모랑 오늘 어떤 놀이를 할까?</div>

    <section class="module-grid">
      <button type="button" class="module-card counting" id="cardCounting">
        <div class="module-top">
          <div class="module-emoji-badge">🍓</div>
          <span class="module-progress-pill">${countProg.done} / ${countProg.total} 완료</span>
        </div>
        <h2 class="module-title">숫자 세기 (0~20)</h2>
        <p class="module-desc">딸기·컵케이크를 톡톡 세어 보고, 바구니에 담아 보아요!</p>
        <div class="progress-track">
          <div class="progress-fill" style="width:${Math.round((countProg.done / countProg.total) * 100)}%"></div>
        </div>
      </button>

      <button type="button" class="module-card addition" id="cardAddition">
        <div class="module-top">
          <div class="module-emoji-badge">🧁</div>
          <span class="module-progress-pill">${addProg.done} / ${addProg.total} 완료</span>
        </div>
        <h2 class="module-title">한 자릿수 덧셈</h2>
        <p class="module-desc">귀여운 간식을 합쳐 보며 0~9 덧셈과 10 만들기를 배워요!</p>
        <div class="progress-track">
          <div class="progress-fill" style="width:${Math.round((addProg.done / addProg.total) * 100)}%"></div>
        </div>
      </button>

      <button type="button" class="module-card clock" id="cardClock">
        <div class="module-top">
          <div class="module-emoji-badge">⏰</div>
          <span class="module-progress-pill">${clockProg.done} / ${clockProg.total} 완료</span>
        </div>
        <h2 class="module-title">디지털 시계 읽기</h2>
        <p class="module-desc">토끼 시계를 보고 정각·30분·5분 단위를 읽고 맞춰 보아요!</p>
        <div class="progress-track">
          <div class="progress-fill" style="width:${Math.round((clockProg.done / clockProg.total) * 100)}%"></div>
        </div>
      </button>
    </section>

    <section class="bonus-grid">
      <button type="button" class="bonus-card" id="cardDressup">
        <div class="bonus-icon">🎀</div>
        <div>
          <div class="bonus-title">모모 꾸미기 방</div>
          <div class="bonus-sub">별사탕으로 왕관·리본·날개 모으기 (${unlockedDecor}/${totalDecor})</div>
        </div>
      </button>

      <button type="button" class="bonus-card stickers" id="cardStickers">
        <div class="bonus-icon">🏅</div>
        <div>
          <div class="bonus-title">칭찬 스티커 도감</div>
          <div class="bonus-sub">단계를 마칠 때마다 반짝 스티커가 짠! (${stickerCount}/${STICKERS.length})</div>
        </div>
      </button>
    </section>
  `;

  mainView.querySelector('#btnPetMomo')?.addEventListener('click', () => {
    greetingIdx = (greetingIdx + 1) % MOMO_GREETINGS.length;
    homeMood = 'cheer';
    sound.playSparkle();
    launchConfetti('mini');
    sound.speakClip(`greet_${greetingIdx}`, { force: false, fallbackText: MOMO_GREETINGS[greetingIdx] });
    renderHome();
    setTimeout(() => {
      if (homeMood === 'cheer') homeMood = 'happy';
    }, 1800);
  });

  mainView.querySelector('#btnQuickDressup')?.addEventListener('click', () => {
    sound.playPop();
    renderDressupRoom();
  });
  mainView.querySelector('#cardCounting')?.addEventListener('click', () => {
    sound.playPop();
    renderStageSelect('counting');
  });
  mainView.querySelector('#cardAddition')?.addEventListener('click', () => {
    sound.playPop();
    renderStageSelect('addition');
  });
  mainView.querySelector('#cardClock')?.addEventListener('click', () => {
    sound.playPop();
    renderStageSelect('clock');
  });
  mainView.querySelector('#cardDressup')?.addEventListener('click', () => {
    sound.playPop();
    renderDressupRoom();
  });
  mainView.querySelector('#cardStickers')?.addEventListener('click', () => {
    sound.playPop();
    renderStickerBook();
  });
}

function renderStageSelect(moduleKey) {
  sound.stopSpeak();
  bgm.playTrack('home');
  const meta = {
    counting: {
      title: '🍓 숫자 세기 (0 ~ 20)',
      subtitle: '모모와 함께 하나씩 톡톡 세어 보아요!',
      stages: COUNTING_STAGES,
      themeClass: '',
    },
    addition: {
      title: '🧁 한 자릿수 덧셈',
      subtitle: '두 접시의 간식을 합치면 몇 개가 될까요?',
      stages: ADDITION_STAGES,
      themeClass: 'lav',
    },
    clock: {
      title: '⏰ 디지털 시계 읽기',
      subtitle: '토끼 디지털 시계의 시와 분을 즐겁게 익혀요!',
      stages: CLOCK_STAGES,
      themeClass: 'sky',
    },
  }[moduleKey];

  mainView.innerHTML = `
    <div class="sub-header">
      <button type="button" class="back-btn" id="btnBackHome">🏠 홈으로</button>
      <div class="sub-title-badge">${meta.title}</div>
    </div>

    <div class="momo-prompt-bar">
      <div class="momo-mini-wrap">${renderMomoSVG({ mood: 'happy', size: 78, showBg: true })}</div>
      <div class="prompt-text-wrap">
        <div class="prompt-main">${meta.subtitle}</div>
        <div class="prompt-sub">원하는 단계를 골라 시작해 보세요! 완료하면 별사탕 ⭐과 스티커를 받아요.</div>
      </div>
    </div>

    <section class="stage-grid">
      ${meta.stages
        .map((st) => {
          const clears = store.state.stageClears[st.id] || 0;
          const isExplore = st.kind === 'explore';
          const cls = isExplore ? 'mint' : meta.themeClass;
          return `
            <button type="button" class="stage-card ${cls}" data-stage-id="${st.id}">
              <div class="stage-head">
                <span class="stage-num">${st.emoji} ${st.badge}</span>
                <span class="stage-clear-badge">
                  ${isExplore ? '✨ 자유 탐험' : clears > 0 ? `⭐ ${clears}번 완료!` : '🎀 도전해요'}
                </span>
              </div>
              <div class="stage-title">${st.title}</div>
              <div class="stage-desc">${st.desc}</div>
            </button>
          `;
        })
        .join('')}
    </section>
  `;

  mainView.querySelector('#btnBackHome')?.addEventListener('click', () => {
    sound.playPop();
    renderHome();
  });

  mainView.querySelectorAll('.stage-card').forEach((card) => {
    card.addEventListener('click', () => {
      sound.playPop();
      const stageId = card.dataset.stageId;
      bgm.playTrack(stageId);
      const commonArgs = {
        stageId,
        container: mainView,
        onBack: () => renderStageSelect(moduleKey),
        onComplete: (res) =>
          renderRoundComplete({
            ...res,
            replay: () => {
              bgm.playTrack(stageId);
              res.replay();
            },
          }),
        onCelebrate: launchConfetti,
      };
      if (moduleKey === 'counting') startCountingStage(commonArgs);
      else if (moduleKey === 'addition') startAdditionStage(commonArgs);
      else startClockStage(commonArgs);
    });
  });
}

function renderRoundComplete({ stageTitle, earnedStars, newlySticker, replay, backToList }) {
  sound.playFanfare();
  launchConfetti('big');
  sound.speakClip('clear_0', {
    force: false,
    fallbackText: `우와! 정말 대단해! 이번 단계를 멋지게 끝냈어!`,
  });

  mainView.innerHTML = `
    <section class="result-card">
      ${renderMomoSVG({ mood: 'cheer', size: 168, showBg: true })}
      <h2 class="result-title">🎉 와아~ 참 잘했어요!</h2>
      <p style="margin:0;color:#855e71;font-size:1.05rem;"><strong>${stageTitle}</strong> 놀이를 멋지게 마쳤어요!</p>

      <div class="reward-pills">
        <div class="reward-pill">⭐ 별사탕 <strong>+${earnedStars}개</strong> 획득!</div>
        ${newlySticker ? `<div class="reward-pill sticker-new">🏅 새 스티커 획득: ${newlySticker.emoji} <strong>${newlySticker.title}</strong></div>` : ''}
      </div>

      <div class="result-actions">
        <button type="button" class="candy-btn" id="btnReplayStage">🔄 한 번 더 놀기</button>
        <button type="button" class="candy-btn soft" id="btnGoStages">📋 단계 목록으로</button>
      </div>
    </section>
  `;

  mainView.querySelector('#btnReplayStage')?.addEventListener('click', () => {
    sound.playPop();
    replay();
  });
  mainView.querySelector('#btnGoStages')?.addEventListener('click', () => {
    sound.playPop();
    backToList();
  });
}

/* ================= 모모 꾸미기 방 ================= */
function renderDressupRoom() {
  sound.stopSpeak();
  bgm.playTrack('boutique');
  const tabs = [
    { id: 'head', label: '🎀 머리 장식' },
    { id: 'prop', label: '🪄 소품·날개' },
    { id: 'acc', label: '🕶️ 목·얼굴' },
    { id: 'bg', label: '🌈 방 배경' },
  ];

  const items = BUNNY_ITEMS.filter((i) => i.slot === currentClosetTab);

  mainView.innerHTML = `
    <div class="sub-header">
      <button type="button" class="back-btn" id="btnBackHome">🏠 홈으로</button>
      <div class="sub-title-badge">🎀 모모 꾸미기 방</div>
    </div>

    <div class="dressup-layout">
      <section class="dressup-preview-card">
        ${renderMomoSVG({ mood: 'cheer', size: 190, showBg: true })}
        <div style="font-size:1.15rem;color:#db2777;">우리 귀여운 토끼 모모 🐰</div>
        <div class="mini-chip">⭐ 가진 별사탕: <strong>${store.state.stars}개</strong></div>
        <p style="margin:0;font-size:0.84rem;color:#855e71;line-height:1.45;">
          문제를 풀면 별사탕을 모을 수 있어요!<br/>꾸민 모모는 모든 놀이 화면에 함께 나와요 💖
        </p>
      </section>

      <section class="dressup-closet-card">
        <div class="closet-tabs">
          ${tabs
            .map(
              (t) => `<button type="button" class="closet-tab ${t.id === currentClosetTab ? 'active' : ''}" data-tab="${t.id}">${t.label}</button>`
            )
            .join('')}
        </div>

        <div class="closet-grid">
          ${items
            .map((item) => {
              const unlocked = store.isUnlocked(item.id);
              const equipped = store.state.equipped[item.slot] === item.id;
              const statusClass = equipped ? 'equipped' : unlocked ? 'owned' : 'locked';
              const tagText = equipped ? '💖 착용 중' : unlocked ? '✨ 입히기' : `⭐ ${item.cost}개`;
              return `
                <button type="button" class="closet-item ${statusClass}" data-item-id="${item.id}" title="${item.desc}">
                  <span class="closet-item-emoji">${item.emoji}</span>
                  <span class="closet-item-name">${item.name}</span>
                  <span class="closet-item-tag">${tagText}</span>
                </button>
              `;
            })
            .join('')}
        </div>
      </section>
    </div>
  `;

  mainView.querySelector('#btnBackHome')?.addEventListener('click', () => {
    sound.playPop();
    renderHome();
  });

  mainView.querySelectorAll('.closet-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      sound.playPop();
      currentClosetTab = tab.dataset.tab;
      renderDressupRoom();
    });
  });

  mainView.querySelectorAll('.closet-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const res = store.buyOrEquipItem(btn.dataset.itemId);
      if (res.ok) {
        if (res.action === 'bought') {
          sound.playFanfare();
          launchConfetti('mini');
          showToast(`🎉 ${res.item.name}을(를) 얻어서 모모에게 꾸며 주었어요!`);
          sound.speakClip('dress_0', { force: false, fallbackText: '우와! 너무 예쁘다! 고마워!' });
        } else {
          sound.playSparkle();
          showToast(`🎀 ${res.item.name} 착용 완료!`);
        }
        renderDressupRoom();
      } else if (res.reason === 'not-enough-stars') {
        sound.playWrong();
        showToast(`⭐ 별사탕이 ${res.need}개 더 필요해요! 수학 놀이하고 모아 볼까요?`);
      }
    });
  });
}

/* ================= 칭찬 스티커 도감 ================= */
function renderStickerBook() {
  sound.stopSpeak();
  bgm.playTrack('boutique');
  const owned = new Set(store.state.stickers);

  mainView.innerHTML = `
    <div class="sub-header">
      <button type="button" class="back-btn" id="btnBackHome">🏠 홈으로</button>
      <div class="sub-title-badge">🏅 칭찬 스티커 도감 (${owned.size}/${STICKERS.length})</div>
    </div>

    <div class="momo-prompt-bar">
      <div class="momo-mini-wrap">${renderMomoSVG({ mood: owned.size > 0 ? 'cheer' : 'happy', size: 78, showBg: true })}</div>
      <div class="prompt-text-wrap">
        <div class="prompt-main">지금까지 총 ${store.state.totalCorrect}문제를 맞혔어요!</div>
        <div class="prompt-sub">각 단계를 끝까지 완료하면 반짝반짝 칭찬 스티커가 채워져요 ✨</div>
      </div>
    </div>

    <section class="sticker-grid">
      ${STICKERS.map((s) => {
        const has = owned.has(s.id);
        return `
          <div class="sticker-card ${has ? '' : 'locked'}">
            <div class="sticker-emoji">${has ? s.emoji : '🔒'}</div>
            <div class="sticker-title">${s.title}</div>
            <div class="sticker-desc">${s.desc}</div>
          </div>
        `;
      }).join('')}
    </section>
  `;

  mainView.querySelector('#btnBackHome')?.addEventListener('click', () => {
    sound.playPop();
    renderHome();
  });
}

/* ================= Global Event Wiring ================= */
btnHomeBrand?.addEventListener('click', () => {
  sound.playPop();
  renderHome();
});

btnStarsNav?.addEventListener('click', () => {
  sound.playPop();
  renderDressupRoom();
});

btnToggleRead?.addEventListener('click', () => {
  const on = sound.toggleAutoRead();
  syncHeader();
  showToast(on ? '🗣️ 문제 자동 읽어주기를 켰어요!' : '🤫 문제 자동 읽어주기를 껐어요.');
});

btnToggleBgm?.addEventListener('click', () => {
  const on = bgm.toggle();
  const info = bgm.getCurrentTrackInfo();
  syncBgmUI(info);
  showToast(on ? `🎵 배경음악 켜짐 · ${info.title}` : '🔕 배경음악을 껐어요.');
});

btnToggleSfx?.addEventListener('click', () => {
  const on = sound.toggleSfx();
  syncHeader();
  showToast(on ? '🔊 효과음을 켰어요!' : '🔇 효과음을 껐어요.');
});

btnToggleFullscreen?.addEventListener('click', async () => {
  sound.playPop();
  const entered = await pwa.toggleFullscreen();
  syncFullscreenBtn(pwa.isFullscreen(), pwa.isFullscreenSupported());
  if (entered) showToast('🖥️ 전체화면 모드로 전환했어요!');
  else if (!pwa.isFullscreen()) showToast('🗗 전체화면 모드를 해제했어요.');
});

btnHeaderInstall?.addEventListener('click', handleInstallClick);
btnBannerInstall?.addEventListener('click', handleInstallClick);
btnFooterInstall?.addEventListener('click', openInstallModal);

btnDismissBanner?.addEventListener('click', () => {
  bannerDismissed = true;
  installBanner?.classList.add('hidden');
});

btnCloseInstallModal?.addEventListener('click', () => installModal?.classList.add('hidden'));
btnModalOk?.addEventListener('click', () => installModal?.classList.add('hidden'));
installModal?.addEventListener('click', (e) => {
  if (e.target === installModal) installModal.classList.add('hidden');
});
btnModalNativeInstall?.addEventListener('click', async () => {
  installModal?.classList.add('hidden');
  await pwa.triggerInstall();
});

btnResetProgress?.addEventListener('click', () => {
  if (window.confirm('별사탕, 모모 꾸미기, 스티커 기록을 모두 처음부터 다시 시작할까요?')) {
    store.resetAll();
    showToast('🔄 학습 기록을 처음으로 초기화했어요!');
    renderHome();
  }
});

// Init
syncHeader();
renderHome();
