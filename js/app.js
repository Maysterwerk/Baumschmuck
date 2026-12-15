/**
 * Hauptcontroller der PWA „Weihnachtsbaum schmücken“
 * Verbindet UI-Komponenten, Spielmodi, Drag & Drop und Feedback.
 */
import { COLORS } from './colors.js';
import { ORNAMENT_TYPES, createTreeSVG, createOrnamentSVG } from './ornaments.js';
import { formatTaskRequirement } from './taskGenerator.js';
import {
  state,
  initNewTask,
  restartCurrentTask,
  initCreativeMode,
  getTaskProgress
} from './state.js';
import {
  showFeedback,
  startSnowfall,
  launchCelebrationConfetti,
  musicBox
} from './feedback.js';
import { DragDropManager } from './dragDrop.js';
import { exportTreeAsPNG } from './exporter.js';

const MIN_ITEM_SCALE = 0.65;
const MAX_ITEM_SCALE = 1.65;
const SCALE_STEP = 0.15;

let placedCounter = 0;
let pendingConfirmAction = null;

document.addEventListener('DOMContentLoaded', () => {
  registerServiceWorker();
  startSnowfall();
  renderStartLogo();
  renderTree();
  setupTreeScaling();
  renderColorPalette();
  renderOrnamentPalette();
  bindEvents();
});

function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./service-worker.js').catch(() => {});
  }
}

/**
 * Berechnet --tree-scale anhand der tatsächlichen Baumbreite (Referenz: 320px),
 * damit Schmuckstücke auf kleinen Handys und großen Bildschirmen proportional bleiben.
 */
function setupTreeScaling() {
  const treeContainer = document.getElementById('tree-container');
  if (!treeContainer) return;

  const updateScale = () => {
    const width = treeContainer.getBoundingClientRect().width;
    if (width > 0) {
      const rawScale = width / 320;
      const clamped = Math.max(0.55, Math.min(1.35, rawScale));
      document.documentElement.style.setProperty('--tree-scale', clamped.toFixed(3));
    }
  };

  if (typeof ResizeObserver !== 'undefined') {
    const observer = new ResizeObserver(updateScale);
    observer.observe(treeContainer);
  }
  window.addEventListener('resize', updateScale);
  requestAnimationFrame(updateScale);
}

function renderStartLogo() {
  const logoEl = document.getElementById('start-logo');
  if (logoEl) {
    logoEl.innerHTML = createOrnamentSVG('star', 'gold');
  }
}

function renderTree() {
  const wrapper = document.getElementById('tree-svg-wrapper');
  if (wrapper) {
    wrapper.innerHTML = createTreeSVG();
  }
}

function renderColorPalette() {
  const container = document.getElementById('color-palette');
  if (!container) return;
  container.innerHTML = '';

  for (const color of COLORS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `color-btn ${state.selectedColor === color.id ? 'active' : ''}`;
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(state.selectedColor === color.id));
    btn.setAttribute('aria-label', color.name);

    btn.innerHTML = `
      <span class="color-swatch" style="background: ${color.swatchCss};"></span>
      <span class="color-label">${color.name}</span>
    `;

    btn.addEventListener('click', () => {
      state.selectedColor = color.id;
      renderColorPalette();
      renderOrnamentPalette();
    });

    container.appendChild(btn);
  }
}

function renderOrnamentPalette() {
  const container = document.getElementById('ornament-palette');
  if (!container) return;
  container.innerHTML = '';

  for (const type of ORNAMENT_TYPES) {
    const slot = document.createElement('div');
    slot.className = 'ornament-slot';
    slot.setAttribute('role', 'listitem');
    slot.setAttribute('aria-label', `${type.label} ziehen`);

    slot.innerHTML = `
      <div class="ornament-slot-icon">${createOrnamentSVG(type.id, state.selectedColor)}</div>
      <span class="ornament-slot-name">${type.label}</span>
    `;

    slot.addEventListener('pointerdown', (e) => {
      dragManager.startPaletteDrag(e, type.id);
    });

    container.appendChild(slot);
  }
}

