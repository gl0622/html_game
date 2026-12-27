/**
 * 場景 2《失落的沙漠城市》廣場噴泉（深藍池水、內壁裁切、水珠範圍與噴泉環境音效）自動化 QA 測試
 */

import assert from 'node:assert/strict';

import { EventBus } from '../src/core/EventBus.js';
import { DebugLogger } from '../src/core/DebugLogger.js';
import { GameState } from '../src/core/GameState.js';
import { LostCity } from '../src/scenes/LostCity.js';
import { AudioSystem } from '../src/systems/AudioSystem.js';

function assertFiniteNums(args, apiName) {
  for (const val of args) {
    assert.equal(Number.isFinite(val), true, `${apiName} 收到非有限數值: ${val}`);
  }
}

function createMockCanvasCtx() {
  const ctx = {
    canvas: { width: 1600, height: 900 },
    saveCount: 0,
    restoreCount: 0,
    clipCalls: [],
    ellipses: [],
    gradientStops: [],
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    lineCap: 'butt',
    shadowColor: '',
    shadowBlur: 0,
    save() {
      this.saveCount += 1;
    },
    restore() {
      this.restoreCount += 1;
    },
    clip(rule) {
      this.clipCalls.push(rule || 'nonzero');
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
      ctx.ellipses.push({ x, y, rx, ry });
    },
    fill() {},
    stroke() {},
    fillRect(x, y, w, h) {
      assertFiniteNums([x, y, w, h], 'fillRect');
    },
    createRadialGradient(x0, y0, r0, x1, y1, r1) {
      assertFiniteNums([x0, y0, r0, x1, y1, r1], 'createRadialGradient');
      return {
        addColorStop(offset, color) {
          ctx.gradientStops.push({ offset, color });
        }
      };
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
      return { type: 'lowpass', frequency: { value: 0 }, Q: { value: 0 }, connect() {} };
    }
    createOscillator() {
      return {
        type: 'sine',
        frequency: { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} },
        connect() {},
        start() {},
        stop() {}
      };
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
      return g;
    }
  };
}

console.log('=== 開始執行失落沙漠城市噴泉水池與音效專項 QA 測試 ===');

// 1. LostCity 深藍水池、內壁裁切（不覆蓋外壁）、中盆蓄水與水珠池內約束驗證
{
  const eventBus = new EventBus();
  const logger = new DebugLogger(true);
  const gameState = new GameState(eventBus, logger);
  const lc = new LostCity({ gameState, assetLoader: { get: () => null } });

  // 未修復時：不應觸發池水裁切
  const ctxDry = createMockCanvasCtx();
  lc.update(0.016);
  lc.renderCustomEffects(ctxDry);
  assert.equal(ctxDry.clipCalls.length, 0);
  assert.equal(ctxDry.saveCount, ctxDry.restoreCount);

  // 修復噴泉後
  gameState.updateObjectState('plaza_fountain', { examined: true, repaired: true, emptied: true });

  for (let frame = 0; frame < 120; frame++) {
    lc.update(0.016);
    for (const p of lc.droplets) {
      assert.equal(Number.isFinite(p.x) && Number.isFinite(p.y), true, '水珠座標不可為 NaN');
      assert.equal(p.x >= 660 && p.x <= 1016, true, `水珠水平超出池壁: x=${p.x}`);
      assert.equal(p.y <= 682, true, `水珠垂直落出底池水面: y=${p.y}`);
    }
  }

  // 異常 dt 防護
  lc.update(NaN);
  lc.update(-0.5);
  lc.update(5);
  assert.equal(Number.isFinite(lc.time), true);

  const ctxWet = createMockCanvasCtx();
  lc.renderCustomEffects(ctxWet);
  assert.equal(ctxWet.saveCount, ctxWet.restoreCount, 'save/restore 必須成對平衡');
  assert.equal(ctxWet.clipCalls.length >= 2, true, '應包含底池與中盆兩層裁切');
  assert.equal(ctxWet.clipCalls[0], 'evenodd', '底層大水池須使用 evenodd 扣除池心石柱');

  // 檢驗底池橢圓嚴格在前景外壁 y=698 之上（666 + 30 = 696 < 698）與中盆對齊 x=838
  const poolRim = ctxWet.ellipses[0];
  assert.equal(poolRim.x, 838);
  assert.equal(poolRim.y, 666);
  assert.equal(poolRim.rx, 178);
  assert.equal(poolRim.ry, 30);
  assert.equal(poolRim.y + poolRim.ry < 698, true, '池水下緣必須嚴格不覆蓋前景石圍欄外壁');

  const hasDeepBlue = ctxWet.gradientStops.some((s) => s.color.includes('12, 74, 110') || s.color.includes('8, 47, 73'));
  assert.equal(hasDeepBlue, true, '水池應採用加深深湛藍／深海藍漸層');
  console.log('✔ [1/3] LostCity 深藍池水、內壁裁切邊界與水珠池內運動測試通過');
}

