/**
 * 可互動物件實體封裝（從 Data 定義與 GameState 即時計算互動狀態與動態描述）
 */

export class InteractiveObject {
  constructor(definition, gameState) {
    this.def = definition;
    this.gameState = gameState;
  }

  get objectId() {
    return this.def.objectId;
  }

  get hotspot() {
    return this.def.hotspot;
  }

  getState() {
    return this.gameState.getObjectState(this.def.objectId);
  }

  getActionHint(selectedItemId) {
    const st = this.getState();
    return this.def.getActionHint ? this.def.getActionHint(st, selectedItemId) : `調查 ${this.def.name}`;
  }

  getDescription() {
    const st = this.getState();
    return this.def.getDescription(st, this.gameState.getRaw());
  }
}