function renderTaskUI() {
  const listEl = document.getElementById('task-list');
  if (!listEl) return;
  listEl.innerHTML = '';

  for (const item of state.taskRequirements) {
    const isDone = item.placed >= item.required;
    const li = document.createElement('li');
    li.className = `task-item ${isDone ? 'done' : ''}`;

    li.innerHTML = `
      <span class="task-item-icon">${createOrnamentSVG(item.typeId, item.colorId)}</span>
      <span>${formatTaskRequirement(item)}</span>
      ${isDone ? '<span class="task-item-check" aria-label="Erledigt">✓</span>' : ''}
    `;
    listEl.appendChild(li);
  }

  const { total, placed, remaining } = getTaskProgress();
  document.getElementById('progress-placed').textContent = String(placed);
  document.getElementById('progress-total').textContent = String(total);
  document.getElementById('progress-remaining').textContent = String(remaining);

  const pct = total > 0 ? Math.round((placed / total) * 100) : 0;
  document.getElementById('progress-bar-fill').style.width = `${pct}%`;

  const diffSelect = document.getElementById('inline-diff-select');
  if (diffSelect) {
    diffSelect.value = state.difficulty;
  }
}

function renderPlacedOrnaments(newestUid = null) {
  const layer = document.getElementById('ornaments-layer');
  if (!layer) return;
  layer.innerHTML = '';

  for (const item of state.placedOrnaments) {
    const el = document.createElement('div');
    el.className = 'placed-ornament';
    if (item.uid === newestUid) el.classList.add('pop-in');
    if (state.mode === 'creative') {
      el.classList.add('creative-item');
      if (state.selectedPlacedUid === item.uid) {
        el.classList.add('selected');
      }
    }

    const itemScale = item.scale || 1;
    el.style.setProperty('--item-scale', String(itemScale));
    el.style.left = `${item.xPct}%`;
    el.style.top = `${item.yPct}%`;
    el.innerHTML = createOrnamentSVG(item.typeId, item.colorId);

    if (state.mode === 'creative') {
      el.addEventListener('pointerdown', (e) => {
        dragManager.startPlacedDrag(e, item, el);
      });
    }

    layer.appendChild(el);
  }

  updateCreativeControls();
}

function getSelectedCreativeOrnament() {
  if (state.mode !== 'creative' || !state.selectedPlacedUid) return null;
  return state.placedOrnaments.find((o) => o.uid === state.selectedPlacedUid) || null;
}

function updateCreativeControls() {
  const countEl = document.getElementById('creative-count');
  if (countEl) {
    countEl.textContent = String(state.placedOrnaments.length);
  }

  const selected = getSelectedCreativeOrnament();
  const delBtn = document.getElementById('btn-delete-selected');
  const sizeDownBtn = document.getElementById('btn-size-down');
  const sizeUpBtn = document.getElementById('btn-size-up');
  const sizeIndicator = document.getElementById('size-indicator');

  if (delBtn) delBtn.disabled = !selected;

  if (selected) {
    const currentScale = selected.scale || 1;
    if (sizeDownBtn) sizeDownBtn.disabled = currentScale <= MIN_ITEM_SCALE + 0.01;
    if (sizeUpBtn) sizeUpBtn.disabled = currentScale >= MAX_ITEM_SCALE - 0.01;
    if (sizeIndicator) sizeIndicator.textContent = `${Math.round(currentScale * 100)}%`;
  } else {
    if (sizeDownBtn) sizeDownBtn.disabled = true;
    if (sizeUpBtn) sizeUpBtn.disabled = true;
    if (sizeIndicator) sizeIndicator.textContent = '100%';
  }
}

