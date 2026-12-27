/**
 * 場景 3：《七日旅館》專屬場景渲染與動態特效
 * - 牆上老掛鐘修復後呈現左右擺動的黃銅鐘擺與青金微光
 * - 完成登記簿謎題後於走廊顯現阿蒙的半透明時間殘影（globalAlpha ≈ 0.62）
 * - 解開客房共鳴機關後繪製地下隱藏市場發光地窖階梯入口
 * - 溫暖燭火浮塵粒子
 */

import { SceneBase } from './SceneBase.js';
import { getSceneDefinition } from '../data/scenes.js';

export class SevenDayInn extends SceneBase {
  constructor(deps) {
    super(getSceneDefinition('seven_day_inn'), deps);
    this.embers = this._initEmbers(42);
  }

  _initEmbers(count) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: Math.random() * 1600,
        y: Math.random() * 880,
        vy: -(12 + Math.random() * 22),
        vx: (Math.random() - 0.5) * 14,
        r: 1.5 + Math.random() * 2.4,
        alpha: 0.25 + Math.random() * 0.45
      });
    }
    return arr;
  }

  update(dt) {
    super.update(dt);
    for (const e of this.embers) {
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      if (e.y < -20) {
        e.y = 900;
        e.x = Math.random() * 1600;
      }
    }
  }

  renderCustomEffects(ctx) {
    const clockState = this.gameState.getObjectState('wall_clock');
    const amonState = this.gameState.getObjectState('npc_amon_echo');
    const undergroundState = this.gameState.getObjectState('exit_inn_to_underground');

    // 1. 若老掛鐘已修復，繪製持續擺動的黃銅鐘擺與暖金光暈
    if (clockState?.repaired) {
      this._renderWorkingClockPendulum(ctx);
    }

    // 2. 若旅客登記簿解開，繪製阿蒙的半透明時間殘影
    if (amonState?.revealed) {
      this._renderAmonEcho(ctx);
    } else {
      // 未顯現前走廊中央淡淡的時空波動提示
      const shimmer = 0.22 + 0.16 * Math.sin(this.time * 2.4);
      ctx.save();
      ctx.strokeStyle = `rgba(103, 232, 249, ${shimmer.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(785, 535, 32, 72, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 3. 若地下隱藏通道已打開，在地窖入口顯示深藍與金光石門通道
    if (undergroundState?.unlocked) {
      this._renderUndergroundPortal(ctx);
    }

    // 4. 旅館大廳溫暖燭光微塵
    ctx.save();
    for (const e of this.embers) {
      ctx.fillStyle = `rgba(253, 214, 138, ${e.alpha})`;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _renderWorkingClockPendulum(ctx) {
    const swing = Math.sin(this.time * 3.6) * 0.34;
    const pivotX = 677;
    const pivotY = 345;
    const len = 54;

    ctx.save();
    const glow = ctx.createRadialGradient(677, 315, 8, 677, 315, 82);
    glow.addColorStop(0, 'rgba(253, 230, 138, 0.32)');
    glow.addColorStop(1, 'rgba(253, 230, 138, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(677, 315, 82, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(pivotX, pivotY);
    ctx.rotate(swing);
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, len);
    ctx.stroke();

    ctx.fillStyle = '#e8a838';
    ctx.strokeStyle = '#2e1d0f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, len, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _renderAmonEcho(ctx) {
    const sprite = this.assetLoader.get('char_amon_idle');
    const alpha = 0.56 + 0.08 * Math.sin(this.time * 2.1);
    const bob = Math.sin(this.time * 1.8) * 5;
    const w = 136;
    const h = 204;
    const x = 716;
    const y = 415 + bob;

    ctx.save();
    ctx.globalAlpha = alpha;
    const aura = ctx.createRadialGradient(x + w / 2, y + h / 2, 10, x + w / 2, y + h / 2, 118);
    aura.addColorStop(0, 'rgba(34, 211, 238, 0.4)');
    aura.addColorStop(1, 'rgba(34, 211, 238, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2, 118, 0, Math.PI * 2);
    ctx.fill();

    if (this.hoveredObjectId === 'npc_amon_echo') {
      ctx.shadowColor = '#67e8f9';
      ctx.shadowBlur = 18;
    }

    if (sprite) {
      ctx.drawImage(sprite, x, y, w, h);
    }
    ctx.restore();
  }

  _renderUndergroundPortal(ctx) {
    const pulse = 0.65 + 0.3 * Math.sin(this.time * 3.1);
    ctx.save();
    const glow = ctx.createRadialGradient(952, 575, 10, 952, 575, 105);
    glow.addColorStop(0, `rgba(6, 182, 212, ${(0.45 * pulse).toFixed(2)})`);
    glow.addColorStop(0.65, `rgba(139, 92, 246, ${(0.25 * pulse).toFixed(2)})`);
    glow.addColorStop(1, 'rgba(6, 182, 212, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(952, 575, 105, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = 'bold 16px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
    ctx.fillStyle = 'rgba(13, 18, 34, 0.9)';
    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = 2;
    this._roundRect(ctx, 845, 505, 215, 36, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#a5f3fc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✦ 地下市場秘密階梯 ➔', 952, 524);
    ctx.restore();
  }
}
