/**
 * 4math (토끼네 수학 놀이터) — 아기자기한 마스코트 토끼 '모모(Momo)' SVG 렌더러
 * 표정 변화 + 착용 아이템(리본, 왕관, 화관, 요술봉, 나비날개, 선글라스 등) 실시간 반영!
 */

import { store } from './storage.js';

function renderBgScene(bgId) {
  if (bgId === 'rainbow') {
    return `
      <defs>
        <linearGradient id="mbg-rain" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#E0F2FE"/>
          <stop offset="100%" stop-color="#FDF2F8"/>
        </linearGradient>
      </defs>
      <circle cx="100" cy="105" r="88" fill="url(#mbg-rain)"/>
      <path d="M28 130 A72 72 0 0 1 172 130" fill="none" stroke="#FDA4AF" stroke-width="8" stroke-linecap="round" opacity="0.65"/>
      <path d="M37 130 A63 63 0 0 1 163 130" fill="none" stroke="#FDE68A" stroke-width="8" stroke-linecap="round" opacity="0.7"/>
      <path d="M46 130 A54 54 0 0 1 154 130" fill="none" stroke="#A7F3D0" stroke-width="8" stroke-linecap="round" opacity="0.7"/>
      <path d="M55 130 A45 45 0 0 1 145 130" fill="none" stroke="#BFDBFE" stroke-width="8" stroke-linecap="round" opacity="0.7"/>
      <g fill="#FFFFFF" opacity="0.9">
        <circle cx="38" cy="140" r="14"/><circle cx="52" cy="142" r="12"/><circle cx="28" cy="144" r="10"/>
        <circle cx="162" cy="140" r="14"/><circle cx="148" cy="142" r="12"/><circle cx="172" cy="144" r="10"/>
      </g>
    `;
  }
  if (bgId === 'starry') {
    return `
      <defs>
        <linearGradient id="mbg-star" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#C4B5FD"/>
          <stop offset="100%" stop-color="#FBCFE8"/>
        </linearGradient>
      </defs>
      <circle cx="100" cy="105" r="88" fill="url(#mbg-star)"/>
      <path d="M150 42 A16 16 0 1 0 165 62 A12 12 0 1 1 150 42 Z" fill="#FEF08A"/>
      <g fill="#FEF9C3">
        <circle cx="44" cy="54" r="3.5"/><circle cx="62" cy="36" r="2.2"/>
        <circle cx="166" cy="96" r="3"/><circle cx="34" cy="112" r="2.6"/>
        <path d="M46 84 l2 5 l5 2 l-5 2 l-2 5 l-2-5 l-5-2 l5-2 z"/>
        <path d="M156 128 l1.8 4 l4 1.8 l-4 1.8 l-1.8 4 l-1.8-4 l-4-1.8 l4-1.8 z"/>
      </g>
    `;
  }
  if (bgId === 'cherry_blossom') {
    return `
      <defs>
        <linearGradient id="mbg-sakura" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFE4F1"/>
          <stop offset="100%" stop-color="#FFF7FB"/>
        </linearGradient>
      </defs>
      <circle cx="100" cy="105" r="88" fill="url(#mbg-sakura)"/>
      <g fill="#F9A8D4" opacity="0.72">
        <ellipse cx="40" cy="64" rx="7" ry="4" transform="rotate(-30 40 64)"/>
        <ellipse cx="158" cy="58" rx="7" ry="4" transform="rotate(28 158 58)"/>
        <ellipse cx="34" cy="126" rx="6" ry="3.5" transform="rotate(40 34 126)"/>
        <ellipse cx="166" cy="120" rx="6.5" ry="3.8" transform="rotate(-25 166 120)"/>
        <ellipse cx="136" cy="34" rx="5.5" ry="3.2" transform="rotate(15 136 34)"/>
      </g>
    `;
  }
  // pastel_pink default
  return `
    <defs>
      <linearGradient id="mbg-pink" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FFE8F3"/>
        <stop offset="100%" stop-color="#FFF5FA"/>
      </linearGradient>
    </defs>
    <circle cx="100" cy="105" r="88" fill="url(#mbg-pink)"/>
    <g fill="#FBCFE8" opacity="0.65">
      <circle cx="38" cy="62" r="5"/><circle cx="162" cy="68" r="6"/>
      <circle cx="32" cy="125" r="4"/><circle cx="168" cy="128" r="4.5"/>
    </g>
  `;
}

