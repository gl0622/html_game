/**
 * 場景 5《被埋藏的地下市場》下方暗河運河動態水流與水聲自動化 QA 測試
 */

import assert from 'node:assert/strict';

import { EventBus } from '../src/core/EventBus.js';
import { DebugLogger } from '../src/core/DebugLogger.js';
import { GameState } from '../src/core/GameState.js';
import { UndergroundMarket } from '../src/scenes/UndergroundMarket.js';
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
    shadowColor: '',
    shadowBlur: 0,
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

console.log('=== 開始執行地下市場暗河水流與音效專項 QA 測試 ===');

// 1. UndergroundMarket 水道流動更新、西南順流方向、2 層水域裁切與 save/restore 平衡
{
  const eventBus = new EventBus();
  const logger = new DebugLogger(true);
  const gameState = new GameState(eventBus, logger);
  const market = new UndergroundMarket({ gameState, assetLoader: { get: () => null } });

  const prevUp = market.upstreamStreaks.map((s) => ({ x: s.x, y: s.y }));
  const prevCanal = market.canalStreaks.map((s) => ({ x: s.x, y: s.y }));
  const prevDrops = market.bridgeDrops.map((d) => ({ x: d.x, y: d.y }));

  // 單步確認由右上往左下順流（dx < 0, dy > 0）
  market.update(0.016);
  const movedSW = market.canalStreaks.some((s, idx) => s.x < prevCanal[idx].x && s.y > prevCanal[idx].y);
  assert.equal(movedSW, true, '運河水波應呈現由右上往左下順流方向');

  for (let i = 0; i < 60; i++) {
    market.update(0.016);
    for (const d of market.bridgeDrops) {
      assert.equal(d.y >= 724 && d.y <= 782, true, `橋下水簾縱向不可飄出空氣/岸邊: y=${d.y}`);
      assert.equal(d.x >= 1044 && d.x <= 1144, true, `橋下水簾橫向不可超出石洞: x=${d.x}`);
    }
    for (const p of market.bridgeSplashes) {
      assert.equal(p.y >= 736 && p.y <= 776, true, `飛沫粒子不可飛離橋下水面區: y=${p.y}`);
    }
  }

  assert.equal(
    market.upstreamStreaks.some((s, i) => s.x !== prevUp[i].x || s.y !== prevUp[i].y),
    true,
    '上游暗河波紋應持續移動'
  );
  assert.equal(
    market.bridgeDrops.some((d, i) => d.x !== prevDrops[i].x || d.y !== prevDrops[i].y),
    true,
    '小拱橋跌水線段應持續流動'
  );

  // 異常 dt 防護
  market.update(NaN);
  market.update(-0.5);
  market.update(5);
  assert.equal(Number.isFinite(market.time), true);
  assert.equal(
    market.canalStreaks.every((s) => Number.isFinite(s.x) && Number.isFinite(s.y)) &&
      market.bridgeSplashes.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y)),
    true
  );

  const combos = [
    { balanced: false, solved: false },
    { balanced: true, solved: true }
  ];
  for (const combo of combos) {
    gameState.updateObjectState('ancient_scale', { balanced: combo.balanced });
    gameState.updateObjectState('golden_altar', { solved: combo.solved });
    market.update(0.016);

    const ctx = createMockCanvasCtx();
    market.renderCustomEffects(ctx);
    assert.equal(ctx.saveCount, ctx.restoreCount, `combo=${JSON.stringify(combo)} 的 save/restore 未成對平衡`);
    assert.equal(ctx.clipCount, 3, '應分別裁切上游水道、前景主運河與橋下水簾三處有水區');
    assert.equal(ctx.drawCalls > 40, true);
  }
  console.log('✔ [1/3] UndergroundMarket 上游／主運河左下流動、橋下跌水邊界與三層裁切測試通過');
}

// 2. AudioSystem 無頭環境下 underground_market 狀態切換
{
  const audio = new AudioSystem();
  audio.unlockAndStartAmbient();

  audio.setSceneAmbient('underground_market');
  assert.equal(audio.canalActive, true);
  assert.equal(audio.waterActive, false);
  assert.equal(audio.fountainActive, false);
  assert.equal(audio._dropletTimer, null);

  audio.setSceneAmbient('ancient_library');
  assert.equal(audio.canalActive, false);
  audio.dispose();
  console.log('✔ [2/3] AudioSystem 無頭環境下地下市場運河水聲狀態切換測試通過');
}

// 3. AudioSystem 模擬 Web Audio API 地底暗河雙層濾波器與洞窟滴水排程驗證
{
  const prevWindow = globalThis.window;
  globalThis.window = { AudioContext: createMockAudioContextClass() };
  try {
    const audio = new AudioSystem();
    audio.unlockAndStartAmbient();
    assert.equal(audio.canalNodesStarted, true);
    assert.equal(audio.canalGain.lastTarget, 0);

    // 進入地下市場：啟用地底運河水聲與水滴聲，風聲退至 0.03
    audio.setSceneAmbient('underground_market');
    assert.equal(audio.canalActive, true);
    assert.equal(audio.canalGain.lastTarget, 0.145);
    assert.equal(audio.windGain.lastTarget, 0.03);
    assert.equal(audio.waterGain.lastTarget, 0);
    assert.equal(audio.fountainGain.lastTarget, 0);
    assert.notEqual(audio._dropletTimer, null);

    // 靜音應全部歸零並清除滴水排程
    audio.setMuted(true);
    assert.equal(audio.canalGain.lastTarget, 0);
    assert.equal(audio.windGain.lastTarget, 0);
    assert.equal(audio._dropletTimer, null);

    // 解除靜音應恢復運河水聲與滴水排程
    audio.setMuted(false);
    assert.equal(audio.canalGain.lastTarget, 0.145);
    assert.notEqual(audio._dropletTimer, null);

    // 離開前往地下圖書館，運河水聲歸零且停止滴水
    audio.setSceneAmbient('ancient_library');
    assert.equal(audio.canalActive, false);
    assert.equal(audio.canalGain.lastTarget, 0);
    assert.equal(audio.windGain.lastTarget, 0.18);
    assert.equal(audio._dropletTimer, null);

    audio.dispose();
  } finally {
    if (prevWindow === undefined) {
      delete globalThis.window;
    } else {
      globalThis.window = prevWindow;
    }
  }
  console.log('✔ [3/3] AudioSystem 地底暗河雙層濾波器、滴水排程與切換清理驗證通過');
}

console.log('=== 地下市場暗河水流與音效專項 QA 測試 100% PASS ===');
