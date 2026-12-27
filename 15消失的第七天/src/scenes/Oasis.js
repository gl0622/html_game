/**
 * 場景 4：《沙漠綠洲》專屬場景渲染與動態特效
 * - 多層次水域流動波紋、折射光帶、透視漣漪與四處瀑布落水簾／飛沫粒子
 * - 地下水泉波紋光影、左岸螢光植物呼吸光芒
 * - 水車修復後水流加速、飛濺水花增加與旋轉光弧反饋
 * - 石閘開啟後橋下水下神秘入口金青通道光柱
 */

import { SceneBase } from './SceneBase.js';
import { getSceneDefinition } from '../data/scenes.js';

// 貼合 assets/backgrounds/oasis.png (1600x900) 橋下河道與前景主水池之裁切多邊形
const WATER_POOL_POLYGON = [
  [672, 565],
  [848, 565],
  [888, 638],
  [912, 662],
  [1005, 686],
  [1072, 706],
  [1175, 716],
  [1220, 746],
  [1348, 756],
  [1312, 784],
  [1226, 794],
  [1182, 812],
  [1154, 848],
  [1140, 898],
  [385, 898],
  [365, 815],
  [445, 705],
  [595, 675],
  [655, 645]
];

// 瀑布與跌水區座標定義（嚴格貼合背景圖實際水幕，避開石墩、木輪與右下乾岸）
const WATERFALL_ZONES = [
  { name: 'bridge_left', xMin: 706, xMax: 792, yTop: 626, yBottom: 664, speedMin: 120, speedMax: 165, driftX: 0, count: 8 },
  { name: 'bridge_right', xMin: 848, xMax: 884, yTop: 626, yBottom: 664, speedMin: 120, speedMax: 165, driftX: 0, count: 5 },
  { name: 'upper_spout', xMin: 1196, xMax: 1230, yTop: 312, yBottom: 452, speedMin: 215, speedMax: 285, driftX: 0, count: 9 },
  { name: 'wheel_falls_main', xMin: 1080, xMax: 1120, yTop: 502, yBottom: 706, speedMin: 235, speedMax: 315, driftX: 0, count: 10 },
  { name: 'wheel_falls_lower', xMin: 1126, xMax: 1152, yTop: 616, yBottom: 714, speedMin: 225, speedMax: 295, driftX: 0, count: 5 },
  { name: 'front_left', xMin: 1026, xMax: 1050, xMinBottom: 1020, xMaxBottom: 1046, yTop: 790, yBottom: 896, speedMin: 245, speedMax: 330, driftX: -6, count: 6 },
  { name: 'front_right', xMin: 1098, xMax: 1166, xMinBottom: 1094, xMaxBottom: 1138, yTop: 802, yBottom: 896, speedMin: 255, speedMax: 345, driftX: -12, count: 10 }
];

function getWaterfallXBounds(zone, y) {
  const spanY = Math.max(1, zone.yBottom - zone.yTop);
  const t = Math.max(0, Math.min(1, (y - zone.yTop) / spanY));
  const minX = zone.xMin + ((zone.xMinBottom ?? zone.xMin) - zone.xMin) * t;
  const maxX = zone.xMax + ((zone.xMaxBottom ?? zone.xMax) - zone.xMax) * t;
  return { minX, maxX };
}

// 水花飛沫生成帶（嚴格限定於各瀑布落水與跌水口）
const SPLASH_ZONES = [
  { xMin: 710, xMax: 790, yBase: 664, count: 5 },
  { xMin: 850, xMax: 882, yBase: 664, count: 3 },
  { xMin: 1080, xMax: 1162, yBase: 710, count: 12 },
  { xMin: 1028, xMax: 1048, yBase: 796, count: 4 },
  { xMin: 1100, xMax: 1164, yBase: 806, count: 10 }
];

// 透視擴散橢圓漣漪熱點（含沉沒石柱遺址周邊與池心）
const RIPPLE_ANCHORS = [
  { cx: 745, cy: 710, maxRx: 52 },
  { cx: 650, cy: 810, maxRx: 68 },
  { cx: 815, cy: 760, maxRx: 56 },
  { cx: 925, cy: 785, maxRx: 60 },
  { cx: 545, cy: 775, maxRx: 48 },
  { cx: 1035, cy: 735, maxRx: 50 },
  { cx: 730, cy: 855, maxRx: 62 },
  { cx: 870, cy: 830, maxRx: 54 },
  { cx: 615, cy: 730, maxRx: 44 },
  { cx: 775, cy: 642, maxRx: 34 }
];

