/**
 * 道具實體包裝器
 */

export class Item {
  constructor(definition, stateEntry) {
    this.def = definition;
    this.state = stateEntry;
  }

  get isAvailable() {
    return Boolean(this.state?.collected && !this.state?.consumed && this.state?.quantity > 0);
  }
}
