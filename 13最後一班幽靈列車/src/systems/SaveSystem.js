/**
 * 存檔系統（支援 localStorage 與測試用記憶體 Storage）
 * 保存並還原完整 GameState
 */

import { EVENTS } from "../core/EventBus.js";

const DEFAULT_STORAGE_KEY = "last_ghost_train_save_v1";

export class SaveSystem {
  /**
   * @param {import('../core/GameState.js').GameState} gameState
   * @param {import('../core/EventBus.js').EventBus} eventBus
   * @param {{ storage?: Storage, storageKey?: string }} options
   */
  constructor(gameState, eventBus, options = {}) {
    this.gameState = gameState;
    this.eventBus = eventBus;
    this.storageKey = options.storageKey || DEFAULT_STORAGE_KEY;
    this._memoryFallback = new Map();
    this.storage = options.storage || (typeof localStorage !== "undefined" ? localStorage : null);
  }

  _getItem(key) {
    if (this.storage) {
      return this.storage.getItem(key);
    }
    return this._memoryFallback.get(key) ?? null;
  }

  _setItem(key, value) {
    if (this.storage) {
      this.storage.setItem(key, value);
    } else {
      this._memoryFallback.set(key, value);
    }
  }

  _removeItem(key) {
    if (this.storage) {
      this.storage.removeItem(key);
    } else {
      this._memoryFallback.delete(key);
    }
  }

  hasSave() {
    return this._getItem(this.storageKey) !== null;
  }

  /**
   * 儲存完整 GameState
   */
  save(silent = false) {
    const payload = {
      savedAt: new Date().toISOString(),
      state: this.gameState.serialize()
    };
    this._setItem(this.storageKey, JSON.stringify(payload));
    if (!silent) {
      this.eventBus.emit(EVENTS.GAME_STATE_SAVED, {
        savedAt: payload.savedAt,
        sceneId: payload.state.currentSceneId
      });
    }
    return payload;
  }

  /**
   * 讀取並還原完整 GameState
   */
  load() {
    const raw = this._getItem(this.storageKey);
    if (!raw) {
      return { ok: false, reason: "目前沒有可用的存檔資料。" };
    }
    try {
      const parsed = JSON.parse(raw);
      const stateData = parsed.state || parsed;
      this.gameState.loadFromData(stateData);
      return { ok: true, savedAt: parsed.savedAt || null };
    } catch (err) {
      return { ok: false, reason: `存檔讀取失敗：${err.message}` };
    }
  }

  /**
   * 清除存檔
   */
  clear() {
    this._removeItem(this.storageKey);
  }
}
