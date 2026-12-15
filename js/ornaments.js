/**
 * SVG-Grafiken für den Weihnachtsbaum und die 6 Schmuckelemente.
 * Alle Elemente sind handgezeichnete SVGs im warmen Kinderbuch-/Comic-Stil.
 */
import { getColorById } from './colors.js';

export const ORNAMENT_TYPES = [
  { id: 'bauble', label: 'Kugel', singular: 'Kugel', plural: 'Kugeln' },
  { id: 'candycane', label: 'Zuckerstange', singular: 'Zuckerstange', plural: 'Zuckerstangen' },
  { id: 'star', label: 'Stern', singular: 'Stern', plural: 'Sterne' },
  { id: 'candle', label: 'Kerze', singular: 'Kerze', plural: 'Kerzen' },
  { id: 'bow', label: 'Schleife', singular: 'Schleife', plural: 'Schleifen' },
  { id: 'heart', label: 'Herz', singular: 'Herz', plural: 'Herzen' }
];

export function getOrnamentTypeById(id) {
  return ORNAMENT_TYPES.find((o) => o.id === id) || ORNAMENT_TYPES[0];
}

let uidCounter = 0;
function nextUid(prefix) {
  uidCounter += 1;
  return `${prefix}-${uidCounter}`;
}

/**
 * Erzeugt den großen, liebevollen Comic-Weihnachtsbaum (ohne Stern auf der Spitze,
 * mit 52px Freiraum über der Spitze für einen eigenen Spitzenstern).
 */
export function createTreeSVG() {
  return `
    <svg id="christmas-tree-svg" viewBox="0 0 360 460" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ungeschmückter Weihnachtsbaum">
      <defs>
        <linearGradient id="tree-grad-back" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#2d7a47" />
          <stop offset="100%" stop-color="#174928" />
        </linearGradient>
        <linearGradient id="tree-grad-mid" x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stop-color="#43a05b" />
          <stop offset="55%" stop-color="#2b7a42" />
          <stop offset="100%" stop-color="#1b542c" />
        </linearGradient>
        <linearGradient id="tree-grad-top" x1="30%" y1="0%" x2="70%" y2="100%">
          <stop offset="0%" stop-color="#58b970" />
          <stop offset="100%" stop-color="#2e8347" />
        </linearGradient>
        <linearGradient id="trunk-grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#6f4528" />
          <stop offset="45%" stop-color="#8d5b38" />
          <stop offset="100%" stop-color="#5a361e" />
        </linearGradient>
        <radialGradient id="snow-shadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#c3d9e8" stop-opacity="0.7" />
          <stop offset="100%" stop-color="#c3d9e8" stop-opacity="0" />
        </radialGradient>
      </defs>

      <!-- Weicher Bodenschatten im Schnee -->
      <ellipse cx="180" cy="436" rx="125" ry="18" fill="url(#snow-shadow)" />

      <!-- Baumstamm -->
      <path d="M156 372 L204 372 L210 432 C210 437 150 437 150 432 Z"
            fill="url(#trunk-grad)" stroke="#472916" stroke-width="3" stroke-linejoin="round" />
      <path d="M168 382 Q171 405 167 426" stroke="#5a361e" stroke-width="2.5" stroke-linecap="round" fill="none" opacity="0.6" />
      <path d="M188 385 Q186 408 190 425" stroke="#a6724c" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.6" />

      <!-- Unterste Zweig-Etage -->
      <path class="tree-hit-area"
            d="M180 245
               C125 292, 62 338, 36 366
               C28 375, 38 386, 54 382
               C72 378, 86 389, 106 386
               C126 383, 144 394, 180 392
               C216 394, 234 383, 254 386
               C274 389, 288 378, 306 382
               C322 386, 332 375, 324 366
               C298 338, 235 292, 180 245 Z"
            fill="url(#tree-grad-back)" stroke="#164224" stroke-width="3.2" stroke-linejoin="round" />

      <!-- Zweite Zweig-Etage -->
      <path class="tree-hit-area"
            d="M180 170
               C132 214, 80 258, 56 286
               C48 295, 58 306, 74 302
               C92 297, 108 308, 128 305
               C148 302, 162 312, 180 310
               C198 312, 212 302, 232 305
               C252 308, 268 297, 286 302
               C302 306, 312 295, 304 286
               C280 258, 228 214, 180 170 Z"
            fill="url(#tree-grad-mid)" stroke="#164224" stroke-width="3.2" stroke-linejoin="round" />

      <!-- Dritte Zweig-Etage -->
      <path class="tree-hit-area"
            d="M180 106
               C142 144, 102 182, 82 208
               C75 217, 84 228, 99 223
               C116 218, 130 228, 148 225
               C162 223, 170 231, 180 230
               C190 231, 198 223, 212 225
               C230 228, 244 218, 261 223
               C276 228, 285 217, 278 208
               C258 182, 218 144, 180 106 Z"
            fill="url(#tree-grad-mid)" stroke="#164224" stroke-width="3.2" stroke-linejoin="round" />

      <!-- Oberste Baumspitze (ohne Stern, Spitze bei y=52) -->
      <path class="tree-hit-area"
            d="M180 52
               C155 84, 126 116, 112 138
               C106 147, 115 157, 129 152
               C144 147, 158 156, 180 155
               C202 156, 216 147, 231 152
               C245 157, 254 147, 248 138
               C234 116, 205 84, 180 52 Z"
            fill="url(#tree-grad-top)" stroke="#164224" stroke-width="3.2" stroke-linejoin="round" />

      <!-- Dezente Comic-Lichtakzente auf den Zweigen -->
      <path d="M168 78 Q154 102 138 124" stroke="#7cd992" stroke-width="3.5" stroke-linecap="round" fill="none" opacity="0.55" />
      <path d="M150 142 Q128 170 108 194" stroke="#7cd992" stroke-width="3.5" stroke-linecap="round" fill="none" opacity="0.5" />
      <path d="M135 212 Q106 244 84 270" stroke="#7cd992" stroke-width="3.5" stroke-linecap="round" fill="none" opacity="0.45" />
      <path d="M122 288 Q90 322 66 350" stroke="#68c780" stroke-width="3.5" stroke-linecap="round" fill="none" opacity="0.4" />
    </svg>
  `;
}

