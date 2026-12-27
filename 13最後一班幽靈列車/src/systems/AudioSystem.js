/**
 * 復古蒸汽龐克 Web Audio 音效與氣氛引擎
 * 支援環境低鳴、鐵軌節奏、留聲機旋律、點擊/拾取/開鎖/服務鈴/汽笛/錯誤音效
 */

export class AudioSystem {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.ambientGain = null;
    this.sfxGain = null;
    this.isStarted = false;
    this.isMuted = false;
    this.volume = 0.65;
    this._timers = [];
  }

  init() {
    if (this.isStarted) {
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume();
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.isMuted ? 0 : this.volume;
    this.masterGain.connect(this.ctx.destination);

    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.value = 0.42;
    this.ambientGain.connect(this.masterGain);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.85;
    this.sfxGain.connect(this.masterGain);

    this.isStarted = true;
    this._startAmbientLoop();
  }

  setMuted(muted) {
    this.isMuted = Boolean(muted);
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.isMuted ? 0 : this.volume,
        this.ctx.currentTime,
        0.04
      );
    }
    return this.isMuted;
  }

  toggleMute() {
    return this.setMuted(!this.isMuted);
  }

  _startAmbientLoop() {
    if (!this.ctx) return;

    // 1. 深沉神秘弦樂 / 蒸汽低鳴 Drone
    const droneFreqs = [73.42, 110.0]; // D2, A2
    droneFreqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = idx === 0 ? "sawtooth" : "triangle";
      osc.frequency.value = f;
      filter.type = "lowpass";
      filter.frequency.value = 260;
      g.gain.value = idx === 0 ? 0.06 : 0.04;
      osc.connect(filter);
      filter.connect(g);
      g.connect(this.ambientGain);
      osc.start();
    });

    // 2. 節奏滴答與留聲機神秘和聲小調
    const melody = [293.66, 349.23, 440.0, 415.3, 349.23, 329.63, 293.66, 220.0];
    let step = 0;
    const tickTimer = window.setInterval(() => {
      if (!this.ctx || this.ctx.state !== "running" || this.isMuted) return;
      this._playClockTick();
      if (step % 2 === 0) {
        const note = melody[(step / 2) % melody.length];
        this._playMusicBoxNote(note);
      }
      step += 1;
    }, 950);
    this._timers.push(tickTimer);
  }

  _playClockTick() {
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(1100, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.03);
    g.gain.setValueAtTime(0.05, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    osc.connect(g);
    g.connect(this.ambientGain);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  _playMusicBoxNote(freq) {
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.065, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.4);
    osc.connect(g);
    g.connect(this.ambientGain);
    osc.start(now);
    osc.stop(now + 1.5);
  }

  /**
   * 播放互動音效：click | pickup | unlock | puzzle | clue | bell | whistle | door | error
   */
  playSfx(type = "click") {
    this.init();
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const tone = (freqStart, freqEnd, dur, wave = "sine", vol = 0.16, delay = 0) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freqStart, now + delay);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + delay + dur);
      }
      g.gain.setValueAtTime(0.001, now + delay);
      g.gain.linearRampToValueAtTime(vol, now + delay + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.02);
    };

    switch (type) {
      case "pickup":
        tone(523.25, 659.25, 0.12, "triangle", 0.18, 0);
        tone(659.25, 880, 0.18, "triangle", 0.18, 0.09);
        break;
      case "unlock":
        tone(280, 420, 0.1, "square", 0.09, 0);
        tone(420, 620, 0.16, "triangle", 0.15, 0.08);
        break;
      case "clue":
        tone(440, 440, 0.25, "sine", 0.14, 0);
        tone(554.37, 554.37, 0.35, "sine", 0.14, 0.12);
        break;
      case "puzzle":
        tone(440, 440, 0.16, "triangle", 0.16, 0);
        tone(554.37, 554.37, 0.16, "triangle", 0.16, 0.11);
        tone(659.25, 659.25, 0.22, "triangle", 0.18, 0.22);
        tone(880, 880, 0.45, "sine", 0.2, 0.33);
        break;
      case "bell":
        tone(1046.5, 1046.5, 0.9, "sine", 0.22, 0);
        tone(1567.98, 1567.98, 0.7, "sine", 0.1, 0);
        break;
      case "whistle":
        tone(311.13, 293.66, 0.9, "sawtooth", 0.08, 0);
        tone(466.16, 440.0, 0.9, "triangle", 0.1, 0);
        break;
      case "door":
        tone(160, 95, 0.32, "triangle", 0.2, 0);
        break;
      case "error":
        tone(220, 155, 0.22, "sawtooth", 0.11, 0);
        break;
      default:
        tone(680, 520, 0.06, "triangle", 0.1, 0);
        break;
    }
  }
}
