/**
 * 統一遊戲狀態管理（Single Source of Truth）
 * 集中管理 Inventory、World Objects、Puzzles、Quests、Scenes、Clues、Memories 與 Collectibles
 */

import { ITEM_DEFINITIONS } from "../data/ItemRegistry.js";
import { PUZZLE_DEFINITIONS } from "../data/PuzzleRegistry.js";
import { QUEST_DEFINITIONS } from "../data/QuestRegistry.js";
import {
  SCENE_METADATA,
  INITIAL_CLUE_DEFINITIONS,
  createInitialObjectsState
} from "../data/SceneMetadata.js";
import { EVENTS } from "./EventBus.js";

function cloneDeep(value) {
  if (typeof structuredClone === "function") {
    return structuredClone(value);
  }
  return JSON.parse(JSON.stringify(value));
}

export function createInitialState() {
  const inventory = {};
  for (const [itemId, def] of Object.entries(ITEM_DEFINITIONS)) {
    inventory[itemId] = {
      itemId,
      name: def.name,
      description: def.description,
      quantity: 0,
      collected: false,
      used: false,
      consumed: false
    };
  }

  const puzzles = {};
  for (const [puzzleId, def] of Object.entries(PUZZLE_DEFINITIONS)) {
    puzzles[puzzleId] = {
      puzzleId,
      sceneId: def.sceneId,
      status: def.initialStatus,
      completed: false
    };
  }

  const quests = {};
  for (const [questId, def] of Object.entries(QUEST_DEFINITIONS)) {
    const objectives = {};
    for (const objKey of Object.keys(def.objectiveLabels)) {
      objectives[objKey] = false;
    }
    quests[questId] = {
      questId,
      sceneId: def.sceneId,
      status: def.initialStatus,
      objectives,
      completed: false
    };
  }

  const scenes = {};
  for (const [sceneId, meta] of Object.entries(SCENE_METADATA)) {
    scenes[sceneId] = {
      sceneId,
      entered: sceneId === "scene_01_station",
      unlocked: Boolean(meta.initialUnlocked),
      changed: false,
      puzzleCompleted: false,
      collectibles: [],
      progress: 0
    };
  }

  const clues = {};
  for (const [clueId, def] of Object.entries(INITIAL_CLUE_DEFINITIONS)) {
    clues[clueId] = {
      clueId,
      sceneId: def.sceneId,
      title: def.title,
      text: def.text,
      discovered: false
    };
  }

  return {
    version: 1,
    currentSceneId: "scene_01_station",
    player: {
      sceneId: "scene_01_station",
      position: { ...SCENE_METADATA.scene_01_station.defaultPlayerPos }
    },
    inventory,
    objects: createInitialObjectsState(),
    puzzles,
    quests,
    scenes,
    clues,
    memories: {
      girl: "lost",
      elderlyLady: "lost",
      soldier: "lost",
      mysteryMan: "lost",
      playerPast: "lost"
    },
    collectibles: [],
    ending: null
  };
}

export class GameState {
  /**
   * @param {import('./EventBus.js').EventBus} eventBus
   */
  constructor(eventBus) {
    this.eventBus = eventBus;
    this._state = createInitialState();
  }

  /**
   * 取得目前完整狀態唯讀複本
   */
  getSnapshot() {
    return cloneDeep(this._state);
  }

  /**
   * 讀取特定區段（供系統層查詢）
   */
  getCurrentSceneId() {
    return this._state.currentSceneId;
  }

  getItem(itemId) {
    return this._state.inventory[itemId] ? { ...this._state.inventory[itemId] } : null;
  }

  getObject(objectId) {
    return this._state.objects[objectId] ? { ...this._state.objects[objectId] } : null;
  }

  getPuzzle(puzzleId) {
    return this._state.puzzles[puzzleId] ? { ...this._state.puzzles[puzzleId] } : null;
  }

  getQuest(questId) {
    const q = this._state.quests[questId];
    return q ? { ...q, objectives: { ...q.objectives } } : null;
  }

