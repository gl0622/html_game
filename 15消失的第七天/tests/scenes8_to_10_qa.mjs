/**
 * 場景 8 -> 9 -> 10（含全 1～10 場景通關、七日時間循環、三重結局、存讀檔與 StateValidator）自動化 QA 測試
 */

import assert from 'node:assert/strict';

import { EventBus, EVENTS } from '../src/core/EventBus.js';
import { DebugLogger } from '../src/core/DebugLogger.js';
import { GameState } from '../src/core/GameState.js';
import { StateValidator } from '../src/core/StateValidator.js';
import { SaveManager } from '../src/core/SaveManager.js';

import { PuzzleSystem } from '../src/systems/PuzzleSystem.js';
import { InventorySystem } from '../src/systems/InventorySystem.js';
import { QuestSystem } from '../src/systems/QuestSystem.js';
import { DialogueSystem } from '../src/systems/DialogueSystem.js';
import { TimeLoopSystem } from '../src/systems/TimeLoopSystem.js';
import { InteractionSystem } from '../src/systems/InteractionSystem.js';

class MockStorage {
  constructor() {
    this.map = new Map();
  }
  getItem(k) {
    return this.map.has(k) ? this.map.get(k) : null;
  }
  setItem(k, v) {
    this.map.set(k, String(v));
  }
  removeItem(k) {
    this.map.delete(k);
  }
}

function createHarness() {
  const storage = new MockStorage();
  const eventBus = new EventBus();
  const logger = new DebugLogger(true);
  const gameState = new GameState(eventBus, logger);
  const saveManager = new SaveManager(gameState, eventBus, storage);
  const puzzleSystem = new PuzzleSystem(gameState, eventBus, logger, saveManager, null);
  const inventorySystem = new InventorySystem(gameState, eventBus, puzzleSystem, null);
  const questSystem = new QuestSystem(gameState, eventBus);
  const dialogueSystem = new DialogueSystem(gameState, eventBus);
  const timeLoopSystem = new TimeLoopSystem(gameState, eventBus, saveManager);
  const interactionSystem = new InteractionSystem({
    gameState,
    eventBus,
    logger,
    inventorySystem,
    puzzleSystem,
    dialogueSystem,
    saveManager,
    audioSystem: null
  });

  eventBus.on(EVENTS.SCENE_CHANGE_REQUESTED, ({ sceneId }) => {
    if (sceneId === 'lost_city' || sceneId === 'seven_day_inn') {
      gameState.unlockScene('seven_day_inn');
    }
    gameState.getRaw().currentScene = sceneId;
    if (gameState.getRaw().scenes[sceneId]) {
      gameState.getRaw().scenes[sceneId].visited = true;
    }
  });

  return {
    gameState,
    saveManager,
    puzzleSystem,
    inventorySystem,
    questSystem,
    dialogueSystem,
    timeLoopSystem,
    interactionSystem,
    eventBus
  };
}

function assertValid(gameState, label) {
  const res = StateValidator.validate(gameState);
  assert.equal(res.valid, true, `[${label}] 狀態驗證失敗: ${JSON.stringify(res.issues)}`);
}

/**
 * 走完場景 1～7 標準合法主線（完成 p1～p21 並進入場景 8）
 */
