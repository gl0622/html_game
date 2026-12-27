/**
 * 場景 7：《失落的地下圖書館》專屬場景渲染與動態特效
 * - 繪製站立於秘密檔案桌左側的圖書館管理員 米拉（自然呼吸動態）
 * - 發光古代符文牆脈動光輝
 * - 歷史卷軸重組後開啟中央星象秘密拱門光芒
 * - 飄浮金藍魔塵粒子
 */

import { SceneBase } from './SceneBase.js';
import { getSceneDefinition } from '../data/scenes.js';

export class AncientLibrary extends SceneBase {
  constructor(deps) {
    super(getSceneDefinition('ancient_library'), deps);
    this.motes = this._initMotes(52);
  }

  _initMotes(count) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: Math.random() * 1600,
        y: Math.random() * 880,
        vy: -(8 + Math.random() * 16),
        vx: (Math.random() - 0.5) * 14,
        r: 1.4 + Math.random() * 2.2,
        cyan: Math.random() > 0.45
      });
    }
    return arr;
  }

  update(dt) {
    super.update(dt);
    for (const m of this.motes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.y < -15) {
        m.y = 895;
        m.x = Math.random() * 1600;
      }
    }
  }

  renderCustomEffects(ctx) {
    const wallState = this.gameState.getObjectState('glowing_rune_wall');
    const deskState = this.gameState.getObjectState('secret_archive_desk');

    ctx.save();
    // 1. 檔案桌顯影座標後的幽藍微光
    if (deskState?.solved) {
      const p = 0.4 + 0.25 * Math.sin(this.time * 2.5);
      const grad = ctx.createRadialGradient(950, 730, 10, 950, 730, 160);
      grad.addColorStop(0, `rgba(76, 201, 240, ${p.toFixed(2)})`);
      grad.addColorStop(1, 'rgba(76, 201, 240, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(950, 730, 160, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. 符文牆解鎖後中央星象秘密門開啟光柱
    if (wallState?.solved) {
      const pulse = 0.65 + 0.3 * Math.sin(this.time * 3);
      const portalGrad = ctx.createRadialGradient(1150, 340, 8, 1150, 340, 130);
      portalGrad.addColorStop(0, `rgba(76, 201, 240, ${(0.55 * pulse).toFixed(2)})`);
      portalGrad.addColorStop(0.65, `rgba(253, 230, 138, ${(0.25 * pulse).toFixed(2)})`);
      portalGrad.addColorStop(1, 'rgba(76, 201, 240, 0)');
      ctx.fillStyle = portalGrad;
      ctx.beginPath();
      ctx.arc(1150, 340, 130, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = 'bold 15px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
      ctx.fillStyle = 'rgba(13, 20, 42, 0.92)';
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 2;
      this._roundRect(ctx, 1040, 226, 220, 34, 17);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#a5f3fc';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✦ 星象密門：通往天文台 ➔', 1150, 244);
    }

    // 3. 圖書館管理員 米拉（站立於檔案桌左側石板地）
    const mira = this.assetLoader.get('char_mira_idle');
    const breath = 1 + 0.015 * Math.sin(this.time * 2.1);
    const mw = 124;
    const mh = 196 * breath;
    const mx = 546;
    const my = 868 - mh;

    ctx.fillStyle = 'rgba(10, 14, 30, 0.42)';
    ctx.beginPath();
    ctx.ellipse(mx + mw * 0.44, my + mh * 0.905, 38, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    if (this.hoveredObjectId === 'npc_mira') {
      ctx.shadowColor = '#67e8f9';
      ctx.shadowBlur = 16;
    }
    if (mira) ctx.drawImage(mira, mx, my, mw, mh);
    ctx.shadowBlur = 0;

    // 4. 金藍微光魔塵
    for (const m of this.motes) {
      ctx.fillStyle = m.cyan ? 'rgba(76, 201, 240, 0.48)' : 'rgba(253, 230, 138, 0.44)';
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
