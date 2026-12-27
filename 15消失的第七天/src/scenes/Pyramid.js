/**
 * 場景 6：《沙漠金字塔》專屬場景渲染與動態特效
 * - 天井斜射光束與沙金塵埃
 * - 太陽盤解鎖後的金色聚光折射線
 * - 動物雕像全部喚醒後正後方高台密門發光開啟
 */

import { SceneBase } from './SceneBase.js';
import { getSceneDefinition } from '../data/scenes.js';

export class Pyramid extends SceneBase {
  constructor(deps) {
    super(getSceneDefinition('pyramid'), deps);
    this.motes = this._initMotes(36);
  }

  _initMotes(count) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: 520 + Math.random() * 560,
        y: Math.random() * 780,
        vy: -12 + Math.random() * 24,
        vx: (Math.random() - 0.5) * 14,
        r: 1.5 + Math.random() * 2.2
      });
    }
    return arr;
  }

  update(dt) {
    super.update(dt);
    for (const m of this.motes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.y < 80) m.y = 760;
      if (m.y > 770) m.y = 90;
    }
  }

  renderCustomEffects(ctx) {
    const sunState = this.gameState.getObjectState('sun_disc_altar');
    const pillarState = this.gameState.getObjectState('rotating_pillars');
    const statueState = this.gameState.getObjectState('animal_statues');

    ctx.save();
    // 1. 太陽盤聚光折射金色光線
    if (sunState?.solved) {
      const p = 0.65 + 0.3 * Math.sin(this.time * 3.2);
      ctx.strokeStyle = `rgba(253, 230, 138, ${p.toFixed(2)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(800, 75);
      ctx.lineTo(800, 515);
      ctx.lineTo(435, 395);
      ctx.moveTo(800, 515);
      ctx.lineTo(1185, 395);
      ctx.stroke();

      const discGrad = ctx.createRadialGradient(800, 515, 8, 800, 515, 115);
      discGrad.addColorStop(0, 'rgba(253, 230, 138, 0.5)');
      discGrad.addColorStop(1, 'rgba(253, 230, 138, 0)');
      ctx.fillStyle = discGrad;
      ctx.beginPath();
      ctx.arc(800, 515, 115, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. 旋轉石柱對齊後的符文光圈
    if (pillarState?.aligned) {
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
      ctx.lineWidth = 3;
      ctx.strokeRect(388, 220, 94, 290);
    }

    // 3. 四座動物雕像解鎖後正後方聖殿密門光輝
    if (statueState?.solved) {
      const pulse = 0.6 + 0.35 * Math.sin(this.time * 2.8);
      const gateGrad = ctx.createRadialGradient(808, 345, 8, 808, 345, 115);
      gateGrad.addColorStop(0, `rgba(251, 191, 36, ${(0.52 * pulse).toFixed(2)})`);
      gateGrad.addColorStop(0.65, `rgba(34, 211, 238, ${(0.25 * pulse).toFixed(2)})`);
      gateGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = gateGrad;
      ctx.beginPath();
      ctx.arc(808, 345, 115, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = 'bold 15px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
      ctx.fillStyle = 'rgba(20, 12, 8, 0.9)';
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 2;
      this._roundRect(ctx, 695, 222, 225, 34, 17);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fde68a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✦ 聖殿密門：通往天文台 ➔', 808, 240);
    }

    // 4. 金色光塵微粒
    for (const m of this.motes) {
      ctx.fillStyle = 'rgba(253, 230, 138, 0.44)';
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
