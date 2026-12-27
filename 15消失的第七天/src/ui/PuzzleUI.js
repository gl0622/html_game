/**
 * 多謎題互動面板路由器 UI
 * 支援：p2_stele_direction（石碑羅盤）、p4_market_code（市集密碼箱）、
 *       p6_stone_calendar（七日石製日曆）、p7_inn_register（旅客登記簿）、
 *       p9_hidden_passage（七間客房共鳴通道）
 */

import { EVENTS } from '../core/EventBus.js';
import { PUZZLES } from '../data/puzzles.js';
import { CLUES } from '../data/storyEvents.js';
import { renderMidPuzzlePanel } from './PuzzlePanelsMid.js';
import { renderEndPuzzlePanel } from './PuzzlePanelsEnd.js';

export class PuzzleUI {
  constructor({ gameState, eventBus, puzzleSystem, dialogueSystem }) {
    this.gameState = gameState;
    this.eventBus = eventBus;
    this.puzzleSystem = puzzleSystem;
    this.dialogueSystem = dialogueSystem;

    this.modal = document.getElementById('puzzle-modal');
    this.titleEl = document.getElementById('puzzle-modal-title');
    this.rootEl = document.getElementById('puzzle-dynamic-root');
    this.btnClose = document.getElementById('btn-stele-close');

    this.activePuzzleId = null;

    // 暫存各謎題操作輸入（不影響 GameState 真實資料，僅作 UI 表單輸入）
    this.formState = {
      direction: 'NORTH',
      symbols: [],
      marketSeq: [],
      stopDay: 1,
      vanishedDay: 7,
      registerAssign: {
        day1: '',
        day3: '',
        day5: '',
        day7: ''
      },
      rooms: []
    };

    this._bindEvents();
  }

  _bindEvents() {
    this.eventBus.on(EVENTS.PUZZLE_MODAL_OPENED, ({ puzzleId }) => {
      this.open(puzzleId);
    });

    this.btnClose?.addEventListener('click', () => this.close());
    this.modal?.addEventListener('click', (ev) => {
      if (ev.target === this.modal) this.close();
    });
  }

  open(puzzleId) {
    if (!this.modal || !PUZZLES[puzzleId]) return;
    this.activePuzzleId = puzzleId;
    this.formState = {
      direction: 'NORTH',
      symbols: [],
      marketSeq: [],
      stopDay: 1,
      vanishedDay: 7,
      registerAssign: { day1: '', day3: '', day5: '', day7: '' },
      rooms: []
    };
    this.render();
    this.modal.classList.add('is-open');
  }

  close() {
    this.modal?.classList.remove('is-open');
    this.activePuzzleId = null;
  }

  _renderCluesHtml(relevantIds) {
    const discovered = this.gameState.getRaw().clues || {};
    const matched = relevantIds.filter((id) => Boolean(discovered[id]) && CLUES[id]);
    const list = matched.length > 0 ? matched : Object.keys(discovered).filter((id) => CLUES[id]);

    if (list.length === 0) {
      return '<div class="clue-empty">尚未在此區域收集到相關線索——可先與場景物件或人物對話尋找線索。</div>';
    }
    return list
      .map((id) => `<div class="clue-chip"><strong>${CLUES[id].title}</strong>：${CLUES[id].text}</div>`)
      .join('');
  }

  _finishSuccess(res, followUpLines = null) {
    const fb = document.getElementById('puzzle-feedback');
    if (fb) {
      fb.textContent = res.message;
      fb.className = 'puzzle-feedback is-success';
    }
    window.setTimeout(() => {
      this.close();
      if (followUpLines && followUpLines.length > 0) {
        this.dialogueSystem.playSequence(followUpLines);
      } else {
        this.dialogueSystem.say('亞歷克斯', res.message, 'happy');
      }
    }, 850);
  }

  _showError(msg) {
    const fb = document.getElementById('puzzle-feedback');
    if (fb) {
      fb.textContent = msg;
      fb.className = 'puzzle-feedback is-error';
    }
  }

  render() {
    const def = PUZZLES[this.activePuzzleId];
    if (!def || !this.rootEl) return;
    if (this.titleEl) this.titleEl.textContent = def.name;

    if (this.activePuzzleId === 'p2_stele_direction') {
      this._renderStele(def);
    } else if (this.activePuzzleId === 'p4_market_code') {
      this._renderMarketCode(def);
    } else if (this.activePuzzleId === 'p6_stone_calendar') {
      this._renderStoneCalendar(def);
    } else if (this.activePuzzleId === 'p7_inn_register') {
      this._renderInnRegister(def);
    } else if (this.activePuzzleId === 'p9_hidden_passage') {
      this._renderHiddenPassage(def);
    } else {
      const handledMid = renderMidPuzzlePanel(this, this.activePuzzleId);
      if (!handledMid) {
        renderEndPuzzlePanel(this, this.activePuzzleId);
      }
    }
  }

