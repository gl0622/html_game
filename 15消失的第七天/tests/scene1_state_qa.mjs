/**
 * 場景 1《沙漠入口 — 被遺忘的旅人》自動化狀態一致性與互動流程 QA 測試
 * 實際導入真實 src/ 模組，驗證：
 * - 逐件道具拾取、動態描述、冪等防重複
 * - 背包組合條件驗證（缺件、無關物品、三件齊全原子消耗與合成）
 * - 石碑方位與符號解謎條件及全連動狀態更新
 * - 枯井條件打撈與道具使用
 * - SaveManager 存讀檔前後一致性
 * - StateValidator 正／負向偵測能力
 */

import assert from 'node:assert/strict';

import { EventBus } from '../src/core/EventBus.js';
import { DebugLogger } from '../src/core/DebugLogger.js';
import { GameState } from '../src/core/GameState.js';
import { StateValidator } from '../src/core/StateValidator.js';
import { SaveManager } from '../src/core/SaveManager.js';

import { OBJECTS } from '../src/data/objects.js';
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

  return {
    storage,
    eventBus,
    logger,
    gameState,
    saveManager,
    puzzleSystem,
    inventorySystem,
    questSystem,
    dialogueSystem,
    interactionSystem
  };
}

function assertValid(gameState, stepName) {
  const res = StateValidator.validate(gameState);
  assert.equal(
    res.valid,
    true,
    `[${stepName}] StateValidator 發現狀態不一致: ${JSON.stringify(res.issues)}`
  );
}

console.log('=== 開始執行場景 1 自動化狀態 QA 測試 ===');

// 測試 1：初始狀態
{
  const h = createHarness();
  const raw = h.gameState.getRaw();
  assert.equal(raw.currentScene, 'desert_entrance');
  assert.equal(raw.currentDay, 1);
  assert.equal(h.inventorySystem.getActiveItems().length, 0);
  assert.equal(raw.objects.caravan_luggage.emptied, false);
  assert.equal(raw.puzzles.p1_compass_repair.completed, false);
  assert.equal(raw.puzzles.p2_stele_direction.completed, false);
  assert.equal(raw.puzzles.p3_well_salvage.completed, false);
  assertValid(h.gameState, '初始狀態');
  console.log('✔ [1/10] 初始狀態檢查通過');
}

// 測試 2：缺少第三件零件與無關物品組合必須被拒絕
{
  const h = createHarness();
  h.interactionSystem.handleObjectClick('caravan_luggage'); // 取得 broken_compass
  h.interactionSystem.handleObjectClick('caravan_luggage'); // 取得 magnetic_needle
  assert.equal(h.gameState.hasItem('broken_compass'), true);
  assert.equal(h.gameState.hasItem('magnetic_needle'), true);

  const partialRes = h.inventorySystem.tryCombine('broken_compass', 'magnetic_needle');
  assert.equal(partialRes.ok, false);
  assert.equal(partialRes.reason, 'MISSING_INGREDIENTS');
  assert.deepEqual(partialRes.missing, ['brass_pivot']);
  assert.equal(h.gameState.hasItem('repaired_compass'), false);

  // 未持有指南針先點石碑與古城入口，應被阻止
  const steleBlocked = h.interactionSystem.handleObjectClick('ancient_stele');
  assert.equal(steleBlocked.ok, false);
  assert.equal(steleBlocked.action, 'blocked_missing_compass');
  assert.ok(h.gameState.getRaw().clues.clue_stele_symbols);

  const gateBlocked = h.interactionSystem.handleObjectClick('city_gate_exit');
  assert.equal(gateBlocked.ok, false);
  assert.equal(gateBlocked.action, 'exit_locked');
  assertValid(h.gameState, '缺件組合與石碑前置阻擋');
  console.log('✔ [2/10] 缺件組合阻擋與前置條件檢查通過');
}

