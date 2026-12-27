/**
 * 開發與 QA 專用結構化除錯紀錄器（遵循《解謎遊戲狀態.txt》第十三節格式）
 */

export class DebugLogger {
  constructor(enabled = true, maxEntries = 200) {
    this.enabled = enabled;
    this.maxEntries = maxEntries;
    this.entries = [];
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
  }

  _push(tag, lines, meta = {}) {
    const timestamp = new Date().toISOString();
    const formatted = `[${tag}] ${timestamp}\n${lines.join('\n')}`;
    const entry = { timestamp, tag, text: formatted, meta };
    this.entries.push(entry);
    if (this.entries.length > this.maxEntries) {
      this.entries.shift();
    }
    return entry;
  }

  logInteraction({ sceneId, objectId, previousState, action, conditions, newState }) {
    if (!this.enabled) return null;
    return this._push('INTERACTION', [
      `Scene ID: ${sceneId}`,
      `Object ID: ${objectId}`,
      `Previous State: ${JSON.stringify(previousState)}`,
      `Action: ${action}`,
      `Conditions: ${conditions}`,
      `New State: ${JSON.stringify(newState)}`
    ]);
  }

  logItemCollected({ itemId, sourceObject, inventoryUpdated, worldObjectUpdated, duplicateCheck }) {
    if (!this.enabled) return null;
    return this._push('ITEM_COLLECTED', [
      `Item ID: ${itemId}`,
      `Source Object: ${sourceObject}`,
      `Inventory Updated: ${inventoryUpdated}`,
      `World Object Updated: ${worldObjectUpdated}`,
      `Duplicate Check: ${duplicateCheck}`
    ]);
  }

  logItemUsed({ itemId, targetObject, requirements, actionResult, inventoryUpdated, targetStateUpdated }) {
    if (!this.enabled) return null;
    return this._push('ITEM_USED', [
      `Item ID: ${itemId}`,
      `Target Object: ${targetObject}`,
      `Requirements: ${requirements}`,
      `Action Result: ${actionResult}`,
      `Inventory Updated: ${inventoryUpdated}`,
      `Target State Updated: ${targetStateUpdated}`
    ]);
  }

  logPuzzleCompleted({ puzzleId, requirements, conditionsPassed, worldStateUpdated, questUpdated }) {
    if (!this.enabled) return null;
    return this._push('PUZZLE_COMPLETED', [
      `Puzzle ID: ${puzzleId}`,
      `Requirements: ${requirements}`,
      `Conditions Passed: ${conditionsPassed}`,
      `World State Updated: ${worldStateUpdated}`,
      `Quest Updated: ${questUpdated}`
    ]);
  }

  logFailure(code, details) {
    if (!this.enabled) return null;
    return this._push(code, Array.isArray(details) ? details : [String(details)]);
  }

  getEntries() {
    return [...this.entries];
  }

  clear() {
    this.entries = [];
  }
}
