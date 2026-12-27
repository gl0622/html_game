/**
 * 背包系統：統一管理道具選取、取得、詳情查詢及合理配方組合（嚴格透過 GameState 操作）
 */

import { EVENTS } from '../core/EventBus.js';
import { ITEMS, findCombinationForPair } from '../data/items.js';

export class InventorySystem {
  constructor(gameState, eventBus, puzzleSystem, audioSystem = null) {
    this.gameState = gameState;
    this.eventBus = eventBus;
    this.puzzleSystem = puzzleSystem;
    this.audioSystem = audioSystem;
  }

  getActiveItems() {
    return this.gameState.getActiveInventoryItems().map((entry) => ({
      ...ITEMS[entry.itemId],
      ...entry
    }));
  }

  getSelectedItemId() {
    return this.gameState.getRaw().selectedItemId;
  }

  selectItem(itemId) {
    const current = this.getSelectedItemId();
    const next = current === itemId ? null : itemId;
    const ok = this.gameState.setSelectedItem(next);
    if (ok) {
      this.audioSystem?.playClick();
    }
    return ok;
  }

  clearSelection() {
    this.gameState.setSelectedItem(null);
  }

  collectItem(itemId, sourceObjectId = null, sourceRect = null) {
    const res = this.gameState.collectItem(itemId, sourceObjectId);
    if (res.ok) {
      this.audioSystem?.playPickup();
      if (sourceRect) {
        this.eventBus?.emit(EVENTS.ITEM_FLY_EFFECT, {
          itemId,
          fromRect: sourceRect
        });
      }
    }
    return res;
  }

  /**
   * 嘗試組合兩件道具，禁止未定義配方隨意組合
   */
  tryCombine(itemIdA, itemIdB) {
    if (!itemIdA || !itemIdB || itemIdA === itemIdB) {
      return { ok: false, reason: 'SAME_OR_EMPTY', message: '請選擇兩件不同的道具進行組合。' };
    }
    if (!this.gameState.hasItem(itemIdA) || !this.gameState.hasItem(itemIdB)) {
      return { ok: false, reason: 'NOT_OWNED', message: '無法組合尚未持有的道具。' };
    }

    const recipe = findCombinationForPair(itemIdA, itemIdB);
    if (!recipe) {
      this.audioSystem?.playError();
      return {
        ok: false,
        reason: 'INCOMPATIBLE_ITEMS',
        message: '這兩樣物品無法互相組裝。試著找出彼此相符的機械、羅盤或時間核心材料吧。'
      };
    }

    if (recipe.id === 'combine_time_core_key') {
      return this.puzzleSystem.solveTimeCoreKeyCombine();
    }
    if (recipe.id === 'combine_memory_crystal_4') {
      return this.puzzleSystem.solveMemoryCrystal4Combine();
    }
    return this.puzzleSystem.solveCompassRepair();
  }
}