function playScenes1To7(h) {
  // 場景 1
  h.interactionSystem.handleObjectClick('caravan_luggage'); // broken_compass
  h.interactionSystem.handleObjectClick('caravan_luggage'); // magnetic_needle
  h.interactionSystem.handleObjectClick('buried_wagon'); // expedition_log
  h.interactionSystem.handleObjectClick('buried_wagon'); // brass_pivot
  h.interactionSystem.handleObjectClick('buried_wagon'); // caravan_rope
  assert.equal(h.inventorySystem.tryCombine('broken_compass', 'magnetic_needle').ok, true);
  assert.equal(h.puzzleSystem.solveStelePuzzle('EAST', ['sun', 'hourglass', 'city']).ok, true);
  h.inventorySystem.selectItem('caravan_rope');
  assert.equal(h.interactionSystem.handleObjectClick('dry_well').ok, true);

  // 場景 2
  assert.equal(h.interactionSystem.handleObjectClick('city_gate_exit').ok, true);
  assert.equal(h.puzzleSystem.solveMarketCode(['pottery', 'fabric', 'fruit', 'lamp']).ok, true);
  h.inventorySystem.selectItem('fountain_gear');
  assert.equal(h.interactionSystem.handleObjectClick('plaza_fountain').ok, true);
  assert.equal(h.puzzleSystem.solveStoneCalendar(6, 7).ok, true);

  // 場景 3
  assert.equal(h.interactionSystem.handleObjectClick('exit_city_to_inn').ok, true);
  assert.equal(
    h.puzzleSystem.solveInnRegister({
      day1: 'novice',
      day3: 'compass_lost',
      day5: 'blue_lamp',
      day7: 'letter_sender'
    }).ok,
    true
  );
  h.inventorySystem.selectItem('inn_master_key');
  assert.equal(h.interactionSystem.handleObjectClick('wall_clock').ok, true);
  assert.equal(h.puzzleSystem.solveHiddenPassage([1, 4, 7]).ok, true);

  // 場景 4
  assert.equal(h.interactionSystem.handleObjectClick('exit_inn_to_city').ok, true);
  assert.equal(h.interactionSystem.handleObjectClick('exit_city_to_oasis').ok, true);
  assert.equal(h.puzzleSystem.solveIrrigationPipes([0, 90, 180, 90]).ok, true);
  assert.equal(h.puzzleSystem.solveGlowingSeeds(['sprout', 'leaf', 'bloom', 'crystal']).ok, true);
  assert.equal(h.puzzleSystem.solveSluiceGate({ left: 2, center: 3, right: 1 }).ok, true);

  // 場景 6
  assert.equal(h.interactionSystem.handleObjectClick('exit_oasis_to_pyramid').ok, true);
  assert.equal(h.puzzleSystem.solveSunDiscLight(45, 135).ok, true);
  assert.equal(h.puzzleSystem.solveRotatingPillars(['sun', 'scale', 'hourglass']).ok, true);
  assert.equal(h.puzzleSystem.solveAnimalStatues(['falcon', 'lion', 'jackal', 'scarab']).ok, true);

  // 場景 5
  assert.equal(h.interactionSystem.handleObjectClick('exit_pyramid_to_oasis').ok, true);
  assert.equal(h.interactionSystem.handleObjectClick('exit_oasis_to_city').ok, true);
  assert.equal(h.interactionSystem.handleObjectClick('exit_city_to_inn').ok, true);
  assert.equal(h.interactionSystem.handleObjectClick('exit_inn_to_underground').ok, true);
  assert.equal(h.puzzleSystem.solveAncientScale([2, 4, 7]).ok, true);
  assert.equal(h.puzzleSystem.solveTradeCipher('1673').ok, true);
  assert.equal(h.puzzleSystem.solveGoldenStatues(['owl', 'falcon', 'jackal']).ok, true);

  // 場景 7
  assert.equal(h.interactionSystem.handleObjectClick('exit_market_to_library').ok, true);
  assert.equal(h.puzzleSystem.solveSevenDiaries(['day1_arrival', 'day3_awakening', 'day6_farewell', 'day7_escape']).ok, true);
  assert.equal(h.puzzleSystem.solveStarMapCoords('HOURGLASS', 77).ok, true);
  assert.equal(h.puzzleSystem.solveHistoryScrolls(['golden_age', 'cataclysm_warning', 'seven_day_seal', 'first_escape']).ok, true);

  // 第二條組合配方：時間核心鑰匙 + 進入場景 8
  assert.equal(h.inventorySystem.tryCombine('ancient_time_key', 'time_crystal_shard').ok, true);
  assert.equal(h.interactionSystem.handleObjectClick('exit_library_to_observatory').ok, true);
  assert.equal(h.gameState.getRaw().currentScene, 'observatory');
}

console.log('=== 開始執行場景 8～10（含七日循環與三重結局）全流程 QA 測試 ===');