  /* ==================== 謎題 2：石碑羅盤與三符號 ==================== */
  _renderStele(def) {
    const dirOpt = def.directionOptions.find((d) => d.id === this.formState.direction) || def.directionOptions[0];
    const optMap = Object.fromEntries(def.symbolOptions.map((o) => [o.id, o]));

    const slotsHtml = [0, 1, 2]
      .map((i) => {
        const sId = this.formState.symbols[i];
        return sId && optMap[sId]
          ? `<div class="stele-slot is-filled"><span class="glyph">${optMap[sId].glyph}</span><span class="label">${i + 1}. ${optMap[sId].label}</span></div>`
          : `<div class="stele-slot"><span class="glyph">?</span><span class="label">第 ${i + 1} 序列</span></div>`;
      })
      .join('');

    const symButtonsHtml = def.symbolOptions
      .map((opt) => {
        const used = this.formState.symbols.includes(opt.id);
        return `<button type="button" class="symbol-btn ${used ? 'is-used' : ''}" data-sym="${opt.id}" ${used || this.formState.symbols.length >= 3 ? 'disabled' : ''}><span class="glyph">${opt.glyph}</span><span>${opt.label}</span></button>`;
      })
      .join('');

    const dirButtonsHtml = def.directionOptions
      .map(
        (opt) =>
          `<button type="button" class="dir-btn ${this.formState.direction === opt.id ? 'is-active' : ''}" data-dir="${opt.id}">${opt.label}</button>`
      )
      .join('');

    this.rootEl.innerHTML = `
      <div class="puzzle-layout">
        <div class="puzzle-left">
          <div class="compass-header">
            <img class="stele-thumb" src="assets/objects/interactive/ancient_stele.png" alt="古老石碑">
            <div>
              <strong>步驟 1：轉動修復後的古代指南針</strong>
              <div class="readout">目前校準方位：${dirOpt.label}</div>
            </div>
          </div>
          <div class="svg-compass-wrap">
            <svg viewBox="0 0 180 180" width="164" height="164" aria-label="古代指南針羅盤">
              <circle cx="90" cy="90" r="82" fill="#1b140d" stroke="#e8a838" stroke-width="4" />
              <circle cx="90" cy="90" r="68" fill="none" stroke="rgba(253,230,138,0.35)" stroke-width="1.5" stroke-dasharray="4 4" />
              <text x="90" y="24" text-anchor="middle" fill="#fde68a" font-size="12" font-weight="bold">N</text>
              <text x="160" y="94" text-anchor="middle" fill="#67e8f9" font-size="12" font-weight="bold">E</text>
              <text x="90" y="166" text-anchor="middle" fill="#fde68a" font-size="12" font-weight="bold">S</text>
              <text x="20" y="94" text-anchor="middle" fill="#fde68a" font-size="12" font-weight="bold">W</text>
              <g transform="rotate(${dirOpt.angle} 90 90)">
                <polygon points="90,26 98,90 90,82 82,90" fill="#22d3ee" stroke="#ffffff" stroke-width="1" />
                <polygon points="90,154 97,90 90,98 83,90" fill="#9b2226" />
                <circle cx="90" cy="90" r="7" fill="#fde68a" stroke="#543a20" stroke-width="2" />
              </g>
            </svg>
          </div>
          <div class="dir-grid">${dirButtonsHtml}</div>
        </div>
        <div class="puzzle-right">
          <div>
            <strong>步驟 2：依序點選三枚石碑古代符號</strong>
            <div class="stele-slots">${slotsHtml}</div>
            <div class="symbol-options">${symButtonsHtml}</div>
          </div>
          <div class="clue-panel">
            <div class="clue-panel-title">📜 已收集現場線索參考</div>
            <div class="clue-box">${this._renderCluesHtml(['clue_caravan_log', 'clue_footprints', 'clue_stele_symbols'])}</div>
          </div>
          <div id="puzzle-feedback" class="puzzle-feedback"></div>
          <div class="puzzle-actions">
            <button id="btn-puz-reset" class="btn-stone" type="button">重設符號</button>
            <button id="btn-puz-submit" class="btn-gold" type="button">嵌入羅盤並校準石碑</button>
          </div>
        </div>
      </div>`;

    this.rootEl.querySelectorAll('[data-dir]').forEach((b) =>
      b.addEventListener('click', () => {
        this.formState.direction = b.dataset.dir;
        this.render();
      })
    );
    this.rootEl.querySelectorAll('[data-sym]').forEach((b) =>
      b.addEventListener('click', () => {
        if (this.formState.symbols.length < 3) {
          this.formState.symbols.push(b.dataset.sym);
          this.render();
        }
      })
    );
    document.getElementById('btn-puz-reset')?.addEventListener('click', () => {
      this.formState.symbols = [];
      this.render();
    });
    document.getElementById('btn-puz-submit')?.addEventListener('click', () => {
      const res = this.puzzleSystem.solveStelePuzzle(this.formState.direction, [...this.formState.symbols]);
      if (!res.ok) return this._showError(res.message);
      this._finishSuccess(res, [
        { speaker: '亞歷克斯', charId: 'alex', emotion: 'happy', text: res.message },
        { speaker: '亞歷克斯', charId: 'alex', emotion: 'surprised', text: '「記憶水晶 I（旅人的選擇）」已經收進背包了！點擊遠方發光的古城入口，立刻踏入失落的沙漠城市吧！' }
      ]);
    });
  }