// 2. AudioSystem 無頭環境（無 window）噴泉環境音狀態切換驗證
{
  const audio = new AudioSystem();
  audio.unlockAndStartAmbient();

  audio.setSceneAmbient('lost_city', { fountainActive: false });
  assert.equal(audio.fountainActive, false);

  audio.setSceneAmbient('lost_city', { fountainActive: true });
  assert.equal(audio.fountainActive, true);
  assert.equal(audio.waterActive, false);

  audio.setSceneAmbient('oasis', { waterBoost: true, fountainActive: true });
  assert.equal(audio.waterActive, true);
  assert.equal(audio.fountainActive, false);
  audio.dispose();
  console.log('✔ [2/3] AudioSystem 無頭環境下噴泉音效狀態切換測試通過');
}

// 3. AudioSystem 模擬 Web Audio API 雙層噴泉濾波器與音量平滑過渡測試
{
  const prevWindow = globalThis.window;
  globalThis.window = { AudioContext: createMockAudioContextClass() };
  try {
    const audio = new AudioSystem();
    audio.unlockAndStartAmbient();
    assert.equal(audio.fountainNodesStarted, true);
    assert.equal(audio.windGain.lastTarget, 0.18);
    assert.equal(audio.fountainGain.lastTarget, 0);

    // 場景 2 未修噴泉：僅沙漠風聲
    audio.setSceneAmbient('lost_city', { fountainActive: false });
    assert.equal(audio.windGain.lastTarget, 0.18);
    assert.equal(audio.fountainGain.lastTarget, 0);

    // 驗證噴泉專用微粒氣泡／水花緩衝區無 NaN、無削波溢位且 RMS 位於柔和區間
    const granularBuf = audio._createFountainGranularBuffer(audio.ctx, 1);
    const granularSamples = granularBuf.getChannelData(0);
    let sumSq = 0;
    for (let i = 0; i < granularSamples.length; i++) {
      const s = granularSamples[i];
      assert.equal(Number.isFinite(s), true, '噴泉微粒緩衝區不可含非有限數值');
      assert.equal(Math.abs(s) <= 1, true, '噴泉微粒樣本絕對值不可超過 1');
      sumSq += s * s;
    }
    const rms = Math.sqrt(sumSq / granularSamples.length);
    assert.equal(rms > 0.01 && rms < 0.5, true, `噴泉微粒緩衝區 RMS 應位於柔和正常區間，實測=${rms}`);

    // 場景 2 修復噴泉後：三層擬真水花／氣泡／水珠柔和淡入，風聲調降以凸顯噴泉
    audio.setSceneAmbient('lost_city', { fountainActive: true });
    assert.equal(audio.windGain.lastTarget, 0.08);
    assert.equal(audio.waterGain.lastTarget, 0);
    assert.equal(audio.fountainGain.lastTarget, 0.28);
    assert.notEqual(audio._fountainSplashTimer, null, '噴泉啟動後應排程隨機水珠計時器');
    audio._playFountainSplash();

    // 靜音與取消靜音
    audio.setMuted(true);
    assert.equal(audio.windGain.lastTarget, 0);
    assert.equal(audio.fountainGain.lastTarget, 0);
    assert.equal(audio._fountainSplashTimer, null, '靜音後應清除噴泉水珠計時器');
    audio.setMuted(false);
    assert.equal(audio.fountainGain.lastTarget, 0.28);
    assert.notEqual(audio._fountainSplashTimer, null, '取消靜音後應重新排程噴泉水珠計時器');

    // 切往綠洲與旅館，噴泉水聲淡出歸零且水珠計時器停止
    audio.setSceneAmbient('oasis', { waterBoost: false, fountainActive: true });
    assert.equal(audio.fountainGain.lastTarget, 0);
    assert.equal(audio._fountainSplashTimer, null, '離開失落城市後應清除噴泉水珠計時器');
    assert.equal(audio.waterGain.lastTarget, 0.28);

    audio.setSceneAmbient('seven_day_inn', { waterBoost: true, fountainActive: true });
    assert.equal(audio.waterGain.lastTarget, 0);
    assert.equal(audio.fountainGain.lastTarget, 0);
    assert.equal(audio.windGain.lastTarget, 0.18);

    // 再度開啟噴泉並測試 dispose() 能確實清理水珠計時器
    audio.setSceneAmbient('lost_city', { fountainActive: true });
    assert.notEqual(audio._fountainSplashTimer, null);
    audio.dispose();
    assert.equal(audio._fountainSplashTimer, null, 'dispose() 應清除噴泉水珠計時器');
  } finally {
    if (prevWindow === undefined) {
      delete globalThis.window;
    } else {
      globalThis.window = prevWindow;
    }
  }
  console.log('✔ [3/3] AudioSystem 模擬 Web Audio 雙層噴泉濾波器與淡入淡出驗證通過');
}

console.log('=== 失落沙漠城市噴泉水池與音效專項 QA 測試 100% PASS ===');
