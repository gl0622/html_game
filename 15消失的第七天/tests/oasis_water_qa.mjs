/**
 * 場景 4《消失的綠洲》水流動畫與水流環境音效自動化 QA 測試
 */

import assert from 'node:assert/strict';

import { EventBus } from '../src/core/EventBus.js';
import { DebugLogger } from '../src/core/DebugLogger.js';
import { GameState } from '../src/core/GameState.js';
import { Oasis } from '../src/scenes/Oasis.js';
import { AudioSystem } from '../src/systems/AudioSystem.js';

function assertFiniteNums(args, apiName) {
  for (const val of args) {
    assert.equal(Number.isFinite(val), true, `${apiName} 收到非有限數值參數: ${val}`);
  }
}

function createMockCanvasCtx() {
  const ctx = {
    canvas: { width: 1600, height: 900 },
    saveCount: 0,
    restoreCount: 0,
    clipCount: 0,
    drawCalls: 0,
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    lineCap: 'butt',
    globalAlpha: 1,
    font: '',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    save() {
      this.saveCount += 1;
    },
    restore() {
      this.restoreCount += 1;
    },
    clip() {
      this.clipCount += 1;
    },
    beginPath() {},
    closePath() {},
    rect(x, y, w, h) {
      assertFiniteNums([x, y, w, h], 'rect');
    },
    moveTo(x, y) {
      assertFiniteNums([x, y], 'moveTo');
    },
    lineTo(x, y) {
      assertFiniteNums([x, y], 'lineTo');
    },
    quadraticCurveTo(cpx, cpy, x, y) {
      assertFiniteNums([cpx, cpy, x, y], 'quadraticCurveTo');
    },
    arc(x, y, r, s, e) {
      assertFiniteNums([x, y, r, s, e], 'arc');
    },
    ellipse(x, y, rx, ry, rot, s, e) {
      assertFiniteNums([x, y, rx, ry, rot, s, e], 'ellipse');
    },
    fill() {
      this.drawCalls += 1;
    },
    stroke() {
      this.drawCalls += 1;
    },
    fillRect(x, y, w, h) {
      assertFiniteNums([x, y, w, h], 'fillRect');
      this.drawCalls += 1;
    },
    fillText(text, x, y) {
      assert.equal(typeof text, 'string');
      assertFiniteNums([x, y], 'fillText');
      this.drawCalls += 1;
    },
    createRadialGradient(x0, y0, r0, x1, y1, r1) {
      assertFiniteNums([x0, y0, r0, x1, y1, r1], 'createRadialGradient');
      return { addColorStop() {} };
    },
    createLinearGradient(x0, y0, x1, y1) {
      assertFiniteNums([x0, y0, x1, y1], 'createLinearGradient');
      return { addColorStop() {} };
    }
  };
  return ctx;
}

function createMockAudioContextClass() {
  return class MockAudioContext {
    constructor() {
      this.sampleRate = 48000;
      this.currentTime = 1.0;
      this.state = 'running';
      this.destination = { kind: 'destination' };
      this.gains = [];
      this.filters = [];
      this.oscillators = [];
    }
    resume() {
      return Promise.resolve();
    }
    createBuffer(channels, length, sampleRate) {
      const data = new Float32Array(length);
      return {
        numberOfChannels: channels,
        length,
        sampleRate,
        getChannelData: () => data
      };
    }
    createBufferSource() {
      return { buffer: null, loop: false, connect() {}, start() {} };
    }
    createBiquadFilter() {
      const node = { type: 'lowpass', frequency: { value: 0 }, Q: { value: 0 }, connect() {} };
      this.filters.push(node);
      return node;
    }
    createOscillator() {
      const osc = {
        type: 'sine',
        frequency: {
          value: 0,
          setValueAtTime() {},
          exponentialRampToValueAtTime() {}
        },
        connect() {},
        start() {},
        stop() {}
      };
      this.oscillators.push(osc);
      return osc;
    }
    createGain() {
      const g = {
        lastTarget: null,
        gain: {
          value: 0,
          setValueAtTime(v) {
            this.value = v;
          },
          linearRampToValueAtTime(v) {
            this.value = v;
          },
          exponentialRampToValueAtTime(v) {
            this.value = v;
          },
          setTargetAtTime(target) {
            g.lastTarget = target;
            this.value = target;
          }
        },
        connect() {}
      };
      this.gains.push(g);
      return g;
    }
  };
}

console.log('=== 開始執行綠洲水流與環境音效專項 QA 測試 ===');

