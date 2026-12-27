/**
 * 《最後一班幽靈列車》（The Last Ghost Train）
 * 純前端 Web Audio API 復古懸疑管弦／留聲機配樂與蒸汽火車環境音效引擎
 */

class GhostTrainAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.ambienceGain = null;
    this.reverbSend = null;
    this.noiseBuffer = null;

    this.isInitialized = false;
    this.isPlaying = false;
    this.isMuted = false;
    this.volume = 0.72;
    this.currentScene = 0;

    // 排程計時器與節拍狀態
    this.schedulerId = null;
    this.nextStepTime = 0;
    this.stepIndex = 0;
    this.tickToggle = false;
    this.droneNodes = [];

    // 72 BPM，每拍 0.833 秒；以 16 分音符或 8 分音符為步進（此處採 8 分音符 = 60 / 72 / 2）
    this.stepDuration = 60 / 72 / 2;

    // D 和聲小調留聲機／八音盒神秘主旋律（Hz，0 代表休止）
    // D4=293.66, E4=329.63, F4=349.23, G4=392.00, A4=440.00, Bb4=466.16, C#5=554.37, D5=587.33, E5=659.25, F5=698.46
    this.melodyPattern = [
      293.66, 0, 349.23, 440.00, 466.16, 0, 440.00, 349.23,
      329.63, 0, 392.00, 440.00, 554.37, 0, 440.00, 0,
      587.33, 0, 554.37, 440.00, 466.16, 440.00, 349.23, 0,
      329.63, 293.66, 277.18, 0, 293.66, 0, 0, 0
    ];

    // 低音大提琴／弦樂根音進行（每 8 步換一次和弦）
    this.bassRoots = [
      146.83, // D3
      164.81, // E3
      116.54, // Bb2
      138.59  // C#3
    ];
  }

  /**
   * 安全初始化 AudioContext 與混音匯流排（需在使用者互動後呼叫）
   */
  init() {
    if (this.isInitialized) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();

    // 主音量與限制器風格匯流排
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.isMuted ? 0 : this.volume;
    this.masterGain.connect(this.ctx.destination);

    // 音樂與環境音效分軌
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.65;

    this.ambienceGain = this.ctx.createGain();
    this.ambienceGain.gain.value = 0.55;

    // 空間殘響（Delay 回饋迴路 + 低通濾波模擬古老車廂／月台迴音）
    this.reverbSend = this.ctx.createGain();
    this.reverbSend.gain.value = 0.36;

    const delayL = this.ctx.createDelay(1.0);
    delayL.delayTime.value = 0.29;
    const delayR = this.ctx.createDelay(1.0);
    delayR.delayTime.value = 0.43;

    const fbL = this.ctx.createGain();
    fbL.gain.value = 0.32;
    const fbR = this.ctx.createGain();
    fbR.gain.value = 0.28;

    const wetFilter = this.ctx.createBiquadFilter();
    wetFilter.type = 'lowpass';
    wetFilter.frequency.value = 1800;

    this.reverbSend.connect(delayL);
    this.reverbSend.connect(delayR);
    delayL.connect(fbL);
    fbL.connect(delayR);
    delayR.connect(fbR);
    fbR.connect(delayL);

    delayL.connect(wetFilter);
    delayR.connect(wetFilter);
    wetFilter.connect(this.masterGain);

    this.musicGain.connect(this.masterGain);
    this.musicGain.connect(this.reverbSend);
    this.ambienceGain.connect(this.masterGain);

    // 建立白噪音緩衝區供蒸汽與鐵軌聲使用
    this.noiseBuffer = this._createNoiseBuffer(2.0);
    this._startDrone();

    this.isInitialized = true;
  }

  _createNoiseBuffer(seconds) {
    const length = Math.floor(this.ctx.sampleRate * seconds);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  /**
   * 持續低沉弦樂 Drone（雙去諧鋸齒波 + LFO 呼吸濾波）
   */
  _startDrone() {
    const now = this.ctx.currentTime;
    const droneFilter = this.ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 260;
    droneFilter.Q.value = 1.8;

    const droneGain = this.ctx.createGain();
    droneGain.gain.value = 0.14;

    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.value = 73.42; // D2

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'sawtooth';
    osc2.frequency.value = 73.95; // 微去諧

    // 慢速呼吸 LFO
    const lfo = this.ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.12;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 95;
    lfo.connect(lfoGain);
    lfoGain.connect(droneFilter.frequency);

    osc1.connect(droneFilter);
    osc2.connect(droneFilter);
    droneFilter.connect(droneGain);
    droneGain.connect(this.musicGain);

    osc1.start(now);
    osc2.start(now);
    lfo.start(now);

    this.droneNodes.push(osc1, osc2, lfo, droneFilter, droneGain);
  }

  /**
   * 開始播放配樂與環境音
   */
  start() {
    this.init();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (this.isPlaying) return;

    this.isPlaying = true;
    this.nextStepTime = this.ctx.currentTime + 0.05;
    this.schedulerId = window.setInterval(() => this._schedule(), 80);
  }

  pause() {
    this.isPlaying = false;
    if (this.schedulerId !== null) {
      clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    if (this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend();
    }
  }

  resume() {
    if (!this.isInitialized) {
      this.start();
      return;
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (!this.isPlaying) {
      this.isPlaying = true;
      this.nextStepTime = this.ctx.currentTime + 0.05;
      this.schedulerId = window.setInterval(() => this._schedule(), 80);
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.isMuted ? 0 : this.volume,
        this.ctx.currentTime,
        0.04
      );
    }
    return this.isMuted;
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, Number(val)));
    if (this.masterGain && this.ctx && !this.isMuted) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.04);
    }
  }

  /**
   * 依當前章節動態調整樂器層次與氛圍
   * @param {number} sceneIndex 0..5 為六幕，6 為結尾總覽
   */
  setScene(sceneIndex) {
    this.currentScene = sceneIndex;
  }

  /**
   * 播放老式蒸汽火車雙音汽笛（登車與終章觸發）
   */
  playWhistle() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const whistleGain = this.ctx.createGain();
    whistleGain.gain.setValueAtTime(0.001, now);
    whistleGain.gain.linearRampToValueAtTime(0.22, now + 0.25);
    whistleGain.gain.setValueAtTime(0.20, now + 1.15);
    whistleGain.gain.exponentialRampToValueAtTime(0.001, now + 2.3);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 620;
    filter.Q.value = 2.2;

    const freqs = [293.66, 369.99, 440.0]; // D4 + F#4 + A4 復古蒸汽汽笛和弦
    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      osc.type = idx === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(f * 0.96, now);
      osc.frequency.linearRampToValueAtTime(f, now + 0.18);
      osc.frequency.linearRampToValueAtTime(f * 0.985, now + 2.2);
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + 2.35);
    });

    // 伴隨噴氣嘶鳴
    if (this.noiseBuffer) {
      const steam = this.ctx.createBufferSource();
      steam.buffer = this.noiseBuffer;
      const steamFilter = this.ctx.createBiquadFilter();
      steamFilter.type = 'bandpass';
      steamFilter.frequency.value = 1400;
      steamFilter.Q.value = 1.5;
      const steamGain = this.ctx.createGain();
      steamGain.gain.setValueAtTime(0.001, now);
      steamGain.gain.linearRampToValueAtTime(0.07, now + 0.15);
      steamGain.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
      steam.connect(steamFilter);
      steamFilter.connect(steamGain);
      steamGain.connect(this.ambienceGain);
      steam.start(now);
      steam.stop(now + 1.85);
    }

    filter.connect(whistleGain);
    whistleGain.connect(this.musicGain);
  }

  /**
   * 播放換幕機械黃銅鐘聲
   */
  playTransition() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, now); // D5
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(880.0, now); // A5 泛音

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.3);

    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(this.musicGain);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + 1.35);
    osc2.stop(now + 1.35);
  }

  _schedule() {
    if (!this.isPlaying || !this.ctx) return;
    const lookAhead = 0.18;

    while (this.nextStepTime < this.ctx.currentTime + lookAhead) {
      this._triggerStep(this.stepIndex, this.nextStepTime);
      this.nextStepTime += this.stepDuration;
      this.stepIndex = (this.stepIndex + 1) % 32;
    }
  }

  _triggerStep(step, time) {
    const scene = this.currentScene;

    // 1. 留聲機／八音盒主旋律（第 2 幕以後逐漸清晰，第 1 幕輕柔點綴）
    const noteFreq = this.melodyPattern[step];
    if (noteFreq > 0) {
      const melVol = scene === 0 ? 0.05 : scene >= 4 ? 0.12 : 0.095;
      this._playMusicBoxNote(noteFreq, time, melVol);

      // 第 5、6 幕加入高八度空靈記憶水晶泛音
      if (scene >= 4 && step % 4 === 0) {
        this._playMusicBoxNote(noteFreq * 2, time + 0.03, 0.035);
      }
    }

    // 2. 每 8 步觸發低音弦樂與和弦襯底
    if (step % 8 === 0) {
      const chordIdx = Math.floor(step / 8) % this.bassRoots.length;
      this._playBassPad(this.bassRoots[chordIdx], time, scene >= 5 ? 0.14 : 0.10);
    }

    // 3. 古老時鐘滴答聲（第 2 幕起或每 2 步一響，模擬 23:59 停滯的秒針）
    if (step % 2 === 0 && scene >= 1) {
      this.tickToggle = !this.tickToggle;
      this._playClockTick(time, this.tickToggle);
    }

    // 4. 蒸汽火車行駛與鐵軌「哐噹、哐噹」節奏（第 3 幕列車行駛後增強）
    if (scene >= 2 && scene <= 5) {
      const isStrong = step % 4 === 0;
      const isPair = step % 4 === 1;
      if (isStrong || isPair) {
        const railVol = scene === 3 ? 0.11 : 0.075;
        this._playRailChug(time, isStrong ? railVol : railVol * 0.65);
      }
    }
  }

  _playMusicBoxNote(freq, time, peak) {
    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    // 模擬老留聲機微幅音高漂移
    const wobble = (Math.random() - 0.5) * 1.4;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq + wobble, time);

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, time);

    const overGain = this.ctx.createGain();
    overGain.gain.value = 0.25;

    gain.gain.setValueAtTime(0.0005, time);
    gain.gain.linearRampToValueAtTime(peak, time + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0005, time + 0.78);

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(this.musicGain);

    osc.start(time);
    overtone.start(time);
    osc.stop(time + 0.82);
    overtone.stop(time + 0.82);
  }

  _playBassPad(freq, time, peak) {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(340, time);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(peak, time + 0.35);
    gain.gain.exponentialRampToValueAtTime(0.001, time + this.stepDuration * 7.8);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    osc.start(time);
    osc.stop(time + this.stepDuration * 8);
  }

  _playClockTick(time, high) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(high ? 1320 : 980, time);
    osc.frequency.exponentialRampToValueAtTime(high ? 520 : 390, time + 0.025);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.035, time + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0005, time + 0.045);

    osc.connect(gain);
    gain.connect(this.ambienceGain);

    osc.start(time);
    osc.stop(time + 0.05);
  }

  _playRailChug(time, peak) {
    if (!this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(240, time);
    filter.Q.value = 1.6;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(peak, time + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ambienceGain);

    src.start(time, Math.random() * 0.5, 0.24);
  }
}

window.GhostTrainAudio = GhostTrainAudio;
