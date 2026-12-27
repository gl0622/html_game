/**
 * 《消失的第七天：沙漠中的失落文明》
 * 程序化沙漠神祕電影配樂引擎（Web Audio API）
 * - 無須外部音檔，離線 / file:// / localhost 皆可零延遲運作
 * - 採用 D Hijaz 沙漠古文明音階與 D Major 9th 終幕主題
 * - 包含五層動態編曲：沙漠風沙、低音和聲墊底、烏德琴撥弦、沙漠長笛、各幕轉場與情境音效
 */
(function (global) {
  'use strict';

  var SCALE = {
    D2: 73.42,
    A2: 110.0,
    D3: 146.83,
    Eb3: 155.56,
    Fs3: 185.0,
    G3: 196.0,
    A3: 220.0,
    Bb3: 233.08,
    C4: 261.63,
    D4: 293.66,
    Eb4: 311.13,
    E4: 329.63,
    Fs4: 369.99,
    G4: 392.0,
    A4: 440.0,
    Bb4: 466.16,
    C5: 523.25,
    D5: 587.33,
    Eb5: 622.25,
    E5: 659.25,
    Fs5: 739.99,
    G5: 783.99,
    A5: 880.0
  };

  // 各幕動態編曲參數與旋律動機
  var SCENE_PROFILES = [
    // 0: 神秘來信與沙塵暴
    {
      windLevel: 0.24,
      droneLevel: 0.22,
      oudDensity: 0.5,
      fluteLevel: 0.14,
      clockActive: false,
      stepSec: 0.38,
      oudPattern: [SCALE.D3, null, SCALE.A3, SCALE.Bb3, SCALE.A3, null, SCALE.Fs3, SCALE.Eb3],
      flutePattern: [
        { note: SCALE.A4, dur: 2.2 },
        null,
        null,
        null,
        { note: SCALE.Bb4, dur: 1.4 },
        { note: SCALE.A4, dur: 1.8 },
        null,
        null
      ]
    },
    // 1: 沙塵散開，失落古城
    {
      windLevel: 0.13,
      droneLevel: 0.25,
      oudDensity: 0.75,
      fluteLevel: 0.17,
      clockActive: false,
      stepSec: 0.34,
      oudPattern: [SCALE.D3, SCALE.A3, SCALE.D4, SCALE.Eb4, SCALE.Fs4, SCALE.D4, SCALE.Bb3, SCALE.A3],
      flutePattern: [
        { note: SCALE.D5, dur: 2.0 },
        null,
        null,
        { note: SCALE.Eb5, dur: 1.1 },
        { note: SCALE.D5, dur: 1.3 },
        { note: SCALE.Bb4, dur: 1.6 },
        { note: SCALE.A4, dur: 2.0 },
        null
      ]
    },
    // 2: 七日旅館與神秘日記（伴隨掛鐘滴答）
    {
      windLevel: 0.04,
      droneLevel: 0.19,
      oudDensity: 0.55,
      fluteLevel: 0.15,
      clockActive: true,
      stepSec: 0.38,
      oudPattern: [SCALE.D3, null, SCALE.Fs3, SCALE.A3, null, SCALE.G3, SCALE.Eb3, null],
      flutePattern: [
        { note: SCALE.Fs4, dur: 2.1 },
        null,
        null,
        { note: SCALE.G4, dur: 1.5 },
        { note: SCALE.A4, dur: 2.2 },
        null,
        { note: SCALE.Eb4, dur: 1.6 },
        null
      ]
    },
    // 3: 巨大七日沙漏開始轉動
    {
      windLevel: 0.06,
      droneLevel: 0.31,
      oudDensity: 0.85,
      fluteLevel: 0.18,
      clockActive: false,
      stepSec: 0.3,
      oudPattern: [SCALE.D3, SCALE.A3, SCALE.Fs4, SCALE.A3, SCALE.Eb4, SCALE.D4, SCALE.Bb3, SCALE.A3],
      flutePattern: [
        { note: SCALE.A4, dur: 1.8 },
        null,
        { note: SCALE.D5, dur: 1.5 },
        null,
        { note: SCALE.Fs5, dur: 1.8 },
        null,
        { note: SCALE.Eb5, dur: 1.6 },
        null
      ]
    },
    // 4: 沙粒倒流與時空異常（快速逆流琶音）
    {
      windLevel: 0.12,
      droneLevel: 0.34,
      oudDensity: 0.96,
      fluteLevel: 0.2,
      clockActive: false,
      stepSec: 0.23,
      oudPattern: [SCALE.D3, SCALE.Fs3, SCALE.A3, SCALE.D4, SCALE.Eb4, SCALE.Fs4, SCALE.A4, SCALE.D5],
      flutePattern: [
        { note: SCALE.Eb5, dur: 1.2 },
        null,
        { note: SCALE.Fs5, dur: 1.2 },
        null,
        { note: SCALE.G5, dur: 1.1 },
        { note: SCALE.A5, dur: 1.6 },
        null,
        null
      ]
    },
    // 5: 終幕主視覺 — 消失的第七天（宏偉 D Major 9th 主題）
    {
      windLevel: 0.07,
      droneLevel: 0.28,
      oudDensity: 0.65,
      fluteLevel: 0.19,
      clockActive: false,
      stepSec: 0.38,
      oudPattern: [SCALE.D3, SCALE.A3, SCALE.E4, SCALE.Fs4, SCALE.A4, SCALE.Fs4, SCALE.E4, SCALE.A3],
      flutePattern: [
        { note: SCALE.A4, dur: 2.2 },
        null,
        null,
        { note: SCALE.D5, dur: 1.8 },
        { note: SCALE.E5, dur: 2.4 },
        null,
        { note: SCALE.Fs5, dur: 2.8 },
        null
      ]
    }
  ];

  function IntroAudioEngine() {
    this.ctx = null;
    this.initialized = false;
    this.isPlaying = false;
    this.isMuted = false;
    this.volume = 0.72;
    this.currentScene = 0;

    // 音訊節點
    this.masterGain = null;
    this.compressor = null;
    this.analyser = null;
    this.freqData = null;
    this.dryBus = null;
    this.wetBus = null;
    this.windGain = null;
    this.windFilter = null;
    this.droneGain = null;
    this.padFilter = null;

    // 排程狀態
    this.schedulerTimer = null;
    this.nextStepTime = 0;
    this.stepIndex = 0;
    this.nextClockTime = 0;
    this.clockTickToggle = false;
  }

  IntroAudioEngine.prototype.init = function () {
    if (this.initialized && this.ctx) {
      return true;
    }
    var AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) {
      return false;
    }

    try {
      this.ctx = new AudioCtx();
      var ctx = this.ctx;

      this.compressor = ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-16, ctx.currentTime);
      this.compressor.knee.setValueAtTime(18, ctx.currentTime);
      this.compressor.ratio.setValueAtTime(4, ctx.currentTime);
      this.compressor.attack.setValueAtTime(0.01, ctx.currentTime);
      this.compressor.release.setValueAtTime(0.22, ctx.currentTime);

      this.masterGain = ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);

      this.analyser = ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.analyser.smoothingTimeConstant = 0.82;
      this.freqData = new Uint8Array(this.analyser.frequencyBinCount);

      this.dryBus = ctx.createGain();
      this.dryBus.gain.setValueAtTime(0.72, ctx.currentTime);

      this.wetBus = ctx.createGain();
      this.wetBus.gain.setValueAtTime(0.35, ctx.currentTime);

      // 生成 2.6 秒沙漠神殿空間殘響脈衝響應
      var convolver = ctx.createConvolver();
      convolver.buffer = this._createReverbImpulse(ctx, 2.6, 2.8);

      var wetFilter = ctx.createBiquadFilter();
      wetFilter.type = 'lowpass';
      wetFilter.frequency.setValueAtTime(3800, ctx.currentTime);

      this.dryBus.connect(this.masterGain);
      this.wetBus.connect(convolver);
      convolver.connect(wetFilter);
      wetFilter.connect(this.masterGain);

      this.masterGain.connect(this.compressor);
      this.compressor.connect(this.analyser);
      this.analyser.connect(ctx.destination);

      this._setupWindLayer();
      this._setupDroneLayer();

      this.initialized = true;
      return true;
    } catch (err) {
      return false;
    }
  };

  IntroAudioEngine.prototype._createReverbImpulse = function (ctx, durationSec, decay) {
    var rate = ctx.sampleRate;
    var length = Math.floor(rate * durationSec);
    var impulse = ctx.createBuffer(2, length, rate);
    for (var ch = 0; ch < 2; ch++) {
      var data = impulse.getChannelData(ch);
      for (var i = 0; i < length; i++) {
        var env = Math.pow(1 - i / length, decay);
        data[i] = (Math.random() * 2 - 1) * env;
      }
    }
    return impulse;
  };

  IntroAudioEngine.prototype._createNoiseBuffer = function (ctx, seconds) {
    var rate = ctx.sampleRate;
    var length = Math.floor(rate * seconds);
    var buffer = ctx.createBuffer(2, length, rate);
    // 簡易粉紅雜訊濾波係數，讓風沙聲更溫潤自然
    for (var ch = 0; ch < 2; ch++) {
      var out = buffer.getChannelData(ch);
      var b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (var i = 0; i < length; i++) {
        var white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
        b6 = white * 0.115926;
      }
    }
    return buffer;
  };

  IntroAudioEngine.prototype._setupWindLayer = function () {
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var noiseBuffer = this._createNoiseBuffer(ctx, 4.0);
    this.noiseBuffer = noiseBuffer;

    var windSrc = ctx.createBufferSource();
    windSrc.buffer = noiseBuffer;
    windSrc.loop = true;

    this.windFilter = ctx.createBiquadFilter();
    this.windFilter.type = 'bandpass';
    this.windFilter.frequency.setValueAtTime(420, now);
    this.windFilter.Q.setValueAtTime(1.8, now);

    // LFO 讓沙漠風聲像沙丘起伏般緩慢呼嘯
    var windLfo = ctx.createOscillator();
    windLfo.type = 'sine';
    windLfo.frequency.setValueAtTime(0.13, now);
    var windLfoGain = ctx.createGain();
    windLfoGain.gain.setValueAtTime(175, now);
    windLfo.connect(windLfoGain);
    windLfoGain.connect(this.windFilter.frequency);

    this.windGain = ctx.createGain();
    this.windGain.gain.setValueAtTime(0.0001, now);

    windSrc.connect(this.windFilter);
    this.windFilter.connect(this.windGain);
    this.windGain.connect(this.dryBus);
    this.windGain.connect(this.wetBus);

    windSrc.start(now);
    windLfo.start(now);
  };

  IntroAudioEngine.prototype._setupDroneLayer = function () {
    var ctx = this.ctx;
    var now = ctx.currentTime;

    this.padFilter = ctx.createBiquadFilter();
    this.padFilter.type = 'lowpass';
    this.padFilter.frequency.setValueAtTime(460, now);
    this.padFilter.Q.setValueAtTime(0.9, now);

    var padLfo = ctx.createOscillator();
    padLfo.type = 'sine';
    padLfo.frequency.setValueAtTime(0.09, now);
    var padLfoGain = ctx.createGain();
    padLfoGain.gain.setValueAtTime(150, now);
    padLfo.connect(padLfoGain);
    padLfoGain.connect(this.padFilter.frequency);

    this.droneGain = ctx.createGain();
    this.droneGain.gain.setValueAtTime(0.0001, now);

    var droneVoices = [
      { type: 'sine', freq: SCALE.D2, gain: 0.48, detune: 0 },
      { type: 'triangle', freq: SCALE.A2, gain: 0.22, detune: -3 },
      { type: 'sine', freq: SCALE.D3, gain: 0.16, detune: 4 },
      { type: 'sine', freq: SCALE.A3, gain: 0.1, detune: -5 }
    ];

    for (var i = 0; i < droneVoices.length; i++) {
      var v = droneVoices[i];
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = v.type;
      osc.frequency.setValueAtTime(v.freq, now);
      osc.detune.setValueAtTime(v.detune, now);
      g.gain.setValueAtTime(v.gain, now);
      osc.connect(g);
      g.connect(this.padFilter);
      osc.start(now);
    }

    this.padFilter.connect(this.droneGain);
    this.droneGain.connect(this.dryBus);
    this.droneGain.connect(this.wetBus);
    padLfo.start(now);
  };

  IntroAudioEngine.prototype.play = function (sceneIndex) {
    if (!this.init()) {
      return Promise.resolve(false);
    }
    var self = this;
    var targetIdx = typeof sceneIndex === 'number' ? sceneIndex : this.currentScene;

    var resumePromise =
      this.ctx.state === 'suspended' ? this.ctx.resume() : Promise.resolve();

    return resumePromise.then(function () {
      var now = self.ctx.currentTime;
      self.isPlaying = true;
      self._applyMasterGain(now);
      self.setScene(targetIdx, true);

      if (!self.schedulerTimer) {
        self.nextStepTime = now + 0.08;
        self.nextClockTime = now + 0.25;
        self.schedulerTimer = global.setInterval(function () {
          self._scheduleTick();
        }, 70);
      }
      return true;
    }).catch(function () {
      return false;
    });
  };

  IntroAudioEngine.prototype.pause = function () {
    this.isPlaying = false;
    if (!this.initialized || !this.ctx) {
      return;
    }
    var now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(0.0001, now, 0.08);
  };

  IntroAudioEngine.prototype.resume = function () {
    if (!this.initialized) {
      return this.play(this.currentScene);
    }
    var self = this;
    return this.ctx.resume().then(function () {
      var now = self.ctx.currentTime;
      self.isPlaying = true;
      self.nextStepTime = now + 0.08;
      self.nextClockTime = now + 0.25;
      self._applyMasterGain(now);
      return true;
    });
  };

  IntroAudioEngine.prototype.setVolume = function (val) {
    this.volume = Math.max(0, Math.min(1, Number(val) || 0));
    if (this.initialized && this.ctx && this.isPlaying) {
      this._applyMasterGain(this.ctx.currentTime);
    }
  };

  IntroAudioEngine.prototype.setMuted = function (muted) {
    this.isMuted = Boolean(muted);
    if (this.initialized && this.ctx && this.isPlaying) {
      this._applyMasterGain(this.ctx.currentTime);
    }
  };

  IntroAudioEngine.prototype._applyMasterGain = function (now) {
    var target = this.isPlaying && !this.isMuted ? Math.max(0.0001, this.volume * 0.9) : 0.0001;
    this.masterGain.gain.setTargetAtTime(target, now, 0.09);
  };

  IntroAudioEngine.prototype.setScene = function (sceneIndex, forceCue) {
    var clamped = Math.max(0, Math.min(SCENE_PROFILES.length - 1, sceneIndex));
    var changed = clamped !== this.currentScene || forceCue;
    this.currentScene = clamped;

    if (!this.initialized || !this.ctx) {
      return;
    }
    var now = this.ctx.currentTime;
    var profile = SCENE_PROFILES[clamped];

    this.windGain.gain.setTargetAtTime(profile.windLevel, now, 0.55);
    this.droneGain.gain.setTargetAtTime(profile.droneLevel, now, 0.65);

    if (changed && this.isPlaying) {
      this.stepIndex = 0;
      this.triggerSceneCue(clamped);
    }
  };

  IntroAudioEngine.prototype._scheduleTick = function () {
    if (!this.initialized || !this.ctx || !this.isPlaying) {
      return;
    }
    var now = this.ctx.currentTime;
    var profile = SCENE_PROFILES[this.currentScene];
    var lookahead = 0.22;

    while (this.nextStepTime < now + lookahead) {
      var idx = this.stepIndex % 8;
      var oudNote = profile.oudPattern[idx];
      if (oudNote && Math.random() < profile.oudDensity) {
        this._playOudPluck(oudNote, this.nextStepTime, this.currentScene === 4 ? 0.14 : 0.11);
      }

      var fluteItem = profile.flutePattern[idx];
      if (fluteItem) {
        this._playFluteNote(
          fluteItem.note,
          this.nextStepTime,
          fluteItem.dur,
          profile.fluteLevel
        );
      }

      this.nextStepTime += profile.stepSec;
      this.stepIndex++;
    }

    // 幕 3（index 2）老爺掛鐘滴答節拍
    if (profile.clockActive) {
      if (this.nextClockTime < now) {
        this.nextClockTime = now + 0.05;
      }
      while (this.nextClockTime < now + lookahead) {
        this._playClockTick(this.nextClockTime, this.clockTickToggle);
        this.clockTickToggle = !this.clockTickToggle;
        this.nextClockTime += 0.85;
      }
    } else {
      this.nextClockTime = now + 0.25;
    }
  };

  IntroAudioEngine.prototype._playOudPluck = function (freq, when, gainLevel) {
    var ctx = this.ctx;
    var osc1 = ctx.createOscillator();
    var osc2 = ctx.createOscillator();
    var filter = ctx.createBiquadFilter();
    var amp = ctx.createGain();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, when);

    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(freq * 1.003, when);

    var osc2Gain = ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.28, when);

    filter.type = 'lowpass';
    filter.Q.setValueAtTime(2.2, when);
    filter.frequency.setValueAtTime(2600, when);
    filter.frequency.exponentialRampToValueAtTime(340, when + 0.42);

    amp.gain.setValueAtTime(0.0001, when);
    amp.gain.linearRampToValueAtTime(gainLevel, when + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, when + 0.95);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(amp);

    amp.connect(this.dryBus);
    amp.connect(this.wetBus);

    osc1.start(when);
    osc2.start(when);
    osc1.stop(when + 1.0);
    osc2.stop(when + 1.0);
  };

  IntroAudioEngine.prototype._playFluteNote = function (freq, when, duration, gainLevel) {
    var ctx = this.ctx;
    var osc = ctx.createOscillator();
    var tri = ctx.createOscillator();
    var triGain = ctx.createGain();
    var filter = ctx.createBiquadFilter();
    var amp = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 0.985, when);
    osc.frequency.exponentialRampToValueAtTime(freq, when + 0.09);

    tri.type = 'triangle';
    tri.frequency.setValueAtTime(freq, when);
    triGain.gain.setValueAtTime(0.22, when);

    // 柔和顫音 LFO
    var vib = ctx.createOscillator();
    var vibGain = ctx.createGain();
    vib.type = 'sine';
    vib.frequency.setValueAtTime(5.1, when);
    vibGain.gain.setValueAtTime(0, when);
    vibGain.gain.linearRampToValueAtTime(4.2, when + 0.35);
    vib.connect(vibGain);
    vibGain.connect(osc.frequency);
    vibGain.connect(tri.frequency);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1650, when);

    var attack = 0.24;
    var release = Math.min(0.65, duration * 0.4);
    amp.gain.setValueAtTime(0.0001, when);
    amp.gain.linearRampToValueAtTime(gainLevel, when + attack);
    amp.gain.setValueAtTime(gainLevel * 0.85, when + Math.max(attack, duration - release));
    amp.gain.exponentialRampToValueAtTime(0.0001, when + duration);

    osc.connect(filter);
    tri.connect(triGain);
    triGain.connect(filter);
    filter.connect(amp);

    amp.connect(this.dryBus);
    amp.connect(this.wetBus);

    osc.start(when);
    tri.start(when);
    vib.start(when);
    osc.stop(when + duration + 0.05);
    tri.stop(when + duration + 0.05);
    vib.stop(when + duration + 0.05);
  };

  IntroAudioEngine.prototype._playClockTick = function (when, isTick) {
    var ctx = this.ctx;
    var osc = ctx.createOscillator();
    var filter = ctx.createBiquadFilter();
    var amp = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isTick ? 920 : 690, when);
    osc.frequency.exponentialRampToValueAtTime(isTick ? 380 : 280, when + 0.038);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(isTick ? 1100 : 820, when);
    filter.Q.setValueAtTime(3.2, when);

    amp.gain.setValueAtTime(0.0001, when);
    amp.gain.linearRampToValueAtTime(0.11, when + 0.003);
    amp.gain.exponentialRampToValueAtTime(0.0001, when + 0.055);

    osc.connect(filter);
    filter.connect(amp);
    amp.connect(this.dryBus);
    amp.connect(this.wetBus);

    osc.start(when);
    osc.stop(when + 0.07);
  };

  IntroAudioEngine.prototype.triggerSceneCue = function (sceneIndex) {
    if (!this.initialized || !this.ctx || !this.isPlaying) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;

    if (sceneIndex === 0) {
      // 信封拆封沙沙微響 + 風起
      this._playNoiseBurst(now, 0.45, 2200, 'highpass', 0.08);
    } else if (sceneIndex === 1) {
      // 失落古城遠方青銅風鈴泛音
      this._playChime(SCALE.D5, now + 0.05, 1.9, 0.08);
      this._playChime(SCALE.Fs5, now + 0.28, 1.8, 0.06);
      this._playChime(SCALE.A5, now + 0.55, 2.2, 0.07);
    } else if (sceneIndex === 2) {
      // 七日旅館溫柔鐘鳴
      this._playChime(SCALE.A4, now + 0.08, 2.0, 0.07);
    } else if (sceneIndex === 3) {
      // 巨大沙漏齒輪低鳴 + 細沙傾瀉
      this._playSubSweep(now, 54, 82, 1.35, 0.2);
      this._playNoiseBurst(now + 0.15, 1.4, 3400, 'bandpass', 0.07);
    } else if (sceneIndex === 4) {
      // 時間倒流反轉吸氣掃頻 + 水晶上升
      this._playReverseSwell(now, 1.15);
      var arp = [SCALE.D4, SCALE.Fs4, SCALE.A4, SCALE.D5, SCALE.Fs5, SCALE.A5];
      for (var i = 0; i < arp.length; i++) {
        this._playChime(arp[i], now + 0.35 + i * 0.13, 1.5, 0.075);
      }
    } else if (sceneIndex === 5) {
      // 終幕電影低音重擊 + 璀璨 D Major 9th 金色和弦
      this._playSubSweep(now, 118, 38, 1.5, 0.3);
      var chord = [SCALE.D3, SCALE.A3, SCALE.D4, SCALE.E4, SCALE.Fs4, SCALE.A4, SCALE.E5];
      for (var j = 0; j < chord.length; j++) {
        this._playChime(chord[j], now + 0.08 + j * 0.06, 3.4, 0.065);
      }
    }
  };

  IntroAudioEngine.prototype._playChime = function (freq, when, dur, level) {
    var ctx = this.ctx;
    var osc = ctx.createOscillator();
    var over = ctx.createOscillator();
    var overGain = ctx.createGain();
    var amp = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, when);

    over.type = 'sine';
    over.frequency.setValueAtTime(freq * 2.756, when);
    overGain.gain.setValueAtTime(0.16, when);

    amp.gain.setValueAtTime(0.0001, when);
    amp.gain.linearRampToValueAtTime(level, when + 0.02);
    amp.gain.exponentialRampToValueAtTime(0.0001, when + dur);

    osc.connect(amp);
    over.connect(overGain);
    overGain.connect(amp);
    amp.connect(this.dryBus);
    amp.connect(this.wetBus);

    osc.start(when);
    over.start(when);
    osc.stop(when + dur + 0.05);
    over.stop(when + dur + 0.05);
  };

  IntroAudioEngine.prototype._playSubSweep = function (when, startHz, endHz, dur, level) {
    var ctx = this.ctx;
    var osc = ctx.createOscillator();
    var amp = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(startHz, when);
    osc.frequency.exponentialRampToValueAtTime(endHz, when + dur);

    amp.gain.setValueAtTime(0.0001, when);
    amp.gain.linearRampToValueAtTime(level, when + 0.14);
    amp.gain.exponentialRampToValueAtTime(0.0001, when + dur);

    osc.connect(amp);
    amp.connect(this.dryBus);
    amp.connect(this.wetBus);

    osc.start(when);
    osc.stop(when + dur + 0.05);
  };

  IntroAudioEngine.prototype._playReverseSwell = function (when, dur) {
    var ctx = this.ctx;
    var osc = ctx.createOscillator();
    var filter = ctx.createBiquadFilter();
    var amp = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, when);
    osc.frequency.exponentialRampToValueAtTime(880, when + dur);

    filter.type = 'bandpass';
    filter.Q.setValueAtTime(3.0, when);
    filter.frequency.setValueAtTime(280, when);
    filter.frequency.exponentialRampToValueAtTime(3200, when + dur);

    // 指數爬升後瞬間截斷，營造時間倒轉「逆向吸入」聽覺效果
    amp.gain.setValueAtTime(0.001, when);
    amp.gain.exponentialRampToValueAtTime(0.16, when + dur - 0.04);
    amp.gain.linearRampToValueAtTime(0.0001, when + dur);

    osc.connect(filter);
    filter.connect(amp);
    amp.connect(this.wetBus);
    amp.connect(this.dryBus);

    osc.start(when);
    osc.stop(when + dur + 0.03);
  };

  IntroAudioEngine.prototype._playNoiseBurst = function (when, dur, cutoff, filterType, level) {
    if (!this.noiseBuffer) {
      return;
    }
    var ctx = this.ctx;
    var src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    var filter = ctx.createBiquadFilter();
    filter.type = filterType || 'bandpass';
    filter.frequency.setValueAtTime(cutoff, when);

    var amp = ctx.createGain();
    amp.gain.setValueAtTime(0.0001, when);
    amp.gain.linearRampToValueAtTime(level, when + dur * 0.2);
    amp.gain.exponentialRampToValueAtTime(0.0001, when + dur);

    src.connect(filter);
    filter.connect(amp);
    amp.connect(this.dryBus);
    amp.connect(this.wetBus);

    src.start(when);
    src.stop(when + dur + 0.05);
  };

  IntroAudioEngine.prototype.getFrequencyLevel = function (barCount) {
    var count = barCount || 6;
    var result = [];
    if (!this.initialized || !this.analyser || !this.isPlaying || this.isMuted) {
      for (var z = 0; z < count; z++) {
        result.push(0);
      }
      return result;
    }
    this.analyser.getByteFrequencyData(this.freqData);
    var step = Math.max(1, Math.floor(this.freqData.length / count));
    for (var i = 0; i < count; i++) {
      var val = this.freqData[Math.min(this.freqData.length - 1, i * step)] / 255;
      result.push(Math.min(1, val * 1.45));
    }
    return result;
  };

  IntroAudioEngine.prototype.getState = function () {
    return this.ctx ? this.ctx.state : 'uninitialized';
  };

  global.IntroAudioEngine = IntroAudioEngine;
})(window);