function renderBackProps(propId) {
  if (propId === 'wings') {
    return `
      <g class="momo-wings">
        <path d="M72 132 C34 102, 14 118, 28 144 C38 162, 62 154, 74 146 Z" fill="#F5D0FE" stroke="#C084FC" stroke-width="2.5"/>
        <path d="M74 148 C44 152, 34 172, 52 178 C66 182, 76 168, 80 156 Z" fill="#FBCFE8" stroke="#F472B6" stroke-width="2.5"/>
        <circle cx="44" cy="133" r="6" fill="#FFFFFF" opacity="0.7"/>
        <path d="M128 132 C166 102, 186 118, 172 144 C162 162, 138 154, 126 146 Z" fill="#F5D0FE" stroke="#C084FC" stroke-width="2.5"/>
        <path d="M126 148 C156 152, 166 172, 148 178 C134 182, 124 168, 120 156 Z" fill="#FBCFE8" stroke="#F472B6" stroke-width="2.5"/>
        <circle cx="156" cy="133" r="6" fill="#FFFFFF" opacity="0.7"/>
      </g>
    `;
  }
  return '';
}

function renderHeadAccessory(headId) {
  if (headId === 'ribbon') {
    return `
      <g transform="translate(128, 63) rotate(14)">
        <path d="M0 0 C-14 -12, -26 -4, -18 8 C-12 16, -2 8, 0 2 Z" fill="#FF6B9D" stroke="#DB2777" stroke-width="2.2"/>
        <path d="M0 0 C14 -12, 26 -4, 18 8 C12 16, 2 8, 0 2 Z" fill="#FF6B9D" stroke="#DB2777" stroke-width="2.2"/>
        <circle cx="0" cy="2" r="5.5" fill="#FF9EC0" stroke="#DB2777" stroke-width="2.2"/>
        <circle cx="-11" cy="1" r="2.2" fill="#FFF0F5"/>
        <circle cx="11" cy="1" r="2.2" fill="#FFF0F5"/>
      </g>
    `;
  }
  if (headId === 'crown') {
    return `
      <g transform="translate(100, 56)">
        <path d="M-24 10 L-28 -12 L-11 -1 L0 -18 L11 -1 L28 -12 L24 10 Z" fill="#FDE047" stroke="#EAB308" stroke-width="2.4" stroke-linejoin="round"/>
        <circle cx="0" cy="-2" r="4" fill="#FF6B9D"/>
        <circle cx="-14" cy="2" r="3" fill="#38BDF8"/>
        <circle cx="14" cy="2" r="3" fill="#C084FC"/>
        <circle cx="0" cy="-19" r="3.2" fill="#FEF08A" stroke="#EAB308" stroke-width="1.5"/>
      </g>
    `;
  }
  if (headId === 'flower') {
    return `
      <g transform="translate(100, 66)">
        <path d="M-32 4 Q0 -10 32 4" fill="none" stroke="#86EFAC" stroke-width="5" stroke-linecap="round"/>
        <g transform="translate(-24, 1)">
          <circle cx="-4" cy="-3" r="4.5" fill="#F9A8D4"/><circle cx="4" cy="-3" r="4.5" fill="#F9A8D4"/>
          <circle cx="-4" cy="3" r="4.5" fill="#F9A8D4"/><circle cx="4" cy="3" r="4.5" fill="#F9A8D4"/>
          <circle cx="0" cy="0" r="3.4" fill="#FDE047"/>
        </g>
        <g transform="translate(0, -4)">
          <circle cx="-5" cy="-4" r="5" fill="#FFFFFF" stroke="#F472B6" stroke-width="1.2"/>
          <circle cx="5" cy="-4" r="5" fill="#FFFFFF" stroke="#F472B6" stroke-width="1.2"/>
          <circle cx="-5" cy="4" r="5" fill="#FFFFFF" stroke="#F472B6" stroke-width="1.2"/>
          <circle cx="5" cy="4" r="5" fill="#FFFFFF" stroke="#F472B6" stroke-width="1.2"/>
          <circle cx="0" cy="0" r="4" fill="#FACC15"/>
        </g>
        <g transform="translate(24, 1)">
          <circle cx="-4" cy="-3" r="4.5" fill="#C4B5FD"/><circle cx="4" cy="-3" r="4.5" fill="#C4B5FD"/>
          <circle cx="-4" cy="3" r="4.5" fill="#C4B5FD"/><circle cx="4" cy="3" r="4.5" fill="#C4B5FD"/>
          <circle cx="0" cy="0" r="3.4" fill="#FDE047"/>
        </g>
      </g>
    `;
  }
  if (headId === 'starpin') {
    return `
      <g transform="translate(128, 65) rotate(12)">
        <rect x="-14" y="-2" width="26" height="5" rx="2.5" fill="#FDA4AF" stroke="#E11D48" stroke-width="1.6"/>
        <path d="M-8 -13 L-4 -5 L5 -4 L-2 2 L0 11 L-8 6 L-16 11 L-14 2 L-21 -4 L-12 -5 Z" fill="#FDE047" stroke="#EAB308" stroke-width="2" stroke-linejoin="round"/>
      </g>
    `;
  }
  if (headId === 'strawberry_hat') {
    return `
      <g transform="translate(100, 62)">
        <path d="M-30 8 C-32 -14, 32 -14, 30 8 Z" fill="#FB7185" stroke="#E11D48" stroke-width="2.4"/>
        <path d="M-12 -7 L-3 -13 L0 -6 L4 -13 L12 -7 L6 -2 L0 -5 L-6 -2 Z" fill="#4ADE80" stroke="#16A34A" stroke-width="1.8" stroke-linejoin="round"/>
        <circle cx="-14" cy="1" r="1.8" fill="#FEF08A"/>
        <circle cx="0" cy="2" r="1.8" fill="#FEF08A"/>
        <circle cx="14" cy="1" r="1.8" fill="#FEF08A"/>
        <circle cx="-7" cy="-3" r="1.6" fill="#FEF08A"/>
        <circle cx="8" cy="-3" r="1.6" fill="#FEF08A"/>
      </g>
    `;
  }
  return '';
}