function changeSelectedOrnamentScale(delta) {
  const selected = getSelectedCreativeOrnament();
  if (!selected) return;
  const current = selected.scale || 1;
  const next = Math.max(MIN_ITEM_SCALE, Math.min(MAX_ITEM_SCALE, +(current + delta).toFixed(2)));
  selected.scale = next;
  renderPlacedOrnaments();
}

const dragManager = new DragDropManager({
  onDropNewOrnament({ typeId, colorId, dropPos }) {
    if (!dropPos) return;
    if (state.mode === 'task') {
      handleTaskDrop(typeId, colorId, dropPos);
    } else {
      handleCreativeDrop(typeId, colorId, dropPos);
    }
  },
  onMoveCreativeOrnament(uid, xPct, yPct) {
    const found = state.placedOrnaments.find((o) => o.uid === uid);
    if (found) {
      found.xPct = xPct;
      found.yPct = yPct;
      renderPlacedOrnaments();
    }
  },
  onSelectCreativeOrnament(uid) {
    state.selectedPlacedUid = uid;
    renderPlacedOrnaments();
  }
});

function handleTaskDrop(typeId, colorId, dropPos) {
  if (state.taskCompleted) return;

  const matchingReq = state.taskRequirements.find(
    (req) => req.typeId === typeId && req.colorId === colorId && req.placed < req.required
  );

  if (!matchingReq) {
    showFeedback('warn');
    return;
  }

  matchingReq.placed += 1;
  placedCounter += 1;
  const uid = `orn-${placedCounter}`;
  state.placedOrnaments.push({
    uid,
    typeId,
    colorId,
    xPct: dropPos.xPct,
    yPct: dropPos.yPct,
    scale: 1
  });

  renderTaskUI();
  renderPlacedOrnaments(uid);
  showFeedback('success');

  const allDone = state.taskRequirements.every((req) => req.placed >= req.required);
  if (allDone) {
    state.taskCompleted = true;
    triggerVictoryCelebration();
  }
}

function handleCreativeDrop(typeId, colorId, dropPos) {
  placedCounter += 1;
  const uid = `orn-${placedCounter}`;
  // Wenn ein Stern direkt in die Spitzen-Zone über dem Baum gesetzt wird, leicht größer starten
  const initialScale = typeId === 'star' && dropPos.yPct < 14 ? 1.25 : 1;
  state.placedOrnaments.push({
    uid,
    typeId,
    colorId,
    xPct: dropPos.xPct,
    yPct: dropPos.yPct,
    scale: initialScale
  });
  state.selectedPlacedUid = uid;
  renderPlacedOrnaments(uid);
}

function triggerVictoryCelebration() {
  const treeContainer = document.getElementById('tree-container');
  if (treeContainer) {
    treeContainer.classList.add('celebrate');
    setTimeout(() => treeContainer.classList.remove('celebrate'), 1600);
  }
  launchCelebrationConfetti();

  setTimeout(() => {
    const victoryModal = document.getElementById('victory-modal');
    if (victoryModal) {
      victoryModal.classList.remove('hidden');
    }
  }, 550);
}

function setPanelCollapsed(panelId, btnId, collapsed) {
  const panel = document.getElementById(panelId);
  const btn = document.getElementById(btnId);
  if (!panel || !btn) return;
  panel.classList.toggle('collapsed', collapsed);
  btn.setAttribute('aria-expanded', String(!collapsed));
  const labelEl = btn.querySelector('.collapse-text');
  if (labelEl) {
    labelEl.textContent = collapsed ? 'Auf' : 'Zu';
  }
}

