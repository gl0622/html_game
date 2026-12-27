/**
 * 遊戲音效與多場景環境氛圍系統（純 Web Audio API 合成，零外部素材依賴）
 * - 沙漠環境風聲與場景 1《沙漠入口》陣風呼嘯／吹沙聲
 * - 場景 2《失落的沙漠城市》廣場噴泉微粒水花、氣泡落水與隨機水珠聲
 * - 場景 4《消失的綠洲》三層擬真瀑布奔流／溪流氣泡微粒／水花高光與動態水珠聲
 * - 場景 5《被埋藏的地下市場》地底拱廊暗河迴響、橋下潺潺水聲與水滴聲
 */

export class AudioSystem {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.ambientStarted = false;
    this.windGain = null;

    this.desertWindActive = true;
    this.desertGustGain = null;
    this.desertWindNodesStarted = false;

    this.currentSceneId = 'desert_entrance';
    this.waterBoost = false;
    this.waterActive = false;
    this.waterGain = null;
    this.waterNodesStarted = false;
    this._dropletTimer = null;

    this.fountainActive = false;
    this.fountainGain = null;
    this.fountainNodesStarted = false;
    this._fountainSplashTimer = null;

    this.canalActive = false;
    this.canalGain = null;
    this.canalNodesStarted = false;
  }

  _ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _createSeamlessPinkNoiseBuffer(ctx, durationSec = 3) {
    const bufferSize = Math.floor(ctx.sampleRate * durationSec);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let b0 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.96 * b0 + white * 0.04;
      data[i] = b0 * 0.34;
    }
    // 頭尾平滑淡接避免 loop 接縫產生咔噠雜音
    const fadeSamples = Math.min(Math.floor(ctx.sampleRate * 0.08), Math.floor(bufferSize * 0.1));
    for (let i = 0; i < fadeSamples; i++) {
      const t = i / fadeSamples;
      const tailIdx = bufferSize - fadeSamples + i;
      const blended = data[i] * t + data[tailIdx] * (1 - t);
      data[i] = blended;
      data[tailIdx] = blended;
    }
    return noiseBuffer;
  }

  /**
   * 預渲染無縫微粒噴泉 Buffer（細水絲柔底 + Minnaert 上滑氣泡共振 + 細碎水花拍擊脈衝）
   */
  _createFountainGranularBuffer(ctx, durationSec = 4) {
    const sr = ctx.sampleRate;
    const bufferSize = Math.floor(sr * durationSec);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, sr);
    const data = noiseBuffer.getChannelData(0);

    // 1. 細水絲柔底（低通微噪結合週期包絡，避免平直機械噪音）
    const twoPiOverSize = (Math.PI * 2) / bufferSize;
    let lp = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      lp = 0.72 * lp + white * 0.28;
      const env = 0.88 + 0.12 * Math.sin(twoPiOverSize * 2 * i) * Math.cos(twoPiOverSize * 3 * i);
      data[i] = lp * 0.045 * env;
    }
    const fadeSamples = Math.min(Math.floor(sr * 0.08), Math.floor(bufferSize * 0.1));
    for (let i = 0; i < fadeSamples; i++) {
      const t = i / fadeSamples;
      const tailIdx = bufferSize - fadeSamples + i;
      const blended = data[i] * t + data[tailIdx] * (1 - t);
      data[i] = blended;
      data[tailIdx] = blended;
    }

    // 2. Minnaert 物理氣泡共振層（小／中／大氣泡上滑咕嚕音，wrap-around 確保無縫）
    const bubbleCount = Math.max(24, Math.round(55 * durationSec));
    const attackSamples = Math.max(1, Math.floor(sr * 0.0015));
    for (let b = 0; b < bubbleCount; b++) {
      const r = Math.random();
      let f0;
      let dur;
      let amp;
      if (r < 0.65) {
        f0 = 1300 + Math.random() * 1600;
        dur = 0.014 + Math.random() * 0.016;
        amp = 0.035 + Math.random() * 0.045;
      } else if (r < 0.92) {
        f0 = 750 + Math.random() * 550;
        dur = 0.025 + Math.random() * 0.023;
        amp = 0.055 + Math.random() * 0.055;
      } else {
        f0 = 480 + Math.random() * 270;
        dur = 0.04 + Math.random() * 0.03;
        amp = 0.07 + Math.random() * 0.06;
      }

      const chirp = 0.16 + Math.random() * 0.22;
      const len = Math.max(attackSamples + 2, Math.floor(sr * dur));
      const startIdx = Math.floor(Math.random() * bufferSize);
      let phase = Math.random() * Math.PI * 2;

      for (let k = 0; k < len; k++) {
        const progress = k / len;
        const attack = k < attackSamples ? k / attackSamples : 1;
        const decay = Math.exp(-5.2 * progress);
        const freq = f0 * (1 + chirp * progress);
        phase += (Math.PI * 2 * freq) / sr;
        const idx = (startIdx + k) % bufferSize;
        data[idx] += Math.sin(phase) * amp * attack * decay;
      }
    }

    // 3. 細碎水花拍擊水面脈衝層（差分去悶聲 + 輕低通防刺耳）
    const splashCount = Math.max(32, Math.round(80 * durationSec));
    const splashAttackSamples = Math.max(1, Math.floor(sr * 0.001));
    for (let s = 0; s < splashCount; s++) {
      const dur = 0.01 + Math.random() * 0.022;
      const amp = 0.06 + Math.random() * 0.08;
      const len = Math.max(splashAttackSamples + 2, Math.floor(sr * dur));
      const startIdx = Math.floor(Math.random() * bufferSize);
      let prevWhite = 0;
      let smooth = 0;

      for (let k = 0; k < len; k++) {
        const w = Math.random() * 2 - 1;
        const hp = w - 0.55 * prevWhite;
        prevWhite = w;
        smooth = 0.45 * smooth + 0.55 * hp;
        const progress = k / len;
        const attack = k < splashAttackSamples ? k / splashAttackSamples : 1;
        const decay = Math.exp(-6.0 * progress);
        const idx = (startIdx + k) % bufferSize;
        data[idx] += smooth * amp * attack * decay;
      }
    }

    // 4. 軟限幅確保輸出安全無削波
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.tanh(data[i] * 1.1) * 0.85;
    }

    return noiseBuffer;
  }

  /**
   * 預渲染無縫綠洲水流 Buffer（寬頻瀑布溪流基底 + Minnaert 溪流氣泡共振 + 細碎水花拍擊脈衝）
   */
  _createOasisWaterBuffer(ctx, durationSec = 4) {
    const sr = ctx.sampleRate;
    const bufferSize = Math.floor(sr * durationSec);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, sr);
    const data = noiseBuffer.getChannelData(0);

    // 1. 寬頻瀑布與溪流水流基底
    const twoPiOverSize = (Math.PI * 2) / bufferSize;
    let lp = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      lp = 0.62 * lp + white * 0.38;
      const env = 0.9 + 0.1 * Math.sin(twoPiOverSize * 2 * i) * Math.cos(twoPiOverSize * 3 * i);
      data[i] = lp * 0.24 * env;
    }
    const fadeSamples = Math.min(Math.floor(sr * 0.08), Math.floor(bufferSize * 0.1));
    for (let i = 0; i < fadeSamples; i++) {
      const t = i / fadeSamples;
      const tailIdx = bufferSize - fadeSamples + i;
      const blended = data[i] * t + data[tailIdx] * (1 - t);
      data[i] = blended;
      data[tailIdx] = blended;
    }

    // 2. 密集 Minnaert 溪流氣泡共振層
    const bubbleCount = Math.max(40, Math.round(95 * durationSec));
    const attackSamples = Math.max(1, Math.floor(sr * 0.0015));
    for (let b = 0; b < bubbleCount; b++) {
      const r = Math.random();
      let f0;
      let dur;
      let amp;
      if (r < 0.58) {
        f0 = 1100 + Math.random() * 1300;
        dur = 0.012 + Math.random() * 0.014;
        amp = 0.05 + Math.random() * 0.055;
      } else if (r < 0.9) {
        f0 = 550 + Math.random() * 550;
        dur = 0.022 + Math.random() * 0.023;
        amp = 0.075 + Math.random() * 0.065;
      } else {
        f0 = 320 + Math.random() * 230;
        dur = 0.038 + Math.random() * 0.03;
        amp = 0.095 + Math.random() * 0.07;
      }

      const chirp = 0.18 + Math.random() * 0.24;
      const len = Math.max(attackSamples + 2, Math.floor(sr * dur));
      const startIdx = Math.floor(Math.random() * bufferSize);
      let phase = Math.random() * Math.PI * 2;
      for (let k = 0; k < len; k++) {
        const progress = k / len;
        const attack = k < attackSamples ? k / attackSamples : 1;
        const decay = Math.exp(-5.0 * progress);
        const freq = f0 * (1 + chirp * progress);
        phase += (Math.PI * 2 * freq) / sr;
        const idx = (startIdx + k) % bufferSize;
        data[idx] += Math.sin(phase) * amp * attack * decay;
      }
    }

    // 3. 瀑布與水車細碎水花拍擊脈衝層
    const splashCount = Math.max(48, Math.round(110 * durationSec));
    const splashAttack = Math.max(1, Math.floor(sr * 0.001));
    for (let s = 0; s < splashCount; s++) {
      const dur = 0.01 + Math.random() * 0.014;
      const amp = 0.08 + Math.random() * 0.095;
      const len = Math.max(splashAttack + 2, Math.floor(sr * dur));
      const startIdx = Math.floor(Math.random() * bufferSize);
      let prevWhite = 0;
      let smooth = 0;
      for (let k = 0; k < len; k++) {
        const w = Math.random() * 2 - 1;
        const hp = w - 0.55 * prevWhite;
        prevWhite = w;
        smooth = 0.45 * smooth + 0.55 * hp;
        const progress = k / len;
        const attack = k < splashAttack ? k / splashAttack : 1;
        const decay = Math.exp(-5.8 * progress);
        const idx = (startIdx + k) % bufferSize;
        data[idx] += smooth * amp * attack * decay;
      }
    }

    // 4. 軟限幅確保輸出安全無削波
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.tanh(data[i] * 1.15) * 0.88;
    }

    return noiseBuffer;
  }

  _initWindAmbient(ctx) {
    if (this.ambientStarted) return;
    const noiseBuffer = this._createSeamlessPinkNoiseBuffer(ctx, 3);
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 380;
    filter.Q.value = 1.6;

    this.windGain = ctx.createGain();
    this.windGain.gain.value = 0;

    src.connect(filter);
    filter.connect(this.windGain);
    this.windGain.connect(ctx.destination);
    src.start();
    this.ambientStarted = true;
  }

  _initWaterAmbient(ctx) {
    if (this.waterNodesStarted) return;
    this.waterGain = ctx.createGain();
    this.waterGain.gain.value = 0;
    this.waterGain.connect(ctx.destination);

    // 層 1：瀑布落水與深潭奔流基底
    const baseSrc = ctx.createBufferSource();
    baseSrc.buffer = this._createOasisWaterBuffer(ctx, 3);
    baseSrc.loop = true;

    const baseFilter = ctx.createBiquadFilter();
    baseFilter.type = 'lowpass';
    baseFilter.frequency.value = 680;
    baseFilter.Q.value = 0.75;

    const baseSubGain = ctx.createGain();
    baseSubGain.gain.value = 0.85;
    baseSrc.connect(baseFilter);
    baseFilter.connect(baseSubGain);
    baseSubGain.connect(this.waterGain);

    // 層 2：潺潺溪流與氣泡微粒主層（與層 1 使用不同循環秒數避免相位干涉）
    const streamSrc = ctx.createBufferSource();
    streamSrc.buffer = this._createOasisWaterBuffer(ctx, 4);
    streamSrc.loop = true;

    const streamFilter = ctx.createBiquadFilter();
    streamFilter.type = 'bandpass';
    streamFilter.frequency.value = 1550;
    streamFilter.Q.value = 0.6;

    const streamSubGain = ctx.createGain();
    streamSubGain.gain.value = 1.05;
    streamSrc.connect(streamFilter);
    streamFilter.connect(streamSubGain);
    streamSubGain.connect(this.waterGain);

    // 層 3：瀑布與水車表層細碎水花高光
    const sparkleSrc = ctx.createBufferSource();
    sparkleSrc.buffer = streamSrc.buffer;
    sparkleSrc.loop = true;

    const sparkleFilter = ctx.createBiquadFilter();
    sparkleFilter.type = 'bandpass';
    sparkleFilter.frequency.value = 3100;
    sparkleFilter.Q.value = 0.9;

    const sparkleSubGain = ctx.createGain();
    sparkleSubGain.gain.value = 0.45;
    sparkleSrc.connect(sparkleFilter);
    sparkleFilter.connect(sparkleSubGain);
    sparkleSubGain.connect(this.waterGain);

    baseSrc.start();
    streamSrc.start();
    sparkleSrc.start();
    this.waterNodesStarted = true;
  }

  _initFountainAmbient(ctx) {
    if (this.fountainNodesStarted) return;
    this.fountainGain = ctx.createGain();
    this.fountainGain.gain.value = 0;
    this.fountainGain.connect(ctx.destination);

    // 層 1：溫潤水簾落盆基底（移除掃頻 LFO 以免產生風聲／白噪音掃頻感）
    const basinSrc = ctx.createBufferSource();
    basinSrc.buffer = this._createSeamlessPinkNoiseBuffer(ctx, 3);
    basinSrc.loop = true;

    const basinFilter = ctx.createBiquadFilter();
    basinFilter.type = 'bandpass';
    basinFilter.frequency.value = 720;
    basinFilter.Q.value = 0.85;

    const basinSubGain = ctx.createGain();
    basinSubGain.gain.value = 0.72;
    basinSrc.connect(basinFilter);
    basinFilter.connect(basinSubGain);
    basinSubGain.connect(this.fountainGain);

    // 層 2：Minnaert 氣泡共振與細碎水花微粒層
    const spraySrc = ctx.createBufferSource();
    spraySrc.buffer = this._createFountainGranularBuffer(ctx, 4);
    spraySrc.loop = true;

    const sprayFilter = ctx.createBiquadFilter();
    sprayFilter.type = 'bandpass';
    sprayFilter.frequency.value = 1650;
    sprayFilter.Q.value = 0.55;

    const spraySubGain = ctx.createGain();
    spraySubGain.gain.value = 0.82;
    spraySrc.connect(sprayFilter);
    sprayFilter.connect(spraySubGain);
    spraySubGain.connect(this.fountainGain);

    basinSrc.start();
    spraySrc.start();
    this.fountainNodesStarted = true;
  }

  _initCanalAmbient(ctx) {
    if (this.canalNodesStarted) return;
    this.canalGain = ctx.createGain();
    this.canalGain.gain.value = 0;
    this.canalGain.connect(ctx.destination);

    // 層 1：地底拱廊低沉暗河水流迴響
    const deepSrc = ctx.createBufferSource();
    deepSrc.buffer = this._createSeamlessPinkNoiseBuffer(ctx, 3);
    deepSrc.loop = true;

    const deepFilter = ctx.createBiquadFilter();
    deepFilter.type = 'lowpass';
    deepFilter.frequency.value = 310;
    deepFilter.Q.value = 1.2;

    const deepLfo = ctx.createOscillator();
    deepLfo.type = 'sine';
    deepLfo.frequency.value = 0.19;
    const deepLfoDepth = ctx.createGain();
    deepLfoDepth.gain.value = 70;
    deepLfo.connect(deepLfoDepth);
    deepLfoDepth.connect(deepFilter.frequency);

    const deepSubGain = ctx.createGain();
    deepSubGain.gain.value = 0.65;
    deepSrc.connect(deepFilter);
    deepFilter.connect(deepSubGain);
    deepSubGain.connect(this.canalGain);

    // 層 2：橋下小跌水與運河潺潺水聲
    const brookSrc = ctx.createBufferSource();
    brookSrc.buffer = this._createSeamlessPinkNoiseBuffer(ctx, 3);
    brookSrc.loop = true;

    const brookFilter = ctx.createBiquadFilter();
    brookFilter.type = 'bandpass';
    brookFilter.frequency.value = 1280;
    brookFilter.Q.value = 1.7;

    const brookLfo = ctx.createOscillator();
    brookLfo.type = 'sine';
    brookLfo.frequency.value = 0.55;
    const brookLfoDepth = ctx.createGain();
    brookLfoDepth.gain.value = 240;
    brookLfo.connect(brookLfoDepth);
    brookLfoDepth.connect(brookFilter.frequency);

    const brookSubGain = ctx.createGain();
    brookSubGain.gain.value = 0.35;
    brookSrc.connect(brookFilter);
    brookFilter.connect(brookSubGain);
    brookSubGain.connect(this.canalGain);

    deepSrc.start();
    deepLfo.start();
    brookSrc.start();
    brookLfo.start();
    this.canalNodesStarted = true;
  }

  _initDesertWindAmbient(ctx) {
    if (this.desertWindNodesStarted) return;
    this.desertGustGain = ctx.createGain();
    this.desertGustGain.gain.value = 0;
    this.desertGustGain.connect(ctx.destination);

    // 層 1：低沉呼嘯沙漠陣風
    const howlSrc = ctx.createBufferSource();
    howlSrc.buffer = this._createSeamlessPinkNoiseBuffer(ctx, 3);
    howlSrc.loop = true;

    const howlFilter = ctx.createBiquadFilter();
    howlFilter.type = 'bandpass';
    howlFilter.frequency.value = 520;
    howlFilter.Q.value = 2.8;

    const howlLfo = ctx.createOscillator();
    howlLfo.type = 'sine';
    howlLfo.frequency.value = 0.16;
    const howlLfoDepth = ctx.createGain();
    howlLfoDepth.gain.value = 220;
    howlLfo.connect(howlLfoDepth);
    howlLfoDepth.connect(howlFilter.frequency);

    const howlSubGain = ctx.createGain();
    howlSubGain.gain.value = 0.95;
    howlSrc.connect(howlFilter);
    howlFilter.connect(howlSubGain);
    howlSubGain.connect(this.desertGustGain);

    // 層 2：吹沙掠過草叢與地面沙沙聲
    const gritSrc = ctx.createBufferSource();
    gritSrc.buffer = this._createSeamlessPinkNoiseBuffer(ctx, 3);
    gritSrc.loop = true;

    const gritFilter = ctx.createBiquadFilter();
    gritFilter.type = 'bandpass';
    gritFilter.frequency.value = 2100;
    gritFilter.Q.value = 1.4;

    const gritLfo = ctx.createOscillator();
    gritLfo.type = 'sine';
    gritLfo.frequency.value = 0.34;
    const gritLfoDepth = ctx.createGain();
    gritLfoDepth.gain.value = 550;
    gritLfo.connect(gritLfoDepth);
    gritLfoDepth.connect(gritFilter.frequency);

    const gritSubGain = ctx.createGain();
    gritSubGain.gain.value = 0.65;
    gritSrc.connect(gritFilter);
    gritFilter.connect(gritSubGain);
    gritSubGain.connect(this.desertGustGain);

    howlSrc.start();
    howlLfo.start();
    gritSrc.start();
    gritLfo.start();
    this.desertWindNodesStarted = true;
  }

  unlockAndStartAmbient() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    try {
      this._initWindAmbient(ctx);
      this._initDesertWindAmbient(ctx);
      this._initWaterAmbient(ctx);
      this._initFountainAmbient(ctx);
      this._initCanalAmbient(ctx);
      this._applyAmbientLevels();
    } catch {
      // 安全退讓
    }
  }

  setSceneAmbient(sceneId, { waterBoost = false, fountainActive = false } = {}) {
    this.currentSceneId = sceneId || 'desert_entrance';
    this.desertWindActive = this.currentSceneId === 'desert_entrance';
    this.waterBoost = Boolean(waterBoost);
    this.waterActive = this.currentSceneId === 'oasis';
    this.fountainActive = this.currentSceneId === 'lost_city' && Boolean(fountainActive);
    this.canalActive = this.currentSceneId === 'underground_market';
    this._applyAmbientLevels();
  }

  _applyAmbientLevels() {
    this._syncDropletLoop();
    this._syncFountainSplashLoop();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const windTarget = this.muted
      ? 0
      : this.canalActive
        ? 0.03
        : this.waterActive
          ? 0.045
          : this.fountainActive
            ? 0.08
            : 0.18;
    const desertGustTarget = this.muted || !this.desertWindActive ? 0 : 0.42;
    const waterTarget = this.muted || !this.waterActive ? 0 : this.waterBoost ? 0.38 : 0.28;
    const fountainTarget = this.muted || !this.fountainActive ? 0 : 0.28;
    const canalTarget = this.muted || !this.canalActive ? 0 : 0.145;

    if (this.windGain) {
      this.windGain.gain.setTargetAtTime(windTarget, now, 0.35);
    }
    if (this.desertGustGain) {
      this.desertGustGain.gain.setTargetAtTime(desertGustTarget, now, 0.4);
    }
    if (this.waterGain) {
      this.waterGain.gain.setTargetAtTime(waterTarget, now, 0.35);
    }
    if (this.fountainGain) {
      this.fountainGain.gain.setTargetAtTime(fountainTarget, now, 0.35);
    }
    if (this.canalGain) {
      this.canalGain.gain.setTargetAtTime(canalTarget, now, 0.35);
    }
  }

  _syncDropletLoop() {
    const canPlay = Boolean(
      this.ctx && !this.muted && (this.waterActive || this.canalActive) && typeof window !== 'undefined'
    );
    if (!canPlay) {
      if (this._dropletTimer !== null) {
        globalThis.clearTimeout(this._dropletTimer);
        this._dropletTimer = null;
      }
      return;
    }

    if (this._dropletTimer !== null) return;
    const scheduleNext = () => {
      if (!this.ctx || this.muted || !(this.waterActive || this.canalActive) || typeof window === 'undefined') {
        this._dropletTimer = null;
        return;
      }
      const delayMs = this.waterActive
        ? this.waterBoost
          ? 280 + Math.random() * 400
          : 450 + Math.random() * 600
        : 1600 + Math.random() * 2200;
      this._dropletTimer = globalThis.setTimeout(() => {
        this._dropletTimer = null;
        if (this.ctx && !this.muted && (this.waterActive || this.canalActive)) {
          this._playWaterDroplet();
          scheduleNext();
        }
      }, delayMs);
    };
    scheduleNext();
  }

  _playWaterDroplet() {
    if (this.muted || !this.ctx || !(this.waterActive || this.canalActive)) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const isOasis = this.waterActive;
      const startFreq = isOasis ? 520 + Math.random() * 760 : 540 + Math.random() * 140;
      const endFreq = isOasis
        ? startFreq * (1.35 + Math.random() * 0.4)
        : startFreq * (1.85 + Math.random() * 0.25);
      const dur = isOasis ? 0.036 + Math.random() * 0.032 : 0.065;
      const peakGain = isOasis
        ? this.waterBoost
          ? 0.055 + Math.random() * 0.027
          : 0.042 + Math.random() * 0.026
        : 0.022;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(startFreq, t);
      osc.frequency.exponentialRampToValueAtTime(endFreq, t + dur);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(peakGain, t + (isOasis ? 0.006 : 0.01));
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur + (isOasis ? 0 : 0.01));

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.025);
    } catch {
      // 安全忽略單次水滴播放失敗
    }
  }

  _syncFountainSplashLoop() {
    const canPlay = Boolean(
      this.ctx && !this.muted && this.fountainActive && typeof window !== 'undefined'
    );
    if (!canPlay) {
      if (this._fountainSplashTimer !== null) {
        globalThis.clearTimeout(this._fountainSplashTimer);
        this._fountainSplashTimer = null;
      }
      return;
    }

    if (this._fountainSplashTimer !== null) return;
    const scheduleNext = () => {
      if (!this.ctx || this.muted || !this.fountainActive || typeof window === 'undefined') {
        this._fountainSplashTimer = null;
        return;
      }
      const delayMs = 280 + Math.random() * 420;
      this._fountainSplashTimer = globalThis.setTimeout(() => {
        this._fountainSplashTimer = null;
        if (this.ctx && !this.muted && this.fountainActive) {
          this._playFountainSplash();
          scheduleNext();
        }
      }, delayMs);
    };
    scheduleNext();
  }

  _playFountainSplash() {
    if (this.muted || !this.ctx || !this.fountainActive || !this.fountainGain) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const startFreq = 680 + Math.random() * 920;
      const dur = 0.032 + Math.random() * 0.026;
      const endFreq = startFreq * (1.32 + Math.random() * 0.45);
      const peakGain = 0.045 + Math.random() * 0.035;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(startFreq, t);
      osc.frequency.exponentialRampToValueAtTime(endFreq, t + dur);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(peakGain, t + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      osc.connect(gain);
      gain.connect(this.fountainGain);
      osc.start(t);
      osc.stop(t + dur + 0.015);
    } catch {
      // 安全忽略單次噴泉水珠播放失敗
    }
  }

  dispose() {
    if (this._dropletTimer !== null) {
      globalThis.clearTimeout(this._dropletTimer);
      this._dropletTimer = null;
    }
    if (this._fountainSplashTimer !== null) {
      globalThis.clearTimeout(this._fountainSplashTimer);
      this._fountainSplashTimer = null;
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    this._applyAmbientLevels();
    return this.muted;
  }

  _tone(freq, dur = 0.12, type = 'sine', vol = 0.1, delay = 0) {
    if (this.muted) return;
    const ctx = this._ensureContext();
    if (!ctx) return;
    try {
      const t = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    } catch {
      // ignore
    }
  }

  playClick() {
    this._tone(520, 0.06, 'triangle', 0.07);
  }

  playPickup() {
    this._tone(587.33, 0.12, 'triangle', 0.1, 0);
    this._tone(880, 0.18, 'sine', 0.1, 0.07);
  }

  playCombine() {
    this._tone(440, 0.15, 'triangle', 0.1, 0);
    this._tone(554.37, 0.15, 'triangle', 0.1, 0.08);
    this._tone(739.99, 0.28, 'sine', 0.12, 0.16);
  }

  playPuzzleSolved() {
    const notes = [293.66, 369.99, 440, 587.33, 739.99];
    notes.forEach((f, idx) => this._tone(f, 0.35, 'sine', 0.11, idx * 0.08));
  }

  playError() {
    this._tone(210, 0.14, 'sawtooth', 0.06, 0);
    this._tone(175, 0.18, 'sawtooth', 0.06, 0.09);
  }
}