  getScene(sceneId) {
    const s = this._state.scenes[sceneId];
    return s ? { ...s, collectibles: [...s.collectibles] } : null;
  }

  getClue(clueId) {
    return this._state.clues[clueId] ? { ...this._state.clues[clueId] } : null;
  }

  getMemories() {
    return { ...this._state.memories };
  }

  getEnding() {
    return this._state.ending;
  }

  /**
   * 設定最終結局 ID
   */
  setEnding(endingId) {
    this._state.ending = endingId;
    this._emitChanged({ reason: "setEnding", endingId });
    return endingId;
  }

  /**
   * 重設遊戲至初始狀態
   */
  reset() {
    this._state = createInitialState();
    this._emitChanged({ reason: "reset" });
    this.eventBus.emit(EVENTS.INVENTORY_UPDATED, { inventory: cloneDeep(this._state.inventory) });
    this.eventBus.emit(EVENTS.SCENE_STATE_UPDATED, { sceneId: this._state.currentSceneId });
  }

  /**
   * 取得道具（由 InventorySystem 呼叫，具冪等保護）
   */
  collectItem(itemId, amount = 1) {
    const entry = this._state.inventory[itemId];
    if (!entry) {
      throw new Error(`未註冊的 itemId: ${itemId}`);
    }
    if (entry.collected) {
      return false;
    }
    entry.collected = true;
    entry.quantity = Math.max(1, amount);
    entry.used = false;
    entry.consumed = false;

    const def = ITEM_DEFINITIONS[itemId];
    if (def?.collectible && !this._state.collectibles.includes(itemId)) {
      this._state.collectibles.push(itemId);
      const sceneEntry = this._state.scenes[def.sceneId];
      if (sceneEntry && !sceneEntry.collectibles.includes(itemId)) {
        sceneEntry.collectibles.push(itemId);
      }
    }

    this.eventBus.emit(EVENTS.ITEM_COLLECTED, { itemId, item: { ...entry } });
    this.eventBus.emit(EVENTS.INVENTORY_UPDATED, { inventory: cloneDeep(this._state.inventory) });
    this._emitChanged({ reason: "collectItem", itemId });
    return true;
  }

  /**
   * 標記道具已使用（並依需要消耗）
   */
  consumeOrUseItem(itemId, { consume = false, targetObject = null } = {}) {
    const entry = this._state.inventory[itemId];
    if (!entry || !entry.collected || entry.consumed || entry.quantity <= 0) {
      return false;
    }
    entry.used = true;
    if (consume) {
      entry.quantity = Math.max(0, entry.quantity - 1);
      if (entry.quantity === 0) {
        entry.consumed = true;
      }
      this.eventBus.emit(EVENTS.ITEM_CONSUMED, { itemId, targetObject, item: { ...entry } });
    }
    this.eventBus.emit(EVENTS.ITEM_USED, { itemId, targetObject, consumed: consume, item: { ...entry } });
    this.eventBus.emit(EVENTS.INVENTORY_UPDATED, { inventory: cloneDeep(this._state.inventory) });
    this._emitChanged({ reason: "useItem", itemId, targetObject });
    return true;
  }

  /**
   * 更新場景物件狀態
   */
  updateObject(objectId, patch) {
    const obj = this._state.objects[objectId];
    if (!obj) {
      throw new Error(`未註冊的 objectId: ${objectId}`);
    }
    const previousState = { ...obj };
    Object.assign(obj, patch);

    if (obj.sceneId && this._state.scenes[obj.sceneId]) {
      this._state.scenes[obj.sceneId].changed = true;
      this._recalculateSceneProgress(obj.sceneId);
    }

    this.eventBus.emit(EVENTS.OBJECT_STATE_CHANGED, {
      objectId,
      sceneId: obj.sceneId,
      previousState,
      newState: { ...obj }
    });
    this._emitChanged({ reason: "updateObject", objectId });
    return { ...obj };
  }

