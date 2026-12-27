/**
 * 探險日誌 UI：任務進度、線索、重要對話與七日時間／記憶紀錄
 */

import { EVENTS } from '../core/EventBus.js';
import { CLUES, DAILY_EVENTS, MEMORIES } from '../data/storyEvents.js';

export class JournalUI {
  constructor({ gameState, eventBus }) {
    this.gameState = gameState;
    this.eventBus = eventBus;
    this.activeTab = 'quests';

    this.modal = document.getElementById('journal-modal');
    this.body = document.getElementById('journal-body');
    this.tabButtons = Array.from(document.querySelectorAll('#journal-tabs .tab-btn'));
    this.btnOpen = document.getElementById('btn-open-journal');
    this.btnClose = document.getElementById('btn-close-journal');

    this._bindEvents();
  }

  _bindEvents() {
    this.btnOpen?.addEventListener('click', () => this.open());
    this.btnClose?.addEventListener('click', () => this.close());
    this.modal?.addEventListener('click', (ev) => {
      if (ev.target === this.modal) this.close();
    });

    for (const btn of this.tabButtons) {
      btn.addEventListener('click', () => {
        this.activeTab = btn.dataset.tab;
        this.render();
      });
    }

    [EVENTS.QUEST_UPDATED, EVENTS.CLUE_ADDED, EVENTS.MEMORY_UNLOCKED, EVENTS.GAME_STATE_LOADED].forEach(
      (evName) => {
        this.eventBus.on(evName, () => {
          if (this.modal?.classList.contains('is-open')) {
            this.render();
          }
        });
      }
    );
  }

  open() {
    this.render();
    this.modal?.classList.add('is-open');
  }

  close() {
    this.modal?.classList.remove('is-open');
  }

  toggle() {
    if (this.modal?.classList.contains('is-open')) {
      this.close();
    } else {
      this.open();
    }
  }

  render() {
    for (const btn of this.tabButtons) {
      btn.classList.toggle('is-active', btn.dataset.tab === this.activeTab);
    }

    const raw = this.gameState.getRaw();
    if (!this.body) return;

    if (this.activeTab === 'quests') {
      const quests = Object.values(raw.quests || {});
      this.body.innerHTML = quests
        .map((q) => {
          const objs = Object.values(q.objectives || {})
            .map(
              (o) =>
                `<li class="${o.done ? 'is-done' : ''}">${o.done ? '☑' : '☐'} ${o.label}</li>`
            )
            .join('');
          return `
            <div class="journal-card">
              <div class="journal-card-head">
                <strong>${q.title}</strong>
                <span class="status-pill ${q.completed ? 'is-complete' : ''}">${q.completed ? '已完成' : '進行中'}</span>
              </div>
              <ul class="quest-obj-list">${objs}</ul>
            </div>
          `;
        })
        .join('');
    } else if (this.activeTab === 'clues') {
      const keys = Object.keys(raw.clues || {});
      if (keys.length === 0) {
        this.body.innerHTML = '<p class="muted-empty">目前尚未紀錄任何現場線索，請點擊場景物件進行調查。</p>';
        return;
      }
      this.body.innerHTML = keys
        .map((id) => {
          const c = CLUES[id];
          if (!c) return '';
          return `
            <div class="journal-card">
              <div class="journal-card-head"><strong>${c.title}</strong></div>
              <p>${c.text}</p>
            </div>
          `;
        })
        .join('');
    } else if (this.activeTab === 'dialogues') {
      const list = raw.dialogueHistory || [];
      if (list.length === 0) {
        this.body.innerHTML = '<p class="muted-empty">尚未記錄對話。</p>';
        return;
      }
      this.body.innerHTML = [...list]
        .reverse()
        .map(
          (d) => `
          <div class="journal-card">
            <div class="journal-card-head"><strong>${d.speaker}</strong><span>第 ${d.day} 天</span></div>
            <p>${d.text}</p>
          </div>`
        )
        .join('');
    } else if (this.activeTab === 'timeline') {
      const memoriesHtml = Object.keys(raw.memories || {})
        .map((mId) => {
          const m = MEMORIES[mId];
          return m
            ? `<div class="journal-card memory-card"><strong>✦ ${m.title}</strong><p>${m.summary}</p></div>`
            : '';
        })
        .join('');

      const daysHtml = Object.values(DAILY_EVENTS)
        .map((ev) => {
          const isCurrent = ev.day === raw.currentDay;
          return `
            <div class="journal-card ${isCurrent ? 'is-current-day' : ''}">
              <div class="journal-card-head">
                <strong>${ev.title}</strong>
                <span>${isCurrent ? '目前所在日' : ev.day < raw.currentDay ? '已度過' : '未來'}</span>
              </div>
              <p>${ev.summary}</p>
            </div>`;
        })
        .join('');

      this.body.innerHTML = `${memoriesHtml}${daysHtml}`;
    }
  }
}