// 右方木製水車 3/4 透視幾何常數（對齊 oasis.png 688x384 縮放至 1600x900）
const WATER_WHEEL_GEOM = {
  cx: 1284,
  cy: 606,
  rxOuter: 128,
  ryOuter: 148,
  rxInner: 104,
  ryInner: 122,
  backOffsetX: -38,
  backOffsetY: -6,
  waterlineY: 756,
  spokeCount: 8,
  paddleCount: 12,
  targetAngularVel: -1.35
};

function randRange(min, max) {
  return min + Math.random() * (max - min);
}

export class Oasis extends SceneBase {
  constructor(deps) {
    super(getSceneDefinition('oasis'), deps);
    this._flowSpeedMultiplier = 1;
    this.wheelAngle = 0;
    this.wheelAngularVel = 0;
    this.spores = this._initSpores(46);
    this.waterStreaks = this._initWaterStreaks(44);
    this.waterfallDrops = this._initWaterfallDrops();
    this.splashParticles = this._initSplashParticles();
    this.ripples = this._initRipples();
    this.wheelSprayDrops = this._initWheelSprayDrops(18);
  }

  _initWheelSprayDrops(count) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push(this._spawnWheelSprayDrop(true));
    }
    return arr;
  }

  _spawnWheelSprayDrop(randomLife = false) {
    const { cx, cy, rxOuter, ryOuter } = WATER_WHEEL_GEOM;
    // 僅自水車左側受水與左下入水弧段甩出，避免飛越石座至乾燥石壁
    const angle = randRange(Math.PI * 0.68, Math.PI * 1.18);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    // 逆時針切線方向為 (sin, -cos)
    const tangentSpeed = randRange(46, 86);
    const maxLife = randRange(0.32, 0.64);
    return {
      x: cx + cos * (rxOuter + 2) + randRange(-6, 2),
      y: cy + sin * (ryOuter + 2) + randRange(-4, 4),
      vx: sin * tangentSpeed * 0.45 - randRange(12, 34),
      vy: -cos * tangentSpeed * 0.55 - randRange(10, 26),
      r: randRange(1.6, 3.0),
      life: randomLife ? randRange(0, maxLife) : 0,
      maxLife
    };
  }

  _initSpores(count) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: Math.random() * 1600,
        y: Math.random() * 880,
        vx: (Math.random() - 0.5) * 18,
        vy: -(10 + Math.random() * 24),
        r: 1.6 + Math.random() * 2.5,
        phase: Math.random() * Math.PI * 2
      });
    }
    return arr;
  }

  _initWaterStreaks(count) {
    const arr = [];
    const upstreamCount = Math.min(10, Math.floor(count * 0.23));
    for (let i = 0; i < count; i++) {
      const isUpstream = i < upstreamCount;
      arr.push(this._createStreak(isUpstream ? 'upstream' : 'pool', true));
    }
    return arr;
  }

  _createStreak(lane, randomProgress = false) {
    if (lane === 'upstream') {
      return {
        lane: 'upstream',
        x: randRange(685, 855),
        y: randomProgress ? randRange(572, 646) : randRange(570, 584),
        len: randRange(18, 34),
        thickness: randRange(1.8, 2.8),
        vx: randRange(4, 11),
        vy: randRange(26, 40),
        speed: randRange(0.85, 1.2),
        phase: randRange(0, Math.PI * 2),
        alpha: randRange(0.32, 0.58)
      };
    }

    const fromBridgeMouth = Math.random() < 0.45;
    const startX = randomProgress
      ? randRange(395, 1265)
      : fromBridgeMouth
        ? randRange(635, 970)
        : randRange(390, 620);
    const startY = randomProgress
      ? randRange(672, 886)
      : fromBridgeMouth
        ? randRange(668, 718)
        : randRange(705, 875);

    return {
      lane: 'pool',
      x: startX,
      y: startY,
      len: randRange(26, 62),
      thickness: randRange(2.0, 3.4),
      vx: randRange(38, 70),
      vy: randRange(7, 17),
      speed: randRange(0.85, 1.25),
      phase: randRange(0, Math.PI * 2),
      alpha: randRange(0.28, 0.56)
    };
  }

  _initWaterfallDrops() {
    const arr = [];
    WATERFALL_ZONES.forEach((zone, zoneIdx) => {
      for (let i = 0; i < zone.count; i++) {
        const y = randRange(zone.yTop, zone.yBottom);
        const { minX, maxX } = getWaterfallXBounds(zone, y);
        arr.push({
          zoneIdx,
          x: randRange(minX, maxX),
          y,
          len: zone.name.startsWith('bridge') ? randRange(12, 22) : randRange(18, 36),
          width: randRange(2.0, 3.8),
          speed: randRange(zone.speedMin, zone.speedMax),
          driftX: zone.driftX,
          alpha: randRange(0.38, 0.78),
          phase: randRange(0, Math.PI * 2)
        });
      }
    });
    return arr;
  }

  _initSplashParticles() {
    const arr = [];
    SPLASH_ZONES.forEach((zone, zoneIdx) => {
      for (let i = 0; i < zone.count; i++) {
        const p = {
          zoneIdx,
          x: randRange(zone.xMin, zone.xMax),
          y: zone.yBase - randRange(0, 14),
          vx: randRange(-14, 14),
          vy: -randRange(26, 66),
          r: randRange(1.8, 3.6),
          life: randRange(0, 0.75),
          maxLife: randRange(0.48, 0.92)
        };
        arr.push(p);
      }
    });
    return arr;
  }

  _initRipples() {
    return RIPPLE_ANCHORS.map((anchor, idx) => ({
      anchorIdx: idx,
      cx: anchor.cx + randRange(-14, 14),
      cy: anchor.cy + randRange(-8, 8),
      maxRx: anchor.maxRx,
      progress: idx / RIPPLE_ANCHORS.length,
      rate: randRange(0.26, 0.42)
    }));
  }

  update(dt) {
    const safeDt = Number.isFinite(dt) && dt > 0 ? Math.min(dt, 0.1) : 0;
    super.update(safeDt);

    const wheelRepaired = Boolean(this.gameState.getObjectState('water_wheel')?.repaired);
    this._flowSpeedMultiplier = wheelRepaired ? 1.45 : 1.0;
    const mult = this._flowSpeedMultiplier;

    // 1. 螢光孢子微粒
    for (const s of this.spores) {
      s.x += s.vx * safeDt;
      s.y += s.vy * safeDt;
      if (s.y < -20) {
        s.y = 900;
        s.x = Math.random() * 1600;
      }
    }

    // 2. 水面流動波紋線條
    for (let i = 0; i < this.waterStreaks.length; i++) {
      const st = this.waterStreaks[i];
      if (st.lane === 'upstream') {
        st.x += (st.vx * st.speed * mult + Math.sin(this.time * 2.2 + st.phase) * 4) * safeDt;
        st.y += st.vy * st.speed * mult * safeDt;
        if (st.y > 650 || st.x < 650 || st.x > 895) {
          this.waterStreaks[i] = this._createStreak('upstream', false);
        }
      } else {
        st.x += st.vx * st.speed * mult * safeDt;
        st.y += (st.vy * st.speed * mult + Math.sin(this.time * 2.8 + st.phase) * 4.5) * safeDt;
        if (st.x > 1345 || st.y > 896) {
          this.waterStreaks[i] = this._createStreak('pool', false);
        }
      }
    }

    // 3. 四處瀑布落水簾
    for (const drop of this.waterfallDrops) {
      const zone = WATERFALL_ZONES[drop.zoneIdx];
      drop.y += drop.speed * mult * safeDt;
      drop.x += drop.driftX * mult * safeDt;
      const { minX, maxX } = getWaterfallXBounds(zone, drop.y);
      if (drop.y - drop.len > zone.yBottom || drop.x < minX - 2 || drop.x > maxX + 2) {
        drop.x = randRange(zone.xMin, zone.xMax);
        drop.y = zone.yTop;
      }
    }

    // 4. 瀑布底部水花飛沫
    for (const sp of this.splashParticles) {
      const zone = SPLASH_ZONES[sp.zoneIdx];
      sp.life += safeDt * (wheelRepaired ? 1.2 : 1.0);
      sp.x += sp.vx * mult * safeDt;
      sp.y += sp.vy * safeDt;
      sp.vy += 175 * safeDt;
      if (
        sp.life >= sp.maxLife ||
        sp.y > zone.yBase + 8 ||
        sp.y < zone.yBase - 28 ||
        sp.x < zone.xMin - 4 ||
        sp.x > zone.xMax + 4
      ) {
        sp.x = randRange(zone.xMin, zone.xMax);
        sp.y = zone.yBase - randRange(0, 6);
        sp.vx = randRange(-14, 14);
        sp.vy = -randRange(26, wheelRepaired ? 72 : 58);
        sp.life = 0;
        sp.maxLife = randRange(0.45, 0.9);
      }
    }

    // 5. 透視擴散橢圓漣漪
    for (const rp of this.ripples) {
      rp.progress += rp.rate * (0.85 + 0.15 * mult) * safeDt;
      if (rp.progress >= 1) {
        const anchor = RIPPLE_ANCHORS[rp.anchorIdx];
        rp.progress = 0;
        rp.cx = anchor.cx + randRange(-16, 16);
        rp.cy = anchor.cy + randRange(-8, 8);
      }
    }

    // 6. 右方木製水車旋轉與輪緣甩水微粒更新
    if (wheelRepaired) {
      this.wheelAngularVel +=
        (WATER_WHEEL_GEOM.targetAngularVel - this.wheelAngularVel) * Math.min(1, safeDt * 2.8);
      this.wheelAngle = (this.wheelAngle + this.wheelAngularVel * safeDt) % (Math.PI * 2);

      for (let i = 0; i < this.wheelSprayDrops.length; i++) {
        const d = this.wheelSprayDrops[i];
        d.life += safeDt;
        d.x += d.vx * safeDt;
        d.y += d.vy * safeDt;
        d.vy += 220 * safeDt;
        if (
          d.life >= d.maxLife ||
          d.y > WATER_WHEEL_GEOM.waterlineY + 4 ||
          d.x > WATER_WHEEL_GEOM.cx - 32 ||
          d.x < 1072
        ) {
          this.wheelSprayDrops[i] = this._spawnWheelSprayDrop(false);
        }
      }
    } else {
      this.wheelAngularVel = 0;
    }
  }

  _tracePoolClipPath(ctx) {
    ctx.beginPath();
    WATER_POOL_POLYGON.forEach(([x, y], idx) => {
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
  }

  _renderWaterPoolEffects(ctx, sluiceOpened, wheelRepaired) {
    ctx.save();
    this._tracePoolClipPath(ctx);
    ctx.clip();

    // 橋下水池柔和脈動水光
    const rippleGlow = 0.24 + 0.11 * Math.sin(this.time * 2.8);
    const poolGrad = ctx.createRadialGradient(730, 720, 20, 730, 720, 320);
    poolGrad.addColorStop(0, `rgba(56, 189, 248, ${rippleGlow.toFixed(2)})`);
    poolGrad.addColorStop(1, 'rgba(42, 157, 143, 0)');
    ctx.fillStyle = poolGrad;
    ctx.beginPath();
    ctx.ellipse(730, 720, 320, 110, 0, 0, Math.PI * 2);
    ctx.fill();

    // 3 層緩慢斜移的水波折射光帶
    const bandSpeed = wheelRepaired ? 46 : 30;
    for (let b = 0; b < 3; b++) {
      const shift = ((this.time * bandSpeed + b * 170) % 510) - 90;
      const bandX = 560 + shift;
      const bandY = 715 + b * 48;
      const bandAlpha = 0.08 + 0.04 * Math.sin(this.time * 2.1 + b * 1.7);
      const bandGrad = ctx.createLinearGradient(bandX - 180, bandY - 26, bandX + 180, bandY + 26);
      bandGrad.addColorStop(0, 'rgba(103, 232, 249, 0)');
      bandGrad.addColorStop(0.5, `rgba(165, 243, 252, ${bandAlpha.toFixed(3)})`);
      bandGrad.addColorStop(1, 'rgba(103, 232, 249, 0)');
      ctx.fillStyle = bandGrad;
      ctx.beginPath();
      ctx.ellipse(bandX, bandY, 210, 28, 0.14, 0, Math.PI * 2);
      ctx.fill();
    }

    // 透視擴散橢圓漣漪
    ctx.lineCap = 'round';
    for (const rp of this.ripples) {
      const rx = 10 + rp.maxRx * rp.progress;
      const ry = rx * 0.34;
      const alpha = (1 - rp.progress) * (0.42 - rp.progress * 0.12);
      if (alpha <= 0.02) continue;
      ctx.strokeStyle = `rgba(186, 230, 253, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(rp.cx, rp.cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 像素風流動水波紋線段（淺青／亮水藍／白沫高光交錯）
    const colors = ['#99f6e4', '#67e8f9', '#e0f2fe'];
    for (let i = 0; i < this.waterStreaks.length; i++) {
      const st = this.waterStreaks[i];
      const half = st.len * 0.5;
      const waveY = Math.sin(this.time * 4.2 + st.phase) * 2.4;
      const tilt = st.lane === 'upstream' ? 0.5 : 3.2;
      ctx.strokeStyle = colors[i % colors.length];
      ctx.globalAlpha = wheelRepaired ? Math.min(0.8, st.alpha + 0.12) : st.alpha;
      ctx.lineWidth = st.thickness;
      ctx.beginPath();
      ctx.moveTo(st.x - half, st.y - tilt);
      ctx.quadraticCurveTo(st.x, st.y + waveY, st.x + half, st.y + tilt);
      ctx.stroke();
    }

    // 石閘開啟後在水池中流向水下通道的金青光絲
    if (sluiceOpened) {
      ctx.globalAlpha = 0.45 + 0.25 * Math.sin(this.time * 3.6);
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 2;
      for (let g = 0; g < 6; g++) {
        const t = ((this.time * 0.42 + g / 6) % 1);
        const sx = 980 - t * 308;
        const sy = 710 + t * 100 + Math.sin(t * Math.PI * 2 + g) * 8;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - 24, sy + 7);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  _renderWaterfallsAndSplashes(ctx, wheelRepaired) {
    ctx.save();
    ctx.lineCap = 'round';

    // 1. 各區瀑布與跌水白線簾（嚴格夾限於各自有水梯形區域）
    for (let i = 0; i < this.waterfallDrops.length; i++) {
      const drop = this.waterfallDrops[i];
      const zone = WATERFALL_ZONES[drop.zoneIdx];
      const y2 = Math.min(zone.yBottom, drop.y);
      const y1 = Math.max(zone.yTop, drop.y - drop.len);
      if (y2 <= y1) continue;
      const bounds2 = getWaterfallXBounds(zone, y2);
      const bounds1 = getWaterfallXBounds(zone, y1);
      const x2 = Math.max(bounds2.minX, Math.min(bounds2.maxX, drop.x));
      const rawX1 = drop.x - drop.driftX * ((y2 - y1) / Math.max(1, drop.speed));
      const x1 = Math.max(bounds1.minX, Math.min(bounds1.maxX, rawX1));

      const isHighlight = i % 3 === 0;
      const alpha = wheelRepaired ? Math.min(0.92, drop.alpha + 0.15) : drop.alpha;
      ctx.strokeStyle = isHighlight
        ? `rgba(224, 242, 254, ${alpha.toFixed(2)})`
        : `rgba(103, 232, 249, ${(alpha * 0.85).toFixed(2)})`;
      ctx.lineWidth = drop.width;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    // 2. 瀑布底端呼吸白沫光團（僅限真實水潭與跌水交界處）
    const foamSpots = [
      { x: 785, y: 664, rx: 72, ry: 11 },
      { x: 1122, y: 712, rx: 48, ry: 12 },
      { x: 1038, y: 798, rx: 16, ry: 7 },
      { x: 1132, y: 810, rx: 38, ry: 11 }
    ];
    for (let i = 0; i < foamSpots.length; i++) {
      const spot = foamSpots[i];
      const pulse = 0.28 + 0.14 * Math.sin(this.time * 5.2 + i * 1.4);
      const foamGrad = ctx.createRadialGradient(spot.x, spot.y, 4, spot.x, spot.y, spot.rx);
      foamGrad.addColorStop(0, `rgba(224, 242, 254, ${(wheelRepaired ? pulse + 0.1 : pulse).toFixed(2)})`);
      foamGrad.addColorStop(1, 'rgba(165, 243, 252, 0)');
      ctx.fillStyle = foamGrad;
      ctx.beginPath();
      ctx.ellipse(spot.x, spot.y, spot.rx, spot.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. 飛濺水花粒子
    for (const sp of this.splashParticles) {
      const zone = SPLASH_ZONES[sp.zoneIdx];
      if (
        sp.x < zone.xMin - 4 ||
        sp.x > zone.xMax + 4 ||
        sp.y < zone.yBase - 28 ||
        sp.y > zone.yBase + 8
      ) {
        continue;
      }
      const t = sp.life / sp.maxLife;
      const alpha = Math.max(0, (1 - t) * (wheelRepaired ? 0.85 : 0.65));
      ctx.fillStyle = `rgba(224, 242, 254, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  _renderRotatingWaterWheel(ctx) {
    const {
      cx,
      cy,
      rxOuter,
      ryOuter,
      rxInner,
      ryInner,
      backOffsetX,
      backOffsetY,
      waterlineY,
      spokeCount,
      paddleCount
    } = WATER_WHEEL_GEOM;
    const backCx = cx + backOffsetX;
    const backCy = cy + backOffsetY;

    ctx.save();
    // 水車底部浸入綠洲水面下的裁切視窗，避免蓋住前景水波與右下石壁邊線
    ctx.beginPath();
    ctx.rect(1080, 420, 360, waterlineY - 420);
    ctx.clip();

    // 1. 內圈洞窟暗青褐底襯：自然壓暗並覆蓋背景圖原本靜態繪製的木輻條，消除重影
    ctx.fillStyle = 'rgba(18, 32, 34, 0.88)';
    ctx.beginPath();
    ctx.ellipse(backCx, backCy, rxInner + 6, ryInner + 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(16, 30, 33, 0.86)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rxInner, ryInner, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. 後輪暗木輪圈（提供 3/4 景深厚度）
    ctx.strokeStyle = '#1b211c';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.ellipse(backCx, backCy, (rxOuter + rxInner) * 0.5, (ryOuter + ryInner) * 0.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#352b20';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.ellipse(backCx, backCy, (rxOuter + rxInner) * 0.5, (ryOuter + ryInner) * 0.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 3. 12 片旋轉立體木水斗（連接前後輪外緣並向外突出）
    for (let i = 0; i < paddleCount; i++) {
      const a = this.wheelAngle + (i * Math.PI * 2) / paddleCount;
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      const fx = cx + cos * (rxOuter + 6);
      const fy = cy + sin * (ryOuter + 6);
      const bx = backCx + cos * (rxOuter + 4);
      const by = backCy + sin * (ryOuter + 4);

      const tx = -sin * 6;
      const ty = cos * 6;

      ctx.beginPath();
      ctx.moveTo(fx - tx, fy - ty);
      ctx.lineTo(fx + tx, fy + ty);
      ctx.lineTo(bx + tx, by + ty);
      ctx.lineTo(bx - tx, by - ty);
      ctx.closePath();
      ctx.fillStyle = i % 3 === 0 ? '#4e7a48' : '#5e4a35';
      ctx.fill();
      ctx.strokeStyle = '#1b211c';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // 水斗外沿亮水高光
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(fx - tx * 0.7, fy - ty * 0.7);
      ctx.lineTo(fx + tx * 0.7, fy + ty * 0.7);
      ctx.stroke();
    }

    // 4. 8 根跟隨角度旋轉的立體木輻條（Spokes）
    for (let s = 0; s < spokeCount; s++) {
      const a = this.wheelAngle + (s * Math.PI * 2) / spokeCount;
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      const ex = cx + cos * (rxInner + 8);
      const ey = cy + sin * (ryInner + 8);
      const nx = -sin * 5.5;
      const ny = cos * 5.5;

      ctx.beginPath();
      ctx.moveTo(cx - nx, cy - ny);
      ctx.lineTo(ex - nx, ey - ny);
      ctx.lineTo(ex + nx, ey + ny);
      ctx.lineTo(cx + nx, cy + ny);
      ctx.closePath();
      ctx.fillStyle = '#786145';
      ctx.fill();
      ctx.strokeStyle = '#1b211c';
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // 輻條暖木受光線與青苔質感
      ctx.strokeStyle = s % 2 === 0 ? '#6c9a57' : '#8f7556';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + cos * 24 - nx * 0.35, cy + sin * 24 - ny * 0.35);
      ctx.lineTo(ex - cos * 8 - nx * 0.35, ey - sin * 8 - ny * 0.35);
      ctx.stroke();
    }

    // 5. 前輪雙層木輪圈與旋轉分段木紋／青苔斑點／木釘
    const midRx = (rxOuter + rxInner) * 0.5;
    const midRy = (ryOuter + ryInner) * 0.5;
    const rimThickness = rxOuter - rxInner;

    ctx.strokeStyle = '#1b211c';
    ctx.lineWidth = rimThickness + 5;
    ctx.beginPath();
    ctx.ellipse(cx, cy, midRx, midRy, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#786145';
    ctx.lineWidth = rimThickness - 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, midRx, midRy, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#493928';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rxInner + 2, ryInner + 2, 0, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < paddleCount; i++) {
      const a = this.wheelAngle + (i * Math.PI * 2) / paddleCount;
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      // 輪圈接縫線
      ctx.strokeStyle = '#1b211c';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx + cos * rxInner, cy + sin * ryInner);
      ctx.lineTo(cx + cos * rxOuter, cy + sin * ryOuter);
      ctx.stroke();

      // 跟隨旋轉的青苔區塊與木釘，使外框旋轉一目了然
      const midAngle = a + Math.PI / paddleCount;
      const mx = cx + Math.cos(midAngle) * midRx;
      const my = cy + Math.sin(midAngle) * midRy;
      if (i % 2 === 0) {
        ctx.fillStyle = i % 4 === 0 ? '#4e7a48' : '#6c9a57';
        ctx.beginPath();
        ctx.arc(mx, my, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#3b2d20';
        ctx.beginPath();
        ctx.arc(mx, my, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 6. 前景靜止灰石軸墩（Stone Pier）覆蓋木輪下方正中，支撐旋轉軸心
    const stoneRows = [
      { topY: cy + 16, h: 28, topHalf: 24, botHalf: 28 },
      { topY: cy + 44, h: 32, topHalf: 28, botHalf: 33 },
      { topY: cy + 76, h: 36, topHalf: 33, botHalf: 39 },
      { topY: cy + 112, h: 42, topHalf: 39, botHalf: 46 }
    ];
    for (let r = 0; r < stoneRows.length; r++) {
      const row = stoneRows[r];
      ctx.beginPath();
      ctx.moveTo(cx - row.topHalf, row.topY);
      ctx.lineTo(cx + row.topHalf, row.topY);
      ctx.lineTo(cx + row.botHalf, row.topY + row.h);
      ctx.lineTo(cx - row.botHalf, row.topY + row.h);
      ctx.closePath();
      ctx.fillStyle = r % 2 === 0 ? '#5d6d68' : '#687973';
      ctx.fill();
      ctx.strokeStyle = '#1b211c';
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // 石塊受光亮面與縱向磚縫
      ctx.fillStyle = '#7c8d86';
      ctx.fillRect(cx - row.topHalf + 4, row.topY + 3, row.topHalf * 1.15, 5);
      const splitOffset = r % 2 === 0 ? -4 : 7;
      ctx.beginPath();
      ctx.moveTo(cx + splitOffset, row.topY);
      ctx.lineTo(cx + splitOffset, row.topY + row.h);
      ctx.stroke();
    }
    // 石座青苔點綴
    ctx.fillStyle = '#4e7a48';
    ctx.beginPath();
    ctx.ellipse(cx - 22, cy + 92, 9, 14, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6c9a57';
    ctx.beginPath();
    ctx.ellipse(cx + 26, cy + 122, 8, 10, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // 中央圓形石軸承座
    ctx.fillStyle = '#687973';
    ctx.strokeStyle = '#1b211c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#7c8d86';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 19, Math.PI * 0.9, Math.PI * 1.85);
    ctx.stroke();

    // 轉動中的木軸心與十字軸栓
    ctx.fillStyle = '#493928';
    ctx.strokeStyle = '#1b211c';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#c4a97d';
    ctx.lineWidth = 2.4;
    for (let k = 0; k < 2; k++) {
      const ka = this.wheelAngle + (k * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(ka) * 8, cy - Math.sin(ka) * 8);
      ctx.lineTo(cx + Math.cos(ka) * 8, cy + Math.sin(ka) * 8);
      ctx.stroke();
    }

    // 7. 輪緣甩出之水珠粒子與一道柔和逆時針水光細弧
    for (const drop of this.wheelSprayDrops) {
      const t = drop.life / drop.maxLife;
      const alpha = Math.max(0, (1 - t) * 0.86);
      ctx.fillStyle = `rgba(224, 242, 254, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(drop.x, drop.y, drop.r, 0, Math.PI * 2);
      ctx.fill();
    }

    const arcAlpha = 0.28 + 0.16 * Math.sin(this.time * 4.2);
    const arcPhase = (this.time * 0.55) % 1;
    const arcEnd = Math.PI * 1.22 - arcPhase * Math.PI * 0.26;
    const arcStart = Math.max(Math.PI * 0.64, arcEnd - Math.PI * 0.34);
    ctx.strokeStyle = `rgba(186, 230, 253, ${arcAlpha.toFixed(2)})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(
      cx,
      cy,
      rxOuter + 5,
      ryOuter + 5,
      0,
      arcStart,
      arcEnd
    );
    ctx.stroke();

    ctx.restore();
  }

  renderCustomEffects(ctx) {
    const wheelState = this.gameState.getObjectState('water_wheel');
    const plantsState = this.gameState.getObjectState('glowing_plants');
    const sluiceState = this.gameState.getObjectState('sluice_gate');
    const wheelRepaired = Boolean(wheelState?.repaired);
    const sluiceOpened = Boolean(sluiceState?.opened);

    // 1. 水域裁切區內多層次動態水流（光帶、漣漪、流動波紋）
    this._renderWaterPoolEffects(ctx, sluiceOpened, wheelRepaired);

    // 2. 水車修復解謎後之真實旋轉木輪與石座（置於瀑布水花後方一層）
    if (wheelRepaired) {
      this._renderRotatingWaterWheel(ctx);
    }

    // 3. 四處瀑布落水白線與底部飛沫水花
    this._renderWaterfallsAndSplashes(ctx, wheelRepaired);

    // 4. 保留既有綠洲場景元素（發光植物、石閘通道標牌與螢光孢子）
    ctx.save();
    const plantIntensity = plantsState?.bloomed ? 0.58 : 0.24;
    const plantGrad = ctx.createRadialGradient(180, 745, 10, 180, 745, 185);
    plantGrad.addColorStop(0, `rgba(52, 211, 153, ${plantIntensity})`);
    plantGrad.addColorStop(1, 'rgba(52, 211, 153, 0)');
    ctx.fillStyle = plantGrad;
    ctx.beginPath();
    ctx.arc(180, 745, 185, 0, Math.PI * 2);
    ctx.fill();

    if (sluiceOpened) {
      const pulse = 0.65 + 0.3 * Math.sin(this.time * 3);
      const gateGrad = ctx.createRadialGradient(672, 810, 10, 672, 810, 130);
      gateGrad.addColorStop(0, `rgba(253, 230, 138, ${(0.52 * pulse).toFixed(2)})`);
      gateGrad.addColorStop(0.6, `rgba(34, 211, 238, ${(0.28 * pulse).toFixed(2)})`);
      gateGrad.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = gateGrad;
      ctx.beginPath();
      ctx.arc(672, 810, 130, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = 'bold 16px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
      ctx.fillStyle = 'rgba(10, 18, 30, 0.9)';
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 2;
      this._roundRect(ctx, 545, 738, 255, 36, 18);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fde68a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✦ 水下通道：前往金字塔 ➔', 672, 757);
    }

    for (const s of this.spores) {
      const alpha = 0.25 + 0.35 * Math.sin(this.time * 3 + s.phase);
      ctx.fillStyle = `rgba(110, 231, 183, ${Math.max(0.1, alpha).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