function renderAcc(accId) {
  if (accId === 'heart_glasses') {
    return `
      <g transform="translate(100, 104)">
        <path d="M-26 -4 C-26 -11, -18 -13, -15 -7 C-12 -13, -4 -11, -4 -4 C-4 3, -15 9, -15 9 C-15 9, -26 3, -26 -4 Z" fill="#FF6B9D" fill-opacity="0.45" stroke="#DB2777" stroke-width="2.4"/>
        <path d="M4 -4 C4 -11, 12 -13, 15 -7 C18 -13, 26 -11, 26 -4 C26 3, 15 9, 15 9 C15 9, 4 3, 4 -4 Z" fill="#FF6B9D" fill-opacity="0.45" stroke="#DB2777" stroke-width="2.4"/>
        <line x1="-4" y1="-4" x2="4" y2="-4" stroke="#DB2777" stroke-width="2.4"/>
      </g>
    `;
  }
  if (accId === 'muffler') {
    return `
      <g transform="translate(100, 136)">
        <rect x="-28" y="-4" width="56" height="15" rx="7.5" fill="#C4B5FD" stroke="#7C3AED" stroke-width="2.2"/>
        <path d="M12 8 L22 8 L25 27 L13 27 Z" fill="#DDD6FE" stroke="#7C3AED" stroke-width="2.2" stroke-linejoin="round"/>
        <line x1="-12" y1="-4" x2="-12" y2="11" stroke="#F5D0FE" stroke-width="4"/>
        <line x1="6" y1="-4" x2="6" y2="11" stroke="#F5D0FE" stroke-width="4"/>
      </g>
    `;
  }
  if (accId === 'pearl_necklace') {
    return `
      <g transform="translate(100, 138)">
        <circle cx="-18" cy="0" r="4" fill="#FFFFFF" stroke="#F472B6" stroke-width="1.6"/>
        <circle cx="-10" cy="4" r="4" fill="#FFFFFF" stroke="#F472B6" stroke-width="1.6"/>
        <circle cx="0" cy="6" r="4.5" fill="#FF6B9D" stroke="#DB2777" stroke-width="1.6"/>
        <circle cx="10" cy="4" r="4" fill="#FFFFFF" stroke="#F472B6" stroke-width="1.6"/>
        <circle cx="18" cy="0" r="4" fill="#FFFFFF" stroke="#F472B6" stroke-width="1.6"/>
      </g>
    `;
  }
  return '';
}

