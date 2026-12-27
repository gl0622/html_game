/**
 * 統一事件匯流排（EventBus）
 * 僅負責通知訂閱模組，不保存任何獨立遊戲狀態。
 */

export const EVENTS = {
  ITEM_COLLECTED: 'ITEM_COLLECTED',
  ITEM_USED: 'ITEM_USED',
  ITEM_CONSUMED: 'ITEM_CONSUMED',
  ITEM_SELECTED: 'ITEM_SELECTED',
  INVENTORY_UPDATED: 'INVENTORY_UPDATED',
  OBJECT_INTERACTED: 'OBJECT_INTERACTED',
  OBJECT_STATE_CHANGED: 'OBJECT_STATE_CHANGED',
  PUZZLE_STARTED: 'PUZZLE_STARTED',
  PUZZLE_COMPLETED: 'PUZZLE_COMPLETED',
  PUZZLE_FAILED: 'PUZZLE_FAILED',
  QUEST_UPDATED: 'QUEST_UPDATED',
  SCENE_STATE_UPDATED: 'SCENE_STATE_UPDATED',
  SCENE_CHANGE_REQUESTED: 'SCENE_CHANGE_REQUESTED',
  SCENE_CHANGED: 'SCENE_CHANGED',
  DAY_CHANGED: 'DAY_CHANGED',
  CLUE_ADDED: 'CLUE_ADDED',
  MEMORY_UNLOCKED: 'MEMORY_UNLOCKED',
  GAME_STATE_CHANGED: 'GAME_STATE_CHANGED',
  GAME_STATE_SAVED: 'GAME_STATE_SAVED',
  GAME_STATE_LOADED: 'GAME_STATE_LOADED',
  DIALOGUE_REQUESTED: 'DIALOGUE_REQUESTED',
  PUZZLE_MODAL_OPENED: 'PUZZLE_MODAL_OPENED',
  SCENE_COMPLETED_MODAL: 'SCENE_COMPLETED_MODAL',
  ENDING_ACHIEVED: 'ENDING_ACHIEVED',
  TOAST_MESSAGE: 'TOAST_MESSAGE',
  ITEM_FLY_EFFECT: 'ITEM_FLY_EFFECT'
};

export class EventBus {
  constructor() {
    this.listeners = new Map();
  }

  on(eventName, handler) {
    if (!this.listeners.has(eventName)) {
      this.listeners.set(eventName, new Set());
    }
    this.listeners.get(eventName).add(handler);
    return () => this.off(eventName, handler);
  }

  off(eventName, handler) {
    const set = this.listeners.get(eventName);
    if (set) {
      set.delete(handler);
    }
  }

  emit(eventName, payload) {
    const set = this.listeners.get(eventName);
    if (!set) return;
    for (const handler of [...set]) {
      handler(payload);
    }
  }
}