function enterGameMode(targetMode) {
  state.mode = targetMode;

  document.getElementById('start-screen').classList.remove('active');
  const gameScreen = document.getElementById('game-screen');
  gameScreen.classList.add('active');
  gameScreen.setAttribute('aria-hidden', 'false');

  const taskPanel = document.getElementById('task-panel');
  const creativePanel = document.getElementById('creative-panel');
  const switchTask = document.getElementById('switch-task');
  const switchCreative = document.getElementById('switch-creative');

  if (targetMode === 'task') {
    taskPanel.classList.remove('hidden');
    creativePanel.classList.add('hidden');
    switchTask.classList.add('active');
    switchCreative.classList.remove('active');
    setPanelCollapsed('task-panel', 'btn-toggle-task-panel', false);
    initNewTask(state.difficulty);
    renderTaskUI();
  } else {
    taskPanel.classList.add('hidden');
    creativePanel.classList.remove('hidden');
    switchTask.classList.remove('active');
    switchCreative.classList.add('active');
    setPanelCollapsed('creative-panel', 'btn-toggle-creative-panel', false);
    initCreativeMode();
  }

  renderPlacedOrnaments();
}

function confirmIfDirty(message, onConfirm) {
  if (state.placedOrnaments.length === 0 || state.taskCompleted) {
    onConfirm();
    return;
  }
  pendingConfirmAction = onConfirm;
  document.getElementById('confirm-message').textContent = message;
  document.getElementById('confirm-modal').classList.remove('hidden');
}

