/**
 * 場景 5：《被埋藏的地下市場》專屬場景渲染與動態特效
 * - 下方暗河運河、上游水道、小拱橋跌水、飛沫水花與火把水面暖金倒影波紋
 * - 火把搖曳暖光微粒、地下水道反光
 * - 繪製站立於左中暖光空地的神秘商人 哈桑
 * - 祭壇解鎖後右後方深處地下圖書館發光洞窟拱門
 */

import { SceneBase } from './SceneBase.js';
import { getSceneDefinition } from '../data/scenes.js';

// 對齊 assets/backgrounds/underground_market.png (688x384 -> 1600x900) 有水區域嚴格裁切多邊形
const UPSTREAM_CANAL_POLYGON = [
  [1258, 564],
  [1320, 570],
  [1302, 598],
  [1262, 632],
  [1208, 632],
  [1218, 594]
];

const LOWER_CANAL_POLYGON = [
  [1044, 758],
  [1128, 758],
  [1118, 782],
  [1096, 804],
  [1054, 820],
  [990, 834],
  [914, 844],
  [880, 856],
  [876, 898],
  [732, 898],
  [720, 842],
  [778, 808],
  [840, 782],
  [954, 788],
  [996, 768]
];

// 橋洞下方實際水簾與落水白沫區（Y=724..774，絕不侵入上方黑暗拱洞或右側石岸）
const BRIDGE_FALLS_POLYGON = [
  [1064, 724],
  [1144, 724],
  [1138, 748],
  [1130, 766],
  [1122, 774],
  [1046, 774],
  [1050, 754],
  [1062, 738]
];

const BRIDGE_FALLS_ZONE = {
  xMin: 1064,
  xMax: 1136,
  yTop: 724,
  yBottom: 766
};

const CANAL_RIPPLE_ANCHORS = [
  { cx: 1050, cy: 786, maxRx: 36 },
  { cx: 965, cy: 818, maxRx: 42 },
  { cx: 882, cy: 842, maxRx: 44 },
  { cx: 812, cy: 862, maxRx: 48 },
  { cx: 760, cy: 882, maxRx: 40 },
  { cx: 1086, cy: 766, maxRx: 32 }
];

function randRange(min, max) {
  return min + Math.random() * (max - min);
}

export class UndergroundMarket extends SceneBase {
  constructor(deps) {
    super(getSceneDefinition('underground_market'), deps);
    this.sparks = this._initSparks(38);
    this.upstreamStreaks = this._initUpstreamStreaks(8);
    this.canalStreaks = this._initCanalStreaks(28);
    this.bridgeDrops = this._initBridgeDrops(18);
    this.bridgeSplashes = this._initBridgeSplashes(16);
    this.canalRipples = this._initCanalRipples();
  }