  /**
   * 設定解謎狀態
   */
  setPuzzleStatus(puzzleId, status) {
    const puzzle = this._state.puzzles[puzzleId];
    if (!puzzle) {
      throw new Error(`未註冊的 puzzleId: ${puzzleId}`);
    }
    const prevStatus = puzzle.status;
    puzzle.status = status;
    puzzle.completed = status === "completed";

    if (puzzle.sceneId && this._state.scenes[puzzle.sceneId]) {
      this._recalculateSceneProgress(puzzle.sceneId);
    }

    if (status === "in_progress" && prevStatus !== "in_progress") {
      this.eventBus.emit(EVENTS.PUZZLE_STARTED, { puzzleId, puzzle: { ...puzzle } });
    }
    if (status === "completed" && prevStatus !== "completed") {
      this.eventBus.emit(EVENTS.PUZZLE_COMPLETED, { puzzleId, puzzle: { ...puzzle } });
    }
    this._emitChanged({ reason: "setPuzzleStatus", puzzleId, status });
    return { ...puzzle };
  }

  /**
   * 更新任務進度
   */
  updateQuest(questId, { status, objectives }) {
    const quest = this._state.quests[questId];
    if (!quest) {
      throw new Error(`未註冊的 questId: ${questId}`);
    }
    const prevSnapshot = JSON.stringify(quest);
    if (objectives) {
      Object.assign(quest.objectives, objectives);
    }
    if (status) {
      quest.status = status;
      quest.completed = status === "completed";
    }
    const nextSnapshot = JSON.stringify(quest);
    if (prevSnapshot !== nextSnapshot) {
      this.eventBus.emit(EVENTS.QUEST_UPDATED, {
        questId,
        quest: { ...quest, objectives: { ...quest.objectives } }
      });
      this._emitChanged({ reason: "updateQuest", questId });
    }
    return this.getQuest(questId);
  }

  /**
   * 發現線索
   */
  discoverClue(clueId) {
    const clue = this._state.clues[clueId];
    if (!clue) {
      throw new Error(`未註冊的 clueId: ${clueId}`);
    }
    if (clue.discovered) return false;
    clue.discovered = true;
    this._emitChanged({ reason: "discoverClue", clueId });
    return true;
  }

  /**
   * 更新乘客記憶狀態
   */
  setMemoryState(characterKey, stateValue) {
    if (!(characterKey in this._state.memories)) {
      throw new Error(`未知記憶角色鍵值: ${characterKey}`);
    }
    if (this._state.memories[characterKey] === stateValue) return false;
    this._state.memories[characterKey] = stateValue;
    this._emitChanged({ reason: "setMemoryState", characterKey, stateValue });
    return true;
  }

  /**
   * 解鎖場景
   */
  unlockScene(sceneId) {
    const scene = this._state.scenes[sceneId];
    if (!scene) {
      throw new Error(`未註冊的 sceneId: ${sceneId}`);
    }
    if (scene.unlocked) return false;
    scene.unlocked = true;
    this.eventBus.emit(EVENTS.SCENE_STATE_UPDATED, { sceneId, scene: this.getScene(sceneId) });
    this._emitChanged({ reason: "unlockScene", sceneId });
    return true;
  }

  /**
   * 切換目前場景（不重設任何已完成物件與解謎）
   */
  enterScene(sceneId) {
    const scene = this._state.scenes[sceneId];
    if (!scene) {
      return { ok: false, reason: `場景不存在: ${sceneId}` };
    }
    if (!scene.unlocked) {
      return { ok: false, reason: `場景尚未解鎖: ${sceneId}` };
    }
    this._state.currentSceneId = sceneId;
    scene.entered = true;
    this._state.player.sceneId = sceneId;
    this._state.player.position = { ...SCENE_METADATA[sceneId].defaultPlayerPos };

    this.eventBus.emit(EVENTS.SCENE_STATE_UPDATED, { sceneId, scene: this.getScene(sceneId) });
    this._emitChanged({ reason: "enterScene", sceneId });
    return { ok: true, sceneId };
  }

