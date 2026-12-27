/**
 * 場景 10：《第七天 — 消失的真相》專屬場景渲染與動態特效
 * - 逆重力向上飛升的金色時間沙粒
 * - 古代領袖 阿蒙（char_amon_idle）正式現身站立於廣場右側
 * - 繞著高空七日沙漏閃耀的 7 顆記憶碎片星芒（依記憶收集狀態即時點亮）
 */

import { SceneBase } from './SceneBase.js';
import { getSceneDefinition } from '../data/scenes.js';

export class FinalDay extends SceneBase {
  constructor(deps) {
    super(getSceneDefinition('final_day'), deps);
    this.antiGravitySand = this._initSand(64);
  }

  _initSand(count) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: Math.random() * 1600,
        y: Math.random() * 900,
        vy: -(34 + Math.random() * 68),
        vx: (Math.random() - 0.5) * 18,
        r: 1.6 + Math.random() * 2.8,
        alpha: 0.35 + Math.random() * 0.5
      });
    }
    return arr;
  }

  update(dt) {
    super.update(dt);
    for (const g of this.antiGravitySand) {
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      if (g.y < -20) {
        g.y = 915;
        g.x = Math.random() * 1600;
      }
    }
  }

  renderCustomEffects(ctx) {
    const raw = this.gameState.getRaw();
    const coreState = this.gameState.getObjectState('time_core_device');

    ctx.save();
    // 1. 高空時間核心旋轉光環與 7 顆記憶水晶軌道星芒
    const pulse = 0.65 + 0.3 * Math.sin(this.time * 2.5);
    const coreGlow = ctx.createRadialGradient(816, 170, 12, 816, 170, 170);
    coreGlow.addColorStop(0, `rgba(253, 230, 138, ${(0.48 * pulse).toFixed(2)})`);
    coreGlow.addColorStop(0.65, `rgba(6, 182, 212, ${(0.24 * pulse).toFixed(2)})`);
    coreGlow.addColorStop(1, 'rgba(6, 182, 212, 0)');
    ctx.fillStyle = coreGlow;
    ctx.beginPath();
    ctx.arc(816, 170, 170, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 1; i <= 7; i++) {
      const memUnlocked = Boolean(raw.memories?.[`memory_${i}`]);
      const angle = ((i - 1) * (Math.PI * 2)) / 7 + this.time * 0.45;
      const ox = 816 + Math.cos(angle) * 124;
      const oy = 170 + Math.sin(angle) * 76;

      ctx.fillStyle = memUnlocked ? '#fde68a' : 'rgba(148, 163, 184, 0.38)';
      ctx.strokeStyle = memUnlocked ? '#22d3ee' : 'rgba(148, 163, 184, 0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ox, oy, memUnlocked ? 8 : 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    if (coreState?.resolved) {
      ctx.font = 'bold 14px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
      ctx.fillStyle = 'rgba(14, 18, 30, 0.88)';
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 2;
      this._roundRect(ctx, 706, 265, 220, 32, 16);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fde68a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✦ 已完成時間核心抉擇', 816, 282);
    }

    // 2. 古代領袖 阿蒙（正式實身現身於噴泉右側廣場）
    const amon = this.assetLoader.get('char_amon_idle');
    const breath = 1 + 0.015 * Math.sin(this.time * 2.2);
    const aw = 140;
    const ah = 224 * breath;
    const ax = 1085;
    const ay = 750 - ah;

    ctx.fillStyle = 'rgba(30, 18, 8, 0.38)';
    ctx.beginPath();
    ctx.ellipse(ax + aw * 0.45, ay + ah * 0.895, 46, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    if (this.hoveredObjectId === 'npc_amon_final') {
      ctx.shadowColor = '#fde68a';
      ctx.shadowBlur = 18;
    }
    if (amon) ctx.drawImage(amon, ax, ay, aw, ah);
    ctx.shadowBlur = 0;

    // 3. 逆重力上升的金色細沙粒
    for (const g of this.antiGravitySand) {
      ctx.fillStyle = `rgba(253, 230, 138, ${g.alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
