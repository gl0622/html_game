/**
 * 場景 1 -> 場景 2 -> 場景 3 跨場景完整遊戲流程、狀態同步、冪等性與存讀檔 QA 測試
 */

import assert from 'node:assert/strict';

import { EventBus, EVENTS } from '../src/core/EventBus.js';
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

  // 模擬 Game 層收到 SCENE_CHANGE_REQUESTED 後切換目前場景並解鎖相連旅館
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

console.log('=== 開始執行場景 1～3 跨場景自動化 QA 測試 ===');

{
  const h = createHarness();

  // 1. 快速通關場景 1 並進入場景 2
  h.interactionSystem.handleObjectClick('caravan_luggage'); // broken_compass
  h.interactionSystem.handleObjectClick('caravan_luggage'); // magnetic_needle
  h.interactionSystem.handleObjectClick('buried_wagon'); // log
  h.interactionSystem.handleObjectClick('buried_wagon'); // brass_pivot
  h.interactionSystem.handleObjectClick('buried_wagon'); // caravan_rope
  assert.equal(h.inventorySystem.tryCombine('broken_compass', 'magnetic_needle').ok, true);
  assert.equal(h.puzzleSystem.solveStelePuzzle('EAST', ['sun', 'hourglass', 'city']).ok, true);
  h.inventorySystem.selectItem('caravan_rope');
  assert.equal(h.interactionSystem.handleObjectClick('dry_well').ok, true);
  assert.equal(h.gameState.hasItem('fountain_gear'), true);

  const goCity = h.interactionSystem.handleObjectClick('city_gate_exit');
  assert.equal(goCity.ok, true);
  assert.equal(h.gameState.getRaw().currentScene, 'lost_city');
  assertValid(h.gameState, '完成場景 1 並進入場景 2');
  console.log('✔ [1/7] 場景 1 完整流程與進入場景 2 通過');

  // 2. 場景 2：哈桑對話、破碎陶罐拾金幣、金幣交易
  const hassan1 = h.interactionSystem.handleObjectClick('npc_hassan');
  assert.equal(hassan1.action, 'meet_hassan');
  assert.ok(h.gameState.getRaw().clues.clue_hassan_hint);

  const pot1 = h.interactionSystem.handleObjectClick('broken_pots');
  assert.equal(pot1.itemId, 'ancient_coin');
  assert.equal(h.gameState.getObjectState('broken_pots').emptied, true);

  // 重複翻找陶罐不重複取得金幣
  const pot2 = h.interactionSystem.handleObjectClick('broken_pots');
  assert.equal(pot2.action, 'inspect_empty');
  assert.equal(h.gameState.getInventoryItem('ancient_coin').quantity, 1);

  h.inventorySystem.selectItem('ancient_coin');
  const trade = h.interactionSystem.handleObjectClick('npc_hassan');
  assert.equal(trade.action, 'trade_coin_hassan');
  assert.equal(h.gameState.getInventoryItem('ancient_coin').consumed, true);
  assert.ok(h.gameState.getRaw().clues.clue_sixth_day_records);
  assertValid(h.gameState, '場景 2 哈桑與陶罐金幣');
  console.log('✔ [2/7] 場景 2 哈桑互動、金幣拾取消耗與冪等性通過');

  // 3. 場景 2 解謎：p4 市集密碼箱、p5 廣場噴泉、p6 七日石製日曆
  const mktOpen = h.interactionSystem.handleObjectClick('merchant_stall');
  assert.equal(mktOpen.action, 'open_market_puzzle');

  const mktWrong = h.puzzleSystem.solveMarketCode(['lamp', 'fruit', 'fabric', 'pottery']);
  assert.equal(mktWrong.ok, false);
  assert.equal(h.gameState.hasItem('inn_master_key'), false);

  const mktOk = h.puzzleSystem.solveMarketCode(['pottery', 'fabric', 'fruit', 'lamp']);
  assert.equal(mktOk.ok, true);
  assert.equal(h.gameState.hasItem('inn_master_key'), true);
  assert.equal(h.gameState.hasItem('memory_crystal_2'), true);
  assert.ok(h.gameState.getRaw().memories.memory_2);
  assert.equal(h.puzzleSystem.solveMarketCode(['pottery', 'fabric', 'fruit', 'lamp']).duplicate, true);

  // 未選齒輪點噴泉不會提前修復；選錯道具失敗；選對 fountain_gear 成功並消耗
  assert.equal(h.interactionSystem.handleObjectClick('plaza_fountain').action, 'inspect_fountain');
  h.inventorySystem.selectItem('inn_master_key');
  assert.equal(h.interactionSystem.handleObjectClick('plaza_fountain').ok, false);

  h.inventorySystem.selectItem('fountain_gear');
  const ftnOk = h.interactionSystem.handleObjectClick('plaza_fountain');
  assert.equal(ftnOk.ok, true);
  assert.equal(h.gameState.getInventoryItem('fountain_gear').consumed, true);
  assert.equal(h.gameState.hasItem('sluice_wrench'), true);
  assert.equal(h.gameState.getObjectState('plaza_fountain').repaired, true);
  assert.equal(h.gameState.getRaw().unlockedScenes.includes('oasis'), true);
  assert.ok(h.gameState.getRaw().clues.clue_fountain_calendar);
  assert.match(OBJECTS.plaza_fountain.getDescription(h.gameState.getObjectState('plaza_fountain')), /清澈泉水/);

  // p6 石製日曆
  assert.equal(h.puzzleSystem.solveStoneCalendar(5, 7).ok, false);
  const calOk = h.puzzleSystem.solveStoneCalendar(6, 7);
  assert.equal(calOk.ok, true);
  assert.equal(h.gameState.hasItem('city_emblem'), true);
  assert.equal(h.gameState.getQuestState('q2_lost_city_secrets').completed, true);
  assertValid(h.gameState, '場景 2 全數解謎完成');
  console.log('✔ [3/7] 場景 2 三大謎題、噴泉修復與任務同步通過');

  // 4. 進入場景 3：日記行李、登記簿、阿蒙殘影
  const goInn = h.interactionSystem.handleObjectClick('exit_city_to_inn');
  assert.equal(goInn.ok, true);
  assert.equal(h.gameState.getRaw().currentScene, 'seven_day_inn');

  // 阿蒙未解開登記簿前不可見
  assert.equal(h.interactionSystem.handleObjectClick('npc_amon_echo').action, 'echo_unrevealed');

  const d1 = h.interactionSystem.handleObjectClick('inn_dining_diary');
  assert.equal(d1.clueId, 'clue_inn_diary');
  const d2 = h.interactionSystem.handleObjectClick('inn_dining_diary');
  assert.equal(d2.clueId, 'clue_guest_luggage');

  assert.equal(h.interactionSystem.handleObjectClick('inn_register').action, 'open_register_puzzle');
  assert.equal(
    h.puzzleSystem.solveInnRegister({
      day1: 'blue_lamp',
      day3: 'novice',
      day5: 'compass_lost',
      day7: 'letter_sender'
    }).ok,
    false
  );

  const regOk = h.puzzleSystem.solveInnRegister({
    day1: 'novice',
    day3: 'compass_lost',
    day5: 'blue_lamp',
    day7: 'letter_sender'
  });
  assert.equal(regOk.ok, true);
  assert.equal(h.gameState.hasItem('room4_key'), true);
  assert.equal(h.gameState.hasItem('memory_crystal_3'), true);
  assert.ok(h.gameState.getRaw().memories.memory_3);
  assert.equal(h.gameState.getObjectState('npc_amon_echo').revealed, true);

  const amonRes = h.interactionSystem.handleObjectClick('npc_amon_echo');
  assert.equal(amonRes.action, 'talk_amon_echo');
  assert.ok(h.gameState.getRaw().clues.clue_amon_echo);
  assertValid(h.gameState, '場景 3 登記簿與阿蒙殘影');
  console.log('✔ [4/7] 場景 3 餐廳線索、登記簿排序與阿蒙時間殘影通過');

  // 5. 場景 3：老掛鐘修復 & 客房隱藏通道開啟
  h.inventorySystem.selectItem('room4_key');
  assert.equal(h.interactionSystem.handleObjectClick('wall_clock').ok, false);

  h.inventorySystem.selectItem('inn_master_key');
  const clkOk = h.interactionSystem.handleObjectClick('wall_clock');
  assert.equal(clkOk.ok, true);
  assert.equal(h.gameState.hasItem('ancient_lamp'), true);
  assert.equal(h.gameState.getObjectState('wall_clock').working, true);
  assert.ok(h.gameState.getRaw().clues.clue_clock_passage);
  assert.match(OBJECTS.wall_clock.getDescription(h.gameState.getObjectState('wall_clock')), /左右擺動/);

  // 未解開前地窖入口鎖定
  assert.equal(h.interactionSystem.handleObjectClick('exit_inn_to_underground').ok, false);

  assert.equal(h.interactionSystem.handleObjectClick('basement_secret_wall').action, 'open_passage_puzzle');
  assert.equal(h.puzzleSystem.solveHiddenPassage([2, 4, 6]).ok, false);

  const passOk = h.puzzleSystem.solveHiddenPassage([7, 1, 4]); // 故意亂序測試正規化
  assert.equal(passOk.ok, true);
  assert.equal(h.gameState.hasItem('market_token'), true);
  assert.equal(h.gameState.getObjectState('basement_secret_wall').opened, true);
  assert.equal(h.gameState.getObjectState('exit_inn_to_underground').unlocked, true);
  assert.equal(h.gameState.getRaw().unlockedScenes.includes('underground_market'), true);
  assert.equal(h.gameState.getQuestState('q3_seven_day_inn_mystery').completed, true);
  assert.equal(h.puzzleSystem.solveHiddenPassage([1, 4, 7]).duplicate, true);

  const undergroundRes = h.interactionSystem.handleObjectClick('exit_inn_to_underground');
  assert.equal(undergroundRes.ok, true);
  assert.equal(h.gameState.getRaw().currentScene, 'underground_market');
  assert.equal(h.interactionSystem.handleObjectClick('exit_market_to_inn').ok, true);
  assert.equal(h.gameState.getRaw().currentScene, 'seven_day_inn');
  assertValid(h.gameState, '場景 3 掛鐘與隱藏地下市場出口');
  console.log('✔ [5/7] 場景 3 掛鐘修復、客房共鳴通道與地下市場連通通過');

  // 6. 跨場景往返不重置狀態 & 存讀檔全還原
  h.interactionSystem.handleObjectClick('exit_inn_to_city');
  assert.equal(h.gameState.getRaw().currentScene, 'lost_city');
  h.interactionSystem.handleObjectClick('exit_city_to_desert');
  assert.equal(h.gameState.getRaw().currentScene, 'desert_entrance');
  assert.equal(h.gameState.getObjectState('ancient_stele').solved, true);
  assert.equal(h.gameState.getObjectState('plaza_fountain').repaired, true);
  assert.equal(h.gameState.getObjectState('wall_clock').working, true);

  const saveRes = h.saveManager.save('slot_2');
  assert.equal(saveRes.ok, true);
  assert.equal(saveRes.valid, true);

  h.gameState.reset();
  assert.equal(h.inventorySystem.getActiveItems().length, 0);
  assert.equal(h.gameState.getPuzzleState('p9_hidden_passage').completed, false);

  const loadRes = h.saveManager.load('slot_2');
  assert.equal(loadRes.ok, true);
  assert.equal(loadRes.validation.valid, true);
  assert.equal(h.gameState.hasItem('memory_crystal_1'), true);
  assert.equal(h.gameState.hasItem('memory_crystal_2'), true);
  assert.equal(h.gameState.hasItem('memory_crystal_3'), true);
  assert.equal(h.gameState.hasItem('market_token'), true);
  assert.equal(h.gameState.getQuestState('q1_enter_lost_city').completed, true);
  assert.equal(h.gameState.getQuestState('q2_lost_city_secrets').completed, true);
  assert.equal(h.gameState.getQuestState('q3_seven_day_inn_mystery').completed, true);
  assertValid(h.gameState, '場景 1～3 存讀檔全狀態還原');
  console.log('✔ [6/7] 跨場景往返保留狀態與 SaveManager 存讀檔一致通過');
}

// 7. StateValidator 針對場景 2、3 新增規則負向測試
{
  const h = createHarness();
  h.gameState.getRaw().objects.wall_clock.repaired = true; // 故意不設 p8 完成與不給油燈
  const check = StateValidator.validate(h.gameState);
  assert.equal(check.valid, false);
  assert.ok(check.issues.some((i) => i.puzzleId === 'p8_wall_clock'));
  console.log('✔ [7/7] StateValidator 場景 2～3 負向異常偵測通過');
}

console.log('=== 場景 1～3 全部 7 項綜合 QA 測試 100% PASS ===');
