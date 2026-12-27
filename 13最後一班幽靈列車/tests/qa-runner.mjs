/**
 * 《最後一班幽靈列車》自動化狀態一致性與前三個場景全通關 QA 測試
 * 執行指令：node tests/qa-runner.mjs
 */

import assert from "node:assert/strict";
import { EventBus } from "../src/core/EventBus.js";
import { GameState } from "../src/core/GameState.js";
import { StateValidator } from "../src/core/StateValidator.js";
import { Logger } from "../src/utils/Logger.js";
import { SaveSystem } from "../src/systems/SaveSystem.js";
import { InventorySystem } from "../src/systems/InventorySystem.js";
import { QuestSystem } from "../src/systems/QuestSystem.js";
import { PuzzleSystem } from "../src/systems/PuzzleSystem.js";
import { InteractionSystem } from "../src/systems/InteractionSystem.js";

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k)
  };
}

function createGameContext(storage = createMemoryStorage()) {
  const eventBus = new EventBus();
  const logger = new Logger(false);
  const gameState = new GameState(eventBus);
  const validator = new StateValidator();
  const saveSystem = new SaveSystem(gameState, eventBus, { storage });
  const inventory = new InventorySystem(gameState, logger);
  const questSystem = new QuestSystem(gameState);
  const puzzleSystem = new PuzzleSystem(gameState, inventory, questSystem, logger);
  const interaction = new InteractionSystem({
    gameState,
    eventBus,
    validator,
    inventory,
    questSystem,
    puzzleSystem,
    saveSystem,
    logger
  });
  return {
    eventBus,
    logger,
    gameState,
    validator,
    saveSystem,
    inventory,
    questSystem,
    puzzleSystem,
    interaction
  };
}

let passedCount = 0;
function test(name, fn) {
  fn();
  passedCount += 1;
  console.log(`  [PASS] ${name}`);
}

console.log("=== 開始執行《最後一班幽靈列車》前三場景狀態一致性 QA 測試 ===");

const sharedStorage = createMemoryStorage();
const ctx = createGameContext(sharedStorage);

test("1. 初始狀態通過 StateValidator 檢查", () => {
  const res = ctx.validator.validate(ctx.gameState);
  assert.equal(res.valid, true, JSON.stringify(res.errors));
  assert.equal(ctx.gameState.getCurrentSceneId(), "scene_01_station");
  assert.equal(ctx.gameState.getScene("scene_02_passenger").unlocked, false);
  assert.equal(ctx.gameState.getScene("scene_03_dining").unlocked, false);
});

test("2. 場景 1 負面條件測試（未取得保險絲／未找日期／錯誤密碼皆不可通過）", () => {
  const r1 = ctx.interaction.interact("station_ticket_machine", "repair_machine");
  assert.equal(r1.ok, false);
  assert.equal(ctx.gameState.getObject("station_ticket_machine").repaired, false);

  const r2 = ctx.interaction.interact("station_ticket_machine", "submit_password", { code: "2359" });
  assert.equal(r2.ok, false);
  assert.equal(ctx.gameState.getObject("station_ticket_machine").validated, false);
});

test("3. 場景 1 遺失行李箱多道具獨立管理 + 防重複拾取 + emptied 狀態", () => {
  ctx.interaction.interact("station_lost_suitcase", "open_suitcase");
  assert.equal(ctx.gameState.getObject("station_lost_suitcase").opened, true);

  // 先拿神秘車票，確認不會誤標記 emptied
  const pickTicket = ctx.interaction.interact("station_lost_suitcase", "take_ticket");
  assert.equal(pickTicket.ok, true);
  assert.equal(ctx.inventory.hasItem("item_mysterious_ticket"), true);
  assert.equal(ctx.gameState.getObject("station_lost_suitcase").emptied, false);
  assert.match(ctx.interaction.getDynamicDescription("station_lost_suitcase"), /黃銅齒輪保險絲/);

  // 重複拾取車票必須被阻擋
  const dupTicket = ctx.interaction.interact("station_lost_suitcase", "take_ticket");
  assert.equal(dupTicket.ok, false);
  assert.equal(ctx.gameState.getItem("item_mysterious_ticket").quantity, 1);

  // 再拿保險絲後才 emptied = true
  const pickFuse = ctx.interaction.interact("station_lost_suitcase", "take_fuse");
  assert.equal(pickFuse.ok, true);
  assert.equal(ctx.gameState.getObject("station_lost_suitcase").emptied, true);
  assert.match(ctx.interaction.getDynamicDescription("station_lost_suitcase"), /已經清空/);
});

