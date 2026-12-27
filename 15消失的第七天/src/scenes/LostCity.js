/**
 * 場景 2：《失落的沙漠城市》專屬場景渲染與動態特效
 * - 繪製神秘商人哈桑立繪（呼吸動畫與陰影）
 * - 廣場噴泉修復後呈現動態湧泉水柱、水波漣漪與飛濺水珠
 * - 市集微風塵埃粒子
 */

import { SceneBase } from './SceneBase.js';
import { getSceneDefinition } from '../data/scenes.js';

const FOUNTAIN_CENTER_X = 838;
const FOUNTAIN_SPOUT_Y = 534;
const FOUNTAIN_MID_BASIN = { cx: 838, cy: 582, rx: 72, ry: 12 };
const FOUNTAIN_POOL_INNER = { cx: 838, cy: 666, rx: 178, ry: 30 };

export class LostCity extends SceneBase {
  constructor(deps) {
    super(getSceneDefinition('lost_city'), deps);
    this.dustMotes = this._initDust(48);
    this.droplets = this._initDroplets(28);
  }

  _initDust(count) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: Math.random() * 1600,
        y: Math.random() * 880,
        vx: 16 + Math.random() * 28,
        vy: -8 + Math.random() * 16,
        r: 1.4 + Math.random() * 2.2,
        alpha: 0.2 + Math.random() * 0.38
      });
    }
    return arr;
  }

  _initDroplets(count) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push(this._newDroplet(true));
    }
    return arr;
  }

  _newDroplet(randomPhase = false) {
    return {
      x: FOUNTAIN_CENTER_X + (Math.random() - 0.5) * 26,
      y: randomPhase ? FOUNTAIN_SPOUT_Y - 12 + Math.random() * 130 : FOUNTAIN_SPOUT_Y,
      vx: (Math.random() - 0.5) * 105,
      vy: -(95 + Math.random() * 125),
      r: 1.8 + Math.random() * 2.2
    };
  }

  update(dt) {
    const safeDt = Number.isFinite(dt) && dt > 0 ? Math.min(dt, 0.1) : 0;
    super.update(safeDt);
    for (const d of this.dustMotes) {
      d.x += d.vx * safeDt;
      d.y += d.vy * safeDt;
      if (d.x > 1620) d.x = -15;
      if (d.y < -15) d.y = 890;
      if (d.y > 905) d.y = -10;
    }

    const fountainState = this.gameState.getObjectState('plaza_fountain');
    if (fountainState?.repaired) {
      for (let i = 0; i < this.droplets.length; i++) {
        const p = this.droplets[i];
        p.x += p.vx * safeDt;
        p.y += p.vy * safeDt;
        p.vy += 320 * safeDt;
        if (
          p.y > FOUNTAIN_POOL_INNER.cy + 16 ||
          Math.abs(p.x - FOUNTAIN_CENTER_X) > FOUNTAIN_POOL_INNER.rx - 12
        ) {
          this.droplets[i] = this._newDroplet(false);
        }
      }
    }
  }

  renderCustomEffects(ctx) {
    const fountainState = this.gameState.getObjectState('plaza_fountain');
    const stallState = this.gameState.getObjectState('merchant_stall');
    const calState = this.gameState.getObjectState('stone_calendar');

    // 1. 若噴泉已修復，繪製湧泉水柱、飛濺水珠與池面藍光
    if (fountainState?.repaired) {
      this._renderFountainWater(ctx);
    }

    // 2. 七日石製日曆解開後散發柔和松石光芒
    if (calState?.solved) {
      const pulse = 0.5 + 0.35 * Math.sin(this.time * 2.5);
      ctx.save();
      const grad = ctx.createRadialGradient(426, 456, 6, 426, 456, 64);
      grad.addColorStop(0, `rgba(34, 211, 238, ${(0.42 * pulse).toFixed(2)})`);
      grad.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(426, 456, 64, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3. 商人密碼箱未開啟前呈現微弱金光指引
    if (stallState && !stallState.solved) {
      const pulse = 0.25 + 0.3 * Math.sin(this.time * 3);
      ctx.save();
      ctx.strokeStyle = `rgba(253, 230, 138, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(140, 680, 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 4. 繪製神秘商人 哈桑（帶自然呼吸縮放與陰影）
    this._renderHassan(ctx);

    // 5. 飄散沙漠金塵粒子
    ctx.save();
    for (const d of this.dustMotes) {
      ctx.fillStyle = `rgba(253, 230, 138, ${d.alpha})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _renderFountainWater(ctx) {
    const pulse = 0.72 + 0.24 * Math.sin(this.time * 5);

    // (A) 底層大水池：嚴格裁切於石池內壁，並扣除池心中央支撐石柱免遮擋石雕
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(
      FOUNTAIN_POOL_INNER.cx,
      FOUNTAIN_POOL_INNER.cy,
      FOUNTAIN_POOL_INNER.rx,
      FOUNTAIN_POOL_INNER.ry,
      0,
      0,
      Math.PI * 2
    );
    ctx.moveTo(802, 626);
    ctx.lineTo(874, 626);
    ctx.lineTo(878, 659);
    ctx.lineTo(798, 659);
    ctx.closePath();
    ctx.clip('evenodd');

    const poolGrad = ctx.createRadialGradient(
      FOUNTAIN_POOL_INNER.cx,
      FOUNTAIN_POOL_INNER.cy,
      22,
      FOUNTAIN_POOL_INNER.cx,
      FOUNTAIN_POOL_INNER.cy,
      FOUNTAIN_POOL_INNER.rx
    );
    poolGrad.addColorStop(0, 'rgba(14, 116, 144, 0.90)');
    poolGrad.addColorStop(0.55, 'rgba(12, 74, 110, 0.92)');
    poolGrad.addColorStop(1, 'rgba(8, 47, 73, 0.95)');
    ctx.fillStyle = poolGrad;
    ctx.fillRect(655, 632, 366, 68);

    // 貼近池壁內側的深水暗影邊線
    ctx.strokeStyle = 'rgba(7, 38, 60, 0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(
      FOUNTAIN_POOL_INNER.cx,
      FOUNTAIN_POOL_INNER.cy,
      FOUNTAIN_POOL_INNER.rx - 2,
      FOUNTAIN_POOL_INNER.ry - 2,
      0,
      0,
      Math.PI * 2
    );
    ctx.stroke();

    // 池心擴散透視同心漣漪
    for (let r = 0; r < 3; r++) {
      const prog = (this.time * 0.42 + r / 3) % 1;
      const rx = 38 + prog * 130;
      const ry = rx * 0.165;
      const alpha = (1 - prog) * 0.46;
      ctx.strokeStyle = `rgba(186, 230, 253, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(FOUNTAIN_CENTER_X, FOUNTAIN_POOL_INNER.cy + 2, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 池內微動水面反光條
    for (let w = 0; w < 5; w++) {
      const phase = this.time * 2.4 + w * 1.3;
      const wx = FOUNTAIN_CENTER_X + Math.sin(phase) * 95 + (w - 2) * 18;
      const wy = FOUNTAIN_POOL_INNER.cy + Math.cos(phase * 0.8) * 12;
      const halfLen = 14 + (w % 2) * 8;
      ctx.strokeStyle = 'rgba(165, 243, 252, 0.42)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(wx - halfLen, wy);
      ctx.lineTo(wx + halfLen, wy);
      ctx.stroke();
    }
    ctx.restore();

    // (B) 中層石盆深青蓄水與兩側垂落細水簾
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(
      FOUNTAIN_MID_BASIN.cx,
      FOUNTAIN_MID_BASIN.cy,
      FOUNTAIN_MID_BASIN.rx,
      FOUNTAIN_MID_BASIN.ry,
      0,
      0,
      Math.PI * 2
    );
    ctx.clip();

    const midGrad = ctx.createRadialGradient(
      FOUNTAIN_MID_BASIN.cx,
      FOUNTAIN_MID_BASIN.cy,
      8,
      FOUNTAIN_MID_BASIN.cx,
      FOUNTAIN_MID_BASIN.cy,
      FOUNTAIN_MID_BASIN.rx
    );
    midGrad.addColorStop(0, 'rgba(14, 116, 144, 0.85)');
    midGrad.addColorStop(1, 'rgba(12, 74, 110, 0.88)');
    ctx.fillStyle = midGrad;
    ctx.fillRect(
      FOUNTAIN_MID_BASIN.cx - FOUNTAIN_MID_BASIN.rx - 2,
      FOUNTAIN_MID_BASIN.cy - FOUNTAIN_MID_BASIN.ry - 2,
      FOUNTAIN_MID_BASIN.rx * 2 + 4,
      FOUNTAIN_MID_BASIN.ry * 2 + 4
    );

    ctx.strokeStyle = 'rgba(186, 230, 253, 0.48)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(FOUNTAIN_MID_BASIN.cx - 26 + Math.sin(this.time * 3) * 6, FOUNTAIN_MID_BASIN.cy + 1);
    ctx.lineTo(FOUNTAIN_MID_BASIN.cx + 22 + Math.sin(this.time * 3) * 6, FOUNTAIN_MID_BASIN.cy + 1);
    ctx.stroke();
    ctx.restore();

    // 四股溢流落入下池的動態水簾
    ctx.save();
    const fallXs = [782, 806, 870, 894];
    ctx.lineCap = 'round';
    for (let i = 0; i < fallXs.length; i++) {
      const fx = fallXs[i];
      const sway = Math.sin(this.time * 6 + i * 1.4) * 2;
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.72)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(fx, 590);
      ctx.quadraticCurveTo(fx + sway, 626, fx, 664);
      ctx.stroke();

      ctx.fillStyle = 'rgba(224, 242, 254, 0.78)';
      ctx.beginPath();
      ctx.ellipse(fx, 664, 7 + Math.sin(this.time * 5 + i) * 2, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // (C) 頂端湧泉水柱與收斂於水池寬度內的飛濺水珠
    ctx.save();
    const spoutTopY = FOUNTAIN_SPOUT_Y - 48 - Math.sin(this.time * 8) * 6;
    ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(14, 116, 144, ${(pulse * 0.9).toFixed(2)})`;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(FOUNTAIN_CENTER_X, FOUNTAIN_SPOUT_Y + 4);
    ctx.lineTo(FOUNTAIN_CENTER_X, spoutTopY);
    ctx.stroke();

    ctx.strokeStyle = `rgba(224, 242, 254, ${pulse.toFixed(2)})`;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(FOUNTAIN_CENTER_X, FOUNTAIN_SPOUT_Y + 4);
    ctx.lineTo(FOUNTAIN_CENTER_X, spoutTopY - 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(224, 242, 254, 0.9)';
    for (const p of this.droplets) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _renderHassan(ctx) {
    const sprite = this.assetLoader.get('char_hassan_idle');
    const breath = 1 + 0.015 * Math.sin(this.time * 2.2);
    const w = 122;
    const h = 188 * breath;
    const x = 1086;
    const y = 716 - h;

    ctx.save();
    // 腳底陰影（依立繪底部透明留白補償，貼合鞋底）
    ctx.fillStyle = 'rgba(24, 14, 6, 0.35)';
    ctx.beginPath();
    ctx.ellipse(x + w * 0.46, y + h * 0.895, 40, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    if (this.hoveredObjectId === 'npc_hassan') {
      ctx.shadowColor = '#fde68a';
      ctx.shadowBlur = 16;
    }

    if (sprite) {
      ctx.drawImage(sprite, x, y, w, h);
    }
    ctx.restore();
  }
}
