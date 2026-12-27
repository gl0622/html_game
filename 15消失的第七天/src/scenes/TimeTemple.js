/**
 * 場景 9：《時間核心神殿》專屬場景渲染與動態特效
 * - 雙層旋轉青銅與青金能量光環
 * - 紫色與青色時空裂縫電光脈動
 * - 齒輪組解鎖後中央金色時空光門開啟
 */

import { SceneBase } from './SceneBase.js';
import { getSceneDefinition } from '../data/scenes.js';

export class TimeTemple extends SceneBase {
  constructor(deps) {
    super(getSceneDefinition('time_temple'), deps);
    this.sparks = this._initSparks(48);
  }

  _initSparks(count) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: Math.random() * 1600,
        y: Math.random() * 880,
        vy: -(16 + Math.random() * 32),
        vx: (Math.random() - 0.5) * 20,
        r: 1.5 + Math.random() * 2.5,
        gold: Math.random() > 0.45
      });
    }
    return arr;
  }

  update(dt) {
    super.update(dt);
    for (const s of this.sparks) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.y < -15) {
        s.y = 895;
        s.x = Math.random() * 1600;
      }
    }
  }

  renderCustomEffects(ctx) {
    const ringState = this.gameState.getObjectState('seven_day_ring');
    const slotsState = this.gameState.getObjectState('memory_crystal_slots');
    const gearState = this.gameState.getObjectState('giant_gears');

    ctx.save();
    // 1. 七日機械環啟動後的旋轉能量圈
    if (ringState?.solved) {
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.55)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(800, 440, 175, this.time * 0.9, this.time * 0.9 + Math.PI * 1.45);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(245, 158, 11, 0.5)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(800, 440, 210, -this.time * 0.65, -this.time * 0.65 + Math.PI * 1.25);
      ctx.stroke();
    }

    // 2. 記憶水晶底座槽共振金柱
    if (slotsState?.solved) {
      const p = 0.5 + 0.35 * Math.sin(this.time * 3.1);
      const g = ctx.createRadialGradient(545, 800, 8, 545, 800, 95);
      g.addColorStop(0, `rgba(253, 230, 138, ${p.toFixed(2)})`);
      g.addColorStop(1, 'rgba(253, 230, 138, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(545, 800, 95, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. 巨型齒輪組解鎖後的中央金色時空光門
    if (gearState?.solved) {
      const pulse = 0.68 + 0.28 * Math.sin(this.time * 3.2);
      const doorGrad = ctx.createRadialGradient(800, 435, 14, 800, 435, 150);
      doorGrad.addColorStop(0, `rgba(253, 230, 138, ${(0.65 * pulse).toFixed(2)})`);
      doorGrad.addColorStop(0.55, `rgba(6, 182, 212, ${(0.35 * pulse).toFixed(2)})`);
      doorGrad.addColorStop(1, 'rgba(6, 182, 212, 0)');
      ctx.fillStyle = doorGrad;
      ctx.beginPath();
      ctx.arc(800, 435, 150, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = 'bold 16px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
      ctx.fillStyle = 'rgba(18, 14, 34, 0.92)';
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 2;
      this._roundRect(ctx, 682, 348, 236, 36, 18);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fde68a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✦ 踏入：第七天（最終真相） ➔', 800, 367);
    }

    // 4. 上昇金色與青色時空粒子
    for (const s of this.sparks) {
      ctx.fillStyle = s.gold ? 'rgba(251, 191, 36, 0.45)' : 'rgba(34, 211, 238, 0.45)';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