// 1. Oasis 多層次水流動畫：狀態組合、clip 與 save/restore 平衡、移動與 NaN 防護
{
  const eventBus = new EventBus();
  const logger = new DebugLogger(true);
  const gameState = new GameState(eventBus, logger);
  const assetLoader = { get: () => null };
  const oasis = new Oasis({ gameState, assetLoader });

  const initialStreakSnapshot = oasis.waterStreaks.map((s) => `${s.x.toFixed(2)},${s.y.toFixed(2)}`);
  const initialDropSnapshot = oasis.waterfallDrops.map((d) => `${d.x.toFixed(2)},${d.y.toFixed(2)}`);

  for (let i = 0; i < 60; i++) {
    oasis.update(0.016);
  }

  const movedStreak = oasis.waterStreaks.some(
    (s, idx) => `${s.x.toFixed(2)},${s.y.toFixed(2)}` !== initialStreakSnapshot[idx]
  );
  const movedDrop = oasis.waterfallDrops.some(
    (d, idx) => `${d.x.toFixed(2)},${d.y.toFixed(2)}` !== initialDropSnapshot[idx]
  );
  assert.equal(movedStreak, true, '水波流線應隨幀更新移動');
  assert.equal(movedDrop, true, '瀑布落水線應隨幀更新下落');

  // NaN / 異常 dt 防護
  oasis.update(NaN);
  oasis.update(-0.5);
  oasis.update(5);
  assert.equal(Number.isFinite(oasis.time), true);
  assert.equal(oasis.waterStreaks.every((s) => Number.isFinite(s.x) && Number.isFinite(s.y)), true);

  const combos = [
    { repaired: false, opened: false },
    { repaired: true, opened: false },
    { repaired: false, opened: true },
    { repaired: true, opened: true }
  ];

  for (const combo of combos) {
    gameState.updateObjectState('water_wheel', { repaired: combo.repaired });
    gameState.updateObjectState('sluice_gate', { opened: combo.opened });
    oasis.update(0.016);
    assert.equal(oasis._flowSpeedMultiplier, combo.repaired ? 1.45 : 1.0);

    const ctx = createMockCanvasCtx();
    oasis.renderCustomEffects(ctx);
    assert.equal(ctx.saveCount > 0, true);
    assert.equal(ctx.saveCount, ctx.restoreCount, `combo=${JSON.stringify(combo)} 的 save/restore 未成對平衡`);
    assert.equal(ctx.clipCount >= (combo.repaired ? 2 : 1), true, `combo=${JSON.stringify(combo)} 應執行應有的裁切層`);
    assert.equal(ctx.drawCalls > 20, true, '應實際繪製水波、瀑布、水花與場景特效');
  }
  console.log('✔ [1/3] Oasis 水流動態、水域裁切、save/restore 平衡與 4 種狀態組合測試通過');
}

// 1b. 右方木製水車：未修停擺 vs 修復後旋轉、粒子運動、重設停轉與繪製比較
{
  const eventBus = new EventBus();
  const logger = new DebugLogger(true);
  const gameState = new GameState(eventBus, logger);
  const oasis = new Oasis({ gameState, assetLoader: { get: () => null } });

  // 未修復時：保持靜止不旋轉
  for (let i = 0; i < 30; i++) {
    oasis.update(0.016);
  }
  assert.equal(oasis.wheelAngularVel, 0, '未修復水車角速度應為 0');
  assert.equal(oasis.wheelAngle, 0, '未修復水車角度應維持 0');
  const ctxIdle = createMockCanvasCtx();
  oasis.renderCustomEffects(ctxIdle);
  assert.equal(ctxIdle.clipCount, 1, '未修復水車時僅應裁切水域本身');

  // 模擬解開 p10_irrigation_pipes 使 water_wheel.repaired = true
  gameState.updateObjectState('water_wheel', { examined: true, repaired: true });
  for (let i = 0; i < 60; i++) {
    oasis.update(0.016);
  }
  assert.equal(oasis.wheelAngularVel < -1.0, true, '修復水車後應達逆時針目標角速度');
  assert.notEqual(oasis.wheelAngle, 0, '修復水車後旋轉角度應持續改變');
  assert.equal(
    oasis.wheelSprayDrops.every((d) => Number.isFinite(d.x) && Number.isFinite(d.y)),
    true,
    '輪緣甩水粒子座標應皆為有限數值'
  );

  const ctxSpin = createMockCanvasCtx();
  oasis.renderCustomEffects(ctxSpin);
  assert.equal(ctxSpin.saveCount, ctxSpin.restoreCount, '水車旋轉繪製之 save/restore 應平衡');
  assert.equal(ctxSpin.clipCount, 2, '水車旋轉繪製應含水域與水車水面雙裁切');
  assert.equal(ctxSpin.drawCalls > ctxIdle.drawCalls + 25, true, '修復水車後的繪製筆數應顯著增加');

  // 若狀態重置為未修復，應立即停止旋轉
  gameState.updateObjectState('water_wheel', { repaired: false });
  oasis.update(0.016);
  assert.equal(oasis.wheelAngularVel, 0, '重置回未修復狀態時水車應立即停轉');
  console.log('✔ [1b/3] Oasis 右方木製水車修復前後旋轉狀態、繪製平衡與停轉回歸通過');
}

