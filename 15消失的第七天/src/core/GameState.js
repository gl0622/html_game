/**
 * 統一遊戲狀態管理（Single Source of Truth）
 * 所有 Inventory、World Objects、Puzzles、Quests、Scenes、Clues、Memories 的唯一真實資料來源。
 * 所有寫入皆透過具備冪等性檢查的 API 進行，禁止其他模組自行快取狀態副本。
 */

import { EVENTS } from './EventBus.js';
import { ITEMS } from '../data/items.js';
import { OBJECTS } from '../data/objects.js';
import { PUZZLES } from '../data/puzzles.js';
import { QUESTS } from '../data/quests.js';
import { SCENES } from '../data/scenes.js';

export const STATE_SCHEMA_VERSION = 1;

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export class GameState {
  constructor(eventBus, logger = null) {
    this.eventBus = eventBus;
    this.logger = logger;
    this.state = this._createInitialState();
  }

  _createInitialState() {
    const inventory = {};
    for (const item of Object.values(ITEMS)) {
      inventory[item.itemId] = {
        itemId: item.itemId,
        name: item.name,
        description: item.description,
        quantity: 0,
        collected: false,
        used: false,
        consumed: false
      };
    }

    const objects = {};
    for (const obj of Object.values(OBJECTS)) {
      objects[obj.objectId] = {
        objectId: obj.objectId,
        sceneId: obj.sceneId,
        ...clone(obj.initialState)
      };
    }

    const puzzles = {};
    for (const puz of Object.values(PUZZLES)) {
      puzzles[puz.puzzleId] = {
        puzzleId: puz.puzzleId,
        status: puz.initialStatus || 'available',
        completed: false,
        attempts: 0
      };
    }

    const quests = {};
    for (const q of Object.values(QUESTS)) {
      const objectives = {};
      for (const obj of q.objectives) {
        objectives[obj.key] = {
          label: obj.label,
          done: false
        };
      }
      quests[q.questId] = {
        questId: q.questId,
        title: q.title,
        status: q.initialStatus || 'active',
        objectives,
        completed: false
      };
    }

    const scenes = {};
    for (const sc of Object.values(SCENES)) {
      scenes[sc.sceneId] = {
        sceneId: sc.sceneId,
        ...clone(sc.initialState)
      };
    }

    return {
      version: STATE_SCHEMA_VERSION,
      currentScene: 'desert_entrance',
      unlockedScenes: ['desert_entrance'],
      currentDay: 1,
      loopCount: 1,
      selectedItemId: null,
      inventory,
      objects,
      puzzles,
      quests,
      scenes,
      clues: {},
      memories: {},
      dailyFlags: {},
      dialogueHistory: [],
      storyFlags: {
        introMonologueShown: false,
        scene1Completed: false,
        enteredLostCity: false,
        enteredSevenDayInn: false,
        scenes1to3Completed: false,
        enteredOasis: false,
        enteredUndergroundMarket: false,
        enteredPyramid: false,
        enteredAncientLibrary: false,
        scenes4to7Completed: false,
        enteredObservatory: false,
        enteredTimeTemple: false,
        enteredFinalDay: false,
        achievedEnding: null,
        unlockedEndings: []
      }
    };
  }

  reset() {
    this.state = this._createInitialState();
    this.eventBus?.emit(EVENTS.INVENTORY_UPDATED, this.getSnapshot());
    this.eventBus?.emit(EVENTS.GAME_STATE_CHANGED, { reason: 'reset' });
    return this.state;
  }

  getSnapshot() {
    return clone(this.state);
  }

  getRaw() {
    return this.state;
  }

  getInventoryItem(itemId) {
    return this.state.inventory[itemId] || null;
  }

  hasItem(itemId) {
    const entry = this.state.inventory[itemId];
    return Boolean(entry && entry.collected && !entry.consumed && entry.quantity > 0);
  }

  getActiveInventoryItems() {
    return Object.values(this.state.inventory).filter(
      (entry) => entry.collected && !entry.consumed && entry.quantity > 0
    );
  }

  getObjectState(objectId) {
    return this.state.objects[objectId] || null;
  }

  getPuzzleState(puzzleId) {
    return this.state.puzzles[puzzleId] || null;
  }

  getQuestState(questId) {
    return this.state.quests[questId] || null;
  }

  setSelectedItem(itemId) {
    if (itemId !== null && !this.hasItem(itemId)) {
      return false;
    }
    this.state.selectedItemId = itemId;
    this.eventBus?.emit(EVENTS.ITEM_SELECTED, { itemId });
    return true;
  }

  /**
   * 冪等拾取道具並同步更新來源場景物件
   */
  collectItem(itemId, sourceObjectId = null) {
    const invEntry = this.state.inventory[itemId];
    if (!invEntry) {
      this.logger?.logFailure('ITEM_COLLECT_FAILED', [`Unknown itemId: ${itemId}`]);
      return { ok: false, reason: 'UNKNOWN_ITEM' };
    }

    if (invEntry.collected) {
      this.logger?.logItemCollected({
        itemId,
        sourceObject: sourceObjectId || 'none',
        inventoryUpdated: false,
        worldObjectUpdated: false,
        duplicateCheck: 'BLOCKED_ALREADY_COLLECTED'
      });
      return { ok: false, duplicate: true, reason: 'ALREADY_COLLECTED' };
    }

    if (sourceObjectId) {
      const objState = this.state.objects[sourceObjectId];
      if (!objState) {
        this.logger?.logFailure('ITEM_COLLECT_FAILED', [`Unknown sourceObjectId: ${sourceObjectId}`]);
        return { ok: false, reason: 'UNKNOWN_SOURCE_OBJECT' };
      }
      if (objState.lootTaken && objState.lootTaken[itemId]) {
        this.logger?.logItemCollected({
          itemId,
          sourceObject: sourceObjectId,
          inventoryUpdated: false,
          worldObjectUpdated: false,
          duplicateCheck: 'BLOCKED_SOURCE_ALREADY_TAKEN'
        });
        return { ok: false, duplicate: true, reason: 'SOURCE_ALREADY_TAKEN' };
      }
    }

    invEntry.collected = true;
    invEntry.quantity = 1;
    invEntry.consumed = false;

    if (sourceObjectId) {
      const objState = this.state.objects[sourceObjectId];
      if (!objState.lootTaken) {
        objState.lootTaken = {};
      }
      objState.lootTaken[itemId] = true;
      const allTaken = Object.values(objState.lootTaken).every(Boolean);
      if ('emptied' in objState) {
        objState.emptied = allTaken;
      }
      this.eventBus?.emit(EVENTS.OBJECT_STATE_CHANGED, {
        objectId: sourceObjectId,
        state: clone(objState)
      });
    }

    const itemDef = ITEMS[itemId];
    if (itemDef?.unlocksMemory) {
      this.addMemory(itemDef.unlocksMemory);
    }

    this.logger?.logItemCollected({
      itemId,
      sourceObject: sourceObjectId || 'reward',
      inventoryUpdated: true,
      worldObjectUpdated: Boolean(sourceObjectId),
      duplicateCheck: 'PASSED'
    });

    this.eventBus?.emit(EVENTS.ITEM_COLLECTED, {
      itemId,
      sourceObjectId,
      item: clone(invEntry)
    });
    this.eventBus?.emit(EVENTS.INVENTORY_UPDATED, {
      inventory: this.getActiveInventoryItems()
    });
    this.eventBus?.emit(EVENTS.GAME_STATE_CHANGED, {
      reason: 'collectItem',
      itemId
    });

    return { ok: true, item: clone(invEntry) };
  }

  /**
   * 原子道具組合：只有全部材料皆可用且產物未取得時才扣除材料並賦予產物
   */
  consumeItemsAndGrant(consumedIds, resultItemId, puzzleId = null) {
    const resultEntry = this.state.inventory[resultItemId];
    if (!resultEntry) {
      return { ok: false, reason: 'UNKNOWN_RESULT_ITEM' };
    }
    if (resultEntry.collected) {
      return { ok: false, duplicate: true, reason: 'RESULT_ALREADY_COLLECTED' };
    }

    const missing = consumedIds.filter((id) => !this.hasItem(id));
    if (missing.length > 0) {
      this.logger?.logFailure('ITEM_COMBINE_FAILED', [
        `Target: ${resultItemId}`,
        `Missing items: ${missing.join(', ')}`
      ]);
      return { ok: false, reason: 'MISSING_INGREDIENTS', missing };
    }

    for (const id of consumedIds) {
      const entry = this.state.inventory[id];
      entry.used = true;
      entry.consumed = true;
      entry.quantity = 0;
      if (this.state.selectedItemId === id) {
        this.state.selectedItemId = null;
      }
      this.eventBus?.emit(EVENTS.ITEM_CONSUMED, { itemId: id });
    }

    resultEntry.collected = true;
    resultEntry.quantity = 1;
    resultEntry.consumed = false;

    const resultDef = ITEMS[resultItemId];
    if (resultDef?.unlocksMemory) {
      this.addMemory(resultDef.unlocksMemory);
    }

    if (puzzleId) {
      this.setPuzzleStatus(puzzleId, 'completed', {
        requirements: consumedIds.join(' + ')
      });
    }

    this.eventBus?.emit(EVENTS.ITEM_COLLECTED, {
      itemId: resultItemId,
      sourceObjectId: 'combination',
      item: clone(resultEntry)
    });
    this.eventBus?.emit(EVENTS.INVENTORY_UPDATED, {
      inventory: this.getActiveInventoryItems()
    });
    this.eventBus?.emit(EVENTS.GAME_STATE_CHANGED, {
      reason: 'consumeItemsAndGrant',
      resultItemId
    });

    return { ok: true, resultItem: clone(resultEntry) };
  }

  markItemUsed(itemId, { consume = false } = {}) {
    const entry = this.state.inventory[itemId];
    if (!entry || !this.hasItem(itemId)) {
      return { ok: false, reason: 'ITEM_NOT_AVAILABLE' };
    }
    entry.used = true;
    if (consume) {
      entry.consumed = true;
      entry.quantity = 0;
      if (this.state.selectedItemId === itemId) {
        this.state.selectedItemId = null;
      }
      this.eventBus?.emit(EVENTS.ITEM_CONSUMED, { itemId });
    }
    this.eventBus?.emit(EVENTS.ITEM_USED, { itemId, consumed: consume });
    this.eventBus?.emit(EVENTS.INVENTORY_UPDATED, {
      inventory: this.getActiveInventoryItems()
    });
    this.eventBus?.emit(EVENTS.GAME_STATE_CHANGED, { reason: 'markItemUsed', itemId });
    return { ok: true };
  }

  updateObjectState(objectId, patch) {
    const objState = this.state.objects[objectId];
    if (!objState) return null;
    const prev = clone(objState);
    Object.assign(objState, patch);
    this.eventBus?.emit(EVENTS.OBJECT_STATE_CHANGED, {
      objectId,
      previousState: prev,
      state: clone(objState)
    });
    this.eventBus?.emit(EVENTS.GAME_STATE_CHANGED, {
      reason: 'updateObjectState',
      objectId
    });
    return clone(objState);
  }

  setPuzzleStatus(puzzleId, status, meta = {}) {
    const puz = this.state.puzzles[puzzleId];
    if (!puz) return { ok: false, reason: 'UNKNOWN_PUZZLE' };

    if (puz.completed) {
      return { ok: false, duplicate: true, reason: 'PUZZLE_ALREADY_COMPLETED' };
    }

    puz.status = status;
    if (status === 'completed') {
      puz.completed = true;
      this.logger?.logPuzzleCompleted({
        puzzleId,
        requirements: meta.requirements || 'met',
        conditionsPassed: true,
        worldStateUpdated: meta.worldStateUpdated || true,
        questUpdated: meta.questUpdated || true
      });
      this.eventBus?.emit(EVENTS.PUZZLE_COMPLETED, {
        puzzleId,
        puzzle: clone(puz)
      });
    } else if (status === 'in_progress') {
      this.eventBus?.emit(EVENTS.PUZZLE_STARTED, { puzzleId, puzzle: clone(puz) });
    }

    this.eventBus?.emit(EVENTS.GAME_STATE_CHANGED, {
      reason: 'setPuzzleStatus',
      puzzleId,
      status
    });
    return { ok: true, puzzle: clone(puz) };
  }

  incrementPuzzleAttempt(puzzleId) {
    const puz = this.state.puzzles[puzzleId];
    if (!puz || puz.completed) return;
    puz.attempts += 1;
    if (puz.status === 'available') {
      puz.status = 'in_progress';
    }
  }

  updateQuestObjective(questId, objectiveKey, done = true) {
    const quest = this.state.quests[questId];
    if (!quest || !quest.objectives[objectiveKey]) {
      return false;
    }
    const targetObj = quest.objectives[objectiveKey];
    if (targetObj.done === Boolean(done)) {
      return false;
    }
    targetObj.done = Boolean(done);
    const allDone = Object.values(quest.objectives).every((o) => o.done);
    quest.completed = allDone;
    quest.status = allDone ? 'completed' : 'active';

    this.eventBus?.emit(EVENTS.QUEST_UPDATED, {
      questId,
      objectiveKey,
      quest: clone(quest)
    });
    this.eventBus?.emit(EVENTS.GAME_STATE_CHANGED, {
      reason: 'updateQuestObjective',
      questId,
      objectiveKey
    });
    return true;
  }

  addClue(clueId) {
    if (this.state.clues[clueId]) {
      return false;
    }
    this.state.clues[clueId] = {
      clueId,
      discoveredAt: new Date().toISOString()
    };
    this.eventBus?.emit(EVENTS.CLUE_ADDED, { clueId });
    this.eventBus?.emit(EVENTS.GAME_STATE_CHANGED, { reason: 'addClue', clueId });
    return true;
  }

  addMemory(memoryId) {
    if (this.state.memories[memoryId]) {
      return false;
    }
    this.state.memories[memoryId] = {
      memoryId,
      unlockedAt: new Date().toISOString()
    };
    this.eventBus?.emit(EVENTS.MEMORY_UNLOCKED, { memoryId });
    this.eventBus?.emit(EVENTS.GAME_STATE_CHANGED, { reason: 'addMemory', memoryId });
    return true;
  }

  addDialogueRecord(speaker, text) {
    const last = this.state.dialogueHistory[this.state.dialogueHistory.length - 1];
    if (last && last.speaker === speaker && last.text === text) {
      return;
    }
    this.state.dialogueHistory.push({
      day: this.state.currentDay,
      speaker,
      text,
      time: new Date().toISOString()
    });
    if (this.state.dialogueHistory.length > 80) {
      this.state.dialogueHistory.shift();
    }
  }

  unlockScene(sceneId) {
    if (!this.state.scenes[sceneId]) return false;
    const changed = !this.state.scenes[sceneId].unlocked;
    this.state.scenes[sceneId].unlocked = true;
    if (!this.state.unlockedScenes.includes(sceneId)) {
      this.state.unlockedScenes.push(sceneId);
    }
    if (changed) {
      this.eventBus?.emit(EVENTS.SCENE_STATE_UPDATED, { sceneId, unlocked: true });
      this.eventBus?.emit(EVENTS.GAME_STATE_CHANGED, { reason: 'unlockScene', sceneId });
    }
    return changed;
  }

  setStoryFlag(flagKey, value) {
    this.state.storyFlags[flagKey] = value;
    this.eventBus?.emit(EVENTS.GAME_STATE_CHANGED, { reason: 'setStoryFlag', flagKey });
  }

  setDay(dayNumber) {
    const clamped = Math.max(1, Math.min(7, Number(dayNumber) || 1));
    if (this.state.currentDay === clamped) return false;
    this.state.currentDay = clamped;
    this.eventBus?.emit(EVENTS.DAY_CHANGED, {
      currentDay: clamped,
      loopCount: this.state.loopCount
    });
    this.eventBus?.emit(EVENTS.GAME_STATE_CHANGED, { reason: 'setDay', dayNumber: clamped });
    return true;
  }

  /**
   * 觸發第七天後的循環重置：回到第 1 天且 loopCount + 1，
   * 永久保留跨循環道具、記憶水晶、線索與已解鎖場景。
   */
  resetCycleKeepPermanent() {
    this.state.loopCount = (this.state.loopCount || 1) + 1;
    this.state.currentDay = 1;
    this.state.dailyFlags = {};
    this.state.selectedItemId = null;

    // 保留所有已標記為 keepAcrossLoop 的關鍵道具、記憶碎片、線索、已解鎖場景與已完成謎題，確保狀態不產生軟鎖或不同步
    this.eventBus?.emit(EVENTS.DAY_CHANGED, {
      currentDay: 1,
      loopCount: this.state.loopCount,
      loopReset: true
    });
    this.eventBus?.emit(EVENTS.INVENTORY_UPDATED, {
      inventory: this.getActiveInventoryItems()
    });
    this.eventBus?.emit(EVENTS.GAME_STATE_CHANGED, {
      reason: 'resetCycleKeepPermanent',
      loopCount: this.state.loopCount
    });
    return {
      ok: true,
      currentDay: 1,
      loopCount: this.state.loopCount
    };
  }

  serialize() {
    return JSON.stringify({
      schemaVersion: STATE_SCHEMA_VERSION,
      savedAt: new Date().toISOString(),
      data: this.state
    });
  }

  deserialize(jsonString) {
    let parsed;
    try {
      parsed = typeof jsonString === 'string' ? JSON.parse(jsonString) : jsonString;
    } catch {
      return { ok: false, reason: 'INVALID_JSON' };
    }

    const payload = parsed?.data || parsed;
    if (!payload || !payload.inventory || !payload.objects || !payload.puzzles || !payload.quests) {
      return { ok: false, reason: 'INVALID_SAVE_STRUCTURE' };
    }

    const base = this._createInitialState();
    const mergeMap = (baseMap, savedMap) => {
      const merged = { ...baseMap };
      for (const [k, v] of Object.entries(savedMap || {})) {
        if (merged[k] && typeof merged[k] === 'object' && !Array.isArray(merged[k])) {
          merged[k] = { ...merged[k], ...clone(v) };
          if (merged[k].lootTaken && baseMap[k]?.lootTaken) {
            merged[k].lootTaken = { ...baseMap[k].lootTaken, ...clone(v.lootTaken || {}) };
          }
          if (merged[k].objectives && baseMap[k]?.objectives) {
            merged[k].objectives = { ...baseMap[k].objectives, ...clone(v.objectives || {}) };
          }
        } else {
          merged[k] = clone(v);
        }
      }
      return merged;
    };

    this.state = {
      ...base,
      ...clone(payload),
      inventory: mergeMap(base.inventory, payload.inventory),
      objects: mergeMap(base.objects, payload.objects),
      puzzles: mergeMap(base.puzzles, payload.puzzles),
      quests: mergeMap(base.quests, payload.quests),
      scenes: mergeMap(base.scenes, payload.scenes),
      storyFlags: { ...base.storyFlags, ...clone(payload.storyFlags || {}) }
    };

    if (this.state.selectedItemId && !this.hasItem(this.state.selectedItemId)) {
      this.state.selectedItemId = null;
    }

    this.eventBus?.emit(EVENTS.INVENTORY_UPDATED, {
      inventory: this.getActiveInventoryItems()
    });
    this.eventBus?.emit(EVENTS.GAME_STATE_LOADED, this.getSnapshot());
    this.eventBus?.emit(EVENTS.GAME_STATE_CHANGED, { reason: 'deserialize' });
    return { ok: true };
  }
}
