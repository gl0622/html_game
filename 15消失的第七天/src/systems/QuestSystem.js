/**
 * 任務系統：監聽遊戲狀態事件，確保任務目標與 GameState 保持一致性
 */

import { EVENTS } from '../core/EventBus.js';

export class QuestSystem {
  constructor(gameState, eventBus) {
    this.gameState = gameState;
    this.eventBus = eventBus;
    this._bindEvents();
  }

  _bindEvents() {
    this.eventBus.on(EVENTS.CLUE_ADDED, ({ clueId }) => {
      if (clueId === 'clue_caravan_log') {
        this.gameState.updateQuestObjective('q1_caravan_mystery', 'read_caravan_log', true);
      } else if (clueId === 'clue_footprints') {
        this.gameState.updateQuestObjective('q1_caravan_mystery', 'inspect_footprints', true);
      } else if (clueId === 'clue_inn_diary') {
        this.gameState.updateQuestObjective('q3_seven_day_inn_mystery', 'read_inn_diary', true);
      }
    });
  }

  getAllQuests() {
    return Object.values(this.gameState.getRaw().quests);
  }
}