// 1～4. 完整全流程通關場景 8 -> 9 -> 10 與真結局 C
{
  const h = createHarness();
  playScenes1To7(h);
  assertValid(h.gameState, '場景 1～7 前置與進入場景 8');

  // --- 場景 8：沙漠中的失落天文台 (p22～p24) ---
  assert.equal(h.interactionSystem.handleObjectClick('giant_telescope').action, 'blocked_sundial_first');
  assert.equal(h.puzzleSystem.solveSeventhDayStar(77, 'SEVENTH_STAR').reason, 'PREREQUISITE_NOT_MET');
  assert.equal(h.interactionSystem.handleObjectClick('exit_observatory_to_temple').ok, false);

  assert.equal(h.puzzleSystem.solveSevenStarCrystals(['shadow_void', 'north_star', 'sun_crown', 'hourglass_core']).ok, false);
  assert.equal(h.puzzleSystem.solveSevenStarCrystals(['north_star', 'sun_crown', 'hourglass_core', 'seventh_dawn']).ok, true);
  assert.equal(h.gameState.hasItem('star_crystal'), true);
  assert.ok(h.gameState.getRaw().clues.clue_celestial_alignment);

  // 第三條背包組合配方：aqua_crystal + star_crystal -> memory_crystal_4
  const combineMc4 = h.inventorySystem.tryCombine('aqua_crystal', 'star_crystal');
  assert.equal(combineMc4.ok, true);
  assert.equal(combineMc4.resultItemId, 'memory_crystal_4');
  assert.equal(h.gameState.hasItem('memory_crystal_4'), true);
  assert.ok(h.gameState.getRaw().memories.memory_4);
  assert.equal(h.gameState.getInventoryItem('aqua_crystal').consumed, true);
  assert.equal(h.gameState.getInventoryItem('star_crystal').consumed, true);
  assert.equal(h.inventorySystem.tryCombine('aqua_crystal', 'star_crystal').ok, false);

  assert.equal(h.puzzleSystem.solveSundialMoon('NOON', 'FULL').ok, false);
  assert.equal(h.puzzleSystem.solveSundialMoon('DAWN', 'ECLIPSE').ok, true);
  assert.ok(h.gameState.getRaw().clues.clue_telescope_target);

  assert.equal(h.puzzleSystem.solveSeventhDayStar(45, 'DESERT_MIRAGE').ok, false);
  assert.equal(h.puzzleSystem.solveSeventhDayStar(77, 'SEVENTH_STAR').ok, true);
  assert.equal(h.gameState.getObjectState('exit_observatory_to_temple').unlocked, true);
  assert.equal(h.gameState.getRaw().unlockedScenes.includes('time_temple'), true);
  assert.equal(h.gameState.getQuestState('q8_observatory_stars').completed, true);
  assertValid(h.gameState, '場景 8 天文台全部完成');
  console.log('✔ [1/7] 場景 8 天文台謎題 p22–p24 與記憶水晶 IV 組合通過');

  // --- 場景 9：時間核心神殿 (p25～p27) ---
  assert.equal(h.interactionSystem.handleObjectClick('exit_observatory_to_temple').ok, true);
  assert.equal(h.gameState.getRaw().currentScene, 'time_temple');

  assert.equal(h.interactionSystem.handleObjectClick('memory_crystal_slots').action, 'blocked_ring_first');
  assert.equal(h.interactionSystem.handleObjectClick('giant_gears').action, 'blocked_ring_first');
  assert.equal(h.puzzleSystem.solveCrystalSlots(['origin', 'loop', 'memory', 'truth']).reason, 'PREREQUISITE_NOT_MET');
  assert.equal(h.puzzleSystem.solveTempleGears(['CW', 'CCW', 'CW']).reason, 'PREREQUISITE_NOT_MET');
  assert.equal(h.interactionSystem.handleObjectClick('exit_temple_to_final').ok, false);

  assert.equal(h.puzzleSystem.solveSevenDayRing(5, 'REVERSE').ok, false);
  assert.equal(h.puzzleSystem.solveSevenDayRing(7, 'FORWARD').ok, true);

  assert.equal(h.puzzleSystem.solveCrystalSlots(['oblivion', 'loop', 'memory', 'truth']).ok, false);
  assert.equal(h.puzzleSystem.solveCrystalSlots(['origin', 'loop', 'memory', 'truth']).ok, true);
  assert.equal(h.gameState.hasItem('memory_crystal_7'), true);
  assert.ok(h.gameState.getRaw().memories.memory_7);

  assert.equal(h.puzzleSystem.solveTempleGears(['CW', 'CW', 'CW']).ok, false);
  assert.equal(h.puzzleSystem.solveTempleGears(['CW', 'CCW', 'CW']).ok, true);
  assert.equal(h.gameState.hasItem('archeologist_diary'), true);
  assert.equal(h.gameState.getRaw().currentDay, 7);
  assert.equal(h.gameState.getObjectState('exit_temple_to_final').unlocked, true);
  assert.equal(h.gameState.getRaw().unlockedScenes.includes('final_day'), true);
  assert.equal(h.gameState.getQuestState('q9_time_temple_core').completed, true);
  assertValid(h.gameState, '場景 9 時間核心神殿全部完成');
  console.log('✔ [2/7] 場景 9 時間神殿 p25–p27、第 7 天觸發與記憶水晶 VII 通過');

  // --- 場景 10：第七天 — 消失的真相 (p28) ---
  assert.equal(h.interactionSystem.handleObjectClick('exit_temple_to_final').ok, true);
  assert.equal(h.gameState.getRaw().currentScene, 'final_day');

  assert.equal(h.interactionSystem.handleObjectClick('npc_amon_final').action, 'meet_amon_final');
  assert.ok(h.gameState.getRaw().clues.clue_final_truth);
  assert.equal(h.interactionSystem.handleObjectClick('final_diary_pedestal').action, 'inspect_final_diary');
  assert.equal(h.interactionSystem.handleObjectClick('time_core_device').action, 'open_final_ending_choice');

  assert.equal(h.puzzleSystem.canUnlockTrueEnding().ok, true);

  let endingEventPayload = null;
  h.eventBus.on(EVENTS.ENDING_ACHIEVED, (payload) => {
    endingEventPayload = payload;
  });

  const endC = h.puzzleSystem.chooseFinalEnding('ending_c');
  assert.equal(endC.ok, true);
  assert.equal(endC.endingId, 'ending_c');
  assert.ok(endingEventPayload && endingEventPayload.endingId === 'ending_c');
  assert.equal(h.gameState.getRaw().storyFlags.achievedEnding, 'ending_c');
  assert.equal(h.gameState.getRaw().storyFlags.unlockedEndings.includes('ending_c'), true);
  assert.equal(h.gameState.getPuzzleState('p28_final_memory_core').completed, true);
  assert.equal(h.gameState.getQuestState('q10_final_seventh_day').completed, true);
  assert.equal(h.gameState.getRaw().unlockedScenes.length, 10);

  const completedCount = Object.values(h.gameState.getRaw().puzzles).filter((p) => p.completed).length;
  assert.equal(completedCount, 28, '全 28 個謎題應該皆為 completed');
  assertValid(h.gameState, '場景 10 真結局 C 全部完成');
  console.log('✔ [3/7] 場景 10 阿蒙真相揭露、28/28 全謎題與真結局 C 達成通過');
}