function renderFrontProps(propId) {
  if (propId === 'wand') {
    return `
      <g transform="translate(148, 128) rotate(18)">
        <line x1="0" y1="0" x2="-12" y2="40" stroke="#F472B6" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M0 -13 C-6 -20, -16 -14, -10 -5 L0 4 L10 -5 C16 -14, 6 -20, 0 -13 Z" fill="#FDE047" stroke="#EAB308" stroke-width="2.2"/>
        <circle cx="-14" cy="-16" r="2.2" fill="#FDE047"/>
        <circle cx="15" cy="-12" r="2.6" fill="#F9A8D4"/>
      </g>
    `;
  }
  if (propId === 'carrot_plush') {
    return `
      <g transform="translate(143, 146) rotate(22)">
        <path d="M-8 -10 Q0 -20 8 -10 Z" fill="#4ADE80" stroke="#16A34A" stroke-width="2"/>
        <path d="M-9 -10 L9 -10 L2 20 Q0 24 -2 20 Z" fill="#FB923C" stroke="#EA580C" stroke-width="2.2" stroke-linejoin="round"/>
        <line x1="-4" y1="-2" x2="3" y2="-2" stroke="#FDE68A" stroke-width="2" stroke-linecap="round"/>
        <line x1="-3" y1="6" x2="2" y2="6" stroke="#FDE68A" stroke-width="2" stroke-linecap="round"/>
      </g>
    `;
  }
  if (propId === 'tulip_basket') {
    return `
      <g transform="translate(146, 144) rotate(14)">
        <line x1="0" y1="0" x2="-2" y2="24" stroke="#22C55E" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M-11 -6 C-11 -16, -4 -14, 0 -8 C4 -14, 11 -16, 11 -6 C11 3, -11 3, -11 -6 Z" fill="#FF6B9D" stroke="#DB2777" stroke-width="2"/>
        <path d="M-2 14 Q-12 10 -10 2 Q-2 6 -2 14 Z" fill="#4ADE80"/>
        <path d="M-1 14 Q9 10 8 2 Q0 6 -1 14 Z" fill="#4ADE80"/>
      </g>
    `;
  }
  return '';
}

function renderFace(mood) {
  // Rosy cheeks
  const cheeks = `
    <ellipse cx="70" cy="113" rx="8.5" ry="5" fill="#FDA4AF" opacity="0.72"/>
    <ellipse cx="130" cy="113" rx="8.5" ry="5" fill="#FDA4AF" opacity="0.72"/>
  `;
  // Tiny pink nose
  const nose = `<ellipse cx="100" cy="108" rx="3.8" ry="2.6" fill="#FF85A1"/>`;

  if (mood === 'cheer' || mood === 'excited') {
    return `
      ${cheeks}
      <path d="M76 102 Q83 94 90 102" fill="none" stroke="#4A2C38" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M110 102 Q117 94 124 102" fill="none" stroke="#4A2C38" stroke-width="3.4" stroke-linecap="round"/>
      ${nose}
      <path d="M92 114 Q100 124 108 114 Z" fill="#FB7185" stroke="#4A2C38" stroke-width="2.2" stroke-linejoin="round"/>
      <g fill="#FDE047">
        <path d="M36 74 l2.5 6 l6 2.5 l-6 2.5 l-2.5 6 l-2.5-6 l-6-2.5 l6-2.5 z"/>
        <path d="M164 78 l2 5 l5 2 l-5 2 l-2 5 l-2-5 l-5-2 l5-2 z"/>
      </g>
    `;
  }

  if (mood === 'encourage') {
    return `
      ${cheeks}
      <g class="momo-eyes">
        <circle cx="83" cy="102" r="6" fill="#4A2C38"/>
        <circle cx="81" cy="99.5" r="2.2" fill="#FFFFFF"/>
        <circle cx="117" cy="102" r="6" fill="#4A2C38"/>
        <circle cx="115" cy="99.5" r="2.2" fill="#FFFFFF"/>
      </g>
      <path d="M76 92 Q83 89 89 93" fill="none" stroke="#A16278" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M111 93 Q117 89 124 92" fill="none" stroke="#A16278" stroke-width="2.2" stroke-linecap="round"/>
      ${nose}
      <path d="M94 116 Q100 119 106 116" fill="none" stroke="#4A2C38" stroke-width="2.6" stroke-linecap="round"/>
    `;
  }

  if (mood === 'thinking') {
    return `
      ${cheeks}
      <g class="momo-eyes">
        <circle cx="83" cy="101" r="6.2" fill="#4A2C38"/>
        <circle cx="85" cy="98.5" r="2.3" fill="#FFFFFF"/>
        <circle cx="117" cy="101" r="6.2" fill="#4A2C38"/>
        <circle cx="119" cy="98.5" r="2.3" fill="#FFFFFF"/>
      </g>
      ${nose}
      <circle cx="100" cy="116" r="3.4" fill="#FB7185" stroke="#4A2C38" stroke-width="2"/>
    `;
  }

  if (mood === 'night') {
    return `
      ${cheeks}
      <path d="M76 102 Q83 108 90 102" fill="none" stroke="#4A2C38" stroke-width="3" stroke-linecap="round"/>
      <path d="M110 102 Q117 108 124 102" fill="none" stroke="#4A2C38" stroke-width="3" stroke-linecap="round"/>
      ${nose}
      <path d="M95 115 Q100 119 105 115" fill="none" stroke="#4A2C38" stroke-width="2.5" stroke-linecap="round"/>
      <text x="148" y="64" font-size="16" font-weight="900" fill="#A855F7">z</text>
      <text x="160" y="52" font-size="12" font-weight="900" fill="#C084FC">z</text>
    `;
  }

  // happy default
  return `
    ${cheeks}
    <g class="momo-eyes">
      <circle cx="83" cy="102" r="6.4" fill="#4A2C38"/>
      <circle cx="81" cy="99.3" r="2.4" fill="#FFFFFF"/>
      <circle cx="85" cy="104.2" r="1.2" fill="#FFFFFF"/>
      <circle cx="117" cy="102" r="6.4" fill="#4A2C38"/>
      <circle cx="115" cy="99.3" r="2.4" fill="#FFFFFF"/>
      <circle cx="119" cy="104.2" r="1.2" fill="#FFFFFF"/>
    </g>
    ${nose}
    <path d="M93 113 Q96.5 118 100 114 Q103.5 118 107 113" fill="none" stroke="#4A2C38" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
  `;
}

