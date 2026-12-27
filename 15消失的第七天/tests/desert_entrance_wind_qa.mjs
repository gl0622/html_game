/**
 * 場景 1《沙漠入口》四層風吹沙塵、下方植物隨風擺動與沙漠陣風吹沙聲 QA 測試
 */

import assert from 'node:assert/strict';

import { EventBus } from '../src/core/EventBus.js';
import { DebugLogger } from '../src/core/DebugLogger.js';
import { GameState } from '../src/core/GameState.js';
import { DesertEntrance } from '../src/scenes/DesertEntrance.js';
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
    quadTips: [],
    drawCalls: 0,
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    lineCap: 'butt',
    font: '',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    save() {
      this.saveCount += 1;
    },
    restore() {
      this.restoreCount += 1;
    },
    translate(x, y) {
      assertFiniteNums([x, y], 'translate');
    },
    rotate(a) {
      assertFiniteNums([a], 'rotate');
    },
    setLineDash() {},
    lineDashOffset: 0,
    beginPath() {},
    closePath() {},
    moveTo(x, y) {
      assertFiniteNums([x, y], 'moveTo');
    },
    lineTo(x, y) {
      assertFiniteNums([x, y], 'lineTo');
    },
    quadraticCurveTo(cpx, cpy, x, y) {
      assertFiniteNums([cpx, cpy, x, y], 'quadraticCurveTo');
      ctx.quadTips.push(`${x.toFixed(2)},${y.toFixed(2)}`);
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
    fillText(text, x, y) {
      assert.equal(typeof text, 'string');
      assertFiniteNums([x, y], 'fillText');
      this.drawCalls += 1;
    },
    createRadialGradient(x0, y0, r0, x1, y1, r1) {
      assertFiniteNums([x0, y0, r0, x1, y1, r1], 'createRadialGradient');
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

console.log('=== 開始執行沙漠入口風沙、植物擺動與沙漠風聲 QA 測試 ===');

// 1. DesertEntrance 四層風沙移動、陣風起伏與下方植物葉片隨風擺動驗證
{
  const eventBus = new EventBus();
  const logger = new DebugLogger(true);
  const gameState = new GameState(eventBus, logger);
  const entrance = new DesertEntrance({ gameState, assetLoader: { get: () => null } });

  assert.equal(entrance.plantClusters.length, 6, '應初始化 6 叢下方沙漠擺動植物');
  assert.equal(entrance.sandParticles.length, 95);
  assert.equal(entrance.duneMist.length, 10);
  assert.equal(entrance.windStreaks.length, 14);
  assert.equal(entrance.groundSand.length, 55);

  const initSand = entrance.sandParticles.map((p) => p.x);
  const initMist = entrance.duneMist.map((m) => m.x);
  const initWind = entrance.windStreaks.map((w) => w.x);
  const initGround = entrance.groundSand.map((g) => g.x);

  const ctxT0 = createMockCanvasCtx();
  entrance.renderCustomEffects(ctxT0);
  assert.equal(ctxT0.saveCount, ctxT0.restoreCount);

  const windSamples = new Set();
  for (let i = 0; i < 60; i++) {
    entrance.update(0.016);
    windSamples.add(entrance._getWindStrength().toFixed(3));
  }
  assert.equal(windSamples.size > 10, true, '陣風強度應隨時間動態起伏');

  assert.equal(entrance.sandParticles.some((p, i) => p.x !== initSand[i]), true);
  assert.equal(entrance.duneMist.some((m, i) => m.x !== initMist[i]), true);
  assert.equal(entrance.windStreaks.some((w, i) => w.x !== initWind[i]), true);
  assert.equal(entrance.groundSand.some((g, i) => g.x !== initGround[i]), true);

  // 異常 dt 防護
  entrance.update(NaN);
  entrance.update(-0.5);
  entrance.update(5);
  assert.equal(Number.isFinite(entrance.time), true);

  // 植物與氣流 quadraticCurveTo 頂端應因陣風時刻改變而真實位移擺動
  const ctxT1 = createMockCanvasCtx();
  entrance.renderCustomEffects(ctxT1);
  assert.equal(ctxT1.saveCount, ctxT1.restoreCount);
  assert.equal(ctxT1.quadTips.length, ctxT0.quadTips.length);
  const anyLeafMoved = ctxT1.quadTips.some((tip, idx) => tip !== ctxT0.quadTips[idx]);
  assert.equal(anyLeafMoved, true, '隨風擺動植物葉尖座標應隨時變動態彎折');

  // 石碑解鎖後與古城開啟狀態渲染也應平衡無錯誤
  gameState.updateObjectState('ancient_stele', { solved: true });
  gameState.updateObjectState('city_gate_exit', { unlocked: true });
  entrance.update(0.016);
  const ctxSolved = createMockCanvasCtx();
  entrance.renderCustomEffects(ctxSolved);
  assert.equal(ctxSolved.saveCount, ctxSolved.restoreCount);
  assert.equal(ctxSolved.drawCalls > 100, true);
  console.log('✔ [1/3] DesertEntrance 四層風沙、6 叢植物隨風擺動與繪製平衡測試通過');
}

// 2. AudioSystem 無頭環境（無 window）沙漠入口風聲狀態切換
{
  const audio = new AudioSystem();
  audio.unlockAndStartAmbient();
  assert.equal(audio.desertWindActive, true);

  audio.setSceneAmbient('lost_city');
  assert.equal(audio.desertWindActive, false);

  audio.setSceneAmbient('desert_entrance');
  assert.equal(audio.desertWindActive, true);
  audio.dispose();
  console.log('✔ [2/3] AudioSystem 無頭環境下沙漠入口風聲狀態切換通過');
}

// 3. AudioSystem 模擬 Web Audio API 雙層呼嘯陣風／吹沙聲與切換靜音驗證
{
  const prevWindow = globalThis.window;
  globalThis.window = { AudioContext: createMockAudioContextClass() };
  try {
    const audio = new AudioSystem();
    audio.unlockAndStartAmbient();
    assert.equal(audio.desertWindNodesStarted, true);
    assert.equal(audio.windGain.lastTarget, 0.18);
    assert.equal(audio.desertGustGain.lastTarget, 0.42);

    // 切換到其他場景：沙漠入口呼嘯陣風與吹沙聲靜音歸零，保留既有風聲曲線
    audio.setSceneAmbient('lost_city', { fountainActive: false });
    assert.equal(audio.desertGustGain.lastTarget, 0);
    assert.equal(audio.windGain.lastTarget, 0.18);

    // 切回沙漠入口：恢復沙漠陣風呼嘯聲
    audio.setSceneAmbient('desert_entrance');
    assert.equal(audio.desertGustGain.lastTarget, 0.42);
    assert.equal(audio.windGain.lastTarget, 0.18);

    // 靜音與解除靜音
    audio.setMuted(true);
    assert.equal(audio.desertGustGain.lastTarget, 0);
    assert.equal(audio.windGain.lastTarget, 0);

    audio.setMuted(false);
    assert.equal(audio.desertGustGain.lastTarget, 0.42);
    assert.equal(audio.windGain.lastTarget, 0.18);

    audio.dispose();
  } finally {
    if (prevWindow === undefined) {
      delete globalThis.window;
    } else {
      globalThis.window = prevWindow;
    }
  }
  console.log('✔ [3/3] AudioSystem 模擬 Web Audio 沙漠陣風與吹沙雙層濾波驗證通過');
}

console.log('=== 沙漠入口風沙、植物擺動與沙漠風聲 QA 測試 100% PASS ===');