  /* ==================== 謎題 4：市集攤位商品密碼箱 ==================== */
  _renderMarketCode(def) {
    const optMap = Object.fromEntries(def.options.map((o) => [o.id, o]));
    const slotsHtml = [0, 1, 2, 3]
      .map((i) => {
        const id = this.formState.marketSeq[i];
        return id && optMap[id]
          ? `<div class="stele-slot is-filled"><span class="glyph">${optMap[id].glyph}</span><span class="label">${i + 1}. ${optMap[id].label}</span></div>`
          : `<div class="stele-slot"><span class="glyph">?</span><span class="label">順序 ${i + 1}</span></div>`;
      })
      .join('');

    const optsHtml = def.options
      .map((opt) => {
        const used = this.formState.marketSeq.includes(opt.id);
        return `<button type="button" class="symbol-btn ${used ? 'is-used' : ''}" data-mkt="${opt.id}" ${used || this.formState.marketSeq.length >= 4 ? 'disabled' : ''}><span class="glyph">${opt.glyph}</span><span>${opt.label}</span></button>`;
      })
      .join('');

    this.rootEl.innerHTML = `
      <div class="puzzle-layout">
        <div class="puzzle-left">
          <div class="compass-header">
            <img class="stele-thumb" src="assets/objects/interactive/merchant_stall.png" alt="商人攤位密碼箱">
            <div>
              <strong>古代市集開張陳列順序</strong>
              <div class="readout">請依從早到晚的擺攤順序填入 4 枚圖騰</div>
            </div>
          </div>
          <div class="clue-panel">
            <div class="clue-panel-title">📜 市集線索參考</div>
            <div class="clue-box">${this._renderCluesHtml(['clue_hassan_hint'])}</div>
          </div>
        </div>
        <div class="puzzle-right">
          <div class="stele-slots four-cols">${slotsHtml}</div>
          <div class="symbol-options">${optsHtml}</div>
          <div id="puzzle-feedback" class="puzzle-feedback"></div>
          <div class="puzzle-actions">
            <button id="btn-puz-reset" class="btn-stone" type="button">重設序列</button>
            <button id="btn-puz-submit" class="btn-gold" type="button">轉動密碼鎖</button>
          </div>
        </div>
      </div>`;

    this.rootEl.querySelectorAll('[data-mkt]').forEach((b) =>
      b.addEventListener('click', () => {
        if (this.formState.marketSeq.length < 4) {
          this.formState.marketSeq.push(b.dataset.mkt);
          this.render();
        }
      })
    );
    document.getElementById('btn-puz-reset')?.addEventListener('click', () => {
      this.formState.marketSeq = [];
      this.render();
    });
    document.getElementById('btn-puz-submit')?.addEventListener('click', () => {
      const res = this.puzzleSystem.solveMarketCode([...this.formState.marketSeq]);
      if (!res.ok) return this._showError(res.message);
      this._finishSuccess(res);
    });
  }

