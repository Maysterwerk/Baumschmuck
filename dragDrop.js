/**
 * Pointer-Events-basierte Drag-and-Drop-Logik für Maus, Touch & Stift.
 * Funktioniert zuverlässig auf Smartphones, Tablets und Desktop ohne Scroll-Konflikte.
 */
import { createOrnamentSVG } from './ornaments.js';
import { state } from './state.js';

/**
 * Prüft exakt, ob der Punkt (clientX, clientY) innerhalb der Baum-Silhouette liegt.
 */
export function isPointInsideTree(clientX, clientY) {
  const treeContainer = document.getElementById('tree-container');
  const treeSvg = document.getElementById('christmas-tree-svg');
  if (!treeContainer || !treeSvg) return null;

  const rect = treeContainer.getBoundingClientRect();
  if (
    clientX < rect.left ||
    clientX > rect.right ||
    clientY < rect.top ||
    clientY > rect.bottom
  ) {
    return null;
  }

  // Relative Position in Prozent für responsives Speichern
  const xPct = ((clientX - rect.left) / rect.width) * 100;
  const yPct = ((clientY - rect.top) / rect.height) * 100;

  // Prüfe über SVG-Koordinaten, ob der Punkt innerhalb der grünen Baumkrone liegt
  // ViewBox des Baumes ist 0 0 360 430. Krone reicht vertikal von y=22 bis y=362.
  const svgX = (xPct / 100) * 360;
  const svgY = (yPct / 100) * 430;

  if (svgY < 24 || svgY > 362) return null;

  // Kegel-Approximation passend zu den 4 Comic-Zweigetagen des Baums
  const progress = (svgY - 22) / (362 - 22); // 0 an der Spitze, 1 unten
  const halfWidthAtY = 18 + progress * 134;
  if (Math.abs(svgX - 180) <= halfWidthAtY) {
    return { xPct, yPct };
  }
  return null;
}

export class DragDropManager {
  constructor({ onDropNewOrnament, onMoveCreativeOrnament, onSelectCreativeOrnament }) {
    this.onDropNewOrnament = onDropNewOrnament;
    this.onMoveCreativeOrnament = onMoveCreativeOrnament;
    this.onSelectCreativeOrnament = onSelectCreativeOrnament;

    this.activeDrag = null;
    this.ghostEl = null;

    this.handlePointerMove = this.handlePointerMove.bind(this);
    this.handlePointerUp = this.handlePointerUp.bind(this);
  }

  /**
   * Startet das Ziehen eines neuen Schmuckstücks aus der Aktionsleiste.
   */
  startPaletteDrag(event, typeId) {
    if (event.button !== undefined && event.button !== 0) return;
    event.preventDefault();

    const colorId = state.selectedColor;
    this.createGhost(typeId, colorId, event.clientX, event.clientY);

    this.activeDrag = {
      kind: 'palette',
      pointerId: event.pointerId,
      typeId,
      colorId,
      startX: event.clientX,
      startY: event.clientY
    };

    window.addEventListener('pointermove', this.handlePointerMove, { passive: false });
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerUp);
  }

  /**
   * Startet im Kreativmodus das Antippen oder Verschieben eines platzierten Elements.
   */
  startPlacedDrag(event, ornamentObj, elementEl) {
    if (state.mode !== 'creative') return;
    if (event.button !== undefined && event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();

    this.onSelectCreativeOrnament(ornamentObj.uid);

    this.activeDrag = {
      kind: 'placed',
      pointerId: event.pointerId,
      ornament: ornamentObj,
      elementEl,
      startX: event.clientX,
      startY: event.clientY,
      moved: false
    };

    window.addEventListener('pointermove', this.handlePointerMove, { passive: false });
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerUp);
  }

  createGhost(typeId, colorId, x, y) {
    this.removeGhost();
    const ghost = document.createElement('div');
    ghost.className = 'drag-ghost';
    ghost.innerHTML = createOrnamentSVG(typeId, colorId);
    ghost.style.left = `${x}px`;
    ghost.style.top = `${y}px`;
    document.body.appendChild(ghost);
    this.ghostEl = ghost;
  }

  removeGhost() {
    if (this.ghostEl) {
      this.ghostEl.remove();
      this.ghostEl = null;
    }
  }

  handlePointerMove(event) {
    if (!this.activeDrag || event.pointerId !== this.activeDrag.pointerId) return;
    event.preventDefault();

    const treeContainer = document.getElementById('tree-container');
    const inside = isPointInsideTree(event.clientX, event.clientY);
    if (treeContainer) {
      treeContainer.classList.toggle('drop-hover', Boolean(inside));
    }

    if (this.activeDrag.kind === 'palette') {
      if (this.ghostEl) {
        this.ghostEl.style.left = `${event.clientX}px`;
        this.ghostEl.style.top = `${event.clientY}px`;
      }
    } else if (this.activeDrag.kind === 'placed') {
      const dist = Math.hypot(event.clientX - this.activeDrag.startX, event.clientY - this.activeDrag.startY);
      if (dist > 5 && !this.activeDrag.moved) {
        this.activeDrag.moved = true;
        this.activeDrag.elementEl.style.opacity = '0.35';
        this.createGhost(
          this.activeDrag.ornament.typeId,
          this.activeDrag.ornament.colorId,
          event.clientX,
          event.clientY
        );
      }
      if (this.activeDrag.moved && this.ghostEl) {
        this.ghostEl.style.left = `${event.clientX}px`;
        this.ghostEl.style.top = `${event.clientY}px`;
      }
    }
  }

  handlePointerUp(event) {
    if (!this.activeDrag || event.pointerId !== this.activeDrag.pointerId) return;

    const treeContainer = document.getElementById('tree-container');
    if (treeContainer) {
      treeContainer.classList.remove('drop-hover');
    }

    const dropPos = isPointInsideTree(event.clientX, event.clientY);

    if (this.activeDrag.kind === 'palette') {
      this.onDropNewOrnament({
        typeId: this.activeDrag.typeId,
        colorId: this.activeDrag.colorId,
        dropPos,
        endX: event.clientX,
        endY: event.clientY
      });
    } else if (this.activeDrag.kind === 'placed') {
      this.activeDrag.elementEl.style.opacity = '1';
      if (this.activeDrag.moved && dropPos) {
        this.onMoveCreativeOrnament(this.activeDrag.ornament.uid, dropPos.xPct, dropPos.yPct);
      }
    }

    this.removeGhost();
    this.activeDrag = null;

    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointercancel', this.handlePointerUp);
  }
}
