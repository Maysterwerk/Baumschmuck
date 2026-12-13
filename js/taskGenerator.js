/**
 * Unabhängige Aufgabengenerierung für den Aufgabenmodus.
 * Unterstützt die Schwierigkeitsstufen Leicht, Mittel und Schwer.
 */
import { ORNAMENT_TYPES, getOrnamentTypeById } from './ornaments.js';
import { COLORS, getColorById } from './colors.js';

const DIFFICULTY_RULES = {
  easy: {
    minTypes: 2,
    maxTypes: 3,
    minTotal: 5,
    maxTotal: 9,
    minPerItem: 1,
    maxPerItem: 4
  },
  medium: {
    minTypes: 3,
    maxTypes: 4,
    minTotal: 8,
    maxTotal: 13,
    minPerItem: 1,
    maxPerItem: 5
  },
  hard: {
    minTypes: 4,
    maxTypes: 6,
    minTotal: 12,
    maxTotal: 20,
    minPerItem: 1,
    maxPerItem: 6
  }
};

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generiert eine garantierte, widerspruchsfreie Aufgabe.
 * Rückgabe: Array von TaskItems { id, typeId, colorId, required, placed }
 */
export function generateTask(difficulty = 'easy') {
  const rules = DIFFICULTY_RULES[difficulty] || DIFFICULTY_RULES.easy;
  const numRows = randomInt(rules.minTypes, rules.maxTypes);
  const targetTotal = randomInt(rules.minTotal, rules.maxTotal);

  // Erstelle alle möglichen (typeId, colorId)-Paare und mische sie,
  // damit Kombinationen abwechslungsreich sind und auch gleiche Schmuckarten
  // in unterschiedlichen Farben (z. B. rote Kugeln + blaue Kugeln) vorkommen können.
  const allPairs = [];
  for (const type of ORNAMENT_TYPES) {
    for (const color of COLORS) {
      allPairs.push({ typeId: type.id, colorId: color.id });
    }
  }

  // Bevorzuge zunächst unterschiedliche Schmuckarten, erlaube bei Bedarf auch gleiche Art in anderer Farbe
  const shuffledTypes = shuffle(ORNAMENT_TYPES);
  const chosenPairs = [];
  const usedKeys = new Set();

  for (let i = 0; i < numRows; i++) {
    if (i < shuffledTypes.length && Math.random() < 0.78) {
      const t = shuffledTypes[i];
      const c = COLORS[randomInt(0, COLORS.length - 1)];
      const key = `${t.id}_${c.id}`;
      usedKeys.add(key);
      chosenPairs.push({ typeId: t.id, colorId: c.id });
    } else {
      const candidate = shuffle(allPairs).find((p) => !usedKeys.has(`${p.typeId}_${p.colorId}`));
      if (candidate) {
        usedKeys.add(`${candidate.typeId}_${candidate.colorId}`);
        chosenPairs.push(candidate);
      }
    }
  }

  // Mengen so verteilen, dass minPerItem <= count <= maxPerItem und Summe == targetTotal
  const counts = new Array(chosenPairs.length).fill(rules.minPerItem);
  let currentSum = counts.reduce((a, b) => a + b, 0);

  let guard = 0;
  while (currentSum < targetTotal && guard < 200) {
    guard++;
    const idx = randomInt(0, counts.length - 1);
    if (counts[idx] < rules.maxPerItem) {
      counts[idx]++;
      currentSum++;
    }
  }

  while (currentSum > targetTotal && guard < 400) {
    guard++;
    const idx = randomInt(0, counts.length - 1);
    if (counts[idx] > rules.minPerItem) {
      counts[idx]--;
      currentSum--;
    }
  }

  return chosenPairs.map((pair, index) => ({
    id: `req-${index}-${pair.typeId}-${pair.colorId}`,
    typeId: pair.typeId,
    colorId: pair.colorId,
    required: counts[index],
    placed: 0
  }));
}

/**
 * Formatiert einen Aufgabeneintrag kindgerecht auf Deutsch (z. B. "3 rote Schleifen", "1 blauer Stern").
 */
export function formatTaskRequirement(item) {
  const remaining = Math.max(0, item.required - item.placed);
  const count = remaining > 0 ? remaining : item.required;
  const type = getOrnamentTypeById(item.typeId);
  const color = getColorById(item.colorId);

  if (count === 1) {
    // Grammatikalisch korrekter Nominativ/Akkusativ für Kinder:
    // Stern (m): "1 blauer Stern", Kugel/Zuckerstange/Kerze/Schleife (f): "1 rote Kugel", Herz (n): "1 weißes Herz"
    let adj = color.singular;
    if (type.id === 'star') adj = `${color.singular}r`;
    if (type.id === 'heart') adj = `${color.singular}s`;
    return `1 ${adj} ${type.singular}`;
  }
  return `${count} ${color.singular} ${type.plural}`;
}