test("4. 場景 1 完整通關流程（公告欄 → 時鐘驗日期 → 修售票機 → 2359 驗票 → 列車長登車）", () => {
  ctx.interaction.interact("station_notice_board", "inspect");
  assert.equal(ctx.gameState.getClue("clue_train_code").discovered, true);

  const revealRes = ctx.interaction.interact("station_clock", "reveal_ticket_date");
  assert.equal(revealRes.ok, true);
  assert.equal(ctx.gameState.getPuzzle("puzzle_s1_ticket_date").completed, true);

  const repairRes = ctx.interaction.interact("station_ticket_machine", "repair_machine");
  assert.equal(repairRes.ok, true);
  assert.equal(ctx.inventory.hasItem("item_brass_fuse"), false); // 已消耗

  // 錯誤密碼測試
  const badCode = ctx.interaction.interact("station_ticket_machine", "submit_password", { code: "0000" });
  assert.equal(badCode.ok, false);

  // 正確密碼 2359
  const goodCode = ctx.interaction.interact("station_ticket_machine", "submit_password", { code: "2359" });
  assert.equal(goodCode.ok, true);
  assert.equal(ctx.inventory.hasItem("item_mysterious_ticket"), false); // 已消耗換票
  assert.equal(ctx.inventory.hasItem("item_stamped_ticket"), true);

  // 向列車長出示車票並進入場景 2
  const boardRes = ctx.interaction.interact("station_conductor", "show_stamped_ticket");
  assert.equal(boardRes.ok, true);
  assert.equal(ctx.gameState.getQuest("quest_s1_board_train").completed, true);
  assert.equal(ctx.gameState.getScene("scene_02_passenger").unlocked, true);

  const enterS2 = ctx.interaction.interact("station_conductor", "enter_passenger_car");
  assert.equal(enterS2.sceneChangedTo, "scene_02_passenger");
  assert.equal(ctx.gameState.getCurrentSceneId(), "scene_02_passenger");
  assert.equal(ctx.validator.validate(ctx.gameState).valid, true);
});

test("5. 場景 2 完整解謎、物品組合與冪等性驗證", () => {
  ctx.interaction.interact("pcar_passenger_letter", "read_letter");
  assert.equal(ctx.gameState.getClue("clue_seat_order").discovered, true);

  // 未選對暗角不可完成
  const wrongPhoto = ctx.interaction.interact("pcar_old_photo", "inspect_photo_region", { regionId: "left_bench" });
  assert.equal(wrongPhoto.ok, false);

  const rightPhoto = ctx.interaction.interact("pcar_old_photo", "inspect_photo_region", {
    regionId: "shadow_conductor_and_lady"
  });
  assert.equal(rightPhoto.ok, true);
  ctx.interaction.interact("pcar_old_photo", "take_photo");
  assert.equal(ctx.inventory.hasItem("item_old_photo"), true);

  // 行李箱密碼鎖 314
  const badBox = ctx.interaction.interact("pcar_broken_suitcase", "submit_password", { code: "123" });
  assert.equal(badBox.ok, false);
  const goodBox = ctx.interaction.interact("pcar_broken_suitcase", "submit_password", { code: "314" });
  assert.equal(goodBox.ok, true);

  ctx.interaction.interact("pcar_broken_suitcase", "take_watch");
  ctx.interaction.interact("pcar_broken_suitcase", "take_winding_key");
  assert.equal(ctx.gameState.getObject("pcar_broken_suitcase").emptied, true);

  // 尚未組合懷錶前調整壁鐘必須失敗
  const earlyClock = ctx.interaction.interact("pcar_wall_clock", "submit_clock", { hour: 7, minute: 15 });
  assert.equal(earlyClock.ok, false);

  // 組合停擺懷錶 + 發條鑰匙
  const combineRes = ctx.inventory.combineItems("item_broken_watch", "item_winding_key");
  assert.equal(combineRes.ok, true);
  assert.equal(ctx.inventory.hasItem("item_broken_watch"), false);
  assert.equal(ctx.inventory.hasItem("item_winding_key"), false);
  assert.equal(ctx.inventory.hasItem("item_repaired_watch"), true);

  // 錯誤時間 12:00 失敗，07:15 成功
  const wrongTime = ctx.interaction.interact("pcar_wall_clock", "submit_clock", { hour: 12, minute: 0 });
  assert.equal(wrongTime.ok, false);
  const rightTime = ctx.interaction.interact("pcar_wall_clock", "submit_clock", { hour: 7, minute: 15 });
  assert.equal(rightTime.ok, true);
  assert.match(ctx.interaction.getDynamicDescription("pcar_wall_clock"), /07:15/);

  // 喚醒小女孩記憶並取得鑰匙（重複對話不可重複發鑰匙）
  const girlRes = ctx.interaction.interact("pcar_girl_ghost", "talk_girl");
  assert.equal(girlRes.ok, true);
  assert.equal(ctx.gameState.getMemories().girl, "restored");
  assert.equal(ctx.inventory.hasItem("item_dining_car_key"), true);
  ctx.interaction.interact("pcar_girl_ghost", "talk_girl");
  assert.equal(ctx.gameState.getItem("item_dining_car_key").quantity, 1);

  // 開啟餐車大門並進入場景 3
  const doorRes = ctx.interaction.interact("pcar_door_to_dining", "unlock_dining_door");
  assert.equal(doorRes.ok, true);
  assert.equal(ctx.gameState.getQuest("quest_s2_passenger_memory").completed, true);

  const enterS3 = ctx.interaction.interact("pcar_door_to_dining", "enter_dining_car");
  assert.equal(enterS3.sceneChangedTo, "scene_03_dining");
  assert.equal(ctx.validator.validate(ctx.gameState).valid, true);
});

