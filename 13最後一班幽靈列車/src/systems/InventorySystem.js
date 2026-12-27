/**
 * 背包物品系統（InventorySystem）
 * 所有讀寫均透過 GameState 單一資料來源，嚴格防止重複取得與重複消耗
 */

import { ITEM_DEFINITIONS, COMBINE_RECIPES } from "../data/ItemRegistry.js";

export class InventorySystem {
  /**
   * @param {import('../core/GameState.js').GameState} gameState
   * @param {import('../utils/Logger.js').Logger} logger
   */
  constructor(gameState, logger) {
    this.gameState = gameState;
    this.logger = logger;
    this.selectedItemId = null;
  }

  /**
   * 檢查玩家目前是否實際持有該道具（已取得且尚未消耗殆盡）
   */
  hasItem(itemId) {
    const item = this.gameState.getItem(itemId);
    return Boolean(item && item.collected && !item.consumed && item.quantity > 0);
  }

  /**
   * 檢查道具是否曾經取得（含已消耗）
   */
  wasCollected(itemId) {
    const item = this.gameState.getItem(itemId);
    return Boolean(item && item.collected);
  }

  /**
   * 取得目前持有中的道具列表（供 UI 顯示）
   */
  getHeldItems() {
    const snapshot = this.gameState.getSnapshot();
    return Object.values(snapshot.inventory)
      .filter((entry) => entry.collected && !entry.consumed && entry.quantity > 0)
      .map((entry) => ({
        ...entry,
        icon: ITEM_DEFINITIONS[entry.itemId]?.icon || "📦",
        consumable: Boolean(ITEM_DEFINITIONS[entry.itemId]?.consumable),
        collectible: Boolean(ITEM_DEFINITIONS[entry.itemId]?.collectible)
      }));
  }

  /**
   * 選擇／取消選擇使用中道具
   */
  selectItem(itemId) {
    if (!itemId) {
      this.selectedItemId = null;
      return null;
    }
    if (!this.hasItem(itemId)) {
      this.selectedItemId = null;
      return null;
    }
    this.selectedItemId = this.selectedItemId === itemId ? null : itemId;
    return this.selectedItemId;
  }

  getSelectedItemId() {
    if (this.selectedItemId && !this.hasItem(this.selectedItemId)) {
      this.selectedItemId = null;
    }
    return this.selectedItemId;
  }

  clearSelection() {
    this.selectedItemId = null;
  }

  /**
   * 取得道具（具嚴格防重複取得檢查）
   */
  collectItem(itemId, sourceObjectId) {
    if (this.wasCollected(itemId)) {
      this.logger.logError("ITEM_DUPLICATE_COLLECT_BLOCKED", `Item already collected: ${itemId}`);
      return { ok: false, reason: "此道具已經取得過，無法重複拾取。" };
    }
    const ok = this.gameState.collectItem(itemId, 1);
    if (!ok) {
      return { ok: false, reason: `無法取得道具: ${itemId}` };
    }
    this.logger.logItemCollected({
      itemId,
      sourceObject: sourceObjectId,
      inventoryUpdated: true,
      worldObjectUpdated: true,
      duplicateCheck: "passed"
    });
    return { ok: true, itemId };
  }

  /**
   * 使用道具（依 ITEM_DEFINITIONS 自動判斷是否消耗）
   */
  useItem(itemId, targetObjectId, options = {}) {
    if (!this.hasItem(itemId)) {
      this.logger.logError("ITEM_USE_FAILED", `Missing item: ${itemId} for target ${targetObjectId}`);
      return { ok: false, reason: `背包中沒有 ${ITEM_DEFINITIONS[itemId]?.name || itemId}` };
    }
    const def = ITEM_DEFINITIONS[itemId];
    const shouldConsume = options.consume ?? Boolean(def?.consumable);
    const ok = this.gameState.consumeOrUseItem(itemId, {
      consume: shouldConsume,
      targetObject: targetObjectId
    });
    if (!ok) {
      return { ok: false, reason: `無法使用道具: ${itemId}` };
    }
    if (shouldConsume && this.selectedItemId === itemId) {
      this.selectedItemId = null;
    }
    this.logger.logItemUsed({
      itemId,
      targetObject: targetObjectId,
      requirements: options.requirements || "item_in_inventory",
      actionResult: "success",
      inventoryUpdated: true,
      targetStateUpdated: true
    });
    return { ok: true, consumed: shouldConsume };
  }

  /**
   * 組合兩件道具
   */
  combineItems(itemIdA, itemIdB) {
    if (!itemIdA || !itemIdB || itemIdA === itemIdB) {
      return { ok: false, reason: "請選擇兩件不同的道具進行組合。" };
    }
    if (!this.hasItem(itemIdA) || !this.hasItem(itemIdB)) {
      this.logger.logError("ITEM_COMBINE_FAILED", `Missing combine items: ${itemIdA}, ${itemIdB}`);
      return { ok: false, reason: "缺少組合所需的道具。" };
    }

    const recipe = COMBINE_RECIPES.find(
      (r) => r.inputs.includes(itemIdA) && r.inputs.includes(itemIdB)
    );
    if (!recipe) {
      return { ok: false, reason: "這兩件物品無法組合在一起。" };
    }
    if (this.wasCollected(recipe.output)) {
      return { ok: false, reason: "已經完成過此物品組合。" };
    }

    // 消耗兩項材料並取得新合成道具
    this.gameState.consumeOrUseItem(itemIdA, { consume: true, targetObject: recipe.recipeId });
    this.gameState.consumeOrUseItem(itemIdB, { consume: true, targetObject: recipe.recipeId });
    this.gameState.collectItem(recipe.output, 1);

    this.selectedItemId = recipe.output;

    this.logger.logItemCollected({
      itemId: recipe.output,
      sourceObject: `combine(${itemIdA}, ${itemIdB})`,
      inventoryUpdated: true,
      worldObjectUpdated: true,
      duplicateCheck: "passed"
    });

    return {
      ok: true,
      outputItemId: recipe.output,
      message: recipe.message
    };
  }
}