// 測試 3～9：完整通關流程 + 冪等性 + 動態描述 + 存讀檔一致性
{
  const h = createHarness();

  // 3. 行李箱逐件領取與動態描述
  const lug1 = h.interactionSystem.handleObjectClick('caravan_luggage');
  assert.equal(lug1.itemId, 'broken_compass');
  assert.equal(h.gameState.getObjectState('caravan_luggage').emptied, false);
  assert.match(
    OBJECTS.caravan_luggage.getDescription(h.gameState.getObjectState('caravan_luggage')),
    /藍光磁針/
  );
  assertValid(h.gameState, '行李箱第 1 次領取');

  const lug2 = h.interactionSystem.handleObjectClick('caravan_luggage');
  assert.equal(lug2.itemId, 'magnetic_needle');
  assert.equal(h.gameState.getObjectState('caravan_luggage').emptied, true);
  assert.match(
    OBJECTS.caravan_luggage.getDescription(h.gameState.getObjectState('caravan_luggage')),
    /已經空了/
  );

  // 重複點擊行李箱冪等檢查
  const lug3 = h.interactionSystem.handleObjectClick('caravan_luggage');
  assert.equal(lug3.action, 'inspect_empty');
  assert.equal(h.gameState.getInventoryItem('broken_compass').quantity, 1);
  assert.equal(h.gameState.getInventoryItem('magnetic_needle').quantity, 1);
  assertValid(h.gameState, '行李箱清空與冪等檢查');
  console.log('✔ [3/10] 行李箱逐件領取、動態描述與冪等性通過');

  // 4. 半埋馬車日誌 + 零件 + 麻繩
  const wag1 = h.interactionSystem.handleObjectClick('buried_wagon');
  assert.equal(wag1.action, 'read_log');
  assert.ok(h.gameState.getRaw().clues.clue_caravan_log);
  assert.equal(h.gameState.getQuestState('q1_caravan_mystery').objectives.read_caravan_log.done, true);

  const wag2 = h.interactionSystem.handleObjectClick('buried_wagon');
  assert.equal(wag2.itemId, 'brass_pivot');
  assert.equal(h.gameState.getObjectState('buried_wagon').emptied, false);

  const wag3 = h.interactionSystem.handleObjectClick('buried_wagon');
  assert.equal(wag3.itemId, 'caravan_rope');
  assert.equal(h.gameState.getObjectState('buried_wagon').emptied, true);

  const wag4 = h.interactionSystem.handleObjectClick('buried_wagon');
  assert.equal(wag4.action, 'inspect_empty');
  assertValid(h.gameState, '馬車調查與物資拿取');
  console.log('✔ [4/10] 半埋馬車日誌與雙道具獨立狀態管理通過');

  // 5. 無關道具不可組合 & 集齊三件合成指南針
  const badPair = h.inventorySystem.tryCombine('broken_compass', 'caravan_rope');
  assert.equal(badPair.ok, false);
  assert.equal(badPair.reason, 'INCOMPATIBLE_ITEMS');

  const combineOk = h.inventorySystem.tryCombine('broken_compass', 'magnetic_needle');
  assert.equal(combineOk.ok, true);
  assert.equal(combineOk.resultItemId, 'repaired_compass');
  assert.equal(h.gameState.hasItem('repaired_compass'), true);
  assert.equal(h.gameState.getInventoryItem('broken_compass').consumed, true);
  assert.equal(h.gameState.getInventoryItem('magnetic_needle').consumed, true);
  assert.equal(h.gameState.getInventoryItem('brass_pivot').consumed, true);
  assert.equal(h.gameState.getPuzzleState('p1_compass_repair').completed, true);
  assert.equal(h.gameState.getQuestState('q1_enter_lost_city').objectives.repair_compass.done, true);

  // 重複組合冪等
  const combineDup = h.puzzleSystem.solveCompassRepair();
  assert.equal(combineDup.ok, false);
  assert.equal(combineDup.duplicate, true);
  assertValid(h.gameState, '指南針合成與消耗');
  console.log('✔ [5/10] 道具組合、材料消耗與冪等性通過');

  // 6. 神秘腳印調查
  const fp1 = h.interactionSystem.handleObjectClick('mysterious_footprints');
  assert.equal(fp1.action, 'discover_clue');
  assert.ok(h.gameState.getRaw().clues.clue_footprints);
  assert.equal(h.gameState.getQuestState('q1_caravan_mystery').objectives.inspect_footprints.done, true);
  assertValid(h.gameState, '神秘腳印調查');
  console.log('✔ [6/10] 神秘腳印第二組線索驗證通過');

  // 7. 石碑錯誤解答拒絕 & 正確解答全同步
  const openCheck = h.interactionSystem.handleObjectClick('ancient_stele');
  assert.equal(openCheck.ok, true);
  assert.equal(openCheck.action, 'open_stele_puzzle');

  const wrongDir = h.puzzleSystem.solveStelePuzzle('NORTH', ['sun', 'hourglass', 'city']);
  assert.equal(wrongDir.ok, false);
  assert.equal(wrongDir.reason, 'WRONG_SOLUTION');
  assert.equal(h.gameState.getObjectState('ancient_stele').solved, false);

  const wrongSeq = h.puzzleSystem.solveStelePuzzle('EAST', ['city', 'hourglass', 'sun']);
  assert.equal(wrongSeq.ok, false);

  const steleOk = h.puzzleSystem.solveStelePuzzle('EAST', ['sun', 'hourglass', 'city']);
  assert.equal(steleOk.ok, true);
  assert.equal(h.gameState.getObjectState('ancient_stele').solved, true);
  assert.equal(h.gameState.getPuzzleState('p2_stele_direction').completed, true);
  assert.equal(h.gameState.hasItem('memory_crystal_1'), true);
  assert.ok(h.gameState.getRaw().memories.memory_1);
  assert.equal(h.gameState.getObjectState('city_gate_exit').unlocked, true);
  assert.equal(h.gameState.getRaw().unlockedScenes.includes('lost_city'), true);
  assert.equal(h.gameState.getQuestState('q1_enter_lost_city').completed, true);

  // 重複解開石碑冪等
  const steleDup = h.puzzleSystem.solveStelePuzzle('EAST', ['sun', 'hourglass', 'city']);
  assert.equal(steleDup.ok, false);
  assert.equal(steleDup.duplicate, true);
  assertValid(h.gameState, '石碑謎題解鎖全同步');
  console.log('✔ [7/10] 石碑謎題正／錯解判定、記憶水晶與出口解鎖通過');

  // 8. 乾枯水井：空手 -> 錯道具 -> 麻繩打撈 -> 冪等
  const wellEmpty = h.interactionSystem.handleObjectClick('dry_well');
  assert.equal(wellEmpty.action, 'inspect_well');
  assert.equal(h.gameState.hasItem('fountain_gear'), false);

  h.inventorySystem.selectItem('repaired_compass');
  const wellWrong = h.interactionSystem.handleObjectClick('dry_well');
  assert.equal(wellWrong.ok, false);
  assert.equal(wellWrong.action, 'wrong_item');

  h.inventorySystem.selectItem('caravan_rope');
  const wellOk = h.interactionSystem.handleObjectClick('dry_well');
  assert.equal(wellOk.ok, true);
  assert.equal(h.gameState.hasItem('fountain_gear'), true);
  assert.equal(h.gameState.getObjectState('dry_well').salvaged, true);
  assert.equal(h.gameState.getPuzzleState('p3_well_salvage').completed, true);
  assert.equal(h.gameState.getQuestState('q1_caravan_mystery').completed, true);

  const wellAfter = h.interactionSystem.handleObjectClick('dry_well');
  assert.equal(wellAfter.action, 'inspect_salvaged');
  assert.equal(h.gameState.getInventoryItem('fountain_gear').quantity, 1);

  const gateOpen = h.interactionSystem.handleObjectClick('city_gate_exit');
  assert.equal(gateOpen.ok, true);
  assert.equal(gateOpen.action, 'enter_next_scene');
  assertValid(h.gameState, '枯井打撈與古城入口');
  console.log('✔ [8/10] 枯井打撈道具使用、任務完成與古城通關互動通過');

  // 9. SaveManager 存檔 -> reset -> 讀檔全狀態一致
  const saveRes = h.saveManager.save('slot_1');
  assert.equal(saveRes.ok, true);
  assert.equal(saveRes.valid, true);

  h.gameState.reset();
  assert.equal(h.inventorySystem.getActiveItems().length, 0);
  assert.equal(h.gameState.getPuzzleState('p2_stele_direction').completed, false);

  const loadRes = h.saveManager.load('slot_1');
  assert.equal(loadRes.ok, true);
  assert.equal(loadRes.validation.valid, true);
  assert.equal(h.gameState.hasItem('repaired_compass'), true);
  assert.equal(h.gameState.hasItem('fountain_gear'), true);
  assert.equal(h.gameState.hasItem('memory_crystal_1'), true);
  assert.equal(h.gameState.getObjectState('ancient_stele').solved, true);
  assert.equal(h.gameState.getObjectState('dry_well').salvaged, true);
  assert.equal(h.gameState.getQuestState('q1_enter_lost_city').completed, true);
  assert.equal(h.gameState.getQuestState('q1_caravan_mystery').completed, true);
  assertValid(h.gameState, '存讀檔還原');
  console.log('✔ [9/10] SaveManager 存讀檔全狀態還原一致性通過');
}

// 測試 10：StateValidator 負向偵測能力驗證
{
  const h = createHarness();
  // 故意製造不一致（Inventory collected=true 但 World Object lootTaken=false）
  h.gameState.getRaw().inventory.broken_compass.collected = true;
  h.gameState.getRaw().inventory.broken_compass.quantity = 1;
  const check = StateValidator.validate(h.gameState);
  assert.equal(check.valid, false);
  assert.ok(check.issues.some((i) => i.type === 'STATE MISMATCH' && i.itemId === 'broken_compass'));
  console.log('✔ [10/10] StateValidator 負向不一致偵測通過');
}

console.log('=== 場景 1 全數 10 項狀態一致性與互動 QA 測試 100% PASS ===');