// 5. 未集齊 7 記憶時真結局 C 應鎖定，同時獨立 harness 驗證結局 A 與結局 B（以及同局累積解鎖）
{
  const h = createHarness();
  playScenes1To7(h);
  // 場景 8 只解望遠鏡，刻意不合成 memory_crystal_4
  assert.equal(h.puzzleSystem.solveSevenStarCrystals(['north_star', 'sun_crown', 'hourglass_core', 'seventh_dawn']).ok, true);
  assert.equal(h.puzzleSystem.solveSundialMoon('DAWN', 'ECLIPSE').ok, true);
  assert.equal(h.puzzleSystem.solveSeventhDayStar(77, 'SEVENTH_STAR').ok, true);
  assert.equal(h.interactionSystem.handleObjectClick('exit_observatory_to_temple').ok, true);

  // 場景 9 解到可進場景 10，也刻意跳過 memory_crystal_7
  assert.equal(h.puzzleSystem.solveSevenDayRing(7, 'FORWARD').ok, true);
  assert.equal(h.puzzleSystem.solveTempleGears(['CW', 'CCW', 'CW']).ok, true);
  assert.equal(h.interactionSystem.handleObjectClick('exit_temple_to_final').ok, true);
  assert.equal(h.interactionSystem.handleObjectClick('npc_amon_final').action, 'meet_amon_final');

  const trueCheck = h.puzzleSystem.canUnlockTrueEnding();
  assert.equal(trueCheck.ok, false);
  assert.ok(trueCheck.missingMemories.includes('memory_4'));
  assert.ok(trueCheck.missingMemories.includes('memory_7'));

  const blockedC = h.puzzleSystem.chooseFinalEnding('ending_c');
  assert.equal(blockedC.ok, false);
  assert.equal(blockedC.reason, 'TRUE_ENDING_REQUIREMENTS_NOT_MET');

  const endA = h.puzzleSystem.chooseFinalEnding('ending_a');
  assert.equal(endA.ok, true);
  assert.equal(h.gameState.getRaw().storyFlags.achievedEnding, 'ending_a');
  assertValid(h.gameState, '結局 A 達成驗證');

  const endB = h.puzzleSystem.chooseFinalEnding('ending_b');
  assert.equal(endB.ok, true);
  assert.equal(h.gameState.getRaw().storyFlags.achievedEnding, 'ending_b');
  assert.deepEqual(h.gameState.getRaw().storyFlags.unlockedEndings, ['ending_a', 'ending_b']);
  assertValid(h.gameState, '結局 B 累積切換驗證');
  console.log('✔ [4/7] 記憶未齊鎖定真結局 C，且結局 A / 結局 B 分支正常達成通過');
}

