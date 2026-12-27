/**
 * 場景基礎類別：負責滿版背景繪製、時間循環濾鏡、物件精靈貼圖、Hover 提示標籤與道具飛行動畫
 */

import { DAILY_EVENTS } from '../data/storyEvents.js';
import { OBJECTS } from '../data/objects.js';
import { ITEMS } from '../data/items.js';
import { findTopHitObject } from '../utils/CollisionHelper.js';

export class SceneBase {
  constructor(sceneDef, { gameState, assetLoader }) {
    this.sceneDef = sceneDef;
    this.gameState = gameState;
    this.assetLoader = assetLoader;
    this.hoveredObjectId = null;
    this.time = 0;
    this.flyingItems = [];
  }

  getInteractiveDefs() {
    return (this.sceneDef.objectIds || []).map((id) => OBJECTS[id]).filter(Boolean);
  }

  updateHover(pointer) {
    if (!pointer || pointer.x < 0 || pointer.y < 0) {
      this.hoveredObjectId = null;
      return null;
    }
    const hit = findTopHitObject(pointer.x, pointer.y, this.getInteractiveDefs());
    this.hoveredObjectId = hit ? hit.objectId : null;
    return hit;
  }

  spawnFlyItem(itemId, fromRect) {
    const img = this.assetLoader.get(`item_${itemId}`);
    if (!fromRect) return;
    this.flyingItems.push({
      itemId,
      img,
      startX: fromRect.x + fromRect.w / 2,
      startY: fromRect.y + fromRect.h / 2,
      endX: 800,
      endY: 855,
      progress: 0
    });
  }

  update(dt) {
    this.time += dt;
    for (let i = this.flyingItems.length - 1; i >= 0; i--) {
      this.flyingItems[i].progress += dt * 1.45;
      if (this.flyingItems[i].progress >= 1) {
        this.flyingItems.splice(i, 1);
      }
    }
  }

  render(ctx) {
    const W = ctx.canvas.width;
    const H = ctx.canvas.height;

    // 1. 滿版繪製正式 PixelLab 背景圖
    const bg = this.assetLoader.get(this.sceneDef.backgroundKey);
    if (bg) {
      ctx.drawImage(bg, 0, 0, W, H);
    } else {
      ctx.fillStyle = '#3a2614';
      ctx.fillRect(0, 0, W, H);
    }

    // 2. 套用七日時間循環色調遮罩
    const day = this.gameState.getRaw().currentDay || 1;
    const dayEvent = DAILY_EVENTS[day];
    if (dayEvent?.tint) {
      ctx.fillStyle = dayEvent.tint;
      ctx.fillRect(0, 0, W, H);
    }

    // 3. 繪製帶專屬透明精靈圖的互動物件（如商隊行李箱）
    for (const def of this.getInteractiveDefs()) {
      if (def.spriteOverlay) {
        const sprite = this.assetLoader.get(def.spriteOverlay.key);
        if (sprite) {
          const objState = this.gameState.getObjectState(def.objectId);
          const isHovered = this.hoveredObjectId === def.objectId;
          ctx.save();
          if (isHovered) {
            ctx.shadowColor = '#fde68a';
            ctx.shadowBlur = 18;
          } else if (objState?.emptied) {
            ctx.globalAlpha = 0.85;
          }
          ctx.drawImage(
            sprite,
            def.spriteOverlay.x,
            def.spriteOverlay.y,
            def.spriteOverlay.w,
            def.spriteOverlay.h
          );
          ctx.restore();
        }
      }
    }

    // 4. 子類別自訂場景特效與動態元素
    this.renderCustomEffects(ctx);

    // 5. Hover 熱區柔光反饋與互動提示標籤
    if (this.hoveredObjectId) {
      this._renderHoverOverlay(ctx, OBJECTS[this.hoveredObjectId]);
    }

    // 6. 拾取道具飛入底部背包動畫
    this._renderFlyingItems(ctx);
  }

  renderCustomEffects() {}

  _renderHoverOverlay(ctx, def) {
    if (!def) return;
    const { x, y, w, h } = def.hotspot;
    const objState = this.gameState.getObjectState(def.objectId);
    const selectedItemId = this.gameState.getRaw().selectedItemId;
    const hint = def.getActionHint ? def.getActionHint(objState, selectedItemId) : def.name;

    ctx.save();
    // 虛線柔光選框
    ctx.strokeStyle = def.isExit && objState?.unlocked
      ? 'rgba(6, 182, 212, 0.92)'
      : 'rgba(253, 230, 138, 0.88)';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 6]);
    ctx.lineDashOffset = -this.time * 28;
    ctx.strokeRect(x, y, w, h);

    ctx.fillStyle = def.isExit && objState?.unlocked
      ? 'rgba(6, 182, 212, 0.12)'
      : 'rgba(253, 230, 138, 0.09)';
    ctx.fillRect(x, y, w, h);

    // 互動懸浮提示銘牌
    ctx.setLineDash([]);
    ctx.font = 'bold 20px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
    const textWidth = ctx.measureText(hint).width;
    const padX = 18;
    const boxW = Math.max(180, textWidth + padX * 2);
    const boxH = 44;
    const boxX = Math.max(18, Math.min(ctx.canvas.width - boxW - 18, x + w / 2 - boxW / 2));
    const boxY = Math.max(18, y - boxH - 12);

    ctx.fillStyle = 'rgba(14, 18, 30, 0.88)';
    ctx.strokeStyle = 'rgba(232, 168, 56, 0.85)';
    ctx.lineWidth = 2;
    this._roundRect(ctx, boxX, boxY, boxW, boxH, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fde68a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(hint, boxX + boxW / 2, boxY + boxH / 2 + 1);
    ctx.restore();
  }

  _renderFlyingItems(ctx) {
    for (const item of this.flyingItems) {
      const t = item.progress;
      const ease = 1 - Math.pow(1 - t, 3);
      const cx = item.startX + (item.endX - item.startX) * ease;
      const cy = item.startY + (item.endY - item.startY) * ease - Math.sin(t * Math.PI) * 140;
      const size = 64 * (1 - ease * 0.25);

      ctx.save();
      ctx.globalAlpha = 1 - Math.max(0, (t - 0.75) * 4);
      ctx.shadowColor = '#fde68a';
      ctx.shadowBlur = 18;
      if (item.img) {
        ctx.drawImage(item.img, cx - size / 2, cy - size / 2, size, size);
      } else {
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(cx, cy, 18, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  _roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
}
