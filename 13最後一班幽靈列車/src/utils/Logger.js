/**
 * 開發模式專用 Debug Log 記錄器
 * 嚴格對齊《解謎遊戲狀態.txt》第十三章的結構化紀錄格式
 */

export class Logger {
  constructor(enabled = true, maxEntries = 200) {
    this.enabled = Boolean(enabled);
    this.maxEntries = maxEntries;
    this.history = [];
  }

  /**
   * 切換是否啟用除錯紀錄
   * @param {boolean} enabled
   */
  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
  }

  /**
   * 取得歷史紀錄（唯讀複本）
   * @returns {Array<object>}
   */
  getHistory() {
    return this.history.slice();
  }

  /**
   * 清空歷史紀錄
   */
  clear() {
    this.history = [];
  }

  /**
   * 寫入紀錄並於啟用時輸出至 console
   * @param {string} category
   * @param {string} formatted
   * @param {object} data
   * @param {"log"|"warn"|"error"} level
   */
  _push(category, formatted, data = {}, level = "log") {
    const entry = {
      timestamp: new Date().toISOString(),
      category,
      formatted,
      data
    };
    this.history.push(entry);
    if (this.history.length > this.maxEntries) {
      this.history.shift();
    }
    if (this.enabled && typeof console !== "undefined") {
      if (level === "error") {
        console.error(formatted);
      } else if (level === "warn") {
        console.warn(formatted);
      } else {
        console.log(formatted);
      }
    }
    return entry;
  }

  /**
   * 紀錄一般互動
   */
  logInteraction({ sceneId, objectId, previousState, action, conditions, newState }) {
    const formatted = [
      "[INTERACTION]",
      `Scene ID: ${sceneId}`,
      `Object ID: ${objectId}`,
      `Previous State: ${JSON.stringify(previousState)}`,
      `Action: ${action}`,
      `Conditions: ${typeof conditions === "string" ? conditions : JSON.stringify(conditions)}`,
      `New State: ${JSON.stringify(newState)}`
    ].join("\n");
    return this._push("INTERACTION", formatted, {
      sceneId,
      objectId,
      previousState,
      action,
      conditions,
      newState
    });
  }

  /**
   * 紀錄取得道具
   */
  logItemCollected({ itemId, sourceObject, inventoryUpdated, worldObjectUpdated, duplicateCheck }) {
    const formatted = [
      "[ITEM_COLLECTED]",
      `Item ID: ${itemId}`,
      `Source Object: ${sourceObject}`,
      `Inventory Updated: ${inventoryUpdated}`,
      `World Object Updated: ${worldObjectUpdated}`,
      `Duplicate Check: ${duplicateCheck}`
    ].join("\n");
    return this._push("ITEM_COLLECTED", formatted, {
      itemId,
      sourceObject,
      inventoryUpdated,
      worldObjectUpdated,
      duplicateCheck
    });
  }

  /**
   * 紀錄使用道具
   */
  logItemUsed({ itemId, targetObject, requirements, actionResult, inventoryUpdated, targetStateUpdated }) {
    const formatted = [
      "[ITEM_USED]",
      `Item ID: ${itemId}`,
      `Target Object: ${targetObject}`,
      `Requirements: ${typeof requirements === "string" ? requirements : JSON.stringify(requirements)}`,
      `Action Result: ${actionResult}`,
      `Inventory Updated: ${inventoryUpdated}`,
      `Target State Updated: ${targetStateUpdated}`
    ].join("\n");
    return this._push("ITEM_USED", formatted, {
      itemId,
      targetObject,
      requirements,
      actionResult,
      inventoryUpdated,
      targetStateUpdated
    });
  }

  /**
   * 紀錄完成解謎
   */
  logPuzzleCompleted({ puzzleId, requirements, conditionsPassed, worldStateUpdated, questUpdated }) {
    const formatted = [
      "[PUZZLE_COMPLETED]",
      `Puzzle ID: ${puzzleId}`,
      `Requirements: ${typeof requirements === "string" ? requirements : JSON.stringify(requirements)}`,
      `Conditions Passed: ${conditionsPassed}`,
      `World State Updated: ${worldStateUpdated}`,
      `Quest Updated: ${questUpdated}`
    ].join("\n");
    return this._push("PUZZLE_COMPLETED", formatted, {
      puzzleId,
      requirements,
      conditionsPassed,
      worldStateUpdated,
      questUpdated
    });
  }

  /**
   * 紀錄具名失敗原因（禁止只輸出一般性 Interaction Failed）
   */
  logError(errorCode, detail) {
    const formatted = `${errorCode}:\n${detail}`;
    return this._push("ERROR", formatted, { errorCode, detail }, "warn");
  }
}