test("6. 場景 3 完整解謎、記憶喚醒與通行證解鎖", () => {
  ctx.interaction.interact("dcar_broken_bottle", "inspect_bottle");
  ctx.interaction.interact("dcar_broken_bottle", "take_clapper");
  assert.equal(ctx.gameState.getObject("dcar_broken_bottle").emptied, false);
  ctx.interaction.interact("dcar_broken_bottle", "take_wine_cloth");
  assert.equal(ctx.gameState.getObject("dcar_broken_bottle").emptied, true);

  ctx.interaction.interact("dcar_passenger_diary", "read_diary");
  ctx.interaction.interact("dcar_nostalgic_photo", "inspect_nostalgic_photo");

  // 顯影空白菜單
  const menuRes = ctx.interaction.interact("dcar_blank_menu", "reveal_menu");
  assert.equal(menuRes.ok, true);
  assert.equal(ctx.inventory.hasItem("item_wine_cloth"), false);

  // 餐點擺盤：錯順序失敗，正確順序通過
  const badMeal = ctx.interaction.interact("dcar_dining_table", "submit_meals", {
    order: ["tea_dessert", "main_candle", "soup_wine"]
  });
  assert.equal(badMeal.ok, false);
  const goodMeal = ctx.interaction.interact("dcar_dining_table", "submit_meals", {
    order: ["soup_wine", "main_candle", "tea_dessert"]
  });
  assert.equal(goodMeal.ok, true);

  // 餐車推車 248 密碼鎖
  const cartRes = ctx.interaction.interact("dcar_serving_cart", "submit_password", { code: "248" });
  assert.equal(cartRes.ok, true);
  ctx.interaction.interact("dcar_serving_cart", "take_locket");
  assert.equal(ctx.inventory.hasItem("item_locket_pendant"), true);

  // 修復並敲響服務鈴
  const bellRepair = ctx.interaction.interact("dcar_service_bell", "repair_bell");
  assert.equal(bellRepair.ok, true);
  assert.equal(ctx.inventory.hasItem("item_silver_clapper"), false);

  const bellRing = ctx.interaction.interact("dcar_service_bell", "ring_bell");
  assert.equal(bellRing.ok, true);
  assert.equal(ctx.gameState.getObject("dcar_service_bell").rung, true);

  // 喚醒老婦與退役軍人記憶
  const ladyRes = ctx.interaction.interact("dcar_elderly_lady", "talk_elderly_lady");
  assert.equal(ladyRes.ok, true);
  assert.equal(ctx.gameState.getMemories().elderlyLady, "restored");
  assert.equal(ctx.inventory.hasItem("item_luggage_car_pass"), true);

  ctx.interaction.interact("dcar_retired_soldier", "talk_soldier");
  assert.equal(ctx.gameState.getMemories().soldier, "clue_found");

  // 開啟第三節行李室大門並進入場景 4
  const luggageDoor = ctx.interaction.interact("dcar_door_to_luggage", "unlock_luggage_door");
  assert.equal(luggageDoor.ok, true);
  assert.equal(ctx.gameState.getScene("scene_04_luggage").unlocked, true);
  assert.equal(ctx.gameState.getQuest("quest_s3_dining_memory").completed, true);

  const enterS4 = ctx.interaction.interact("dcar_door_to_luggage", "enter_luggage_car");
  assert.equal(enterS4.sceneChangedTo, "scene_04_luggage");
  assert.equal(ctx.validator.validate(ctx.gameState).valid, true);
});

