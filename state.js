/**
 * Zentraler Spielzustand für Aufgabenmodus & Kreativmodus
 */
import { generateTask } from './taskGenerator.js';

export const state = {
  mode: 'task', // 'task' | 'creative'
  difficulty: 'easy', // 'easy' | 'medium' | 'hard'
  selectedColor: 'red',
  taskRequirements: [], // [{ id, typeId, colorId, required, placed }]
  placedOrnaments: [], // [{ uid, typeId, colorId, xPct, yPct }]
  selectedPlacedUid: null, // Nur im Kreativmodus
  taskCompleted: false,
  musicEnabled: false
};

export function initNewTask(difficulty = state.difficulty) {
  state.difficulty = difficulty;
  state.taskRequirements = generateTask(difficulty);
  state.placedOrnaments = [];
  state.selectedPlacedUid = null;
  state.taskCompleted = false;
}

export function restartCurrentTask() {
  state.taskRequirements = state.taskRequirements.map((req) => ({
    ...req,
    placed: 0
  }));
  state.placedOrnaments = [];
  state.selectedPlacedUid = null;
  state.taskCompleted = false;
}

export function initCreativeMode() {
  state.placedOrnaments = [];
  state.selectedPlacedUid = null;
  state.taskCompleted = false;
}

export function getTaskProgress() {
  const total = state.taskRequirements.reduce((acc, r) => acc + r.required, 0);
  const placed = state.taskRequirements.reduce((acc, r) => acc + r.placed, 0);
  const remaining = Math.max(0, total - placed);
  return { total, placed, remaining };
}
