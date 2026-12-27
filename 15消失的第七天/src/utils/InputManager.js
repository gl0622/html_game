/**
 * 輸入管理器：負責將滑鼠螢幕座標對應至 1600×900 邏輯畫布，並派發快捷鍵事件。
 */

export class InputManager {
  constructor(canvas, logicalWidth = 1600, logicalHeight = 900) {
    this.canvas = canvas;
    this.logicalWidth = logicalWidth;
    this.logicalHeight = logicalHeight;
    this.pointer = { x: -1, y: -1, inside: false };

    this.onMoveCallback = null;
    this.onClickCallback = null;
    this.onRightClickCallback = null;
    this.onKeyCallback = null;

    this._bind();
  }

  _toLogical(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) {
      return { x: -1, y: -1 };
    }
    const scaleX = this.logicalWidth / rect.width;
    const scaleY = this.logicalHeight / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  }

  _bind() {
    this.canvas.addEventListener('mousemove', (ev) => {
      const pos = this._toLogical(ev.clientX, ev.clientY);
      this.pointer.x = pos.x;
      this.pointer.y = pos.y;
      this.pointer.inside = true;
      if (this.onMoveCallback) this.onMoveCallback(pos);
    });

    this.canvas.addEventListener('mouseleave', () => {
      this.pointer.inside = false;
      this.pointer.x = -1;
      this.pointer.y = -1;
      if (this.onMoveCallback) this.onMoveCallback({ x: -1, y: -1 });
    });

    this.canvas.addEventListener('click', (ev) => {
      const pos = this._toLogical(ev.clientX, ev.clientY);
      if (this.onClickCallback) this.onClickCallback(pos);
    });

    this.canvas.addEventListener('contextmenu', (ev) => {
      ev.preventDefault();
      if (this.onRightClickCallback) this.onRightClickCallback();
    });

    document.addEventListener('keydown', (ev) => {
      if (this.onKeyCallback) this.onKeyCallback(ev);
    });
  }

  onMove(cb) {
    this.onMoveCallback = cb;
  }

  onClick(cb) {
    this.onClickCallback = cb;
  }

  onRightClick(cb) {
    this.onRightClickCallback = cb;
  }

  onKey(cb) {
    this.onKeyCallback = cb;
  }
}
