/**
 * 解謎實體包裝器
 */

export class Puzzle {
  constructor(definition, stateEntry) {
    this.def = definition;
    this.state = stateEntry;
  }

  get isCompleted() {
    return Boolean(this.state?.completed);
  }
}