// 6. 七日時間循環推進與第 7 天循環重置驗證（永久保留記憶／道具／線索／場景）
{
  const h = createHarness();
  h.interactionSystem.handleObjectClick('caravan_luggage'); // broken_compass
  h.interactionSystem.handleObjectClick('caravan_luggage'); // magnetic_needle
  h.interactionSystem.handleObjectClick('buried_wagon'); // expedition_log
  h.interactionSystem.handleObjectClick('buried_wagon'); // brass_pivot
  assert.equal(h.inventorySystem.tryCombine('broken_compass', 'magnetic_needle').ok, true);
  assert.equal(h.puzzleSystem.solveStelePuzzle('EAST', ['sun', 'hourglass', 'city']).ok, true);
  assert.ok(h.gameState.getRaw().memories.memory_1);
  assert.equal(h.gameState.getRaw().currentDay, 1);
  assert.equal(h.gameState.getRaw().loopCount, 1);

  for (let expectedDay = 2; expectedDay <= 7; expectedDay += 1) {
    const step = h.timeLoopSystem.advanceDay();
    assert.equal(step.loopReset, false);
    assert.equal(step.currentDay, expectedDay);
    assert.equal(h.gameState.getRaw().currentDay, expectedDay);
  }

  let resetEvent = null;
  h.eventBus.on(EVENTS.DAY_CHANGED, (payload) => {
    resetEvent = payload;
  });

  const cycleRes = h.timeLoopSystem.advanceDay();
  assert.equal(cycleRes.loopReset, true);
  assert.equal(cycleRes.currentDay, 1);
  assert.equal(cycleRes.loopCount, 2);
  assert.ok(resetEvent && resetEvent.loopReset === true);
  assert.equal(h.gameState.hasItem('repaired_compass'), true);
  assert.equal(h.gameState.hasItem('memory_crystal_1'), true);
  assert.ok(h.gameState.getRaw().memories.memory_1);
  assert.equal(h.gameState.getRaw().unlockedScenes.includes('lost_city'), true);
  assert.equal(h.gameState.getPuzzleState('p2_stele_direction').completed, true);
  assertValid(h.gameState, '第 7 天循環重置後狀態一致性');
  console.log('✔ [5/7] 七日時間循環推進與第 7 天循環重置（永久保留）通過');
}

