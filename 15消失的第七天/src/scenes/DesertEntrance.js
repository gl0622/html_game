/**
 * 場景 1：《沙漠入口 — 被遺忘的旅人》專屬場景渲染與動態特效
 * - 風格化神秘沙地腳印（隨 clueFound 發光高亮）
 * - 石碑解鎖後的金青古代符文光脈
 * - 遠方失落古城入口未解鎖時的流動沙霧，以及解鎖後的青金色光路引導
 * - 統一風場驅動之四層風吹沙塵動態（遠距沙霧、呼嘯氣流絲帶、貼地捲塵與斜向飛沙）
 * - 下方 6 叢沙漠植栽與乾草叢隨陣風即時彎折擺動
 */

import { SceneBase } from './SceneBase.js';
import { getSceneDefinition } from '../data/scenes.js';

// 對齊 assets/backgrounds/desert_entrance.png (688x384 -> 1600x900) 下方 6 叢沙漠植物位置
const SWAYING_PLANTS = [
  {
    id: 'stele_left',
    baseX: 68,
    baseY: 740,
    width: 88,
    height: 82,
    palette: 'olive',
    bladeCount: 11,
    phase: 0.2,
    maskColor: 'rgba(229, 179, 106, 0.52)'
  },
  {
    id: 'well_left',
    baseX: 194,
    baseY: 766,
    width: 58,
    height: 64,
    palette: 'olive',
    bladeCount: 7,
    phase: 0.9,
    maskColor: 'rgba(229, 179, 106, 0.48)'
  },
  {
    id: 'well_front',
    baseX: 266,
    baseY: 856,
    width: 54,
    height: 54,
    palette: 'olive',
    bladeCount: 6,
    phase: 1.5,
    maskColor: 'rgba(226, 175, 100, 0.48)'
  },
  {
    id: 'bottom_left',
    baseX: 314,
    baseY: 896,
    width: 92,
    height: 82,
    palette: 'olive',
    bladeCount: 11,
    phase: 2.1,
    maskColor: 'rgba(222, 168, 94, 0.50)'
  },
  {
    id: 'bottom_center',
    baseX: 985,
    baseY: 900,
    width: 176,
    height: 108,
    palette: 'dry_grass',
    bladeCount: 19,
    phase: 2.8,
    maskColor: 'rgba(235, 187, 112, 0.62)'
  },
  {
    id: 'bottom_right',
    baseX: 1428,
    baseY: 836,
    width: 108,
    height: 114,
    palette: 'olive_bush',
    bladeCount: 13,
    phase: 3.5,
    maskColor: 'rgba(130, 86, 54, 0.48)'
  }
];

const PLANT_PALETTES = {
  olive: {
    outline: '#332417',
    base: '#687948',
    highlight: '#8fa15c'
  },
  dry_grass: {
    outline: '#3a291a',
    base: '#8a8248',
    highlight: '#b8a95d'
  },
  olive_bush: {
    outline: '#2b2219',
    base: '#5a6e45',
    highlight: '#7e9458'
  }
};

function randRange(min, max) {
  return min + Math.random() * (max - min);
}

export class DesertEntrance extends SceneBase {
  constructor(deps) {
    super(getSceneDefinition('desert_entrance'), deps);
    this.sandParticles = this._initSandParticles(95);
    this.fogParticles = this._initFogParticles(14);
    this.duneMist = this._initDuneMist(10);
    this.windStreaks = this._initWindStreaks(14);
    this.groundSand = this._initGroundSand(55);
    this.plantClusters = this._initPlantClusters();
  }

