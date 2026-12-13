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
 * Erzeugt den großen, liebevollen Comic-Weihnachtsbaum (ohne Stern auf der Spitze).
 */
export function createTreeSVG() {
  return `
    <svg id="christmas-tree-svg" viewBox="0 0 360 430" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ungeschmückter Weihnachtsbaum">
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
      <ellipse cx="180" cy="406" rx="125" ry="18" fill="url(#snow-shadow)" />

      <!-- Baumstamm -->
      <path d="M156 342 L204 342 L210 402 C210 407 150 407 150 402 Z"
            fill="url(#trunk-grad)" stroke="#472916" stroke-width="3" stroke-linejoin="round" />
      <path d="M168 352 Q171 375 167 396" stroke="#5a361e" stroke-width="2.5" stroke-linecap="round" fill="none" opacity="0.6" />
      <path d="M188 355 Q186 378 190 395" stroke="#a6724c" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.6" />

      <!-- Unterste Zweig-Etage -->
      <path class="tree-hit-area"
            d="M180 215
               C125 262, 62 308, 36 336
               C28 345, 38 356, 54 352
               C72 348, 86 359, 106 356
               C126 353, 144 364, 180 362
               C216 364, 234 353, 254 356
               C274 359, 288 348, 306 352
               C322 356, 332 345, 324 336
               C298 308, 235 262, 180 215 Z"
            fill="url(#tree-grad-back)" stroke="#164224" stroke-width="3.2" stroke-linejoin="round" />

      <!-- Zweite Zweig-Etage -->
      <path class="tree-hit-area"
            d="M180 140
               C132 184, 80 228, 56 256
               C48 265, 58 276, 74 272
               C92 267, 108 278, 128 275
               C148 272, 162 282, 180 280
               C198 282, 212 272, 232 275
               C252 278, 268 267, 286 272
               C302 276, 312 265, 304 256
               C280 228, 228 184, 180 140 Z"
            fill="url(#tree-grad-mid)" stroke="#164224" stroke-width="3.2" stroke-linejoin="round" />

      <!-- Dritte Zweig-Etage -->
      <path class="tree-hit-area"
            d="M180 76
               C142 114, 102 152, 82 178
               C75 187, 84 198, 99 193
               C116 188, 130 198, 148 195
               C162 193, 170 201, 180 200
               C190 201, 198 193, 212 195
               C230 198, 244 188, 261 193
               C276 198, 285 187, 278 178
               C258 152, 218 114, 180 76 Z"
            fill="url(#tree-grad-mid)" stroke="#164224" stroke-width="3.2" stroke-linejoin="round" />

      <!-- Oberste Baumspitze (ohne Stern) -->
      <path class="tree-hit-area"
            d="M180 22
               C155 54, 126 86, 112 108
               C106 117, 115 127, 129 122
               C144 117, 158 126, 180 125
               C202 126, 216 117, 231 122
               C245 127, 254 117, 248 108
               C234 86, 205 54, 180 22 Z"
            fill="url(#tree-grad-top)" stroke="#164224" stroke-width="3.2" stroke-linejoin="round" />

      <!-- Dezente Comic-Lichtakzente auf den Zweigen -->
      <path d="M168 48 Q154 72 138 94" stroke="#7cd992" stroke-width="3.5" stroke-linecap="round" fill="none" opacity="0.55" />
      <path d="M150 112 Q128 140 108 164" stroke="#7cd992" stroke-width="3.5" stroke-linecap="round" fill="none" opacity="0.5" />
      <path d="M135 182 Q106 214 84 240" stroke="#7cd992" stroke-width="3.5" stroke-linecap="round" fill="none" opacity="0.45" />
      <path d="M122 258 Q90 292 66 320" stroke="#68c780" stroke-width="3.5" stroke-linecap="round" fill="none" opacity="0.4" />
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
          <!-- Aufhänger -->
          <path d="M28 11 C28 6, 36 6, 36 11" fill="none" stroke="#d49b17" stroke-width="2.6" stroke-linecap="round"/>
          <rect x="26" y="11" width="12" height="6" rx="2" fill="#f4a226" stroke="#7c4d08" stroke-width="2"/>
          <!-- Kugel -->
          <circle cx="32" cy="38" r="21" fill="url(#${g1})" stroke="#2b2d42" stroke-width="2.4"/>
          <!-- Glanzpunkt -->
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
          <!-- Grundkörper Weiß/Creme -->
          <path d="M22 24 C22 10, 44 10, 44 24 L44 52 C44 57, 35 57, 35 52 L35 24 C35 19, 31 19, 31 24 L31 28 C31 33, 22 33, 22 28 Z"
                fill="#ffffff" stroke="#2b2d42" stroke-width="2.4" stroke-linejoin="round"/>
          <!-- Farbige Streifen -->
          <g clip-path="url(#${g2})">
            <rect x="16" y="10" width="34" height="6" transform="rotate(-25 32 14)" fill="url(#${g1})"/>
            <rect x="16" y="21" width="34" height="6" transform="rotate(-25 32 24)" fill="url(#${g1})"/>
            <rect x="16" y="32" width="34" height="6" transform="rotate(-25 32 35)" fill="url(#${g1})"/>
            <rect x="16" y="43" width="34" height="6" transform="rotate(-25 32 46)" fill="url(#${g1})"/>
          </g>
          <!-- Kontur nochmal sauber darüber -->
          <path d="M22 24 C22 10, 44 10, 44 24 L44 52 C44 57, 35 57, 35 52 L35 24 C35 19, 31 19, 31 24 L31 28 C31 33, 22 33, 22 28 Z"
                fill="none" stroke="#2b2d42" stroke-width="2.4" stroke-linejoin="round"/>
        </svg>`;

    case 'star':
      return `
        <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
          <defs>${gradientDefs}</defs>
          <polygon points="32,6 39.5,22 57,24.5 44,36.8 47.2,54.5 32,46 16.8,54.5 20,36.8 7,24.5 24.5,22"
                   fill="url(#${g1})" stroke="#2b2d42" stroke-width="2.4" stroke-linejoin="round"/>
          <!-- 3D-Glanzfacette -->
          <polygon points="32,9 32,32 20,36.8 7,24.5 24.5,22"
                   fill="#ffffff" opacity="0.28"/>
          <circle cx="28" cy="21" r="2.3" fill="#ffffff" opacity="0.8"/>
        </svg>`;

    case 'candle':
      return `
        <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
          <defs>${gradientDefs}</defs>
          <!-- Flamme -->
          <path d="M32 6 C37 13, 38 19, 32 22 C26 19, 27 13, 32 6 Z"
                fill="#ffbe0b" stroke="#d97706" stroke-width="1.6"/>
          <path d="M32 11 C34.5 15, 35 18.5, 32 20.5 C29 18.5, 29.5 15, 32 11 Z"
                fill="#fff3b0"/>
          <!-- Docht -->
          <line x1="32" y1="22" x2="32" y2="26" stroke="#2b2d42" stroke-width="2" stroke-linecap="round"/>
          <!-- Kerzenkörper -->
          <rect x="23" y="26" width="18" height="27" rx="4" fill="url(#${g1})" stroke="#2b2d42" stroke-width="2.3"/>
          <!-- Kerzenhalter unten -->
          <path d="M18 53 L46 53 C46 57, 18 57, 18 53 Z" fill="#f4a226" stroke="#2b2d42" stroke-width="2"/>
          <rect x="26" y="29" width="3" height="20" rx="1.5" fill="#ffffff" opacity="0.5"/>
        </svg>`;

    case 'bow':
      return `
        <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
          <defs>${gradientDefs}</defs>
          <!-- Bänder unten -->
          <path d="M28 33 L16 53 L23 50 L27 55 L31 35 Z" fill="url(#${g1})" stroke="#2b2d42" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M36 33 L48 53 L41 50 L37 55 L33 35 Z" fill="url(#${g1})" stroke="#2b2d42" stroke-width="2.2" stroke-linejoin="round"/>
          <!-- Linke & Rechte Schlaufe -->
          <path d="M30 28 C16 14, 6 22, 10 34 C13 42, 24 37, 30 31 Z" fill="url(#${g1})" stroke="#2b2d42" stroke-width="2.3" stroke-linejoin="round"/>
          <path d="M34 28 C48 14, 58 22, 54 34 C51 42, 40 37, 34 31 Z" fill="url(#${g1})" stroke="#2b2d42" stroke-width="2.3" stroke-linejoin="round"/>
          <!-- Knoten in der Mitte -->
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