function bindEvents() {
  // Einklappen / Ausklappen der Panels
  document.getElementById('btn-toggle-task-panel').addEventListener('click', () => {
    const isCollapsed = document.getElementById('task-panel').classList.contains('collapsed');
    setPanelCollapsed('task-panel', 'btn-toggle-task-panel', !isCollapsed);
  });

  document.getElementById('btn-toggle-creative-panel').addEventListener('click', () => {
    const isCollapsed = document.getElementById('creative-panel').classList.contains('collapsed');
    setPanelCollapsed('creative-panel', 'btn-toggle-creative-panel', !isCollapsed);
  });

  // Größen-Buttons im Kreativmodus
  document.getElementById('btn-size-down').addEventListener('click', () => {
    changeSelectedOrnamentScale(-SCALE_STEP);
  });

  document.getElementById('btn-size-up').addEventListener('click', () => {
    changeSelectedOrnamentScale(SCALE_STEP);
  });

  // Startseite: Schwierigkeits-Buttons
  document.querySelectorAll('.diff-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.diff-btn').forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-checked', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-checked', 'true');
      state.difficulty = btn.dataset.diff;
    });
  });

  document.getElementById('btn-start-task').addEventListener('click', () => {
    enterGameMode('task');
  });

  document.getElementById('btn-start-creative').addEventListener('click', () => {
    enterGameMode('creative');
  });

  document.getElementById('btn-home').addEventListener('click', () => {
    confirmIfDirty('Möchtest du wirklich ins Hauptmenü zurückkehren? Dein aktueller Baum geht dabei verloren.', () => {
      document.getElementById('game-screen').classList.remove('active');
      document.getElementById('start-screen').classList.add('active');
    });
  });

  document.getElementById('switch-task').addEventListener('click', () => {
    if (state.mode === 'task') return;
    confirmIfDirty('Möchtest du in den Aufgabenmodus wechseln? Dein gestalteter Baum wird dabei geleert.', () => {
      enterGameMode('task');
    });
  });

  document.getElementById('switch-creative').addEventListener('click', () => {
    if (state.mode === 'creative') return;
    confirmIfDirty('Möchtest du in den Kreativmodus wechseln? Deine aktuelle Aufgabe wird beendet.', () => {
      enterGameMode('creative');
    });
  });

  document.getElementById('btn-music').addEventListener('click', (e) => {
    const active = musicBox.toggle();
    state.musicEnabled = active;
    e.currentTarget.setAttribute('aria-pressed', String(active));
    document.getElementById('music-icon').textContent = active ? '🎵' : '🔇';
  });

  document.getElementById('inline-diff-select').addEventListener('change', (e) => {
    const newDiff = e.target.value;
    initNewTask(newDiff);
    renderTaskUI();
    renderPlacedOrnaments();
  });

  document.getElementById('btn-new-task').addEventListener('click', () => {
    initNewTask(state.difficulty);
    renderTaskUI();
    renderPlacedOrnaments();
  });

  document.getElementById('btn-restart-task').addEventListener('click', () => {
    restartCurrentTask();
    renderTaskUI();
    renderPlacedOrnaments();
  });

  document.getElementById('btn-show-task-modal').addEventListener('click', () => {
    const overviewList = document.getElementById('overview-task-list');
    overviewList.innerHTML = '';
    for (const item of state.taskRequirements) {
      const li = document.createElement('li');
      li.innerHTML = `
        <span class="task-item-icon">${createOrnamentSVG(item.typeId, item.colorId)}</span>
        <span>${formatTaskRequirement({ ...item, placed: 0 })} (${item.placed}/${item.required} platziert)</span>
      `;
      overviewList.appendChild(li);
    }
    document.getElementById('task-overview-modal').classList.remove('hidden');
  });

  document.getElementById('btn-close-overview').addEventListener('click', () => {
    document.getElementById('task-overview-modal').classList.add('hidden');
  });

  document.getElementById('btn-next-tree').addEventListener('click', () => {
    document.getElementById('victory-modal').classList.add('hidden');
    initNewTask(state.difficulty);
    renderTaskUI();
    renderPlacedOrnaments();
  });

  document.getElementById('btn-close-victory').addEventListener('click', () => {
    document.getElementById('victory-modal').classList.add('hidden');
  });

  document.getElementById('tree-svg-wrapper').addEventListener('pointerdown', () => {
    if (state.mode === 'creative' && state.selectedPlacedUid) {
      state.selectedPlacedUid = null;
      renderPlacedOrnaments();
    }
  });

  document.getElementById('btn-delete-selected').addEventListener('click', () => {
    if (!state.selectedPlacedUid) return;
    state.placedOrnaments = state.placedOrnaments.filter((o) => o.uid !== state.selectedPlacedUid);
    state.selectedPlacedUid = null;
    renderPlacedOrnaments();
  });

  document.getElementById('btn-clear-all').addEventListener('click', () => {
    if (state.placedOrnaments.length === 0) return;
    confirmIfDirty('Möchtest du wirklich alle Schmuckstücke vom Baum entfernen?', () => {
      initCreativeMode();
      renderPlacedOrnaments();
    });
  });

  document.getElementById('btn-new-creative-tree').addEventListener('click', () => {
    confirmIfDirty('Möchtest du einen neuen leeren Weihnachtsbaum starten?', () => {
      initCreativeMode();
      renderPlacedOrnaments();
    });
  });

  document.getElementById('btn-celebrate-creative').addEventListener('click', () => {
    const treeContainer = document.getElementById('tree-container');
    if (treeContainer) {
      treeContainer.classList.add('celebrate');
      setTimeout(() => treeContainer.classList.remove('celebrate'), 1600);
    }
    launchCelebrationConfetti();
    showFeedback('success', 'Wunderschön geschmückt! ✨🎄');
  });

  document.getElementById('btn-export-png').addEventListener('click', async () => {
    try {
      await exportTreeAsPNG(state.placedOrnaments);
      showFeedback('success', 'Dein Weihnachtsbaum wurde als Bild gespeichert!');
    } catch {
      showFeedback('warn', 'Bild konnte gerade nicht gespeichert werden.');
    }
  });

  document.getElementById('btn-confirm-yes').addEventListener('click', () => {
    document.getElementById('confirm-modal').classList.add('hidden');
    if (typeof pendingConfirmAction === 'function') {
      const fn = pendingConfirmAction;
      pendingConfirmAction = null;
      fn();
    }
  });

  document.getElementById('btn-confirm-no').addEventListener('click', () => {
    pendingConfirmAction = null;
    document.getElementById('confirm-modal').classList.add('hidden');
  });
}