/**
 * 모모 토끼 SVG 문자열 반환
 * @param {object} options
 * @param {string} [options.mood='happy'] - happy | cheer | thinking | encourage | excited | night
 * @param {number} [options.size=132]
 * @param {boolean} [options.showBg=true]
 * @param {object} [options.equippedOverride]
 */
export function renderMomoSVG({
  mood = 'happy',
  size = 132,
  showBg = true,
  equippedOverride = null,
} = {}) {
  const eq = equippedOverride || store.state.equipped;
  const bounceClass = mood === 'cheer' || mood === 'excited' ? 'momo-cheer-anim' : 'momo-idle-anim';

  return `
    <svg class="momo-svg ${bounceClass}" width="${size}" height="${size}" viewBox="0 0 200 200" role="img" aria-label="귀여운 토끼 모모">
      ${showBg ? renderBgScene(eq.bg) : ''}
      ${renderBackProps(eq.prop)}

      <!-- 몸통 -->
      <g class="momo-body">
        <ellipse cx="100" cy="158" rx="34" ry="28" fill="#FFFFFF" stroke="#E7B7C8" stroke-width="3"/>
        <ellipse cx="100" cy="162" rx="20" ry="16" fill="#FFF0F5"/>
        <!-- 발 -->
        <ellipse cx="80" cy="182" rx="12" ry="8" fill="#FFFFFF" stroke="#E7B7C8" stroke-width="2.6"/>
        <ellipse cx="120" cy="182" rx="12" ry="8" fill="#FFFFFF" stroke="#E7B7C8" stroke-width="2.6"/>
        <ellipse cx="80" cy="183" rx="6" ry="3.8" fill="#FBCFE8"/>
        <ellipse cx="120" cy="183" rx="6" ry="3.8" fill="#FBCFE8"/>
        <!-- 팔 -->
        <ellipse cx="68" cy="152" rx="10" ry="15" transform="rotate(24 68 152)" fill="#FFFFFF" stroke="#E7B7C8" stroke-width="2.6"/>
        <ellipse cx="132" cy="152" rx="10" ry="15" transform="rotate(-24 132 152)" fill="#FFFFFF" stroke="#E7B7C8" stroke-width="2.6"/>
      </g>

      <!-- 왼쪽 귀 -->
      <g class="momo-ear-left">
        <ellipse cx="76" cy="48" rx="15" ry="36" transform="rotate(-12 76 48)" fill="#FFFFFF" stroke="#E7B7C8" stroke-width="3"/>
        <ellipse cx="76" cy="50" rx="8" ry="24" transform="rotate(-12 76 50)" fill="#FFC8DD"/>
      </g>

      <!-- 오른쪽 귀 -->
      <g class="momo-ear-right">
        <ellipse cx="124" cy="48" rx="15" ry="36" transform="rotate(12 124 48)" fill="#FFFFFF" stroke="#E7B7C8" stroke-width="3"/>
        <ellipse cx="124" cy="50" rx="8" ry="24" transform="rotate(12 124 50)" fill="#FFC8DD"/>
      </g>

      <!-- 머리 -->
      <ellipse cx="100" cy="102" rx="46" ry="39" fill="#FFFFFF" stroke="#E7B7C8" stroke-width="3"/>

      <!-- 얼굴 표정 -->
      ${renderFace(mood)}

      <!-- 머리 / 얼굴 / 목 / 손 악세서리 -->
      ${renderHeadAccessory(eq.head)}
      ${renderAcc(eq.acc)}
      ${renderFrontProps(eq.prop)}
    </svg>
  `;
}