test("7. 場景 4 完整解謎（清單、鑰匙串、B-07 多道具、地圖組合與音樂盒）", () => {
  ctx.interaction.interact("lcar_cargo_manifest", "read_manifest");
  ctx.interaction.interact("lcar_torn_map", "take_map_a");

  // 沒鑰匙開箱必須失敗
  const noKey = ctx.interaction.interact("lcar_tagged_trunks", "submit_trunk", { trunkId: "B-07" });
  assert.equal(noKey.ok, false);

  ctx.interaction.interact("lcar_keyring", "take_keyring");
  const wrongTrunk = ctx.interaction.interact("lcar_tagged_trunks", "submit_trunk", { trunkId: "A-03" });
  assert.equal(wrongTrunk.ok, false);

  const rightTrunk = ctx.interaction.interact("lcar_tagged_trunks", "submit_trunk", { trunkId: "B-07" });
  assert.equal(rightTrunk.ok, true);

  ctx.interaction.interact("lcar_tagged_trunks", "take_map_b");
  assert.equal(ctx.gameState.getObject("lcar_tagged_trunks").emptied, false);
  ctx.interaction.interact("lcar_tagged_trunks", "take_cylinder");
  assert.equal(ctx.gameState.getObject("lcar_tagged_trunks").emptied, true);

  // 組合完整地圖
  const mapCombine = ctx.interaction.combineItems("item_map_piece_a", "item_map_piece_b");
  assert.equal(mapCombine.ok, true);
  assert.equal(ctx.inventory.hasItem("item_complete_map"), true);
  assert.equal(ctx.gameState.getPuzzle("puzzle_s4_map_puzzle").completed, true);

  // 音樂盒：先裝滾軸，錯旋律阻擋，正確 C-E-G-B 通過
  ctx.interaction.interact("lcar_music_box", "insert_cylinder");
  assert.equal(ctx.inventory.hasItem("item_musicbox_cylinder"), false);
  const badMelody = ctx.interaction.interact("lcar_music_box", "submit_melody", { notes: ["C", "D", "E", "F"] });
  assert.equal(badMelody.ok, false);
  const goodMelody = ctx.interaction.interact("lcar_music_box", "submit_melody", { notes: ["C", "E", "G", "B"] });
  assert.equal(goodMelody.ok, true);
  assert.equal(ctx.gameState.getMemories().soldier, "restored");

  ctx.interaction.interact("lcar_music_box", "take_control_key");
  const unlockS5 = ctx.interaction.interact("lcar_door_to_control", "unlock_control_door");
  assert.equal(unlockS5.ok, true);
  assert.equal(ctx.gameState.getQuest("quest_s4_luggage_mystery").completed, true);
  const enterS5 = ctx.interaction.interact("lcar_door_to_control", "enter_control_room");
  assert.equal(enterS5.sceneChangedTo, "scene_05_control");
  assert.equal(ctx.validator.validate(ctx.gameState).valid, true);
});

