/* ============================================================
   導演（Director）— 序章播放控制
   · 預載場景圖
   · 幕序列：墨水轉場 → Ken Burns 場景 → 打字機字幕
   · 點擊互動：打字中→立即顯示 / 停留中→下一條
   · 黑幕旁白 → 完成回呼
   ============================================================ */

const TYPE_CPS = 13; // 打字速度：每秒字數

const ABORT = Symbol('abort'); // skip() 時中斷播放流程

export class Director {
  constructor({ sceneHost, subtitle, ink, dots }) {
    this.sceneHost = sceneHost;
    this.subtitle = subtitle;
    this.ink = ink;
    this.dots = dots;
    this.clickState = 'idle'; // idle | typing | holding
    this.clickResolve = null;
    this.timers = new Set();
    this.playing = false;
  }

  /* ---------- 工具 ---------- */

  _wait(ms) {
    return new Promise((resolve) => {
      const t = setTimeout(() => {
        this.timers.delete(t);
        resolve();
      }, ms);
      this.timers.add(t);
    });
  }

  /** 可被點擊提前的等待（字幕停留期） */
  _holdable(ms) {
    return new Promise((resolve) => {
      let done = false;
      const t = setTimeout(() => {
        if (done) return;
        done = true;
        this.clickResolve = null;
        this.clickState = 'idle';
        this.timers.delete(t);
        resolve();
      }, ms);
      this.timers.add(t);
      this.clickState = 'holding';
      this.clickResolve = () => {
        if (done) return;
        done = true;
        clearTimeout(t);
        this.timers.delete(t);
        this.clickResolve = null;
        this.clickState = 'idle';
        resolve();
      };
    });
  }

  _clearTimers() {
    this.timers.forEach(clearTimeout);
    this.timers.clear();
  }

  /** await 包裝：skip() 之後立即中止播放流程 */
  async _await(p) {
    const v = await p;
    if (!this.playing) throw ABORT;
    return v;
  }

  /* ---------- 場景建置 ---------- */

  async preload(scenes) {
    const loads = scenes.map(
      (s) =>
        new Promise((resolve) => {
          const img = new Image();
          img.onload = img.onerror = () => resolve();
          img.src = s.img;
        })
    );
    await Promise.all(loads);
  }

  buildScenes(scenes) {
    // 重新播放時先清空舊場景
    this.sceneHost.innerHTML = '';
    this.dots.innerHTML = '';
    this.sceneEls = scenes.map((s) => {
      const el = document.createElement('div');
      el.className = 'scene';
      const img = document.createElement('div');
      img.className = `scene-img ${s.kb}`;
      img.style.backgroundImage = `url("${s.img}")`;
      el.appendChild(img);
      if (s.candle) {
        const glow = document.createElement('div');
        glow.className = 'candle-glow';
        el.appendChild(glow);
      }
      const vig = document.createElement('div');
      vig.className = 'scene-vignette';
      el.appendChild(vig);
      this.sceneHost.appendChild(el);
      return el;
    });

    // 進度點
    this.dots.innerHTML = '';
    this.dotEls = scenes.map(() => {
      const d = document.createElement('div');
      d.className = 'pd';
      this.dots.appendChild(d);
      return d;
    });
  }

  /* ---------- 字幕 ---------- */

  typeLine(text, style) {
    return new Promise((resolve) => {
      const el = this.subtitle;
      el.className = style ? `style-${style}` : '';
      el.textContent = '';
      el.classList.remove('hidden');
      el.classList.add('typing');
      let i = 0;
      const step = 1000 / TYPE_CPS;
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        clearInterval(iv);
        el.textContent = text;
        el.classList.remove('typing');
        this.clickResolve = null;
        this.clickState = 'idle';
        resolve();
      };
      const iv = setInterval(() => {
        i++;
        el.textContent = text.slice(0, i);
        if (i >= text.length) finish();
      }, step);
      this.timers.add(iv); // 記錄以便清除（setInterval 也用 clearTimeout 清）
      this.clickState = 'typing';
      this.clickResolve = finish;
    });
  }

  async showLine(line) {
    if (line.sting) this.onSting && this.onSting(line.sting);
    await this.typeLine(line.text, line.style);
    await this._holdable(line.hold || 3000);
    this.subtitle.classList.add('hidden');
    await this._wait(450);
  }

  /* ---------- 轉場 ---------- */

  async inkCover(instant = false) {
    this.ink.classList.remove('instant-cover');
    if (instant) {
      this.ink.classList.add('instant-cover');
      await this._wait(60);
      return;
    }
    // 強制 reflow 讓 clip-path transition 生效
    void this.ink.offsetWidth;
    this.ink.classList.add('covered');
    await this._wait(1150);
  }

  async inkUncover() {
    this.ink.classList.remove('instant-cover', 'covered');
    await this._wait(1250);
  }

  /* ---------- 播放主流程 ---------- */

  async play(scenes, epilogueLines) {
    if (this.playing) return;
    this.playing = true;

    await this.preload(scenes);
    this.buildScenes(scenes);

    // 起始：墨幕蓋住
    this.ink.classList.add('instant-cover');
    await this._await(this._wait(80));

    try {
      for (let i = 0; i < scenes.length; i++) {
        this._updateDots(i, scenes.length);
        // 場景切換（第一幕：由黑幕揭開）
        this.sceneEls.forEach((el, j) => el.classList.toggle('on', j === i));
        await this._await(this._wait(350));
        this.ink.classList.remove('instant-cover', 'covered');
        await this._await(this._wait(1250));
        await this._await(this._wait(500));

        for (const line of scenes[i].lines) {
          await this._await(this.showLine(line));
        }
        // 幕尾：字幕隱去後墨幕轉場
        await this._await(this._wait(800));
        if (i < scenes.length - 1 || epilogueLines.length) {
          await this._await(this.inkCover());
        }
      }

      // 黑幕旁白
      this._updateDots(scenes.length, scenes.length);
      this.sceneEls.forEach((el) => el.classList.remove('on'));
      await this._await(this._wait(400));
      for (const line of epilogueLines) {
        await this._await(this.showLine(line));
      }
      await this._await(this._wait(600));
      this.subtitle.classList.add('hidden');
      await this._await(this._wait(500));
    } catch (e) {
      if (e !== ABORT) throw e;
      return; // 已被 skip() 中止
    }

    this.playing = false;
    this.onComplete && this.onComplete();
  }

  /** 進入結束畫面時揭開墨幕 */
  async revealEnd() {
    this.subtitle.classList.add('hidden');
    this.ink.classList.remove('instant-cover', 'covered');
  }

  /** 跳過：清除一切排程，直接結束 */
  skip() {
    this.playing = false; // 先中止，讓 await 恢復時拋出 ABORT
    this._clearTimers();
    if (this.clickResolve) {
      const r = this.clickResolve;
      this.clickResolve = null;
      this.clickState = 'idle';
      r();
    }
    this.subtitle.classList.add('hidden');
  }

  _updateDots(current, total) {
    this.dotEls.forEach((d, i) => {
      d.className = 'pd' + (i < current ? ' past' : i === current ? ' now' : '');
    });
    if (current >= total) {
      this.dotEls.forEach((d) => (d.className = 'pd past'));
    }
  }

  /* ---------- 點擊互動 ---------- */

  onClick() {
    if (this.clickResolve) {
      const r = this.clickResolve;
      this.clickResolve = null;
      this.clickState = 'idle';
      r();
    }
  }
}