  /**
   * 重新計算該場景解謎進度
   */
  _recalculateSceneProgress(sceneId) {
    const scenePuzzles = Object.values(this._state.puzzles).filter((p) => p.sceneId === sceneId);
    if (scenePuzzles.length === 0) return;
    const doneCount = scenePuzzles.filter((p) => p.completed).length;
    const progress = Math.round((doneCount / scenePuzzles.length) * 100);
    const scene = this._state.scenes[sceneId];
    scene.progress = progress;
    scene.puzzleCompleted = doneCount === scenePuzzles.length;
  }

  _emitChanged(meta) {
    this.eventBus.emit(EVENTS.GAME_STATE_CHANGED, {
      ...meta,
      state: this.getSnapshot()
    });
  }

  /**
   * 序列化完整遊戲狀態供存檔使用
   */
  serialize() {
    return cloneDeep(this._state);
  }

  /**
   * 從存檔資料還原並驗證基本結構
   */
  loadFromData(savedData) {
    if (!savedData || typeof savedData !== "object") {
      throw new Error("無效的存檔資料格式");
    }
    if (savedData.version !== 1) {
      throw new Error(`不支援的存檔版本: ${savedData.version}`);
    }

    const base = createInitialState();

    // 逐區塊合併，確保新增註冊欄位不遺失
    base.currentSceneId = savedData.currentSceneId && base.scenes[savedData.currentSceneId]
      ? savedData.currentSceneId
      : "scene_01_station";

    if (savedData.player) {
      base.player = {
        sceneId: base.currentSceneId,
        position: savedData.player.position
          ? { ...savedData.player.position }
          : { ...SCENE_METADATA[base.currentSceneId].defaultPlayerPos }
      };
    }

    for (const key of Object.keys(base.inventory)) {
      if (savedData.inventory?.[key]) {
        Object.assign(base.inventory[key], savedData.inventory[key]);
      }
    }
    for (const key of Object.keys(base.objects)) {
      if (savedData.objects?.[key]) {
        Object.assign(base.objects[key], savedData.objects[key]);
      }
    }
    for (const key of Object.keys(base.puzzles)) {
      if (savedData.puzzles?.[key]) {
        Object.assign(base.puzzles[key], savedData.puzzles[key]);
      }
    }
    for (const key of Object.keys(base.quests)) {
      if (savedData.quests?.[key]) {
        const sq = savedData.quests[key];
        base.quests[key].status = sq.status ?? base.quests[key].status;
        base.quests[key].completed = Boolean(sq.completed);
        if (sq.objectives) {
          Object.assign(base.quests[key].objectives, sq.objectives);
        }
      }
    }
    for (const key of Object.keys(base.scenes)) {
      if (savedData.scenes?.[key]) {
        Object.assign(base.scenes[key], savedData.scenes[key]);
      }
    }
    for (const key of Object.keys(base.clues)) {
      if (savedData.clues?.[key]) {
        base.clues[key].discovered = Boolean(savedData.clues[key].discovered);
      }
    }
    if (savedData.memories) {
      Object.assign(base.memories, savedData.memories);
    }
    if (Array.isArray(savedData.collectibles)) {
      base.collectibles = [...new Set(savedData.collectibles)];
    }
    if (savedData.ending !== undefined) {
      base.ending = savedData.ending;
    }

    // 兼容舊版 3 場景存檔：若第三節大門已開啟，自動解鎖場景 4
    if (base.objects.dcar_door_to_luggage?.opened && !base.scenes.scene_04_luggage.unlocked) {
      base.scenes.scene_04_luggage.unlocked = true;
    }

    this._state = base;
    this.eventBus.emit(EVENTS.GAME_STATE_LOADED, { state: this.getSnapshot() });
    this.eventBus.emit(EVENTS.INVENTORY_UPDATED, { inventory: cloneDeep(this._state.inventory) });
    this.eventBus.emit(EVENTS.SCENE_STATE_UPDATED, { sceneId: this._state.currentSceneId });
    this._emitChanged({ reason: "loadFromData" });
  }
}