// 2. AudioSystem 無頭環境（無 window）安全切換與狀態驗證
{
  const audio = new AudioSystem();
  audio.unlockAndStartAmbient(); // 無 window 應靜默安全退讓

  audio.setSceneAmbient('oasis');
  assert.equal(audio.waterActive, true);
  assert.equal(audio.waterBoost, false);
  assert.equal(audio._dropletTimer, null);

  audio.setSceneAmbient('oasis', { waterBoost: true });
  assert.equal(audio.waterActive, true);
  assert.equal(audio.waterBoost, true);

  audio.setSceneAmbient('lost_city');
  assert.equal(audio.waterActive, false);
  assert.equal(audio.waterBoost, false);

  assert.equal(audio.setMuted(true), true);
  assert.equal(audio.muted, true);
  assert.equal(audio.setMuted(false), false);
  assert.equal(audio.muted, false);
  assert.equal(audio._dropletTimer, null);
  audio.dispose();
  console.log('✔ [2/3] AudioSystem 無頭環境狀態切換、靜音與計時器安全驗證通過');
}

// 3. AudioSystem 模擬 Web Audio API 節點建構、淡入淡出增益與計時器清理
{
  const prevWindow = globalThis.window;
  globalThis.window = { AudioContext: createMockAudioContextClass() };
  try {
    const audio = new AudioSystem();
    audio.unlockAndStartAmbient();
    assert.equal(audio.ambientStarted, true);
    assert.equal(audio.waterNodesStarted, true);
    assert.equal(audio.windGain.lastTarget, 0.18);
    assert.equal(audio.waterGain.lastTarget, 0);
    assert.equal(audio._dropletTimer, null);

    // 驗證綠洲專用擬真水流緩衝區無 NaN、無削波且 RMS 位於清晰區間
    const oasisWaterBuf = audio._createOasisWaterBuffer(audio.ctx, 1);
    const oasisSamples = oasisWaterBuf.getChannelData(0);
    let oasisSumSq = 0;
    for (let i = 0; i < oasisSamples.length; i++) {
      const s = oasisSamples[i];
      assert.equal(Number.isFinite(s), true, '綠洲水流緩衝區不可含非有限數值');
      assert.equal(Math.abs(s) <= 1, true, '綠洲水流樣本絕對值不可超過 1');
      oasisSumSq += s * s;
    }
    const oasisRms = Math.sqrt(oasisSumSq / oasisSamples.length);
    assert.equal(oasisRms > 0.05 && oasisRms < 0.5, true, `綠洲水流緩衝區 RMS 應位於清晰區間，實測=${oasisRms}`);

    // 進入綠洲：風聲退遠、水流聲淡入，啟動水滴排程
    audio.setSceneAmbient('oasis', { waterBoost: false });
    assert.equal(audio.windGain.lastTarget, 0.045);
    assert.equal(audio.waterGain.lastTarget, 0.28);
    assert.notEqual(audio._dropletTimer, null);
    audio._playWaterDroplet();

    // 水車修復強化水量
    audio.setSceneAmbient('oasis', { waterBoost: true });
    assert.equal(audio.waterGain.lastTarget, 0.38);

    // 靜音應歸零並清除水滴 timer
    audio.setMuted(true);
    assert.equal(audio.windGain.lastTarget, 0);
    assert.equal(audio.waterGain.lastTarget, 0);
    assert.equal(audio._dropletTimer, null);

    // 取消靜音應回復綠洲水流
    audio.setMuted(false);
    assert.equal(audio.waterGain.lastTarget, 0.38);
    assert.notEqual(audio._dropletTimer, null);

    // 切換到其他場景應停用水流與水滴 timer，恢復沙漠風聲
    audio.setSceneAmbient('pyramid', { waterBoost: true });
    assert.equal(audio.waterActive, false);
    assert.equal(audio.windGain.lastTarget, 0.18);
    assert.equal(audio.waterGain.lastTarget, 0);
    assert.equal(audio._dropletTimer, null);

    audio.dispose();
  } finally {
    if (prevWindow === undefined) {
      delete globalThis.window;
    } else {
      globalThis.window = prevWindow;
    }
  }
  console.log('✔ [3/3] AudioSystem 雙層水流濾波器、增益淡入淡出與水滴定時器清理測試通過');
}

console.log('=== 綠洲水流與環境音效專項 QA 測試 100% PASS ===');
