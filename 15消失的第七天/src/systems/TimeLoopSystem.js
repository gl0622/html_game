/**
 * 七日時間循環系統：負責天數推進、第 7 天循環重置、永久記憶／關鍵道具保留與事件通知
 */

import { DAILY_EVENTS } from '../data/storyEvents.js';

export class TimeLoopSystem {
  constructor(gameState, eventBus = null, saveManager = null) {
    this.gameState = gameState;
    this.eventBus = eventBus;
    this.saveManager = saveManager;
  }

  getCurrentDay() {
    return this.gameState.getRaw().currentDay || 1;
  }

  getLoopCount() {
    return this.gameState.getRaw().loopCount || 1;
  }

  getCurrentDayEvent() {
    const day = this.getCurrentDay();
    return DAILY_EVENTS[day] || DAILY_EVENTS[1];
  }

  getDailyTimeline() {
    return Object.values(DAILY_EVENTS);
  }

  getLoopStatus() {
    return {
      currentDay: this.getCurrentDay(),
      loopCount: this.getLoopCount(),
      event: this.getCurrentDayEvent(),
      memoriesCount: Object.keys(this.gameState.getRaw().memories || {}).length
    };
  }

  setDay(dayNumber) {
    const changed = this.gameState.setDay(dayNumber);
    if (changed) {
      this.saveManager?.save('autosave');
    }
    return {
      ok: true,
      currentDay: this.getCurrentDay(),
      loopCount: this.getLoopCount()
    };
  }

  advanceDay() {
    const day = this.getCurrentDay();
    if (day >= 7) {
      return this.triggerLoopReset();
    }
    this.gameState.setDay(day + 1);
    this.saveManager?.save('autosave');
    return {
      ok: true,
      loopReset: false,
      currentDay: this.getCurrentDay(),
      loopCount: this.getLoopCount(),
      event: this.getCurrentDayEvent()
    };
  }

  triggerLoopReset() {
    const res = this.gameState.resetCycleKeepPermanent();
    this.saveManager?.save('autosave');
    return {
      ...res,
      loopReset: true,
      event: this.getCurrentDayEvent()
    };
  }
}
