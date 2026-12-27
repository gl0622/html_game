/**
 * 任務系統（QuestSystem）
 * 根據最新 GameState 計算全部八個主線任務的目標與完成狀態
 */

export class QuestSystem {
  /**
   * @param {import('../core/GameState.js').GameState} gameState
   */
  constructor(gameState) {
    this.gameState = gameState;
  }

  /**
   * 依最新 GameState 同步所有任務進度
   */
  syncQuests() {
    const s = this.gameState.getSnapshot();

    // 1. 場景 1 主線任務
    const q1Objectives = {
      revealTicketDate: Boolean(s.puzzles.puzzle_s1_ticket_date.completed),
      repairTicketMachine: Boolean(s.puzzles.puzzle_s1_repair_machine.completed),
      validateTicket: Boolean(s.puzzles.puzzle_s1_train_password.completed),
      boardTrain: Boolean(s.puzzles.puzzle_s1_board_train.completed)
    };
    const q1Done = Object.values(q1Objectives).every(Boolean);
    this.gameState.updateQuest("quest_s1_board_train", {
      status: q1Done ? "completed" : "active",
      objectives: q1Objectives
    });

    // 2. 場景 2 主線任務
    const q2Unlocked = Boolean(s.scenes.scene_02_passenger.unlocked);
    const q2Objectives = {
      unlockSuitcase: Boolean(s.puzzles.puzzle_s2_suitcase_code.completed),
      findHiddenFigure: Boolean(s.puzzles.puzzle_s2_hidden_photo.completed),
      repairWallClock: Boolean(s.puzzles.puzzle_s2_time_clock.completed),
      restoreGirlMemory: Boolean(s.puzzles.puzzle_s2_girl_memory.completed),
      unlockDiningCar: Boolean(s.objects.pcar_door_to_dining.opened)
    };
    const q2Done = Object.values(q2Objectives).every(Boolean);
    this.gameState.updateQuest("quest_s2_passenger_memory", {
      status: q2Done ? "completed" : q2Unlocked ? "active" : "not_started",
      objectives: q2Objectives
    });

    // 3. 場景 3 主線任務
    const q3Unlocked = Boolean(s.scenes.scene_03_dining.unlocked);
    const q3Objectives = {
      revealMenu: Boolean(s.puzzles.puzzle_s3_reveal_menu.completed),
      arrangeDinner: Boolean(s.puzzles.puzzle_s3_meal_arrangement.completed),
      unlockServingCart: Boolean(s.puzzles.puzzle_s3_cart_code.completed),
      repairAndRingBell: Boolean(
        s.puzzles.puzzle_s3_repair_bell.completed && s.objects.dcar_service_bell.rung
      ),
      restoreLadyMemory: Boolean(s.puzzles.puzzle_s3_dining_memory.completed),
      unlockLuggageCar: Boolean(s.objects.dcar_door_to_luggage.opened)
    };
    const q3Done = Object.values(q3Objectives).every(Boolean);
    this.gameState.updateQuest("quest_s3_dining_memory", {
      status: q3Done ? "completed" : q3Unlocked ? "active" : "not_started",
      objectives: q3Objectives
    });

    // 4. 場景 4 主線任務
    const q4Unlocked = Boolean(s.scenes.scene_04_luggage.unlocked);
    const q4Objectives = {
      findTrunk: Boolean(s.puzzles.puzzle_s4_find_trunk.completed),
      completeMap: Boolean(s.puzzles.puzzle_s4_map_puzzle.completed),
      solveMusicBox: Boolean(s.puzzles.puzzle_s4_music_box.completed),
      unlockControlRoom: Boolean(s.objects.lcar_door_to_control.opened)
    };
    const q4Done = Object.values(q4Objectives).every(Boolean);
    this.gameState.updateQuest("quest_s4_luggage_mystery", {
      status: q4Done ? "completed" : q4Unlocked ? "active" : "not_started",
      objectives: q4Objectives
    });

    // 5. 場景 5 主線任務
    const q5Unlocked = Boolean(s.scenes.scene_05_control.unlocked);
    const q5Objectives = {
      repairCircuit: Boolean(s.puzzles.puzzle_s5_circuit_repair.completed),
      setSteamPressure: Boolean(s.puzzles.puzzle_s5_steam_pressure.completed),
      pullLevers: Boolean(s.puzzles.puzzle_s5_lever_sequence.completed),
      readSecretLog: Boolean(s.puzzles.puzzle_s5_secret_record.completed),
      unlockMemoryCar: Boolean(s.objects.ccar_door_to_memory.opened)
    };
    const q5Done = Object.values(q5Objectives).every(Boolean);
    this.gameState.updateQuest("quest_s5_control_room", {
      status: q5Done ? "completed" : q5Unlocked ? "active" : "not_started",
      objectives: q5Objectives
    });

    // 6. 場景 6 主線任務
    const q6Unlocked = Boolean(s.scenes.scene_06_memory.unlocked);
    const q6Objectives = {
      arrangePhotos: Boolean(s.puzzles.puzzle_s6_photo_memory.completed),
      fixMirror: Boolean(s.puzzles.puzzle_s6_mirror_room.completed),
      playGramophone: Boolean(s.puzzles.puzzle_s6_gramophone.completed),
      placeCrystals: Boolean(
        s.puzzles.puzzle_s6_place_crystals.completed && s.objects.mcar_door_to_impossible.opened
      )
    };
    const q6Done = Object.values(q6Objectives).every(Boolean);
    this.gameState.updateQuest("quest_s6_memory_carriage", {
      status: q6Done ? "completed" : q6Unlocked ? "active" : "not_started",
      objectives: q6Objectives
    });

    // 7. 場景 7 主線任務
    const q7Unlocked = Boolean(s.scenes.scene_07_impossible.unlocked);
    const q7Objectives = {
      findZeroStation: Boolean(s.puzzles.puzzle_s7_hidden_station.completed),
      alignBrokenClock: Boolean(s.puzzles.puzzle_s7_broken_clock.completed),
      orderTimeGears: Boolean(
        s.puzzles.puzzle_s7_gear_order.completed && s.objects.icar_door_to_final.opened
      )
    };
    const q7Done = Object.values(q7Objectives).every(Boolean);
    this.gameState.updateQuest("quest_s7_impossible_car", {
      status: q7Done ? "completed" : q7Unlocked ? "active" : "not_started",
      objectives: q7Objectives
    });

    // 8. 場景 8 主線任務
    const q8Unlocked = Boolean(s.scenes.scene_08_final.unlocked);
    const q8Objectives = {
      uncoverTruth: Boolean(
        s.puzzles.puzzle_s8_conductor_truth.completed && s.objects.fcar_last_ticket.collected
      ),
      activateMemoryCore: Boolean(s.puzzles.puzzle_s8_memory_core.completed),
      repairTimeMachine: Boolean(s.puzzles.puzzle_s8_repair_machine.completed),
      chooseEnding: Boolean(s.puzzles.puzzle_s8_final_choice.completed)
    };
    const q8Done = Object.values(q8Objectives).every(Boolean);
    this.gameState.updateQuest("quest_s8_final_truth", {
      status: q8Done ? "completed" : q8Unlocked ? "active" : "not_started",
      objectives: q8Objectives
    });
  }
}
