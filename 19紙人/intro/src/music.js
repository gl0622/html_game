/* ============================================================
   音樂引擎 — Web Audio API 程序化合成
   中式民俗恐怖氛圍：
     · 雨聲（白噪音 + 濾波）
     · 低頻 drone（陰沉底噪）
     · 古箏撥弦（五聲音階，隨機排程）
     · 簫長音（帶顫音）
     · 遠處磬聲（泛音列）
     · 劇情音效 sting（紙人轉頭 / 女聲）
   ============================================================ */

const GUZHENG = [146.83, 174.61, 196.0, 220.0, 261.63, 293.66]; // D3 F3 G3 A3 C4 D4
const FLUTE = [293.66, 349.23, 392.0, 440.0]; // D4 F4 G4 A4
const BELL_BASE = 220; // 磬基頻

export class MusicEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.rainGain = null;
    this.noiseBuffer = null;
    this.timer = null;
    this.nextPluck = 0;
    this.nextFlute = 0;
    this.nextBell = 0;
    this.muted = false;
    this.started = false;
  }

  /** 啟動（必須由使用者手勢觸發，以解鎖 AudioContext） */
  async start() {
    if (this.started) return;
    this.started = true;

    const ctx = (this.ctx = new (window.AudioContext || window.webkitAudioContext)());
    // 某些瀏覽器需要明確 resume 才能出聲；任何後續手勢也再嘗試一次（保險）
    if (ctx.state === 'suspended') await ctx.resume();
    this._resumeOnce = () => {
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    };
    document.addEventListener('pointerdown', this._resumeOnce);
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(ctx.destination);
    this.master.gain.linearRampToValueAtTime(0.85, ctx.currentTime + 3.5);

    this.noiseBuffer = this._makeNoise(2);
    this._startRain();
    this._startDrone();
    this.nextPluck = ctx.currentTime + 2.5;
    this.nextFlute = ctx.currentTime + 10;
    this.nextBell = ctx.currentTime + 18;
    this.timer = setInterval(() => this._tick(), 200);
  }

  setMuted(m) {
    this.muted = m;
    if (!this.ctx) return;
    this.master.gain.cancelScheduledValues(this.ctx.currentTime);
    this.master.gain.linearRampToValueAtTime(m ? 0 : 0.85, this.ctx.currentTime + 0.45);
  }

  /* ---------------- 劇情音效 ---------------- */

  /** 第 4 幕：滿屋紙人同時轉頭 */
  stingTurn() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;

    // 雨聲瞬間收乾
    if (this.rainGain) {
      this.rainGain.gain.cancelScheduledValues(t);
      this.rainGain.gain.setValueAtTime(this.rainGain.gain.value, t);
      this.rainGain.gain.linearRampToValueAtTime(0.004, t + 0.25);
      this.rainGain.gain.linearRampToValueAtTime(0.05, t + 6);
    }

    // 不諧和低音叢集
    [92.5, 98.0, 110.0].forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = f;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 480;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.055, t + 0.06 + i * 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 2.8);
      osc.connect(lp).connect(g).connect(this.master);
      osc.start(t);
      osc.stop(t + 3);
    });

    // 心跳兩下
    this._heartbeat(t + 0.55);
    this._heartbeat(t + 1.35);
  }

  /** 第 5 幕：黑暗中的女聲 */
  stingVoice() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;

    // 極低頻膨脹
    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(41.2, t);
    const subG = ctx.createGain();
    subG.gain.setValueAtTime(0.0001, t);
    subG.gain.linearRampToValueAtTime(0.11, t + 2.2);
    subG.gain.linearRampToValueAtTime(0.0001, t + 6);
    sub.connect(subG).connect(this.master);
    sub.start(t);
    sub.stop(t + 6.2);

    // 恐怖下墜音
    const fall = ctx.createOscillator();
    fall.type = 'sawtooth';
    fall.frequency.setValueAtTime(300, t);
    fall.frequency.exponentialRampToValueAtTime(78, t + 2.4);
    const fallLp = ctx.createBiquadFilter();
    fallLp.type = 'lowpass';
    fallLp.frequency.value = 600;
    const fallG = ctx.createGain();
    fallG.gain.setValueAtTime(0.0001, t);
    fallG.gain.exponentialRampToValueAtTime(0.045, t + 0.4);
    fallG.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
    fall.connect(fallLp).connect(fallG).connect(this.master);
    fall.start(t);
    fall.stop(t + 2.8);

    // 氣息般的噪音
    const h = ctx.createBufferSource();
    h.buffer = this.noiseBuffer;
    h.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1050;
    bp.Q.value = 2.2;
    const hG = ctx.createGain();
    hG.gain.setValueAtTime(0.0001, t);
    hG.gain.linearRampToValueAtTime(0.02, t + 1.4);
    hG.gain.linearRampToValueAtTime(0.0001, t + 5);
    h.connect(bp).connect(hG).connect(this.master);
    h.start(t);
    h.stop(t + 5.2);
  }

  /* ---------------- 內部實作 ---------------- */

  _makeNoise(seconds) {
    const ctx = this.ctx;
    const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  _heartbeat(t) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(58, t);
    osc.frequency.exponentialRampToValueAtTime(40, t + 0.22);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.16, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    osc.connect(g).connect(this.master);
    osc.start(t);
    osc.stop(t + 0.35);
  }

  _startRain() {
    const ctx = this.ctx;
    // 主雨聲：低通白噪音
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 950;
    const g = (this.rainGain = ctx.createGain());
    g.gain.value = 0.05;
    // 雨勢緩慢起伏
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.08;
    const lfoG = ctx.createGain();
    lfoG.gain.value = 0.014;
    lfo.connect(lfoG).connect(g.gain);
    src.connect(lp).connect(g).connect(this.master);
    src.start();
    lfo.start();

    // 高頻雨滴沙沙
    const src2 = ctx.createBufferSource();
    src2.buffer = this.noiseBuffer;
    src2.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2900;
    bp.Q.value = 0.8;
    const g2 = ctx.createGain();
    g2.gain.value = 0.011;
    src2.connect(bp).connect(g2).connect(this.master);
    src2.start();
  }

  _startDrone() {
    const ctx = this.ctx;
    // 兩層低頻正弦，輕微失諧
    [
      { f: 55, g: 0.05, d: -4 },
      { f: 82.41, g: 0.032, d: 5 },
    ].forEach(({ f, g, d }) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      osc.detune.value = d;
      const gn = ctx.createGain();
      gn.gain.value = g;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.06 + Math.random() * 0.04;
      const lfoG = ctx.createGain();
      lfoG.gain.value = g * 0.5;
      lfo.connect(lfoG).connect(gn.gain);
      osc.connect(gn).connect(this.master);
      osc.start();
      lfo.start();
    });

    // 陰風：帶通噪音低鳴
    const wind = ctx.createBufferSource();
    wind.buffer = this.noiseBuffer;
    wind.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 190;
    bp.Q.value = 0.9;
    const wg = ctx.createGain();
    wg.gain.value = 0.03;
    const wlfo = ctx.createOscillator();
    wlfo.frequency.value = 0.05;
    const wlfoG = ctx.createGain();
    wlfoG.gain.value = 0.018;
    wlfo.connect(wlfoG).connect(wg.gain);
    wind.connect(bp).connect(wg).connect(this.master);
    wind.start();
    wlfo.start();
  }

  /** lookahead 排程器 */
  _tick() {
    const ctx = this.ctx;
    const t = ctx.currentTime;
    while (this.nextPluck < t + 1.2) {
      this._pluck(this.nextPluck);
      this.nextPluck += 1.7 + Math.random() * 2.6;
    }
    while (this.nextFlute < t + 1.2) {
      this._flute(this.nextFlute);
      this.nextFlute += 15 + Math.random() * 11;
    }
    while (this.nextBell < t + 1.2) {
      this._bell(this.nextBell);
      this.nextBell += 26 + Math.random() * 18;
    }
  }

  /** 古箏撥弦 */
  _pluck(when) {
    const ctx = this.ctx;
    const play = (f, at, vol, pan) => {
      const o1 = ctx.createOscillator();
      o1.type = 'triangle';
      o1.frequency.value = f;
      const o2 = ctx.createOscillator();
      o2.type = 'sawtooth';
      o2.frequency.value = f;
      o2.detune.value = 4;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2400, at);
      lp.frequency.exponentialRampToValueAtTime(340, at + 1.4);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(vol, at + 0.007);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 2.3);
      const pn = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      o1.connect(lp);
      o2.connect(lp);
      lp.connect(g);
      if (pn) {
        pn.pan.value = pan;
        g.connect(pn).connect(this.master);
      } else {
        g.connect(this.master);
      }
      [o1, o2].forEach((o) => {
        o.start(at);
        o.stop(at + 2.5);
      });
    };

    const f = GUZHENG[(Math.random() * GUZHENG.length) | 0];
    const pan = (Math.random() - 0.5) * 0.7;
    play(f, when, 0.13, pan);
    // 偶爾加一個低八度或五度和音
    if (Math.random() < 0.35) {
      const harmony = f / 1.5;
      play(harmony, when + 0.09 + Math.random() * 0.1, 0.07, -pan);
    }
  }

  /** 簫長音（帶顫音與氣息） */
  _flute(when) {
    const ctx = this.ctx;
    const f = FLUTE[(Math.random() * FLUTE.length) | 0];
    const dur = 4.5 + Math.random() * 2;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = f;
    // 顫音
    const vib = ctx.createOscillator();
    vib.frequency.value = 4.6;
    const vibG = ctx.createGain();
    vibG.gain.value = 6;
    vib.connect(vibG).connect(osc.detune);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.048, when + 0.9);
    g.gain.setValueAtTime(0.048, when + dur - 1.6);
    g.gain.linearRampToValueAtTime(0.0001, when + dur);

    // 氣息聲
    const breath = ctx.createBufferSource();
    breath.buffer = this.noiseBuffer;
    breath.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = f;
    bp.Q.value = 14;
    const bg = ctx.createGain();
    bg.gain.setValueAtTime(0.0001, when);
    bg.gain.linearRampToValueAtTime(0.008, when + 0.9);
    bg.gain.setValueAtTime(0.008, when + dur - 1.6);
    bg.gain.linearRampToValueAtTime(0.0001, when + dur);

    osc.connect(g).connect(this.master);
    breath.connect(bp).connect(bg).connect(this.master);
    osc.start(when);
    osc.stop(when + dur + 0.1);
    breath.start(when);
    breath.stop(when + dur + 0.1);
    vib.start(when);
    vib.stop(when + dur + 0.1);
  }

  /** 遠處磬聲（泛音列，長衰減） */
  _bell(when) {
    const ctx = this.ctx;
    const partials = [
      { r: 1, g: 0.13 },
      { r: 2.74, g: 0.055 },
      { r: 5.43, g: 0.026 },
      { r: 8.21, g: 0.012 },
    ];
    partials.forEach(({ r, g }) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = BELL_BASE * r;
      const gn = ctx.createGain();
      gn.gain.setValueAtTime(0.0001, when);
      gn.gain.exponentialRampToValueAtTime(g, when + 0.02);
      gn.gain.exponentialRampToValueAtTime(0.0001, when + 8.5);
      osc.connect(gn).connect(this.master);
      osc.start(when);
      osc.stop(when + 9);
    });
  }
}