  _initSparks(count) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: Math.random() * 1600,
        y: Math.random() * 880,
        vy: -(16 + Math.random() * 28),
        vx: (Math.random() - 0.5) * 18,
        r: 1.4 + Math.random() * 2.2
      });
    }
    return arr;
  }

  _initUpstreamStreaks(count) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push(this._createUpstreamStreak(true));
    }
    return arr;
  }

  _createUpstreamStreak(randomProgress = false) {
    return {
      x: randomProgress ? randRange(1216, 1312) : randRange(1264, 1318),
      y: randomProgress ? randRange(564, 628) : randRange(562, 584),
      len: randRange(14, 24),
      thickness: randRange(1.5, 2.4),
      vx: -randRange(26, 40),
      vy: randRange(14, 24),
      phase: randRange(0, Math.PI * 2),
      alpha: randRange(0.32, 0.58)
    };
  }

  _initCanalStreaks(count) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push(this._createCanalStreak(true));
    }
    return arr;
  }

  _createCanalStreak(randomProgress = false) {
    const fromBridge = Math.random() < 0.55;
    return {
      x: randomProgress
        ? randRange(730, 1118)
        : fromBridge
          ? randRange(1018, 1122)
          : randRange(925, 1075),
      y: randomProgress
        ? randRange(764, 888)
        : fromBridge
          ? randRange(758, 792)
          : randRange(778, 816),
      len: randRange(22, 46),
      thickness: randRange(1.8, 3.0),
      vx: -randRange(46, 74),
      vy: randRange(20, 34),
      phase: randRange(0, Math.PI * 2),
      alpha: randRange(0.3, 0.6)
    };
  }

  _initBridgeDrops(count) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: randRange(BRIDGE_FALLS_ZONE.xMin, BRIDGE_FALLS_ZONE.xMax),
        y: randRange(BRIDGE_FALLS_ZONE.yTop, BRIDGE_FALLS_ZONE.yBottom),
        len: randRange(8, 15),
        width: randRange(1.8, 2.8),
        speed: randRange(95, 145),
        driftX: -10,
        alpha: randRange(0.4, 0.78)
      });
    }
    return arr;
  }

  _initBridgeSplashes(count) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push(this._spawnBridgeSplash(true));
    }
    return arr;
  }

  _spawnBridgeSplash(randomLife = false) {
    const maxLife = randRange(0.32, 0.62);
    return {
      x: randRange(1054, 1126),
      y: randRange(756, 768),
      vx: -randRange(8, 22) + randRange(-6, 6),
      vy: -randRange(16, 38),
      r: randRange(1.5, 2.6),
      life: randomLife ? randRange(0, maxLife) : 0,
      maxLife
    };
  }

  _initCanalRipples() {
    return CANAL_RIPPLE_ANCHORS.map((anchor, idx) => ({
      anchorIdx: idx,
      cx: anchor.cx + randRange(-10, 10),
      cy: anchor.cy + randRange(-6, 6),
      maxRx: anchor.maxRx,
      progress: idx / CANAL_RIPPLE_ANCHORS.length,
      rate: randRange(0.28, 0.44)
    }));
  }

  update(dt) {
    const safeDt = Number.isFinite(dt) && dt > 0 ? Math.min(dt, 0.1) : 0;
    super.update(safeDt);

    for (const sp of this.sparks) {
      sp.x += sp.vx * safeDt;
      sp.y += sp.vy * safeDt;
      if (sp.y < -15) {
        sp.y = 890;
        sp.x = Math.random() * 1600;
      }
    }

    for (let i = 0; i < this.upstreamStreaks.length; i++) {
      const st = this.upstreamStreaks[i];
      st.x += st.vx * safeDt;
      st.y += st.vy * safeDt;
      if (st.y > 634 || st.x < 1200) {
        this.upstreamStreaks[i] = this._createUpstreamStreak(false);
      }
    }

    for (let i = 0; i < this.canalStreaks.length; i++) {
      const st = this.canalStreaks[i];
      st.x += st.vx * safeDt;
      st.y += (st.vy + Math.sin(this.time * 2.6 + st.phase) * 3.5) * safeDt;
      if (st.x < 716 || st.y > 896) {
        this.canalStreaks[i] = this._createCanalStreak(false);
      }
    }

    for (const drop of this.bridgeDrops) {
      drop.y += drop.speed * safeDt;
      drop.x += drop.driftX * safeDt;
      if (
        drop.y - drop.len > BRIDGE_FALLS_ZONE.yBottom ||
        drop.y > 780 ||
        drop.x < BRIDGE_FALLS_ZONE.xMin - 16
      ) {
        drop.x = randRange(BRIDGE_FALLS_ZONE.xMin, BRIDGE_FALLS_ZONE.xMax);
        drop.y = BRIDGE_FALLS_ZONE.yTop + randRange(0, 6);
      }
    }

    for (let i = 0; i < this.bridgeSplashes.length; i++) {
      const p = this.bridgeSplashes[i];
      p.life += safeDt;
      p.x += p.vx * safeDt;
      p.y += p.vy * safeDt;
      p.vy += 210 * safeDt;
      if (p.life >= p.maxLife || p.y < 738 || p.y > 774) {
        this.bridgeSplashes[i] = this._spawnBridgeSplash(false);
      }
    }

    for (const rp of this.canalRipples) {
      rp.progress += rp.rate * safeDt;
      rp.cx -= 14 * safeDt;
      rp.cy += 6 * safeDt;
      if (rp.progress >= 1) {
        const anchor = CANAL_RIPPLE_ANCHORS[rp.anchorIdx];
        rp.progress = 0;
        rp.cx = anchor.cx + randRange(-10, 10);
        rp.cy = anchor.cy + randRange(-6, 6);
      }
    }
  }

  _tracePolygon(ctx, points) {
    ctx.beginPath();
    points.forEach(([x, y], idx) => {
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
  }

  _renderUndergroundWater(ctx) {
    // (A) 祭壇後方延伸入小橋後方的上游暗河水道
    ctx.save();
    this._tracePolygon(ctx, UPSTREAM_CANAL_POLYGON);
    ctx.clip();

    const upGrad = ctx.createLinearGradient(1320, 560, 1210, 636);
    upGrad.addColorStop(0, 'rgba(56, 189, 248, 0.14)');
    upGrad.addColorStop(1, 'rgba(14, 116, 144, 0.22)');
    ctx.fillStyle = upGrad;
    ctx.fillRect(1198, 556, 134, 84);

    ctx.lineCap = 'round';
    for (let i = 0; i < this.upstreamStreaks.length; i++) {
      const st = this.upstreamStreaks[i];
      const dx = st.len * 0.45;
      const dy = st.len * 0.24;
      ctx.strokeStyle = i % 2 === 0 ? `rgba(125, 211, 252, ${st.alpha.toFixed(2)})` : `rgba(186, 230, 253, ${st.alpha.toFixed(2)})`;
      ctx.lineWidth = st.thickness;
      ctx.beginPath();
      ctx.moveTo(st.x + dx, st.y - dy);
      ctx.lineTo(st.x - dx, st.y + dy);
      ctx.stroke();
    }
    ctx.restore();

    // (B) 小拱橋下方往左下流動的前景主運河
    ctx.save();
    this._tracePolygon(ctx, LOWER_CANAL_POLYGON);
    ctx.clip();

    // 2 層沿運河由右上往左下飄移的深青湛藍水波折射光帶
    for (let b = 0; b < 2; b++) {
      const prog = (this.time * 0.22 + b * 0.5) % 1;
      const bx = 1110 - prog * 380;
      const by = 762 + prog * 130;
      const bandAlpha = 0.12 + 0.05 * Math.sin(this.time * 2.1 + b * 1.8);
      const bandGrad = ctx.createLinearGradient(bx + 120, by - 45, bx - 120, by + 45);
      bandGrad.addColorStop(0, 'rgba(14, 116, 144, 0)');
      bandGrad.addColorStop(0.5, `rgba(56, 189, 248, ${bandAlpha.toFixed(3)})`);
      bandGrad.addColorStop(1, 'rgba(14, 116, 144, 0)');
      ctx.fillStyle = bandGrad;
      ctx.beginPath();
      ctx.ellipse(bx, by, 140, 28, -0.36, 0, Math.PI * 2);
      ctx.fill();
    }

    // 運河擴散透視橢圓漣漪
    for (const rp of this.canalRipples) {
      const rx = 8 + rp.maxRx * rp.progress;
      const ry = rx * 0.28;
      const alpha = (1 - rp.progress) * 0.36;
      if (alpha <= 0.02) continue;
      ctx.strokeStyle = `rgba(186, 230, 253, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(rp.cx, rp.cy, rx, ry, -0.22, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 28 條沿運河斜向左下流動的像素水紋線段
    const colors = ['#38bdf8', '#7dd3fc', '#bae6fd'];
    ctx.lineCap = 'round';
    for (let i = 0; i < this.canalStreaks.length; i++) {
      const st = this.canalStreaks[i];
      const halfX = st.len * 0.44;
      const halfY = st.len * 0.2;
      const wave = Math.sin(this.time * 4.0 + st.phase) * 2.2;
      ctx.strokeStyle = colors[i % colors.length];
      ctx.globalAlpha = st.alpha;
      ctx.lineWidth = st.thickness;
      ctx.beginPath();
      ctx.moveTo(st.x + halfX, st.y - halfY);
      ctx.quadraticCurveTo(st.x, st.y + wave, st.x - halfX, st.y + halfY);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // 7 條火把暖金／橘黃倒影波紋（於原圖倒影處隨水波晃動與明暗閃爍）
    for (let g = 0; g < 7; g++) {
      const gy = 842 + g * 8;
      const swayX = Math.sin(this.time * 3.4 + g * 1.1) * 9;
      const gx = 824 - g * 4 + swayX;
      const halfW = 14 + ((g % 3) * 6 + Math.sin(this.time * 4.5 + g) * 4);
      const glowAlpha = 0.28 + 0.18 * Math.sin(this.time * 4.8 + g * 0.9);
      ctx.strokeStyle = g % 2 === 0
        ? `rgba(253, 224, 71, ${glowAlpha.toFixed(2)})`
        : `rgba(251, 146, 60, ${glowAlpha.toFixed(2)})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(gx - halfW, gy);
      ctx.lineTo(gx + halfW, gy - 3);
      ctx.stroke();
    }
    ctx.restore();

    // (C) 小拱橋下激流跌水簾與底部飛沫水花（嚴格裁切於實際水簾範圍內）
    ctx.save();
    this._tracePolygon(ctx, BRIDGE_FALLS_POLYGON);
    ctx.clip();
    ctx.lineCap = 'round';
    for (let i = 0; i < this.bridgeDrops.length; i++) {
      const drop = this.bridgeDrops[i];
      const topY = Math.max(BRIDGE_FALLS_ZONE.yTop, drop.y - drop.len);
      ctx.strokeStyle = i % 2 === 0
        ? `rgba(186, 230, 253, ${drop.alpha.toFixed(2)})`
        : `rgba(103, 232, 249, ${(drop.alpha * 0.85).toFixed(2)})`;
      ctx.lineWidth = drop.width;
      ctx.beginPath();
      ctx.moveTo(drop.x - drop.driftX * 0.12, topY);
      ctx.lineTo(drop.x, drop.y);
      ctx.stroke();
    }

    const foamPulse = 0.28 + 0.14 * Math.sin(this.time * 5.2);
    const foamGrad = ctx.createRadialGradient(1090, 762, 4, 1090, 762, 42);
    foamGrad.addColorStop(0, `rgba(224, 242, 254, ${foamPulse.toFixed(2)})`);
    foamGrad.addColorStop(1, 'rgba(125, 211, 252, 0)');
    ctx.fillStyle = foamGrad;
    ctx.beginPath();
    ctx.ellipse(1090, 762, 42, 10, -0.08, 0, Math.PI * 2);
    ctx.fill();

    for (const p of this.bridgeSplashes) {
      const t = p.life / p.maxLife;
      const alpha = Math.max(0, (1 - t) * 0.78);
      ctx.fillStyle = `rgba(224, 242, 254, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  renderCustomEffects(ctx) {
    const altarState = this.gameState.getObjectState('golden_altar');
    const scaleState = this.gameState.getObjectState('ancient_scale');

    // 1. 地底暗河運河與小拱橋水流動態
    this._renderUndergroundWater(ctx);

    ctx.save();
    // 2. 古代天秤平衡後的電紫水晶微光
    if (scaleState?.balanced) {
      const p = 0.45 + 0.3 * Math.sin(this.time * 3);
      const grad = ctx.createRadialGradient(505, 625, 6, 505, 625, 68);
      grad.addColorStop(0, `rgba(192, 132, 252, ${p.toFixed(2)})`);
      grad.addColorStop(1, 'rgba(192, 132, 252, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(505, 625, 68, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. 祭壇解鎖後高台金光與右側圖書館洞窟拱門開通指引
    if (altarState?.solved) {
      const pulse = 0.65 + 0.3 * Math.sin(this.time * 2.7);
      const altarGrad = ctx.createRadialGradient(1060, 405, 10, 1060, 405, 125);
      altarGrad.addColorStop(0, `rgba(253, 230, 138, ${(0.45 * pulse).toFixed(2)})`);
      altarGrad.addColorStop(1, 'rgba(253, 230, 138, 0)');
      ctx.fillStyle = altarGrad;
      ctx.beginPath();
      ctx.arc(1060, 405, 125, 0, Math.PI * 2);
      ctx.fill();

      const doorGrad = ctx.createRadialGradient(1302, 428, 8, 1302, 428, 110);
      doorGrad.addColorStop(0, `rgba(76, 201, 240, ${(0.5 * pulse).toFixed(2)})`);
      doorGrad.addColorStop(1, 'rgba(76, 201, 240, 0)');
      ctx.fillStyle = doorGrad;
      ctx.beginPath();
      ctx.arc(1302, 428, 110, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = 'bold 15px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
      ctx.fillStyle = 'rgba(13, 18, 36, 0.9)';
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 2;
      this._roundRect(ctx, 1185, 336, 235, 34, 17);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#a5f3fc';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✦ 前往：失落的地下圖書館 ➔', 1302, 354);
    }

    // 4. 站立於左中暖光區的神秘商人 哈桑
    const hassan = this.assetLoader.get('char_hassan_idle');
    const breath = 1 + 0.015 * Math.sin(this.time * 2.3);
    const hw = 128;
    const hh = 196 * breath;
    const hx = 276;
    const hy = 738 - hh;

    ctx.fillStyle = 'rgba(12, 8, 18, 0.42)';
    ctx.beginPath();
    ctx.ellipse(hx + hw * 0.46, hy + hh * 0.895, 42, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    if (this.hoveredObjectId === 'npc_hassan_underground') {
      ctx.shadowColor = '#fde68a';
      ctx.shadowBlur = 16;
    }
    if (hassan) ctx.drawImage(hassan, hx, hy, hw, hh);
    ctx.shadowBlur = 0;

    // 5. 火把暖橘火花微粒
    for (const sp of this.sparks) {
      ctx.fillStyle = 'rgba(244, 162, 97, 0.46)';
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
