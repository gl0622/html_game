/**
 * 全域事件匯流排（僅負責事件通知，不保存任何遊戲狀態）
 */

export const EVENTS = {
  ITEM_COLLECTED: "ITEM_COLLECTED",
  ITEM_USED: "ITEM_USED",
  ITEM_CONSUMED: "ITEM_CONSUMED",
  INVENTORY_UPDATED: "INVENTORY_UPDATED",
  OBJECT_INTERACTED: "OBJECT_INTERACTED",
  OBJECT_STATE_CHANGED: "OBJECT_STATE_CHANGED",
  PUZZLE_STARTED: "PUZZLE_STARTED",
  PUZZLE_COMPLETED: "PUZZLE_COMPLETED",
  QUEST_UPDATED: "QUEST_UPDATED",
  SCENE_STATE_UPDATED: "SCENE_STATE_UPDATED",
  GAME_STATE_CHANGED: "GAME_STATE_CHANGED",
  GAME_STATE_SAVED: "GAME_STATE_SAVED",
  GAME_STATE_LOADED: "GAME_STATE_LOADED"
};

export class EventBus {
  constructor() {
    this._listeners = new Map();
  }

  /**
   * 訂閱事件，回傳取消訂閱函式
   * @param {string} eventName
   * @param {(payload: any) => void} handler
   * @returns {() => void}
   */
  on(eventName, handler) {
    if (!this._listeners.has(eventName)) {
      this._listeners.set(eventName, new Set());
    }
    this._listeners.get(eventName).add(handler);
    return () => this.off(eventName, handler);
  }

  /**
   * 取消訂閱事件
   * @param {string} eventName
   * @param {(payload: any) => void} handler
   */
  off(eventName, handler) {
    const set = this._listeners.get(eventName);
    if (set) {
      set.delete(handler);
    }
  }

  /**
   * 發送事件
   * @param {string} eventName
   * @param {any} payload
   */
  emit(eventName, payload) {
    const set = this._listeners.get(eventName);
    if (!set) return;
    for (const handler of Array.from(set)) {
      handler(payload);
    }
  }
}