/**
 * Erzeugt ein einzelnes Schmuck-SVG in der gewünschten Art und Farbe.
 */
export function createOrnamentSVG(typeId, colorId) {
  const c = getColorById(colorId);
  const g1 = nextUid('grad1');
  const g2 = nextUid('grad2');

  const gradientDefs = c.metallic
    ? `<linearGradient id="${g1}" x1="15%" y1="10%" x2="85%" y2="90%">
         <stop offset="0%" stop-color="${c.light}" />
         <stop offset="48%" stop-color="${c.main}" />
         <stop offset="100%" stop-color="${c.dark}" />
       </linearGradient>`
    : `<radialGradient id="${g1}" cx="32%" cy="28%" r="70%">
         <stop offset="0%" stop-color="${c.light}" />
         <stop offset="55%" stop-color="${c.main}" />
         <stop offset="100%" stop-color="${c.dark}" />
       </radialGradient>`;

  switch (typeId) {
    case 'bauble':
      return `
        <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
          <defs>${gradientDefs}</defs>
          <path d="M28 11 C28 6, 36 6, 36 11" fill="none" stroke="#d49b17" stroke-width="2.6" stroke-linecap="round"/>
          <rect x="26" y="11" width="12" height="6" rx="2" fill="#f4a226" stroke="#7c4d08" stroke-width="2"/>
          <circle cx="32" cy="38" r="21" fill="url(#${g1})" stroke="#2b2d42" stroke-width="2.4"/>
          <ellipse cx="24" cy="29" rx="5.5" ry="3.2" transform="rotate(-32 24 29)" fill="#ffffff" opacity="0.82"/>
          <circle cx="21" cy="36" r="2" fill="#ffffff" opacity="0.65"/>
        </svg>`;

    case 'candycane':
      return `
        <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
          <defs>
            ${gradientDefs}
            <clipPath id="${g2}">
              <path d="M22 24 C22 10, 44 10, 44 24 L44 52 C44 57, 35 57, 35 52 L35 24 C35 19, 31 19, 31 24 L31 28 C31 33, 22 33, 22 28 Z"/>
            </clipPath>
          </defs>
          <path d="M22 24 C22 10, 44 10, 44 24 L44 52 C44 57, 35 57, 35 52 L35 24 C35 19, 31 19, 31 24 L31 28 C31 33, 22 33, 22 28 Z"
                fill="#ffffff" stroke="#2b2d42" stroke-width="2.4" stroke-linejoin="round"/>
          <g clip-path="url(#${g2})">
            <rect x="16" y="10" width="34" height="6" transform="rotate(-25 32 14)" fill="url(#${g1})"/>
            <rect x="16" y="21" width="34" height="6" transform="rotate(-25 32 24)" fill="url(#${g1})"/>
            <rect x="16" y="32" width="34" height="6" transform="rotate(-25 32 35)" fill="url(#${g1})"/>
            <rect x="16" y="43" width="34" height="6" transform="rotate(-25 32 46)" fill="url(#${g1})"/>
          </g>
          <path d="M22 24 C22 10, 44 10, 44 24 L44 52 C44 57, 35 57, 35 52 L35 24 C35 19, 31 19, 31 24 L31 28 C31 33, 22 33, 22 28 Z"
                fill="none" stroke="#2b2d42" stroke-width="2.4" stroke-linejoin="round"/>
        </svg>`;

    case 'star':
      return `
        <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
          <defs>${gradientDefs}</defs>
          <polygon points="32,6 39.5,22 57,24.5 44,36.8 47.2,54.5 32,46 16.8,54.5 20,36.8 7,24.5 24.5,22"
                   fill="url(#${g1})" stroke="#2b2d42" stroke-width="2.4" stroke-linejoin="round"/>
          <polygon points="32,9 32,32 20,36.8 7,24.5 24.5,22"
                   fill="#ffffff" opacity="0.28"/>
          <circle cx="28" cy="21" r="2.3" fill="#ffffff" opacity="0.8"/>
        </svg>`;

    case 'candle':
      return `
        <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
          <defs>${gradientDefs}</defs>
          <path d="M32 6 C37 13, 38 19, 32 22 C26 19, 27 13, 32 6 Z"
                fill="#ffbe0b" stroke="#d97706" stroke-width="1.6"/>
          <path d="M32 11 C34.5 15, 35 18.5, 32 20.5 C29 18.5, 29.5 15, 32 11 Z"
                fill="#fff3b0"/>
          <line x1="32" y1="22" x2="32" y2="26" stroke="#2b2d42" stroke-width="2" stroke-linecap="round"/>
          <rect x="23" y="26" width="18" height="27" rx="4" fill="url(#${g1})" stroke="#2b2d42" stroke-width="2.3"/>
          <path d="M18 53 L46 53 C46 57, 18 57, 18 53 Z" fill="#f4a226" stroke="#2b2d42" stroke-width="2"/>
          <rect x="26" y="29" width="3" height="20" rx="1.5" fill="#ffffff" opacity="0.5"/>
        </svg>`;

    case 'bow':
      return `
        <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
          <defs>${gradientDefs}</defs>
          <path d="M28 33 L16 53 L23 50 L27 55 L31 35 Z" fill="url(#${g1})" stroke="#2b2d42" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M36 33 L48 53 L41 50 L37 55 L33 35 Z" fill="url(#${g1})" stroke="#2b2d42" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M30 28 C16 14, 6 22, 10 34 C13 42, 24 37, 30 31 Z" fill="url(#${g1})" stroke="#2b2d42" stroke-width="2.3" stroke-linejoin="round"/>
          <path d="M34 28 C48 14, 58 22, 54 34 C51 42, 40 37, 34 31 Z" fill="url(#${g1})" stroke="#2b2d42" stroke-width="2.3" stroke-linejoin="round"/>
          <rect x="27" y="23" width="10" height="12" rx="4" fill="url(#${g1})" stroke="#2b2d42" stroke-width="2.3"/>
          <circle cx="31" cy="27" r="1.8" fill="#ffffff" opacity="0.75"/>
        </svg>`;

    case 'heart':
    default:
      return `
        <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
          <defs>${gradientDefs}</defs>
          <path d="M32 54 C32 54, 10 40, 10 23 C10 14, 18 9, 25 12 C29 14, 31 17, 32 19 C33 17, 35 14, 39 12 C46 9, 54 14, 54 23 C54 40, 32 54, 32 54 Z"
                fill="url(#${g1})" stroke="#2b2d42" stroke-width="2.4" stroke-linejoin="round"/>
          <ellipse cx="20" cy="21" rx="4.2" ry="2.5" transform="rotate(-35 20 21)" fill="#ffffff" opacity="0.78"/>
        </svg>`;
  }
}