test("8. 場景 5 完整解謎（電路、燃料閥、75 PSI、紅銅綠控制桿與暗屜）", () => {
  ctx.interaction.interact("ccar_manual", "read_manual");
  assert.equal(ctx.interaction.interact("ccar_fuel_valve", "open_valve").ok, false);

  assert.equal(ctx.interaction.interact("ccar_circuit_panel", "submit_circuit", { switches: [1, 1, 0] }).ok, false);
  assert.equal(ctx.interaction.interact("ccar_circuit_panel", "submit_circuit", { switches: [1, 0, 1] }).ok, true);

  assert.equal(ctx.interaction.interact("ccar_fuel_valve", "open_valve").ok, true);
  assert.equal(ctx.interaction.interact("ccar_pressure_gauge", "submit_pressure", { psi: 50 }).ok, false);
  assert.equal(ctx.interaction.interact("ccar_pressure_gauge", "submit_pressure", { psi: 75 }).ok, true);

  assert.equal(
    ctx.interaction.interact("ccar_direction_levers", "submit_levers", { sequence: ["emerald", "red", "brass"] }).ok,
    false
  );
  assert.equal(
    ctx.interaction.interact("ccar_direction_levers", "submit_levers", { sequence: ["red", "brass", "emerald"] }).ok,
    true
  );

  ctx.interaction.interact("ccar_conductor_watch", "open_watch_drawer");
  ctx.interaction.interact("ccar_conductor_watch", "take_conductor_log");
  assert.equal(ctx.gameState.getObject("ccar_conductor_watch").emptied, false);
  ctx.interaction.interact("ccar_conductor_watch", "take_memory_badge");
  assert.equal(ctx.gameState.getObject("ccar_conductor_watch").emptied, true);

  ctx.interaction.interact("ccar_door_to_memory", "unlock_memory_door");
  assert.equal(ctx.gameState.getQuest("quest_s5_control_room").completed, true);
  const enterS6 = ctx.interaction.interact("ccar_door_to_memory", "enter_memory_car");
  assert.equal(enterS6.sceneChangedTo, "scene_06_memory");
  assert.equal(ctx.validator.validate(ctx.gameState).valid, true);
});

test("9. 場景 6 完整解謎（木馬藍水晶、照片重組、補鏡、留聲機金水晶、基座共鳴）", () => {
  ctx.interaction.interact("mcar_mystery_man", "talk_mystery_man");
  ctx.interaction.interact("mcar_childhood_toy", "inspect_toy");
  ctx.interaction.interact("mcar_childhood_toy", "take_blue_crystal");

  assert.equal(
    ctx.interaction.interact("mcar_floating_photos", "submit_photo_order", {
      order: ["bridge_crash", "departure", "ghost_boarding"]
    }).ok,
    false
  );
  assert.equal(
    ctx.interaction.interact("mcar_floating_photos", "submit_photo_order", {
      order: ["departure", "bridge_crash", "ghost_boarding"]
    }).ok,
    true
  );
  ctx.interaction.interact("mcar_floating_photos", "take_mirror_shard");
  assert.equal(ctx.interaction.interact("mcar_broken_mirror", "repair_mirror").ok, true);
  ctx.interaction.interact("mcar_broken_mirror", "take_vinyl_record");

  assert.equal(
    ctx.interaction.interact("mcar_gramophone", "submit_gramophone", { trackId: "track_1_march" }).ok,
    false
  );
  assert.equal(
    ctx.interaction.interact("mcar_gramophone", "submit_gramophone", { trackId: "track_3_lullaby" }).ok,
    true
  );
  ctx.interaction.interact("mcar_gramophone", "take_gold_crystal");

  ctx.interaction.interact("mcar_crystal_pedestal", "place_blue_crystal");
  assert.equal(ctx.gameState.getObject("mcar_crystal_pedestal").completed, false);
  ctx.interaction.interact("mcar_crystal_pedestal", "place_gold_crystal");
  assert.equal(ctx.gameState.getObject("mcar_crystal_pedestal").completed, true);
  assert.equal(ctx.gameState.getMemories().mysteryMan, "restored");
  assert.equal(ctx.gameState.getQuest("quest_s6_memory_carriage").completed, true);

  const enterS7 = ctx.interaction.interact("mcar_door_to_impossible", "enter_impossible_car");
  assert.equal(enterS7.sceneChangedTo, "scene_07_impossible");
  assert.equal(ctx.validator.validate(ctx.gameState).valid, true);
});