  /* ==================== 謎題 6：七日石製日曆 ==================== */
  _renderStoneCalendar() {
    const dayBtns = (key) =>
      [1, 2, 3, 4, 5, 6, 7]
        .map(
          (d) =>
            `<button type="button" class="dir-btn ${this.formState[key] === d ? 'is-active' : ''}" data-cal-key="${key}" data-day="${d}">第 ${d} 天</button>`
        )
        .join('');

    this.rootEl.innerHTML = `
      <div class="puzzle-layout">
        <div class="puzzle-left">
          <div class="compass-header">
            <img class="stele-thumb" src="assets/objects/interactive/stone_calendar.png" alt="七日石製日曆">
            <div>
              <strong>解讀七日曆法循環</strong>
              <div class="readout">停頓日：第 ${this.formState.stopDay} 天 ｜ 消失日：第 ${this.formState.vanishedDay} 天</div>
            </div>
          </div>
          <div class="svg-compass-wrap">
            <svg viewBox="0 0 180 180" width="160" height="160">
              <circle cx="90" cy="90" r="80" fill="#231910" stroke="#e8a838" stroke-width="4" />
              ${[1, 2, 3, 4, 5, 6, 7]
                .map((d, idx) => {
                  const ang = ((idx * 360) / 7 - 90) * (Math.PI / 180);
                  const x = 90 + Math.cos(ang) * 56;
                  const y = 90 + Math.sin(ang) * 56;
                  const isStop = this.formState.stopDay === d;
                  const isVan = this.formState.vanishedDay === d;
                  const fill = isStop ? '#f59e0b' : isVan ? '#22d3ee' : '#4a3520';
                  return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="14" fill="${fill}" stroke="#fde68a" stroke-width="1.5" />
                          <text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle" fill="#fff" font-size="12" font-weight="bold">${d}</text>`;
                })
                .join('')}
            </svg>
          </div>
        </div>
        <div class="puzzle-right">
          <div style="margin-bottom:10px;">
            <strong>1. 城市居民的生活紀錄停留在哪一天？</strong>
            <div class="dir-grid seven-cols" style="margin-top:6px;">${dayBtns('stopDay')}</div>
          </div>
          <div style="margin-bottom:12px;">
            <strong>2. 所有居民又在哪一天同時消失並重置？</strong>
            <div class="dir-grid seven-cols" style="margin-top:6px;">${dayBtns('vanishedDay')}</div>
          </div>
          <div class="clue-panel">
            <div class="clue-panel-title">📜 曆法調查線索</div>
            <div class="clue-box">${this._renderCluesHtml(['clue_sixth_day_records', 'clue_fountain_calendar'])}</div>
          </div>
          <div id="puzzle-feedback" class="puzzle-feedback"></div>
          <div class="puzzle-actions">
            <button id="btn-puz-submit" class="btn-gold" type="button">刻下七日曆法解答</button>
          </div>
        </div>
      </div>`;

    this.rootEl.querySelectorAll('[data-cal-key]').forEach((b) =>
      b.addEventListener('click', () => {
        this.formState[b.dataset.calKey] = Number(b.dataset.day);
        this.render();
      })
    );
    document.getElementById('btn-puz-submit')?.addEventListener('click', () => {
      const res = this.puzzleSystem.solveStoneCalendar(this.formState.stopDay, this.formState.vanishedDay);
      if (!res.ok) return this._showError(res.message);
      this._finishSuccess(res);
    });
  }

  /* ==================== 謎題 7：七日旅客登記簿排序 ==================== */
  _renderInnRegister(def) {
    const rows = [
      { key: 'day1', label: '第 1 日入住者' },
      { key: 'day3', label: '第 3 日入住者' },
      { key: 'day5', label: '第 5 日入住者' },
      { key: 'day7', label: '第 7 日失蹤者' }
    ];

    const rowsHtml = rows
      .map((r) => {
        const current = this.formState.registerAssign[r.key] || '';
        const options = [
          `<option value="">— 請選擇符合該日的旅客紀錄 —</option>`,
          ...def.guests.map(
            (g) => `<option value="${g.id}" ${current === g.id ? 'selected' : ''}>${g.label}</option>`
          )
        ].join('');
        return `
          <div class="register-row">
            <label for="reg-${r.key}"><strong>${r.label}</strong></label>
            <select id="reg-${r.key}" class="register-select" data-reg-key="${r.key}">${options}</select>
          </div>`;
      })
      .join('');

    this.rootEl.innerHTML = `
      <div class="puzzle-layout">
        <div class="puzzle-left">
          <div class="compass-header">
            <img class="stele-thumb" src="assets/objects/interactive/inn_register.png" alt="前台旅客登記簿">
            <div>
              <strong>核對七日旅館登記簿時間線</strong>
              <div class="readout">找出這群循環房客在第 1、3、5、7 日的對應紀錄</div>
            </div>
          </div>
          <div class="clue-panel">
            <div class="clue-panel-title">📜 餐廳日記與旅客行李線索</div>
            <div class="clue-box">${this._renderCluesHtml(['clue_inn_diary', 'clue_guest_luggage'])}</div>
          </div>
        </div>
        <div class="puzzle-right">
          <div class="register-list">${rowsHtml}</div>
          <div id="puzzle-feedback" class="puzzle-feedback"></div>
          <div class="puzzle-actions">
            <button id="btn-puz-submit" class="btn-gold" type="button">歸檔登記簿順序</button>
          </div>
        </div>
      </div>`;

    this.rootEl.querySelectorAll('[data-reg-key]').forEach((sel) =>
      sel.addEventListener('change', () => {
        this.formState.registerAssign[sel.dataset.regKey] = sel.value;
      })
    );
    document.getElementById('btn-puz-submit')?.addEventListener('click', () => {
      const res = this.puzzleSystem.solveInnRegister({ ...this.formState.registerAssign });
      if (!res.ok) return this._showError(res.message);
      this._finishSuccess(res, [
        { speaker: '亞歷克斯', charId: 'alex', emotion: 'surprised', text: res.message },
        { speaker: '亞歷克斯', charId: 'alex', emotion: 'talking', text: '快看大廳走廊中央——剛才閃現的似乎是這座失落文明的古代領袖！' }
      ]);
    });
  }

  /* ==================== 謎題 9：七間客房共鳴通道 ==================== */
  _renderHiddenPassage() {
    const doorsHtml = [1, 2, 3, 4, 5, 6, 7]
      .map((room) => {
        const active = this.formState.rooms.includes(room);
        return `
          <button type="button" class="symbol-btn ${active ? 'is-room-lit' : ''}" data-room="${room}">
            <span class="glyph">${active ? '🔑' : '🚪'}</span>
            <span>${room} 號房</span>
          </button>`;
      })
      .join('');

    this.rootEl.innerHTML = `
      <div class="puzzle-layout">
        <div class="puzzle-left">
          <div class="compass-header">
            <img class="stele-thumb" src="assets/objects/inventory/room4_key.png" alt="四號房黃銅鑰匙">
            <div>
              <strong>七間客房鑰匙共鳴機關</strong>
              <div class="readout">已選房間：${this.formState.rooms.length ? this.formState.rooms.slice().sort((a, b) => a - b).join('、') + ' 號房' : '尚未點選'}</div>
            </div>
          </div>
          <div class="clue-panel">
            <div class="clue-panel-title">📜 掛鐘與走廊線索</div>
            <div class="clue-box">${this._renderCluesHtml(['clue_clock_passage', 'clue_amon_echo'])}</div>
          </div>
        </div>
        <div class="puzzle-right">
          <strong>請點亮 3 間能產生共鳴的客房門號（提示：先修復牆上老掛鐘）</strong>
          <div class="symbol-options seven-cols" style="margin-top:10px;">${doorsHtml}</div>
          <div id="puzzle-feedback" class="puzzle-feedback"></div>
          <div class="puzzle-actions">
            <button id="btn-puz-reset" class="btn-stone" type="button">重設房號</button>
            <button id="btn-puz-submit" class="btn-gold" type="button">轉動四號房鑰匙引動共振</button>
          </div>
        </div>
      </div>`;

    this.rootEl.querySelectorAll('[data-room]').forEach((b) =>
      b.addEventListener('click', () => {
        const r = Number(b.dataset.room);
        const idx = this.formState.rooms.indexOf(r);
        if (idx >= 0) {
          this.formState.rooms.splice(idx, 1);
        } else if (this.formState.rooms.length < 3) {
          this.formState.rooms.push(r);
        }
        this.render();
      })
    );
    document.getElementById('btn-puz-reset')?.addEventListener('click', () => {
      this.formState.rooms = [];
      this.render();
    });
    document.getElementById('btn-puz-submit')?.addEventListener('click', () => {
      const res = this.puzzleSystem.solveHiddenPassage([...this.formState.rooms]);
      if (!res.ok) return this._showError(res.message);
      this._finishSuccess(res, [
        { speaker: '亞歷克斯', charId: 'alex', emotion: 'happy', text: res.message },
        { speaker: '亞歷克斯', charId: 'alex', emotion: 'surprised', text: '走廊右側地窖的隱藏石梯已經亮起來了——去看看通往「被埋藏的地下市場」的通道吧！' }
      ]);
    });
  }
}