  _initSandParticles(count) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: Math.random() * 1600,
        y: Math.random() * 900,
        vx: 165 + Math.random() * 210,
        vy: -14 + Math.random() * 28,
        len: 10 + Math.random() * 18,
        alpha: 0.2 + Math.random() * 0.36
      });
    }
    return arr;
  }

  _initFogParticles(count) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: 930 + Math.random() * 420,
        y: 150 + Math.random() * 220,
        r: 40 + Math.random() * 55,
        speed: 18 + Math.random() * 25,
        phase: Math.random() * Math.PI * 2
      });
    }
    return arr;
  }

  _initDuneMist(count) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: Math.random() * 1680 - 40,
        y: randRange(340, 680),
        rx: randRange(120, 230),
        ry: randRange(36, 68),
        speed: randRange(42, 78),
        alpha: randRange(0.08, 0.16),
        phase: randRange(0, Math.PI * 2)
      });
    }
    return arr;
  }

  _initWindStreaks(count) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: Math.random() * 1660,
        y: randRange(120, 860),
        len: randRange(115, 235),
        vx: randRange(360, 560),
        vy: randRange(-12, 20),
        width: randRange(1.4, 2.5),
        alpha: randRange(0.18, 0.36),
        phase: randRange(0, Math.PI * 2)
      });
    }
    return arr;
  }

  _initGroundSand(count) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: Math.random() * 1620,
        y: randRange(660, 900),
        vx: randRange(220, 380),
        vy: randRange(-16, 12),
        r: randRange(1.2, 2.6),
        alpha: randRange(0.32, 0.65),
        phase: randRange(0, Math.PI * 2)
      });
    }
    return arr;
  }

  _initPlantClusters() {
    return SWAYING_PLANTS.map((cfg) => {
      const blades = [];
      for (let i = 0; i < cfg.bladeCount; i++) {
        const ratio = cfg.bladeCount > 1 ? i / (cfg.bladeCount - 1) - 0.5 : 0;
        const offsetX = ratio * cfg.width * 0.88 + randRange(-3, 3);
        const offsetY = randRange(-6, 3);
        const heightRatio = 0.62 + (1 - Math.abs(ratio) * 1.15) * 0.38 + randRange(-0.08, 0.08);
        blades.push({
          anchorX: cfg.baseX + offsetX,
          anchorY: cfg.baseY + offsetY,
          heightRatio: Math.max(0.45, Math.min(1.08, heightRatio)),
          naturalLean: ratio * 18 + randRange(-4, 4),
          width: cfg.palette === 'olive_bush' ? randRange(5.5, 8.5) : randRange(4.0, 6.5),
          freq: randRange(2.4, 3.9),
          phase: cfg.phase + i * 0.45,
          isHighlight: i % 2 === 0
        });
      }
      return { ...cfg, blades };
    });
  }

  _getWindStrength() {
    return 0.72 + 0.32 * Math.sin(this.time * 0.85) + 0.2 * Math.sin(this.time * 2.1 + 1.1);
  }

  update(dt) {
    const safeDt = Number.isFinite(dt) && dt > 0 ? Math.min(dt, 0.1) : 0;
    super.update(safeDt);

    const wind = this._getWindStrength();
    const gustFactor = 0.75 + wind * 0.55;

    for (const p of this.sandParticles) {
      p.x += p.vx * gustFactor * safeDt;
      p.y += (p.vy + Math.sin(this.time * 2.5 + p.x * 0.01) * 10) * safeDt;
      if (p.x > 1640) p.x = -35;
      if (p.y < -20) p.y = 910;
      if (p.y > 920) p.y = -10;
    }

    for (const f of this.fogParticles) {
      f.x += f.speed * (0.85 + wind * 0.25) * safeDt;
      if (f.x > 1400) f.x = 910;
    }

    for (const m of this.duneMist) {
      m.x += m.speed * gustFactor * safeDt;
      if (m.x - m.rx > 1640) {
        m.x = -m.rx - randRange(20, 90);
        m.y = randRange(340, 680);
      }
    }

    for (const ws of this.windStreaks) {
      ws.x += ws.vx * gustFactor * safeDt;
      ws.y += (ws.vy + Math.sin(this.time * 3.2 + ws.phase) * 16) * safeDt;
      if (ws.x - ws.len > 1640) {
        ws.x = -randRange(40, 140);
        ws.y = randRange(120, 860);
      }
    }

    for (const gs of this.groundSand) {
      gs.x += gs.vx * gustFactor * safeDt;
      gs.y += (gs.vy + Math.sin(this.time * 5.2 + gs.phase) * 18) * safeDt;
      if (gs.x > 1630) {
        gs.x = -randRange(10, 40);
        gs.y = randRange(660, 898);
      }
      if (gs.y < 630) gs.y = 895;
      if (gs.y > 905) gs.y = 665;
    }
  }

  renderCustomEffects(ctx) {
    const steleState = this.gameState.getObjectState('ancient_stele');
    const gateState = this.gameState.getObjectState('city_gate_exit');
    const footprintState = this.gameState.getObjectState('mysterious_footprints');
    const wellState = this.gameState.getObjectState('dry_well');
    const wind = this._getWindStrength();

    // 1. 沙地神秘腳印（從馬車指向東方古城並突然中斷）
    this._renderFootprints(ctx, footprintState);

    // 2. 枯井未打撈時井內偶爾閃爍青銅齒輪微光
    if (wellState && !wellState.salvaged) {
      const pulse = 0.35 + 0.55 * Math.sin(this.time * 3.4);
      ctx.save();
      const grad = ctx.createRadialGradient(340, 668, 2, 340, 668, 26);
      grad.addColorStop(0, `rgba(253, 230, 138, ${pulse.toFixed(2)})`);
      grad.addColorStop(1, 'rgba(253, 230, 138, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(340, 668, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3. 古老石碑解鎖後散發青金色古代符文光暈與地脈光線
    if (steleState?.solved) {
      this._renderSteleAwakening(ctx);
    }

    // 4. 遠方古城入口：未解鎖呈現迷障沙霧；已解鎖呈現青金色通路與路標
    if (gateState?.unlocked) {
      this._renderUnlockedCityBeam(ctx);
    } else {
      this._renderLockedCityFog(ctx);
    }

    // 5. 中遠景低空暖金沙塵霧帶
    this._renderDuneMist(ctx, wind);

    // 6. 下方 6 叢沙漠植栽與乾草叢隨風擺動動畫
    this._renderSwayingPlants(ctx, wind);

    // 7. 呼嘯沙風氣流絲帶、貼地捲塵沙粒與斜向飛沙線條
    this._renderWindAndSand(ctx, wind);
  }

  _renderDuneMist(ctx, wind) {
    ctx.save();
    for (const m of this.duneMist) {
      const a = m.alpha * (0.85 + 0.25 * wind) * (0.88 + 0.12 * Math.sin(this.time * 1.6 + m.phase));
      const grad = ctx.createRadialGradient(m.x, m.y, 10, m.x, m.y, m.rx);
      grad.addColorStop(0, `rgba(244, 198, 128, ${Math.min(0.28, a).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(244, 198, 128, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(m.x, m.y, m.rx, m.ry, 0.04, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _renderSwayingPlants(ctx, wind) {
    ctx.save();
    ctx.lineCap = 'round';

    for (const cluster of this.plantClusters) {
      const palette = PLANT_PALETTES[cluster.palette] || PLANT_PALETTES.olive;

      // 柔和接地色遮罩，柔化底圖靜態葉梢以配合擺動葉片
      const maskGrad = ctx.createRadialGradient(
        cluster.baseX,
        cluster.baseY - cluster.height * 0.45,
        8,
        cluster.baseX,
        cluster.baseY - cluster.height * 0.45,
        cluster.width * 0.65
      );
      maskGrad.addColorStop(0, cluster.maskColor);
      maskGrad.addColorStop(1, 'rgba(229, 179, 106, 0)');
      ctx.fillStyle = maskGrad;
      ctx.beginPath();
      ctx.ellipse(
        cluster.baseX,
        cluster.baseY - cluster.height * 0.42,
        cluster.width * 0.64,
        cluster.height * 0.52,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();

      for (const blade of cluster.blades) {
        const h = cluster.height * blade.heightRatio;
        const flutter = Math.sin(this.time * blade.freq + blade.phase) * (5 + wind * 8);
        const windBend = wind * h * 0.44 + flutter;
        const tipX = blade.anchorX + blade.naturalLean + windBend;
        const tipY = blade.anchorY - h * Math.max(0.68, 1 - wind * 0.14);
        const ctrlX = blade.anchorX + blade.naturalLean * 0.45 + windBend * 0.32;
        const ctrlY = blade.anchorY - h * 0.55;

        // 像素深描邊
        ctx.strokeStyle = palette.outline;
        ctx.lineWidth = blade.width + 2.4;
        ctx.beginPath();
        ctx.moveTo(blade.anchorX, blade.anchorY);
        ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
        ctx.stroke();

        // 主葉面／高光葉片
        ctx.strokeStyle = blade.isHighlight ? palette.highlight : palette.base;
        ctx.lineWidth = blade.width;
        ctx.beginPath();
        ctx.moveTo(blade.anchorX, blade.anchorY);
        ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
        ctx.stroke();

        if (cluster.palette === 'olive_bush') {
          const midX = (blade.anchorX + tipX) * 0.52;
          const midY = (blade.anchorY + tipY) * 0.52;
          ctx.fillStyle = palette.highlight;
          ctx.strokeStyle = palette.outline;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(midX, midY, 5.5, 3.2, 0.35 + wind * 0.25, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
    }

    ctx.restore();
  }

  _renderWindAndSand(ctx, wind) {
    ctx.save();
    ctx.lineCap = 'round';

    // 1. 呼嘯沙風氣流長絲帶
    for (const ws of this.windStreaks) {
      const wave = Math.sin(this.time * 4.2 + ws.phase) * (8 + wind * 6);
      const alpha = Math.min(0.45, ws.alpha * (0.7 + wind * 0.45));
      ctx.strokeStyle = `rgba(255, 232, 179, ${alpha.toFixed(3)})`;
      ctx.lineWidth = ws.width;
      ctx.beginPath();
      ctx.moveTo(ws.x - ws.len, ws.y + wave * 0.4);
      ctx.quadraticCurveTo(ws.x - ws.len * 0.48, ws.y - wave, ws.x, ws.y);
      ctx.stroke();
    }

    // 2. 前景貼地捲塵細沙粒子
    for (const gs of this.groundSand) {
      const alpha = Math.min(0.75, gs.alpha * (0.75 + wind * 0.35));
      ctx.fillStyle = `rgba(253, 224, 158, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(gs.x, gs.y, gs.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. 斜向飛沙線條
    for (const p of this.sandParticles) {
      const alpha = Math.min(0.65, p.alpha * (0.8 + wind * 0.35));
      ctx.strokeStyle = `rgba(255, 224, 158, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + p.len * (0.85 + wind * 0.3), p.y + p.vy * 0.06);
      ctx.stroke();
    }

    ctx.restore();
  }

  _renderFootprints(ctx, footprintState) {
    const steps = [
      { x: 735, y: 748, rot: -0.22 },
      { x: 695, y: 726, rot: -0.18 },
      { x: 655, y: 742, rot: -0.2 },
      { x: 615, y: 718, rot: -0.16 },
      { x: 575, y: 732, rot: -0.2 },
      { x: 540, y: 706, rot: -0.18 }
    ];

    ctx.save();
    for (let i = 0; i < steps.length; i++) {
      const s = steps[i];
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      ctx.fillStyle = footprintState?.clueFound
        ? 'rgba(130, 74, 24, 0.56)'
        : 'rgba(145, 88, 32, 0.44)';
      ctx.strokeStyle = footprintState?.clueFound
        ? 'rgba(253, 230, 138, 0.7)'
        : 'rgba(92, 52, 18, 0.45)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, 0, 15, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 在終止腳印處畫一個微弱「？」或中斷沙渦
    if (!footprintState?.clueFound) {
      const pulse = 0.4 + 0.4 * Math.sin(this.time * 2.8);
      ctx.strokeStyle = `rgba(253, 230, 138, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(536, 704, 18 + Math.sin(this.time * 2) * 3, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  _renderSteleAwakening(ctx) {
    const pulse = 0.55 + 0.35 * Math.sin(this.time * 2.6);
    ctx.save();
    const glow = ctx.createRadialGradient(192, 480, 10, 192, 480, 160);
    glow.addColorStop(0, `rgba(6, 182, 212, ${(0.36 * pulse).toFixed(2)})`);
    glow.addColorStop(0.5, `rgba(253, 230, 138, ${(0.22 * pulse).toFixed(2)})`);
    glow.addColorStop(1, 'rgba(6, 182, 212, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(192, 480, 160, 0, Math.PI * 2);
    ctx.fill();

    // 地面連向遠方古城的光路脈衝
    ctx.strokeStyle = `rgba(103, 232, 249, ${(0.45 * pulse).toFixed(2)})`;
    ctx.lineWidth = 4;
    ctx.setLineDash([16, 12]);
    ctx.lineDashOffset = -this.time * 45;
    ctx.beginPath();
    ctx.moveTo(220, 610);
    ctx.quadraticCurveTo(680, 480, 1135, 310);
    ctx.stroke();
    ctx.restore();
  }

  _renderLockedCityFog(ctx) {
    ctx.save();
    for (const f of this.fogParticles) {
      const alpha = 0.12 + 0.08 * Math.sin(this.time * 1.4 + f.phase);
      const grad = ctx.createRadialGradient(f.x, f.y, 4, f.x, f.y, f.r);
      grad.addColorStop(0, `rgba(235, 193, 125, ${alpha.toFixed(2)})`);
      grad.addColorStop(1, 'rgba(235, 193, 125, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _renderUnlockedCityBeam(ctx) {
    const pulse = 0.6 + 0.35 * Math.sin(this.time * 2.5);
    ctx.save();
    const beam = ctx.createRadialGradient(1135, 255, 8, 1135, 255, 175);
    beam.addColorStop(0, `rgba(103, 232, 249, ${(0.45 * pulse).toFixed(2)})`);
    beam.addColorStop(0.6, `rgba(253, 230, 138, ${(0.22 * pulse).toFixed(2)})`);
    beam.addColorStop(1, 'rgba(6, 182, 212, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.arc(1135, 255, 175, 0, Math.PI * 2);
    ctx.fill();

    // 浮動入口指示牌
    const bobY = Math.sin(this.time * 2.8) * 5;
    ctx.font = 'bold 18px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
    ctx.fillStyle = 'rgba(12, 20, 34, 0.88)';
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2;
    this._roundRect(ctx, 1005, 125 + bobY, 260, 40, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#a5f3fc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✨ 前往：失落的沙漠城市 ➔', 1135, 146 + bobY);
    ctx.restore();
  }
}
