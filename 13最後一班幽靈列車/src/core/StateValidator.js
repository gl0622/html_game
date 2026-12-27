/**
 * 開發模式專用狀態一致性檢查器（StateValidator）
 * 嚴格對齊《解謎遊戲狀態.txt》第十二章：
 * 檢查 Inventory、World Objects、Puzzle State、Quest State 與 Scene State 是否存在任何矛盾
 */

export class StateValidator {
  /**
   * 執行完整一致性檢查
   * @param {import('./GameState.js').GameState} gameState
   * @returns {{ valid: boolean, errors: Array<object> }}
   */
  validate(gameState) {
    const state = gameState.getSnapshot();
    const errors = [];

    const pushItemMismatch = (objectId, itemId, invCollected, objCollected, message) => {
      const formatted = [
        "[STATE MISMATCH]",
        `Object ID: ${objectId}`,
        `Item ID: ${itemId}`,
        `Inventory:\ncollected = ${invCollected}`,
        `World Object:\ncollected = ${objCollected}`,
        `Error:\n${message}`
      ].join("\n\n");
      errors.push({
        type: "STATE_MISMATCH",
        objectId,
        itemId,
        message,
        formatted
      });
    };

    const pushPuzzleMismatch = (objectId, puzzleId, worldDesc, puzzleCompleted, message) => {
      const formatted = [
        "[PUZZLE STATE MISMATCH]",
        `Object ID: ${objectId}`,
        `Puzzle ID: ${puzzleId}`,
        `World State:\n${worldDesc}`,
        `Puzzle State:\ncompleted = ${puzzleCompleted}`,
        `Error:\n${message}`
      ].join("\n\n");
      errors.push({
        type: "PUZZLE_STATE_MISMATCH",
        objectId,
        puzzleId,
        message,
        formatted
      });
    };

    // 1. 檢查道具與來源物件同步
    const itemSourceChecks = [
      {
        objectId: "station_lost_suitcase",
        field: "ticketCollected",
        itemId: "item_mysterious_ticket",
        label: "神秘車票"
      },
      {
        objectId: "station_lost_suitcase",
        field: "fuseCollected",
        itemId: "item_brass_fuse",
        label: "黃銅齒輪保險絲"
      },
      {
        objectId: "pcar_old_photo",
        field: "collected",
        itemId: "item_old_photo",
        label: "泛黃舊照片"
      },
      {
        objectId: "pcar_broken_suitcase",
        field: "watchCollected",
        itemId: "item_broken_watch",
        label: "停擺的懷錶"
      },
      {
        objectId: "pcar_broken_suitcase",
        field: "keyCollected",
        itemId: "item_winding_key",
        label: "黃銅發條鑰匙"
      },
      {
        objectId: "dcar_broken_bottle",
        field: "clapperCollected",
        itemId: "item_silver_clapper",
        label: "銀質鈴錘"
      },
      {
        objectId: "dcar_broken_bottle",
        field: "clothCollected",
        itemId: "item_wine_cloth",
        label: "沾酒餐巾"
      },
      {
        objectId: "dcar_serving_cart",
        field: "locketCollected",
        itemId: "item_locket_pendant",
        label: "母女黃銅項墜"
      },
      // 場景 4～8 道具來源檢查
      {
        objectId: "lcar_keyring",
        field: "collected",
        itemId: "item_luggage_keyring",
        label: "行李室黃銅鑰匙串"
      },
      {
        objectId: "lcar_torn_map",
        field: "mapACollected",
        itemId: "item_map_piece_a",
        label: "破舊地圖左半"
      },
      {
        objectId: "lcar_tagged_trunks",
        field: "mapBCollected",
        itemId: "item_map_piece_b",
        label: "破舊地圖右半"
      },
      {
        objectId: "lcar_tagged_trunks",
        field: "cylinderCollected",
        itemId: "item_musicbox_cylinder",
        label: "音樂盒黃銅滾軸"
      },
      {
        objectId: "lcar_music_box",
        field: "keyCollected",
        itemId: "item_control_room_key",
        label: "控制室黃銅鑰匙"
      },
      {
        objectId: "ccar_conductor_watch",
        field: "logCollected",
        itemId: "item_conductor_log",
        label: "列車長的秘密記錄"
      },
      {
        objectId: "ccar_conductor_watch",
        field: "badgeCollected",
        itemId: "item_memory_car_badge",
        label: "記憶車廂通行徽章"
      },
      {
        objectId: "mcar_childhood_toy",
        field: "blueCrystalCollected",
        itemId: "item_memory_crystal_blue",
        label: "蔚藍記憶水晶"
      },
      {
        objectId: "mcar_floating_photos",
        field: "shardCollected",
        itemId: "item_mirror_shard",
        label: "銀框破鏡片"
      },
      {
        objectId: "mcar_broken_mirror",
        field: "recordCollected",
        itemId: "item_vinyl_record",
        label: "午夜搖籃曲黑膠唱片"
      },
      {
        objectId: "mcar_gramophone",
        field: "goldCrystalCollected",
        itemId: "item_memory_crystal_gold",
        label: "鎏金記憶水晶"
      },
      {
        objectId: "icar_old_ticket",
        field: "collected",
        itemId: "item_ancient_ticket",
        label: "1924 年古老車票"
      },
      {
        objectId: "icar_route_map",
        field: "gearCollected",
        itemId: "item_chrono_gear",
        label: "時間齒輪"
      },
      {
        objectId: "fcar_last_ticket",
        field: "collected",
        itemId: "item_final_ticket",
        label: "最後一張車票"
      }
    ];

    for (const check of itemSourceChecks) {
      const invCollected = Boolean(state.inventory[check.itemId]?.collected);
      const objCollected = Boolean(state.objects[check.objectId]?.[check.field]);
      if (invCollected !== objCollected) {
        pushItemMismatch(
          check.objectId,
          check.itemId,
          invCollected,
          objCollected,
          invCollected
            ? `${check.label}已經取得，但來源場景物件仍然顯示未取得。`
            : `來源場景物件顯示${check.label}已拿取，但 Inventory 中並未標記 collected = true。`
        );
      }
    }

    // 多道具容器 emptied 一致性檢查
    const stationSuitcase = state.objects.station_lost_suitcase;
    if (stationSuitcase.emptied !== (stationSuitcase.ticketCollected && stationSuitcase.fuseCollected)) {
      pushItemMismatch(
        "station_lost_suitcase",
        "item_mysterious_ticket / item_brass_fuse",
        `${state.inventory.item_mysterious_ticket.collected} / ${state.inventory.item_brass_fuse.collected}`,
        stationSuitcase.emptied,
        "車站遺失行李箱的 emptied 狀態與內部兩件道具取得狀態不一致。"
      );
    }

    const pcarSuitcase = state.objects.pcar_broken_suitcase;
    if (pcarSuitcase.emptied !== (pcarSuitcase.watchCollected && pcarSuitcase.keyCollected)) {
      pushItemMismatch(
        "pcar_broken_suitcase",
        "item_broken_watch / item_winding_key",
        `${state.inventory.item_broken_watch.collected} / ${state.inventory.item_winding_key.collected}`,
        pcarSuitcase.emptied,
        "第一車廂破損行李箱的 emptied 狀態與內部兩件道具取得狀態不一致。"
      );
    }

    const dcarBottle = state.objects.dcar_broken_bottle;
    if (dcarBottle.emptied !== (dcarBottle.clapperCollected && dcarBottle.clothCollected)) {
      pushItemMismatch(
        "dcar_broken_bottle",
        "item_silver_clapper / item_wine_cloth",
        `${state.inventory.item_silver_clapper.collected} / ${state.inventory.item_wine_cloth.collected}`,
        dcarBottle.emptied,
        "餐車破損酒瓶的 emptied 狀態與鈴錘／沾酒餐巾取得狀態不一致。"
      );
    }

    const lcarTrunks = state.objects.lcar_tagged_trunks;
    if (lcarTrunks.emptied !== (lcarTrunks.mapBCollected && lcarTrunks.cylinderCollected)) {
      pushItemMismatch(
        "lcar_tagged_trunks",
        "item_map_piece_b / item_musicbox_cylinder",
        `${state.inventory.item_map_piece_b.collected} / ${state.inventory.item_musicbox_cylinder.collected}`,
        lcarTrunks.emptied,
        "B-07 行李箱的 emptied 狀態與地圖右半／音樂盒滾軸取得狀態不一致。"
      );
    }

    const ccarWatch = state.objects.ccar_conductor_watch;
    if (ccarWatch.emptied !== (ccarWatch.logCollected && ccarWatch.badgeCollected)) {
      pushItemMismatch(
        "ccar_conductor_watch",
        "item_conductor_log / item_memory_car_badge",
        `${state.inventory.item_conductor_log.collected} / ${state.inventory.item_memory_car_badge.collected}`,
        ccarWatch.emptied,
        "列車長懷錶暗屜的 emptied 狀態與秘密記錄／通行徽章取得狀態不一致。"
      );
    }

    // 2. 檢查物件狀態與解謎狀態同步
    const puzzleObjectPairs = [
      {
        objectId: "station_clock",
        puzzleId: "puzzle_s1_ticket_date",
        isWorldDone: () => Boolean(state.objects.station_clock.dateRevealed),
        worldDesc: () => `dateRevealed = ${state.objects.station_clock.dateRevealed}`,
        desc: "月台時鐘檢視車票日期狀態與解謎狀態不一致。"
      },
      {
        objectId: "station_ticket_machine",
        puzzleId: "puzzle_s1_repair_machine",
        isWorldDone: () => Boolean(state.objects.station_ticket_machine.repaired),
        worldDesc: () => `repaired = ${state.objects.station_ticket_machine.repaired}`,
        desc: "售票機修復狀態與解謎狀態不一致。"
      },
      {
        objectId: "station_ticket_machine",
        puzzleId: "puzzle_s1_train_password",
        isWorldDone: () => Boolean(state.objects.station_ticket_machine.validated),
        worldDesc: () => `validated = ${state.objects.station_ticket_machine.validated}`,
        desc: "售票機驗票狀態與列車密碼解謎狀態不一致。"
      },
      {
        objectId: "station_conductor",
        puzzleId: "puzzle_s1_board_train",
        isWorldDone: () => Boolean(state.objects.station_conductor.boardingApproved),
        worldDesc: () => `boardingApproved = ${state.objects.station_conductor.boardingApproved}`,
        desc: "列車長登車核准狀態與登車解謎狀態不一致。"
      },
      {
        objectId: "pcar_broken_suitcase",
        puzzleId: "puzzle_s2_suitcase_code",
        isWorldDone: () => Boolean(state.objects.pcar_broken_suitcase.unlocked),
        worldDesc: () => `unlocked = ${state.objects.pcar_broken_suitcase.unlocked}`,
        desc: "破損行李箱解鎖狀態與解謎狀態不一致。"
      },
      {
        objectId: "pcar_old_photo",
        puzzleId: "puzzle_s2_hidden_photo",
        isWorldDone: () => Boolean(state.objects.pcar_old_photo.hiddenFigureFound),
        worldDesc: () => `hiddenFigureFound = ${state.objects.pcar_old_photo.hiddenFigureFound}`,
        desc: "舊照片隱藏人物辨識狀態與解謎狀態不一致。"
      },
      {
        objectId: "pcar_wall_clock",
        puzzleId: "puzzle_s2_time_clock",
        isWorldDone: () =>
          Boolean(state.objects.pcar_wall_clock.repaired && state.objects.pcar_wall_clock.working),
        worldDesc: () =>
          `repaired = ${state.objects.pcar_wall_clock.repaired}, working = ${state.objects.pcar_wall_clock.working}`,
        desc: "車廂壁鐘修復狀態與時間校準解謎狀態不一致。"
      },
      {
        objectId: "pcar_girl_ghost",
        puzzleId: "puzzle_s2_girl_memory",
        isWorldDone: () => Boolean(state.objects.pcar_girl_ghost.memoryRestored),
        worldDesc: () => `memoryRestored = ${state.objects.pcar_girl_ghost.memoryRestored}`,
        desc: "小女孩記憶恢復狀態與解謎狀態不一致。"
      },
      {
        objectId: "dcar_blank_menu",
        puzzleId: "puzzle_s3_reveal_menu",
        isWorldDone: () => Boolean(state.objects.dcar_blank_menu.revealed),
        worldDesc: () => `revealed = ${state.objects.dcar_blank_menu.revealed}`,
        desc: "空白菜單顯影狀態與解謎狀態不一致。"
      },
      {
        objectId: "dcar_dining_table",
        puzzleId: "puzzle_s3_meal_arrangement",
        isWorldDone: () => Boolean(state.objects.dcar_dining_table.arranged),
        worldDesc: () => `arranged = ${state.objects.dcar_dining_table.arranged}`,
        desc: "餐桌餐點擺盤狀態與解謎狀態不一致。"
      },
      {
        objectId: "dcar_serving_cart",
        puzzleId: "puzzle_s3_cart_code",
        isWorldDone: () => Boolean(state.objects.dcar_serving_cart.unlocked),
        worldDesc: () => `unlocked = ${state.objects.dcar_serving_cart.unlocked}`,
        desc: "古老餐車解鎖狀態與數字鎖解謎狀態不一致。"
      },
      {
        objectId: "dcar_service_bell",
        puzzleId: "puzzle_s3_repair_bell",
        isWorldDone: () => Boolean(state.objects.dcar_service_bell.repaired),
        worldDesc: () => `repaired = ${state.objects.dcar_service_bell.repaired}`,
        desc: "服務鈴修復狀態與解謎狀態不一致。"
      },
      {
        objectId: "dcar_elderly_lady",
        puzzleId: "puzzle_s3_dining_memory",
        isWorldDone: () => Boolean(state.objects.dcar_elderly_lady.memoryRestored),
        worldDesc: () => `memoryRestored = ${state.objects.dcar_elderly_lady.memoryRestored}`,
        desc: "老婦記憶恢復狀態與餐車記憶解謎狀態不一致。"
      },
      // 場景 4～8 解謎同步檢查
      {
        objectId: "lcar_tagged_trunks",
        puzzleId: "puzzle_s4_find_trunk",
        isWorldDone: () => Boolean(state.objects.lcar_tagged_trunks.unlocked),
        worldDesc: () => `unlocked = ${state.objects.lcar_tagged_trunks.unlocked}`,
        desc: "B-07 行李箱解鎖狀態與解謎狀態不一致。"
      },
      {
        objectId: "lcar_music_box",
        puzzleId: "puzzle_s4_music_box",
        isWorldDone: () => Boolean(state.objects.lcar_music_box.solved),
        worldDesc: () => `solved = ${state.objects.lcar_music_box.solved}`,
        desc: "神秘音樂盒解謎狀態與解謎完成標誌不一致。"
      },
      {
        objectId: "ccar_circuit_panel",
        puzzleId: "puzzle_s5_circuit_repair",
        isWorldDone: () => Boolean(state.objects.ccar_circuit_panel.repaired),
        worldDesc: () => `repaired = ${state.objects.ccar_circuit_panel.repaired}`,
        desc: "控制室電路修復狀態與解謎狀態不一致。"
      },
      {
        objectId: "ccar_pressure_gauge",
        puzzleId: "puzzle_s5_steam_pressure",
        isWorldDone: () => Boolean(state.objects.ccar_pressure_gauge.calibrated),
        worldDesc: () => `calibrated = ${state.objects.ccar_pressure_gauge.calibrated}`,
        desc: "蒸汽壓力校準狀態與解謎狀態不一致。"
      },
      {
        objectId: "ccar_direction_levers",
        puzzleId: "puzzle_s5_lever_sequence",
        isWorldDone: () => Boolean(state.objects.ccar_direction_levers.activated),
        worldDesc: () => `activated = ${state.objects.ccar_direction_levers.activated}`,
        desc: "方向控制桿啟動狀態與解謎狀態不一致。"
      },
      {
        objectId: "mcar_floating_photos",
        puzzleId: "puzzle_s6_photo_memory",
        isWorldDone: () => Boolean(state.objects.mcar_floating_photos.solved),
        worldDesc: () => `solved = ${state.objects.mcar_floating_photos.solved}`,
        desc: "漂浮照片記憶重組狀態與解謎狀態不一致。"
      },
      {
        objectId: "mcar_broken_mirror",
        puzzleId: "puzzle_s6_mirror_room",
        isWorldDone: () => Boolean(state.objects.mcar_broken_mirror.repaired),
        worldDesc: () => `repaired = ${state.objects.mcar_broken_mirror.repaired}`,
        desc: "破碎鏡子修復狀態與隱藏房間解謎狀態不一致。"
      },
      {
        objectId: "mcar_gramophone",
        puzzleId: "puzzle_s6_gramophone",
        isWorldDone: () => Boolean(state.objects.mcar_gramophone.played),
        worldDesc: () => `played = ${state.objects.mcar_gramophone.played}`,
        desc: "留聲機播放狀態與解謎狀態不一致。"
      },
      {
        objectId: "mcar_crystal_pedestal",
        puzzleId: "puzzle_s6_place_crystals",
        isWorldDone: () => Boolean(state.objects.mcar_crystal_pedestal.completed),
        worldDesc: () => `completed = ${state.objects.mcar_crystal_pedestal.completed}`,
        desc: "記憶水晶基座完成狀態與解謎狀態不一致。"
      },
      {
        objectId: "icar_route_map",
        puzzleId: "puzzle_s7_hidden_station",
        isWorldDone: () => Boolean(state.objects.icar_route_map.stationFound),
        worldDesc: () => `stationFound = ${state.objects.icar_route_map.stationFound}`,
        desc: "不存在車站定位狀態與解謎狀態不一致。"
      },
      {
        objectId: "icar_broken_clock",
        puzzleId: "puzzle_s7_broken_clock",
        isWorldDone: () => Boolean(state.objects.icar_broken_clock.aligned),
        worldDesc: () => `aligned = ${state.objects.icar_broken_clock.aligned}`,
        desc: "破碎時鐘零點校準狀態與解謎狀態不一致。"
      },
      {
        objectId: "icar_time_gears",
        puzzleId: "puzzle_s7_gear_order",
        isWorldDone: () => Boolean(state.objects.icar_time_gears.solved),
        worldDesc: () => `solved = ${state.objects.icar_time_gears.solved}`,
        desc: "時間齒輪排列狀態與解謎狀態不一致。"
      },
      {
        objectId: "fcar_identity_file",
        puzzleId: "puzzle_s8_conductor_truth",
        isWorldDone: () => Boolean(state.objects.fcar_identity_file.read),
        worldDesc: () => `read = ${state.objects.fcar_identity_file.read}`,
        desc: "列車長真實身分閱讀狀態與解謎狀態不一致。"
      },
      {
        objectId: "fcar_memory_core",
        puzzleId: "puzzle_s8_memory_core",
        isWorldDone: () => Boolean(state.objects.fcar_memory_core.activated),
        worldDesc: () => `activated = ${state.objects.fcar_memory_core.activated}`,
        desc: "乘客記憶核心啟動狀態與解謎狀態不一致。"
      },
      {
        objectId: "fcar_time_machine",
        puzzleId: "puzzle_s8_repair_machine",
        isWorldDone: () => Boolean(state.objects.fcar_time_machine.repaired),
        worldDesc: () => `repaired = ${state.objects.fcar_time_machine.repaired}`,
        desc: "巨型時間機械修復狀態與解謎狀態不一致。"
      },
      {
        objectId: "fcar_terminal_console",
        puzzleId: "puzzle_s8_final_choice",
        isWorldDone: () => Boolean(state.objects.fcar_terminal_console.endingChosen),
        worldDesc: () => `endingChosen = ${state.objects.fcar_terminal_console.endingChosen}`,
        desc: "終點站控制裝置結局選擇狀態與解謎狀態不一致。"
      }
    ];

    for (const pair of puzzleObjectPairs) {
      const worldDone = pair.isWorldDone();
      const puzzle = state.puzzles[pair.puzzleId];
      const puzzleDone = Boolean(puzzle?.completed && puzzle?.status === "completed");
      if (worldDone !== puzzleDone) {
        pushPuzzleMismatch(
          pair.objectId,
          pair.puzzleId,
          pair.worldDesc(),
          Boolean(puzzle?.completed),
          pair.desc
        );
      }
    }

    // 3. 檢查場景解鎖與對應門鎖／登車核准一致性
    if (state.objects.station_conductor.boardingApproved !== state.scenes.scene_02_passenger.unlocked) {
      pushPuzzleMismatch(
        "station_conductor",
        "puzzle_s1_board_train",
        `boardingApproved = ${state.objects.station_conductor.boardingApproved}`,
        state.scenes.scene_02_passenger.unlocked,
        "登車核准狀態與第一節乘客車廂解鎖狀態不一致。"
      );
    }

    if (state.objects.pcar_door_to_dining.opened !== state.scenes.scene_03_dining.unlocked) {
      pushPuzzleMismatch(
        "pcar_door_to_dining",
        "quest_s2_passenger_memory",
        `opened = ${state.objects.pcar_door_to_dining.opened}`,
        state.scenes.scene_03_dining.unlocked,
        "往餐車大門開啟狀態與第二節餐車解鎖狀態不一致。"
      );
    }

    const doorScenePairs = [
      ["dcar_door_to_luggage", "scene_04_luggage", "quest_s3_dining_memory"],
      ["lcar_door_to_control", "scene_05_control", "quest_s4_luggage_mystery"],
      ["ccar_door_to_memory", "scene_06_memory", "quest_s5_control_room"],
      ["mcar_door_to_impossible", "scene_07_impossible", "quest_s6_memory_carriage"],
      ["icar_door_to_final", "scene_08_final", "quest_s7_impossible_car"]
    ];
    for (const [doorId, sceneId, questId] of doorScenePairs) {
      if (state.objects[doorId].opened !== state.scenes[sceneId].unlocked) {
        pushPuzzleMismatch(
          doorId,
          questId,
          `opened = ${state.objects[doorId].opened}`,
          state.scenes[sceneId].unlocked,
          `門鎖 ${doorId} 開啟狀態與場景 ${sceneId} 解鎖狀態不一致。`
        );
      }
    }

    // 4. 檢查任務完成與實際目標是否全部達成
    for (const [questId, quest] of Object.entries(state.quests)) {
      const allObjectivesDone = Object.values(quest.objectives).every(Boolean);
      if (quest.completed !== allObjectivesDone || (quest.completed && quest.status !== "completed")) {
        pushPuzzleMismatch(
          questId,
          questId,
          `objectives = ${JSON.stringify(quest.objectives)}`,
          quest.completed,
          `任務 ${questId} 的 completed 標誌與子目標完成條件不一致。`
        );
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}