test("10. 場景 7 完整解謎（古老車票、夾縫車站定位、00:00 破碎時鐘、12→24→36 齒輪）", () => {
  ctx.interaction.interact("icar_old_ticket", "inspect_old_ticket");
  ctx.interaction.interact("icar_old_ticket", "take_ancient_ticket");

  assert.equal(
    ctx.interaction.interact("icar_route_map", "submit_station", { stationId: "station_tokyo" }).ok,
    false
  );
  assert.equal(
    ctx.interaction.interact("icar_route_map", "submit_station", { stationId: "station_liminal_zero" }).ok,
    true
  );
  ctx.interaction.interact("icar_route_map", "take_chrono_gear");

  assert.equal(ctx.interaction.interact("icar_broken_clock", "submit_broken_clock", { hour: 23, minute: 59 }).ok, false);
  assert.equal(ctx.interaction.interact("icar_broken_clock", "submit_broken_clock", { hour: 0, minute: 0 }).ok, true);

  assert.equal(
    ctx.interaction.interact("icar_time_gears", "submit_gears", { order: ["gear_36", "gear_12", "gear_24"] }).ok,
    false
  );
  assert.equal(
    ctx.interaction.interact("icar_time_gears", "submit_gears", { order: ["gear_12", "gear_24", "gear_36"] }).ok,
    true
  );
  assert.equal(ctx.inventory.hasItem("item_chrono_gear"), false);
  assert.equal(ctx.gameState.getQuest("quest_s7_impossible_car").completed, true);

  const enterS8 = ctx.interaction.interact("icar_door_to_final", "enter_final_car");
  assert.equal(enterS8.sceneChangedTo, "scene_08_final");
  assert.equal(ctx.validator.validate(ctx.gameState).valid, true);
});

test("11. 場景 8 完整通關與三大結局選擇驗證", () => {
  ctx.interaction.interact("fcar_identity_file", "read_identity_file");
  ctx.interaction.interact("fcar_last_ticket", "take_last_ticket");
  assert.equal(ctx.interaction.interact("fcar_memory_core", "activate_memory_core").ok, true);
  assert.equal(ctx.gameState.getMemories().playerPast, "restored");

  assert.equal(ctx.interaction.interact("fcar_time_machine", "submit_password", { code: "2359" }).ok, false);
  assert.equal(ctx.interaction.interact("fcar_time_machine", "submit_password", { code: "1113" }).ok, true);

  const endRes = ctx.interaction.interact("fcar_terminal_console", "submit_ending", {
    endingId: "ending_a_dawn"
  });
  assert.equal(endRes.ok, true);
  assert.equal(endRes.chapterComplete, true);
  assert.equal(ctx.gameState.getEnding(), "ending_a_dawn");
  assert.equal(ctx.gameState.getQuest("quest_s8_final_truth").completed, true);
  assert.equal(ctx.validator.validate(ctx.gameState).valid, true);
});

test("12. 跨全 8 場景自由切換保留所有已完成狀態", () => {
  ctx.gameState.enterScene("scene_01_station");
  assert.equal(ctx.gameState.getObject("station_ticket_machine").validated, true);
  ctx.gameState.enterScene("scene_04_luggage");
  assert.equal(ctx.gameState.getObject("lcar_music_box").solved, true);
  ctx.gameState.enterScene("scene_06_memory");
  assert.equal(ctx.gameState.getObject("mcar_crystal_pedestal").completed, true);
  ctx.gameState.enterScene("scene_08_final");
  assert.equal(ctx.gameState.getEnding(), "ending_a_dawn");
  assert.equal(ctx.validator.validate(ctx.gameState).valid, true);
});

test("13. 存檔後重建全新系統實例讀檔，全 8 場景狀態 100% 一致", () => {
  const beforeSave = ctx.gameState.serialize();
  ctx.saveSystem.save(false);

  const fresh = createGameContext(sharedStorage);
  const loadRes = fresh.saveSystem.load();
  assert.equal(loadRes.ok, true);

  const afterLoad = fresh.gameState.serialize();
  assert.deepEqual(afterLoad, beforeSave);
  assert.equal(fresh.validator.validate(fresh.gameState).valid, true);
});

test("14. StateValidator 能精準捕捉 [STATE MISMATCH] 與 [PUZZLE STATE MISMATCH]", () => {
  const brokenCtx = createGameContext();
  brokenCtx.gameState.collectItem("item_mysterious_ticket", 1);
  brokenCtx.gameState.updateObject("pcar_wall_clock", { repaired: true, working: true });
  brokenCtx.gameState.updateObject("fcar_time_machine", { repaired: true });

  const validation = brokenCtx.validator.validate(brokenCtx.gameState);
  assert.equal(validation.valid, false);
  const types = validation.errors.map((e) => e.type);
  assert.ok(types.includes("STATE_MISMATCH"));
  assert.ok(types.includes("PUZZLE_STATE_MISMATCH"));
});

console.log(`=== QA 測試完成：共 ${passedCount} 項全部通過 ===`);