// 7. 全部 10 場景 SaveManager 存讀檔一致與還原驗證
{
  const h = createHarness();
  playScenes1To7(h);
  h.puzzleSystem.solveSevenStarCrystals(['north_star', 'sun_crown', 'hourglass_core', 'seventh_dawn']);
  h.inventorySystem.tryCombine('aqua_crystal', 'star_crystal');
  h.puzzleSystem.solveSundialMoon('DAWN', 'ECLIPSE');
  h.puzzleSystem.solveSeventhDayStar(77, 'SEVENTH_STAR');
  h.interactionSystem.handleObjectClick('exit_observatory_to_temple');
  h.puzzleSystem.solveSevenDayRing(7, 'FORWARD');
  h.puzzleSystem.solveCrystalSlots(['origin', 'loop', 'memory', 'truth']);
  h.puzzleSystem.solveTempleGears(['CW', 'CCW', 'CW']);
  h.interactionSystem.handleObjectClick('exit_temple_to_final');
  h.interactionSystem.handleObjectClick('npc_amon_final');
  h.puzzleSystem.chooseFinalEnding('ending_c');
  h.timeLoopSystem.triggerLoopReset(); // 測試第 2 輪循環狀態也能完整存讀檔

  const saveRes = h.saveManager.save('slot_3');
  assert.equal(saveRes.ok, true);
  assert.equal(saveRes.valid, true);

  h.gameState.reset();
  const loadRes = h.saveManager.load('slot_3');
  assert.equal(loadRes.ok, true);
  assert.equal(loadRes.validation.valid, true);
  assert.equal(h.gameState.getRaw().currentScene, 'final_day');
  assert.equal(h.gameState.getRaw().loopCount, 2);
  assert.equal(h.gameState.getRaw().currentDay, 1);
  assert.equal(h.gameState.getRaw().storyFlags.achievedEnding, 'ending_c');
  assert.equal(Object.keys(h.gameState.getRaw().memories).length, 7);
  assert.equal(h.gameState.hasItem('archeologist_diary'), true);
  assert.equal(h.gameState.hasItem('memory_crystal_4'), true);
  assert.equal(h.gameState.hasItem('memory_crystal_7'), true);
  assertValid(h.gameState, '10 場景存讀檔還原');
  console.log('✔ [6/7] 全部 10 場景 SaveManager 存讀檔一致與第 2 輪循環還原通過');
}

// 8. StateValidator 場景 8～10 負向異常偵測驗證
{
  const h = createHarness();
  h.gameState.getRaw().inventory.memory_crystal_4.collected = true;
  h.gameState.getRaw().inventory.memory_crystal_4.quantity = 1; // 材料 aqua_crystal / star_crystal 未消耗
  const badMc4 = StateValidator.validate(h.gameState);
  assert.equal(badMc4.valid, false);
  assert.ok(badMc4.issues.some((i) => i.itemId === 'memory_crystal_4'));

  const h2 = createHarness();
  h2.gameState.getRaw().puzzles.p28_final_memory_core.completed = true;
  h2.gameState.getRaw().storyFlags.achievedEnding = null; // 故意不給結局
  const badEnding = StateValidator.validate(h2.gameState);
  assert.equal(badEnding.valid, false);
  assert.ok(badEnding.issues.some((i) => i.puzzleId === 'p28_final_memory_core'));

  const h3 = createHarness();
  h3.gameState.getRaw().objects.time_core_device.resolved = true;
  h3.gameState.getRaw().puzzles.p28_final_memory_core.completed = false;
  const badCore = StateValidator.validate(h3.gameState);
  assert.equal(badCore.valid, false);
  assert.ok(badCore.issues.some((i) => i.objectId === 'time_core_device'));
  console.log('✔ [7/7] StateValidator 場景 8～10（mc4 與三重結局）負向偵測通過');
}

console.log('=== 場景 8～10 全部 7 項綜合 QA 測試 100% PASS ===');
