/**
 * 場景 1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 7 跨 7 場景全流程自動化狀態一致性 QA 測試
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
    interactionSystem,
    eventBus
  };
}

function assertValid(gameState, label) {
  const res = StateValidator.validate(gameState);
  assert.equal(res.valid, true, `[${label}] 狀態驗證失敗: ${JSON.stringify(res.issues)}`);
}

console.log('=== 開始執行場景 4～7 全流程自動化 QA 測試 ===');

{
  const h = createHarness();

  // 先推進場景 1～3 取得必要前置道具：sluice_wrench, market_token, ancient_lamp
  h.interactionSystem.handleObjectClick('caravan_luggage'); // broken_compass
  h.interactionSystem.handleObjectClick('caravan_luggage'); // magnetic_needle
  h.interactionSystem.handleObjectClick('buried_wagon'); // log
  h.interactionSystem.handleObjectClick('buried_wagon'); // brass_pivot
  h.interactionSystem.handleObjectClick('buried_wagon'); // caravan_rope
  assert.equal(h.inventorySystem.tryCombine('broken_compass', 'magnetic_needle').ok, true);
  assert.equal(h.puzzleSystem.solveStelePuzzle('EAST', ['sun', 'hourglass', 'city']).ok, true);
  h.inventorySystem.selectItem('caravan_rope');
  assert.equal(h.interactionSystem.handleObjectClick('dry_well').ok, true);

  assert.equal(h.interactionSystem.handleObjectClick('city_gate_exit').ok, true);
  assert.equal(h.puzzleSystem.solveMarketCode(['pottery', 'fabric', 'fruit', 'lamp']).ok, true);
  h.inventorySystem.selectItem('fountain_gear');
  assert.equal(h.interactionSystem.handleObjectClick('plaza_fountain').ok, true); // 取得 sluice_wrench + 解鎖 oasis
  assert.equal(h.puzzleSystem.solveStoneCalendar(6, 7).ok, true);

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
  assert.equal(h.interactionSystem.handleObjectClick('wall_clock').ok, true); // 取得 ancient_lamp
  assert.equal(h.puzzleSystem.solveHiddenPassage([1, 4, 7]).ok, true); // 取得 market_token + 解鎖 underground_market

  // 1. 前往場景 4 沙漠綠洲並完成 p10–p12
  assert.equal(h.interactionSystem.handleObjectClick('exit_inn_to_city').ok, true);
  assert.equal(h.interactionSystem.handleObjectClick('exit_city_to_oasis').ok, true);
  assert.equal(h.gameState.getRaw().currentScene, 'oasis');

  assert.equal(h.interactionSystem.handleObjectClick('oasis_bridge_clue').action, 'read_oasis_bridge');
  assert.ok(h.gameState.getRaw().clues.clue_bridge_levels);
  assert.ok(h.gameState.getRaw().clues.clue_plant_cycle);

  // 未修水車前不能種植物，未開水閘前不能去金字塔
  assert.equal(h.interactionSystem.handleObjectClick('glowing_plants').action, 'blocked_missing_seeds');
  assert.equal(h.interactionSystem.handleObjectClick('exit_oasis_to_pyramid').ok, false);

  assert.equal(h.puzzleSystem.solveIrrigationPipes([90, 90, 90, 90]).ok, false);
  assert.equal(h.puzzleSystem.solveIrrigationPipes([0, 90, 180, 90]).ok, true);
  assert.equal(h.gameState.hasItem('glowing_seeds'), true);
  assert.equal(h.puzzleSystem.solveIrrigationPipes([0, 90, 180, 90]).duplicate, true);

  assert.equal(h.puzzleSystem.solveGlowingSeeds(['crystal', 'bloom', 'leaf', 'sprout']).ok, false);
  assert.equal(h.puzzleSystem.solveGlowingSeeds(['sprout', 'leaf', 'bloom', 'crystal']).ok, true);
  assert.equal(h.gameState.getInventoryItem('glowing_seeds').consumed, true);
  assert.equal(h.gameState.hasItem('aqua_crystal'), true);

  assert.equal(h.puzzleSystem.solveSluiceGate({ left: 1, center: 2, right: 3 }).ok, false);
  assert.equal(h.puzzleSystem.solveSluiceGate({ left: 2, center: 3, right: 1 }).ok, true);
  assert.equal(h.gameState.hasItem('sun_lens'), true);
  assert.equal(h.gameState.getRaw().unlockedScenes.includes('pyramid'), true);
  assert.equal(h.gameState.getQuestState('q4_oasis_water').completed, true);
  assertValid(h.gameState, '場景 4 全部完成');
  console.log('✔ [1/6] 場景 4 綠洲灌溉、生長順序與石閘開啟通過');

  // 2. 進入場景 6 沙漠金字塔並完成 p16–p18
  assert.equal(h.interactionSystem.handleObjectClick('exit_oasis_to_pyramid').ok, true);
  assert.equal(h.gameState.getRaw().currentScene, 'pyramid');
  assert.equal(h.interactionSystem.handleObjectClick('pyramid_mural_wall').action, 'read_pyramid_mural');

  // 石柱未解鎖前不允許開啟四動物雕像
  assert.equal(h.puzzleSystem.solveSunDiscLight(90, 90).ok, false);
  assert.equal(h.puzzleSystem.solveSunDiscLight(45, 135).ok, true);
  assert.equal(h.gameState.hasItem('scarab_key'), true);

  assert.equal(h.puzzleSystem.solveAnimalStatues(['falcon', 'lion', 'jackal', 'scarab']).reason, 'PREREQUISITE_NOT_MET');
  assert.equal(h.puzzleSystem.solveRotatingPillars(['moon', 'sun', 'scale']).ok, false);
  assert.equal(h.puzzleSystem.solveRotatingPillars(['sun', 'scale', 'hourglass']).ok, true);

  assert.equal(h.puzzleSystem.solveAnimalStatues(['scarab', 'jackal', 'lion', 'falcon']).ok, false);
  assert.equal(h.puzzleSystem.solveAnimalStatues(['falcon', 'lion', 'jackal', 'scarab']).ok, true);
  assert.equal(h.gameState.hasItem('memory_crystal_6'), true);
  assert.ok(h.gameState.getRaw().memories.memory_6);
  assert.equal(h.gameState.getObjectState('exit_pyramid_to_observatory').unlocked, true);
  assert.equal(h.gameState.getQuestState('q6_pyramid_machine').completed, true);
  assertValid(h.gameState, '場景 6 全部完成');
  console.log('✔ [2/6] 場景 6 金字塔太陽盤、石柱前置鎖定與動物雕像通過');

  // 3. 折返進入場景 5 被埋藏的地下市場並完成 p13–p15
  assert.equal(h.interactionSystem.handleObjectClick('exit_pyramid_to_oasis').ok, true);
  assert.equal(h.interactionSystem.handleObjectClick('exit_oasis_to_city').ok, true);
  assert.equal(h.interactionSystem.handleObjectClick('exit_city_to_inn').ok, true);
  assert.equal(h.interactionSystem.handleObjectClick('exit_inn_to_underground').ok, true);
  assert.equal(h.gameState.getRaw().currentScene, 'underground_market');

  assert.equal(h.interactionSystem.handleObjectClick('npc_hassan_underground').clueId, 'clue_altar_order');
  assert.equal(h.interactionSystem.handleObjectClick('trade_ledger_stall').action, 'read_trade_ledger');
  assert.equal(h.interactionSystem.handleObjectClick('exit_market_to_library').ok, false);

  assert.equal(h.puzzleSystem.solveAncientScale([1, 5, 7]).ok, false); // 總和 13 但非指定 2,4,7 組合
  assert.equal(h.puzzleSystem.solveAncientScale([2, 4, 7]).ok, true);
  assert.equal(h.gameState.hasItem('time_crystal_shard'), true);

  assert.equal(h.puzzleSystem.solveTradeCipher('0000').ok, false);
  assert.equal(h.puzzleSystem.solveTradeCipher('1673').ok, true);
  assert.equal(h.gameState.hasItem('memory_crystal_5'), true);
  assert.equal(h.gameState.hasItem('torn_map'), true);
  assert.ok(h.gameState.getRaw().memories.memory_5);

  assert.equal(h.puzzleSystem.solveGoldenStatues(['jackal', 'falcon', 'owl']).ok, false);
  assert.equal(h.puzzleSystem.solveGoldenStatues(['owl', 'falcon', 'jackal']).ok, true);
  assert.equal(h.gameState.hasItem('library_seal'), true);
  assert.equal(h.gameState.getRaw().unlockedScenes.includes('ancient_library'), true);
  assert.equal(h.gameState.getQuestState('q5_underground_market').completed, true);
  assertValid(h.gameState, '場景 5 全部完成');
  console.log('✔ [3/6] 場景 5 地下市場天秤、交易密碼與祭壇解鎖通過');

  // 4. 進入場景 7 失落的地下圖書館並完成 p19–p21
  assert.equal(h.interactionSystem.handleObjectClick('exit_market_to_library').ok, true);
  assert.equal(h.gameState.getRaw().currentScene, 'ancient_library');
  assert.equal(h.interactionSystem.handleObjectClick('npc_mira').action, 'meet_mira');
  assert.ok(h.gameState.getRaw().clues.clue_mira_diaries);
  assert.ok(h.gameState.getRaw().clues.clue_history_order);

  assert.equal(h.puzzleSystem.solveSevenDiaries(['day7_escape', 'day6_farewell', 'day3_awakening', 'day1_arrival']).ok, false);
  assert.equal(h.puzzleSystem.solveSevenDiaries(['day1_arrival', 'day3_awakening', 'day6_farewell', 'day7_escape']).ok, true);
  assert.equal(h.gameState.hasItem('astrolabe_needle'), true);

  assert.equal(h.puzzleSystem.solveStarMapCoords('SCARAB', 45).ok, false);
  assert.equal(h.puzzleSystem.solveStarMapCoords('HOURGLASS', 77).ok, true);
  assert.ok(h.gameState.getRaw().clues.clue_seventh_star_coords);

  assert.equal(h.puzzleSystem.solveHistoryScrolls(['first_escape', 'seven_day_seal', 'cataclysm_warning', 'golden_age']).ok, false);
  assert.equal(h.puzzleSystem.solveHistoryScrolls(['golden_age', 'cataclysm_warning', 'seven_day_seal', 'first_escape']).ok, true);
  assert.equal(h.gameState.hasItem('ancient_time_key'), true);
  assert.equal(h.gameState.getObjectState('exit_library_to_observatory').unlocked, true);
  assert.equal(h.gameState.getQuestState('q7_library_truth').completed, true);

  assert.equal(h.interactionSystem.handleObjectClick('exit_library_to_observatory').ok, true);
  assert.equal(h.gameState.getRaw().currentScene, 'observatory');
  assertValid(h.gameState, '場景 7 全部完成並進入天文台');
  console.log('✔ [4/6] 場景 7 米拉對話、七本日記、星圖座標與歷史符文牆通過');

  // 5. 第二條背包組合配方：ancient_time_key + time_crystal_shard -> time_core_key
  const coreCombine = h.inventorySystem.tryCombine('ancient_time_key', 'time_crystal_shard');
  assert.equal(coreCombine.ok, true);
  assert.equal(coreCombine.resultItemId, 'time_core_key');
  assert.equal(h.gameState.hasItem('time_core_key'), true);
  assert.equal(h.gameState.getInventoryItem('ancient_time_key').consumed, true);
  assert.equal(h.gameState.getInventoryItem('time_crystal_shard').consumed, true);
  assert.equal(h.inventorySystem.tryCombine('ancient_time_key', 'time_crystal_shard').ok, false);

  // 存檔還原全部 7 個場景與 21 個謎題狀態
  const saveRes = h.saveManager.save('slot_3');
  assert.equal(saveRes.ok, true);
  assert.equal(saveRes.valid, true);
  h.gameState.reset();
  const loadRes = h.saveManager.load('slot_3');
  assert.equal(loadRes.ok, true);
  assert.equal(loadRes.validation.valid, true);
  assert.equal(h.gameState.hasItem('time_core_key'), true);
  assert.equal(h.gameState.hasItem('aqua_crystal'), true);
  assert.equal(h.gameState.hasItem('memory_crystal_5'), true);
  assert.equal(h.gameState.hasItem('memory_crystal_6'), true);
  assert.equal(h.gameState.hasItem('astrolabe_needle'), true);
  assertValid(h.gameState, '7 場景存讀檔還原');
  console.log('✔ [5/6] 時間核心鑰匙組合與 7 場景全狀態存讀檔一致通過');
}

// 6. StateValidator 對場景 4～7 負向異常偵測
{
  const h = createHarness();
  h.gameState.getRaw().inventory.time_core_key.collected = true;
  h.gameState.getRaw().inventory.time_core_key.quantity = 1; // 故意未標記材料已消耗
  const check = StateValidator.validate(h.gameState);
  assert.equal(check.valid, false);
  assert.ok(check.issues.some((i) => i.itemId === 'time_core_key'));
  console.log('✔ [6/6] StateValidator 場景 4～7 與合成材料負向偵測通過');
}

console.log('=== 場景 4～7 全部 6 項綜合 QA 測試 100% PASS ===');
