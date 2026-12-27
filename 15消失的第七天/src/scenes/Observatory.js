/**
 * 場景 8：《沙漠中的失落天文台》專屬場景渲染與動態特效
 * - 閃爍星夜與星盤藍光圓環
 * - 完成望遠鏡謎題後自望遠鏡與右側拱門透出星河光柱
 */

import { SceneBase } from './SceneBase.js';
import { getSceneDefinition } from '../data/scenes.js';

export class Observatory extends SceneBase {
  constructor(deps) {
    super(getSceneDefinition('observatory'), deps);
    this.stars = this._initStars(60);
  }

  _initStars(count) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: Math.random() * 1600,
        y: Math.random() * 440,
        r: 1 + Math.random() * 2,
        phase: Math.random() * Math.PI * 2
      });
    }
    return arr;
  }

  renderCustomEffects(ctx) {
    const astrolabeState = this.gameState.getObjectState('star_astrolabe');
    const telescopeState = this.gameState.getObjectState('giant_telescope');

    ctx.save();
    // 1. 閃爍星點
    for (const s of this.stars) {
      const a = 0.25 + 0.55 * Math.abs(Math.sin(this.time * 1.8 + s.phase));
      ctx.fillStyle = `rgba(186, 230, 253, ${a.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. 星盤共鳴藍金圓環
    if (astrolabeState?.solved) {
      const p = 0.5 + 0.3 * Math.sin(this.time * 2.8);
      const grad = ctx.createRadialGradient(398, 592, 10, 398, 592, 175);
      grad.addColorStop(0, `rgba(56, 189, 248, ${(0.42 * p).toFixed(2)})`);
      grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(398, 592, 175, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. 望遠鏡鎖定第七星後通往時間核心神殿的星河光柱
    if (telescopeState?.solved) {
      const pulse = 0.65 + 0.3 * Math.sin(this.time * 3);
      ctx.strokeStyle = `rgba(103, 232, 249, ${(0.55 * pulse).toFixed(2)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(1045, 290);
      ctx.lineTo(1332, 110);
      ctx.stroke();

      const portalGrad = ctx.createRadialGradient(1332, 470, 10, 1332, 470, 135);
      portalGrad.addColorStop(0, `rgba(56, 189, 248, ${(0.52 * pulse).toFixed(2)})`);
      portalGrad.addColorStop(0.6, `rgba(253, 230, 138, ${(0.25 * pulse).toFixed(2)})`);
      portalGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = portalGrad;
      ctx.beginPath();
      ctx.arc(1332, 470, 135, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = 'bold 15px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
      ctx.fillStyle = 'rgba(12, 18, 36, 0.92)';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      this._roundRect(ctx, 1218, 348, 228, 34, 17);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#bae6fd';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✦ 星河光路：時間核心神殿 ➔', 1332, 366);
    }
    ctx.restore();
  }
}
