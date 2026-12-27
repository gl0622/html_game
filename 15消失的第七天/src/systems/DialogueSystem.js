/**
 * 對話系統：管理對話佇列、亞歷克斯表情立繪切換，並寫入日誌紀錄
 */

import { EVENTS } from '../core/EventBus.js';

export class DialogueSystem {
  constructor(gameState, eventBus) {
    this.gameState = gameState;
    this.eventBus = eventBus;
  }

  say(speaker, text, emotion = 'talking', meta = {}) {
    this.gameState.addDialogueRecord(speaker, text);
    this.eventBus.emit(EVENTS.DIALOGUE_REQUESTED, {
      lines: [{ speaker, emotion, text }],
      ...meta
    });
  }

  playSequence(lines, meta = {}) {
    if (!Array.isArray(lines) || lines.length === 0) return;
    for (const line of lines) {
      this.gameState.addDialogueRecord(line.speaker || '亞歷克斯', line.text);
    }
    this.eventBus.emit(EVENTS.DIALOGUE_REQUESTED, { lines, ...meta });
  }
}
