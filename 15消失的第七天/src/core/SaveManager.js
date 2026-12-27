/**
 * LocalStorage 存檔管理系統（支援自動存檔 + 3 組手動存檔槽 + 自訂 Storage 注入測試）
 */

import { EVENTS } from './EventBus.js';
import { StateValidator } from './StateValidator.js';

const STORAGE_PREFIX = 'lost_seventh_day_save_';

export class SaveManager {
  constructor(gameState, eventBus, storage = null) {
    this.gameState = gameState;
    this.eventBus = eventBus;
    this.storage = storage || (typeof window !== 'undefined' ? window.localStorage : null);
  }

  _key(slotId) {
    return `${STORAGE_PREFIX}${slotId}`;
  }

  save(slotId = 'autosave') {
    if (!this.storage) {
      return { ok: false, reason: 'STORAGE_UNAVAILABLE' };
    }
    const validation = StateValidator.validate(this.gameState);
    const payload = this.gameState.serialize();
    try {
      this.storage.setItem(this._key(slotId), payload);
      this.eventBus?.emit(EVENTS.GAME_STATE_SAVED, {
        slotId,
        valid: validation.valid
      });
      return { ok: true, slotId, valid: validation.valid };
    } catch (err) {
      return { ok: false, reason: err?.message || 'STORAGE_WRITE_ERROR' };
    }
  }

  load(slotId = 'autosave') {
    if (!this.storage) {
      return { ok: false, reason: 'STORAGE_UNAVAILABLE' };
    }
    const raw = this.storage.getItem(this._key(slotId));
    if (!raw) {
      return { ok: false, reason: 'EMPTY_SLOT' };
    }
    const res = this.gameState.deserialize(raw);
    if (!res.ok) {
      return res;
    }
    const validation = StateValidator.validate(this.gameState);
    return {
      ok: true,
      slotId,
      validation
    };
  }

  hasSave(slotId = 'autosave') {
    if (!this.storage) return false;
    return Boolean(this.storage.getItem(this._key(slotId)));
  }

  getSlotMetadata(slotId) {
    if (!this.storage) return null;
    const raw = this.storage.getItem(this._key(slotId));
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      const data = parsed?.data || parsed;
      const doneCount = Object.values(data.puzzles || {}).filter((p) => p.completed).length;
      const itemCount = Object.values(data.inventory || {}).filter((i) => i.collected && !i.consumed).length;
      return {
        slotId,
        savedAt: parsed.savedAt || '',
        currentScene: data.currentScene || 'desert_entrance',
        currentDay: data.currentDay || 1,
        puzzlesCompleted: doneCount,
        itemCount
      };
    } catch {
      return null;
    }
  }

  deleteSave(slotId) {
    if (!this.storage) return;
    this.storage.removeItem(this._key(slotId));
  }
}
