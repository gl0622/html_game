/**
 * 人物對話框 UI：支援亞歷克斯表情立繪切換、打字機文字輸出及對白佇列推進
 */

import { EVENTS } from '../core/EventBus.js';

export class DialogueUI {
  constructor({ eventBus, assetLoader }) {
    this.eventBus = eventBus;
    this.assetLoader = assetLoader;

    this.box = document.getElementById('dialogue-box');
    this.portrait = document.getElementById('dialogue-portrait');
    this.speaker = document.getElementById('dialogue-speaker');
    this.textEl = document.getElementById('dialogue-text');
    this.nextHint = document.getElementById('dialogue-next-hint');

    this.queue = [];
    this.currentLine = null;
    this.charIndex = 0;
    this.typingTimer = null;
    this.onCompleteCallback = null;

    this._bindEvents();
  }

  _bindEvents() {
    this.eventBus.on(EVENTS.DIALOGUE_REQUESTED, ({ lines, onComplete }) => {
      this.start(lines, onComplete);
    });

    this.box?.addEventListener('click', () => {
      this.advance();
    });
  }

  isOpen() {
    return Boolean(this.box && this.box.classList.contains('is-visible'));
  }

  start(lines, onComplete = null) {
    if (!lines || lines.length === 0) return;
    this.queue = [...lines];
    this.onCompleteCallback = onComplete;
    this.box?.classList.add('is-visible');
    this._showNextLine();
  }

  _showNextLine() {
    if (this.typingTimer) {
      window.clearInterval(this.typingTimer);
      this.typingTimer = null;
    }

    if (this.queue.length === 0) {
      this.close();
      return;
    }

    this.currentLine = this.queue.shift();
    const speakerName = this.currentLine.speaker || '亞歷克斯';
    this.speaker.textContent = speakerName;

    let charId = this.currentLine.charId;
    if (!charId) {
      if (speakerName.includes('哈桑')) charId = 'hassan';
      else if (speakerName.includes('阿蒙')) charId = 'amon';
      else if (speakerName.includes('米拉')) charId = 'mira';
      else charId = 'alex';
    }

    const emotion = this.currentLine.emotion || 'idle';
    const key = `char_${charId}_${emotion}`;
    const path = this.assetLoader.getPath(key) || `assets/characters/${charId}/idle.png`;
    this.portrait.src = path;
    this.portrait.alt = `${speakerName}（${emotion}）`;

    const fullText = this.currentLine.text || '';
    this.charIndex = 0;
    this.textEl.textContent = '';
    this.nextHint.textContent = '點擊略過打字 ▸';

    this.typingTimer = window.setInterval(() => {
      this.charIndex += 1;
      this.textEl.textContent = fullText.slice(0, this.charIndex);
      if (this.charIndex >= fullText.length) {
        window.clearInterval(this.typingTimer);
        this.typingTimer = null;
        this.nextHint.textContent = this.queue.length > 0 ? '點擊繼續 ▸' : '點擊關閉 ✕';
      }
    }, 20);
  }

  advance() {
    if (!this.isOpen() || !this.currentLine) return;
    const fullText = this.currentLine.text || '';
    if (this.charIndex < fullText.length) {
      if (this.typingTimer) {
        window.clearInterval(this.typingTimer);
        this.typingTimer = null;
      }
      this.charIndex = fullText.length;
      this.textEl.textContent = fullText;
      this.nextHint.textContent = this.queue.length > 0 ? '點擊繼續 ▸' : '點擊關閉 ✕';
      return;
    }
    this._showNextLine();
  }

  close() {
    if (this.typingTimer) {
      window.clearInterval(this.typingTimer);
      this.typingTimer = null;
    }
    this.queue = [];
    this.currentLine = null;
    this.box?.classList.remove('is-visible');
    if (this.onCompleteCallback) {
      const cb = this.onCompleteCallback;
      this.onCompleteCallback = null;
      cb();
    }
  }
}
