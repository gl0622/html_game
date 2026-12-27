/**
 * 解謎系統（PuzzleSystem）
 * 驗證各機關與解謎條件，失敗時不留下任何部分更新並回報具名錯誤
 */

export class PuzzleSystem {
  /**
   * @param {import('../core/GameState.js').GameState} gameState
   * @param {import('./InventorySystem.js').InventorySystem} inventorySystem
   * @param {import('./QuestSystem.js').QuestSystem} questSystem
   * @param {import('../utils/Logger.js').Logger} logger
   */
  constructor(gameState, inventorySystem, questSystem, logger) {
    this.gameState = gameState;
    this.inventory = inventorySystem;
    this.questSystem = questSystem;
    this.logger = logger;
  }

  _completePuzzle(puzzleId, requirements) {
    this.gameState.setPuzzleStatus(puzzleId, "completed");
    this.questSystem.syncQuests();
    this.logger.logPuzzleCompleted({
      puzzleId,
      requirements,
      conditionsPassed: true,
      worldStateUpdated: true,
      questUpdated: true
    });
  }

  /**
   * 場景 1：輸入售票機密碼 2359 驗證車票
   */
  solveTicketMachinePassword(codeInput) {
    const machine = this.gameState.getObject("station_ticket_machine");
    const clock = this.gameState.getObject("station_clock");
    const code = String(codeInput || "").trim();

    if (machine.validated) {
      return { ok: false, code: "ALREADY_VALIDATED", message: "車票已經完成驗證，無須重複操作。" };
    }
    if (!machine.repaired) {
      this.logger.logError("TICKET_VALIDATE_FAILED", "Ticket machine not repaired (missing item_brass_fuse)");
      return {
        ok: false,
        code: "MACHINE_NOT_REPAIRED",
        message: "售票機電力尚未恢復，請先裝入【黃銅齒輪保險絲】。"
      };
    }
    if (!clock.dateRevealed) {
      this.logger.logError("TICKET_VALIDATE_FAILED", "Hidden ticket date not revealed yet");
      return {
        ok: false,
        code: "DATE_NOT_REVEALED",
        message: "車票上的日期仍模糊不清，請先在月台時鐘暖黃微光下檢視【神秘車票】。"
      };
    }
    if (!this.inventory.hasItem("item_mysterious_ticket")) {
      this.logger.logError("TICKET_VALIDATE_FAILED", "Missing item: item_mysterious_ticket");
      return {
        ok: false,
        code: "MISSING_TICKET",
        message: "背包中沒有【神秘車票】。"
      };
    }
    if (code !== "2359") {
      this.logger.logError("TICKET_PASSWORD_FAILED", `Invalid train code entered: ${code}`);
      return {
        ok: false,
        code: "WRONG_PASSWORD",
        message: `密碼「${code || "空白"}」無效！請檢視車站公告欄確認發車時刻密碼。`
      };
    }

    // 條件全數通過：消耗神秘車票、換取已驗證幽靈車票、更新物件與解謎
    this.inventory.useItem("item_mysterious_ticket", "station_ticket_machine", {
      consume: true,
      requirements: "repaired && dateRevealed && code==2359"
    });
    this.gameState.collectItem("item_stamped_ticket", 1);
    this.gameState.updateObject("station_ticket_machine", {
      codeEntered: true,
      validated: true
    });
    this._completePuzzle("puzzle_s1_train_password", "repaired + dateRevealed + code 2359");

    return {
      ok: true,
      message: "售票機發出清脆的鋼印聲，為你的車票壓上「11-13・23:59」印記！獲得【已驗證的幽靈車票】。"
    };
  }

  /**
   * 場景 2：輸入破損行李箱密碼 314
   */
  solveSuitcasePassword(codeInput) {
    const suitcase = this.gameState.getObject("pcar_broken_suitcase");
    const code = String(codeInput || "").trim();

    if (suitcase.unlocked) {
      return { ok: false, code: "ALREADY_UNLOCKED", message: "這只行李箱已經打開了。" };
    }
    if (code !== "314") {
      this.logger.logError("SUITCASE_UNLOCK_FAILED", `Invalid suitcase code entered: ${code}`);
      return {
        ok: false,
        code: "WRONG_PASSWORD",
        message: `密碼鎖發出卡頓聲，「${code || "空白"}」並非正確組合。不妨再讀一次座位上的信件線索。`
      };
    }

    this.gameState.updateObject("pcar_broken_suitcase", { unlocked: true });
    this._completePuzzle("puzzle_s2_suitcase_code", "code 314 from passenger letter");

    return {
      ok: true,
      message: "喀嚓一聲，三位數銅鎖應聲彈開！箱內放著一只停擺的懷錶與黃銅發條鑰匙。"
    };
  }

  /**
   * 場景 2：在舊照片觀察盤找出隱藏人物（列車長與老婦）
   */
  solveHiddenPhotoFigure(selectionId) {
    const photo = this.gameState.getObject("pcar_old_photo");
    if (photo.hiddenFigureFound) {
      return { ok: false, code: "ALREADY_FOUND", message: "你已經辨識出照片暗角中隱藏的列車長與老婦。" };
    }
    if (selectionId !== "shadow_conductor_and_lady") {
      this.logger.logError("PHOTO_INSPECT_FAILED", `Wrong region inspected: ${selectionId}`);
      return {
        ok: false,
        code: "WRONG_REGION",
        message: "這裡只是模糊的月台陰影，再仔細觀察照片右後方玻璃倒影中的人影與時間刻痕。"
      };
    }

    this.gameState.updateObject("pcar_old_photo", {
      inspected: true,
      hiddenFigureFound: true
    });
    this.gameState.discoverClue("clue_photo_secret");
    this._completePuzzle("puzzle_s2_hidden_photo", "identified hidden conductor & elderly lady");

    return {
      ok: true,
      message: "你放大檢視暗角倒影：那正是戴著懷錶的列車長與一名焦急的老婦，下方刻著「07:15」！"
    };
  }

  /**
   * 場景 2：使用已修復的懷錶將車廂壁鐘校準至 07:15
   */
  solveWallClockCalibration(hourInput, minuteInput) {
    const clock = this.gameState.getObject("pcar_wall_clock");
    if (clock.repaired && clock.working) {
      return { ok: false, code: "ALREADY_REPAIRED", message: "車廂壁鐘已經修復並穩定運轉在 07:15 之後的時間線上。" };
    }
    if (!this.inventory.hasItem("item_repaired_watch")) {
      this.logger.logError("WALL_CLOCK_FAILED", "Missing item: item_repaired_watch");
      return {
        ok: false,
        code: "MISSING_REPAIRED_WATCH",
        message: "缺少【已修復的懷錶】作為校準基準！請先將停擺的懷錶與發條鑰匙在背包中組合。"
      };
    }

    const hh = String(hourInput).padStart(2, "0");
    const mm = String(minuteInput).padStart(2, "0");
    const timeStr = `${hh}:${mm}`;

    if (timeStr !== "07:15") {
      this.logger.logError("WALL_CLOCK_FAILED", `Incorrect calibration time: ${timeStr}`);
      return {
        ok: false,
        code: "WRONG_TIME",
        message: `壁鐘指針撥向 ${timeStr} 後又彈回 23:59。請確認舊照片中寫著的約定時刻。`
      };
    }

    this.inventory.useItem("item_repaired_watch", "pcar_wall_clock", {
      consume: false,
      requirements: "item_repaired_watch + target time 07:15"
    });
    this.gameState.updateObject("pcar_wall_clock", {
      repaired: true,
      working: true,
      timeSet: "07:15"
    });
    this._completePuzzle("puzzle_s2_time_clock", "item_repaired_watch + time 07:15");

    return {
      ok: true,
      message: "你以修復後的懷錶同步齒輪，壁鐘終於掙脫 23:59 的詛咒！指針滑向 07:15，暖金光暈籠罩車廂。"
    };
  }

  /**
   * 場景 3：依顯影菜單還原餐桌正確餐點排列
   */
  solveMealArrangement(orderArray) {
    const table = this.gameState.getObject("dcar_dining_table");
    const menu = this.gameState.getObject("dcar_blank_menu");

    if (table.arranged) {
      return { ok: false, code: "ALREADY_ARRANGED", message: "餐桌上的晚餐已經完整擺妥，燭火正溫暖燃燒。" };
    }
    if (!menu.revealed) {
      this.logger.logError("MEAL_ARRANGE_FAILED", "Menu not revealed yet");
      return {
        ok: false,
        code: "MENU_NOT_REVEALED",
        message: "你還不知道正確的餐點順序，請先設法讓【空白菜單】上的字跡顯影。"
      };
    }

    const expected = ["soup_wine", "main_candle", "tea_dessert"];
    const valid =
      Array.isArray(orderArray) &&
      orderArray.length === 3 &&
      orderArray[0] === expected[0] &&
      orderArray[1] === expected[1] &&
      orderArray[2] === expected[2];

    if (!valid) {
      this.logger.logError("MEAL_ARRANGE_FAILED", `Incorrect meal order: ${JSON.stringify(orderArray)}`);
      return {
        ok: false,
        code: "WRONG_ORDER",
        message: "餐點位置與菜單記錄不符！請依照「左：湯品與紅酒杯、中：主餐銀盤與燭台、右：熱茶與甜點盤」重新擺放。"
      };
    }

    this.gameState.updateObject("dcar_dining_table", { arranged: true });
    this._completePuzzle("puzzle_s3_meal_arrangement", "soup_wine -> main_candle -> tea_dessert");

    return {
      ok: true,
      message: "銀製餐具與精緻瓷盤依序歸位，餐桌中央的燭台自動點亮！桌角浮現出標記「2・4・8」。"
    };
  }

  /**
   * 場景 3：輸入古老餐車隱藏數字 248
   */
  solveServingCartPassword(codeInput) {
    const cart = this.gameState.getObject("dcar_serving_cart");
    const menu = this.gameState.getObject("dcar_blank_menu");
    const code = String(codeInput || "").trim();

    if (cart.unlocked) {
      return { ok: false, code: "ALREADY_UNLOCKED", message: "古老餐車的銅鎖已經打開。" };
    }
    if (!menu.revealed) {
      this.logger.logError("SERVING_CART_FAILED", "Menu numbers not revealed yet");
      return {
        ok: false,
        code: "CLUE_MISSING",
        message: "餐車抽屜鎖著三位數密碼，先解讀菜單上的隱藏數字吧。"
      };
    }
    if (code !== "248") {
      this.logger.logError("SERVING_CART_FAILED", `Invalid cart code: ${code}`);
      return {
        ok: false,
        code: "WRONG_PASSWORD",
        message: `密碼「${code || "空白"}」無法開啟餐車抽屜。請對照菜單與餐桌上的三個數字。`
      };
    }

    this.gameState.updateObject("dcar_serving_cart", { unlocked: true });
    this._completePuzzle("puzzle_s3_cart_code", "code 248 from dining clues");

    return {
      ok: true,
      message: "餐車抽屜緩緩滑開，絨布盒內靜靜躺著一枚溫潤的【母女黃銅項墜】。"
    };
  }

  // ====== 場景 4：第三節車廂－遺失的行李室 ======

  solveLuggageTrunkSelection(trunkId) {
    const trunks = this.gameState.getObject("lcar_tagged_trunks");
    if (trunks.unlocked) {
      return { ok: false, code: "ALREADY_UNLOCKED", message: "B-07 軍用皮箱已經開啟了。" };
    }
    if (!this.inventory.hasItem("item_luggage_keyring")) {
      this.logger.logError("TRUNK_UNLOCK_FAILED", "Missing item: item_luggage_keyring");
      return {
        ok: false,
        code: "MISSING_KEYRING",
        message: "這些皮箱都上著重鎖，請先在貨架旁取得【行李室黃銅鑰匙串】。"
      };
    }
    if (trunkId !== "B-07") {
      this.logger.logError("TRUNK_UNLOCK_FAILED", `Wrong trunk selected: ${trunkId}`);
      return {
        ok: false,
        code: "WRONG_TRUNK",
        message: `編號 ${trunkId} 箱子裡只有空舊衣物。請核對貨物清單，找出真正屬於退役軍人的編號！`
      };
    }

    this.inventory.useItem("item_luggage_keyring", "lcar_tagged_trunks", {
      consume: false,
      requirements: "item_luggage_keyring + trunk B-07"
    });
    this.gameState.updateObject("lcar_tagged_trunks", { unlocked: true });
    this._completePuzzle("puzzle_s4_find_trunk", "item_luggage_keyring + trunk B-07");

    return {
      ok: true,
      message: "銅鑰匙轉開了 B-07 軍用皮箱！裡面放著【破舊地圖右半】與一枚【音樂盒黃銅滾軸】。"
    };
  }

  solveMusicBoxMelody(notesArray) {
    const box = this.gameState.getObject("lcar_music_box");
    if (box.solved) {
      return { ok: false, code: "ALREADY_SOLVED", message: "神秘音樂盒已經開啟，暗格裡的控制室鑰匙也已呈現。" };
    }
    if (!box.cylinderInserted) {
      this.logger.logError("MUSIC_BOX_FAILED", "Cylinder not inserted");
      return {
        ok: false,
        code: "MISSING_CYLINDER",
        message: "音樂盒內部缺少黃銅滾軸，無法演奏旋律。請先裝入【音樂盒黃銅滾軸】。"
      };
    }
    const expected = ["C", "E", "G", "B"];
    const valid =
      Array.isArray(notesArray) &&
      notesArray.length === 4 &&
      expected.every((n, i) => notesArray[i] === n);

    if (!valid) {
      this.logger.logError("MUSIC_BOX_FAILED", `Wrong melody: ${JSON.stringify(notesArray)}`);
      return {
        ok: false,
        code: "WRONG_MELODY",
        message: "音梳發出走調的金屬顫音！請依照完整地圖背面的音階「C - E - G - B」依序撥奏。"
      };
    }

    this.gameState.updateObject("lcar_music_box", { solved: true });
    this.gameState.discoverClue("clue_musicbox_message");
    this.gameState.setMemoryState("soldier", "restored");
    this._completePuzzle("puzzle_s4_music_box", "cylinderInserted + melody C-E-G-B");

    return {
      ok: true,
      message: "清澄的八音盒旋律流瀉而出，暗格應聲彈開！退役軍人的最後記憶隨之喚醒，暗格內躺著【控制室黃銅鑰匙】。"
    };
  }

  // ====== 場景 5：第四節車廂－列車長控制室 ======

  solveCircuitPanel(switches) {
    const panel = this.gameState.getObject("ccar_circuit_panel");
    if (panel.repaired) {
      return { ok: false, code: "ALREADY_REPAIRED", message: "控制室電路面板已穩定供電。" };
    }
    const valid =
      Array.isArray(switches) &&
      switches.length === 3 &&
      Boolean(switches[0]) === true &&
      Boolean(switches[1]) === false &&
      Boolean(switches[2]) === true;

    if (!valid) {
      this.logger.logError("CIRCUIT_REPAIR_FAILED", `Wrong switches: ${JSON.stringify(switches)}`);
      return {
        ok: false,
        code: "WRONG_SWITCHES",
        message: "電路跳出火花！請查閱控制室操作手冊，將三組開關設為【開 / 關 / 開】。"
      };
    }

    this.gameState.updateObject("ccar_circuit_panel", { repaired: true });
    this._completePuzzle("puzzle_s5_circuit_repair", "switches [ON, OFF, ON]");

    return {
      ok: true,
      message: "繼電器轟然吸合！控制室主照明全面亮起，儀表板與燃料系統已可操作。"
    };
  }

  solveSteamPressure(psiInput) {
    const panel = this.gameState.getObject("ccar_circuit_panel");
    const valve = this.gameState.getObject("ccar_fuel_valve");
    const gauge = this.gameState.getObject("ccar_pressure_gauge");

    if (gauge.calibrated) {
      return { ok: false, code: "ALREADY_CALIBRATED", message: "蒸汽壓力已穩定在 75 PSI。" };
    }
    if (!panel.repaired) {
      this.logger.logError("PRESSURE_FAILED", "Circuit panel not repaired");
      return {
        ok: false,
        code: "NO_POWER",
        message: "控制室主電力尚未恢復，請先修復【電路控制面板】。"
      };
    }
    if (!valve.opened) {
      this.logger.logError("PRESSURE_FAILED", "Fuel valve not opened");
      return {
        ok: false,
        code: "VALVE_CLOSED",
        message: "管線內沒有蒸汽流動！請先打開旁邊的【燃料控制閥】。"
      };
    }

    const psi = Number(psiInput);
    if (psi !== 75) {
      this.logger.logError("PRESSURE_FAILED", `Target 75 PSI, got ${psi}`);
      return {
        ok: false,
        code: "WRONG_PRESSURE",
        message: `壓力表指針落在 ${psi} PSI，動力仍不穩定。操作手冊指示標準工作壓力為「75 PSI」。`
      };
    }

    this.gameState.updateObject("ccar_pressure_gauge", { calibrated: true, pressure: 75 });
    this._completePuzzle("puzzle_s5_steam_pressure", "valve opened + pressure 75 PSI");

    return {
      ok: true,
      message: "蒸汽壓力表指針精準停在綠色標準刻度 75 PSI，鍋爐發出穩健而有力的脈動聲！"
    };
  }

  solveLeverSequence(sequence) {
    const gauge = this.gameState.getObject("ccar_pressure_gauge");
    const levers = this.gameState.getObject("ccar_direction_levers");

    if (levers.activated) {
      return { ok: false, code: "ALREADY_ACTIVATED", message: "方向控制桿已就定位，列車動力完全恢復。" };
    }
    if (!gauge.calibrated) {
      this.logger.logError("LEVERS_FAILED", "Steam pressure not calibrated");
      return {
        ok: false,
        code: "PRESSURE_NOT_READY",
        message: "蒸汽壓力尚未校準至 75 PSI，此時扳動控制桿會導致齒輪空轉。"
      };
    }

    const expected = ["red", "brass", "emerald"];
    const valid =
      Array.isArray(sequence) &&
      sequence.length === 3 &&
      expected.every((c, i) => sequence[i] === c);

    if (!valid) {
      this.logger.logError("LEVERS_FAILED", `Wrong lever sequence: ${JSON.stringify(sequence)}`);
      return {
        ok: false,
        code: "WRONG_SEQUENCE",
        message: "控制桿卡住彈回！請依手冊指示順序【紅 → 銅 → 綠】依序扳動。"
      };
    }

    this.gameState.updateObject("ccar_direction_levers", { activated: true });
    this._completePuzzle("puzzle_s5_lever_sequence", "pressure 75 PSI + sequence red->brass->emerald");

    return {
      ok: true,
      message: "三支控制桿咬合鎖定！紅色警示燈轉為穩定的暖金航行燈，列車長的懷錶暗屜隨之解鎖。"
    };
  }

  // ====== 場景 6：第五節車廂－被遺忘的記憶車廂 ======

  solveMemoryPhotos(orderArray) {
    const photos = this.gameState.getObject("mcar_floating_photos");
    if (photos.solved) {
      return { ok: false, code: "ALREADY_SOLVED", message: "漂浮照片已按時間軸重組完畢。" };
    }
    const expected = ["departure", "bridge_crash", "ghost_boarding"];
    const valid =
      Array.isArray(orderArray) &&
      orderArray.length === 3 &&
      expected.every((id, i) => orderArray[i] === id);

    if (!valid) {
      this.logger.logError("MEMORY_PHOTOS_FAILED", `Wrong order: ${JSON.stringify(orderArray)}`);
      return {
        ok: false,
        code: "WRONG_ORDER",
        message: "照片微光閃爍後又打散了……請依事件發生的先後順序排列：【月台啟程 → 雨夜事故 → 幽靈登車】。"
      };
    }

    this.gameState.updateObject("mcar_floating_photos", { solved: true });
    this._completePuzzle("puzzle_s6_photo_memory", "chronological photo sequence");

    return {
      ok: true,
      message: "三張照片在半空中連成一道金色光帶，一片【銀框破鏡片】從光影中緩緩落入視野。"
    };
  }

  solveGramophoneTrack(trackId) {
    const gram = this.gameState.getObject("mcar_gramophone");
    if (gram.played) {
      return { ok: false, code: "ALREADY_PLAYED", message: "留聲機正悠揚播放著《午夜搖籃曲》。" };
    }
    if (!this.inventory.hasItem("item_vinyl_record")) {
      this.logger.logError("GRAMOPHONE_FAILED", "Missing item: item_vinyl_record");
      return {
        ok: false,
        code: "MISSING_RECORD",
        message: "留聲機轉盤上空無一物，請先尋找黑膠唱片（試著修復車廂內的破碎鏡子）。"
      };
    }
    if (trackId !== "track_3_lullaby") {
      this.logger.logError("GRAMOPHONE_FAILED", `Wrong track selected: ${trackId}`);
      return {
        ok: false,
        code: "WRONG_TRACK",
        message: "這段旋律充滿雜訊，無法引起記憶共鳴。先檢視車廂裡的童年玩具確認正確曲目編號吧！"
      };
    }

    this.inventory.useItem("item_vinyl_record", "mcar_gramophone", {
      consume: false,
      requirements: "item_vinyl_record + track_3_lullaby"
    });
    this.gameState.updateObject("mcar_gramophone", { played: true });
    this._completePuzzle("puzzle_s6_gramophone", "track_3_lullaby");

    return {
      ok: true,
      message: "《No.3 午夜搖籃曲》溫暖流淌在車廂空間中，喇叭口凝結出一顆閃耀的【鎏金記憶水晶】！"
    };
  }

  // ====== 場景 7：第六節車廂－不存在的車廂 ======

  solveHiddenStation(stationId) {
    const map = this.gameState.getObject("icar_route_map");
    if (map.stationFound) {
      return { ok: false, code: "ALREADY_FOUND", message: "你已成功定位「第零站：夾縫車站」。" };
    }
    const ticket = this.gameState.getObject("icar_old_ticket");
    if (!ticket.inspected) {
      this.logger.logError("ROUTE_MAP_FAILED", "Old ticket not inspected");
      return {
        ok: false,
        code: "CLUE_MISSING",
        message: "路線圖上錯綜複雜、真假難辨。請先觀察旁邊的【1924 年古老車票】取得座標線索。"
      };
    }
    if (stationId !== "station_liminal_zero") {
      this.logger.logError("ROUTE_MAP_FAILED", `Wrong station selected: ${stationId}`);
      return {
        ok: false,
        code: "WRONG_STATION",
        message: "該站點只是現實地圖上的幻影，並非古老車票所指的「ZERO STATION · 00:00」。"
      };
    }

    this.gameState.updateObject("icar_route_map", { stationFound: true });
    this.gameState.discoverClue("clue_zero_station");
    this._completePuzzle("puzzle_s7_hidden_station", "station_liminal_zero");

    return {
      ok: true,
      message: "路線圖在兩界交界處亮起金線，顯現出隱藏車站【第零站：夾縫車站】！圖架暗槽彈出一枚【時間齒輪】。"
    };
  }

  solveBrokenClock(hourInput, minuteInput) {
    const clock = this.gameState.getObject("icar_broken_clock");
    if (clock.aligned) {
      return { ok: false, code: "ALREADY_ALIGNED", message: "破碎時鐘已穩穩停在 00:00 零點時刻。" };
    }
    const hh = String(hourInput).padStart(2, "0");
    const mm = String(minuteInput).padStart(2, "0");
    const timeStr = `${hh}:${mm}`;
    if (timeStr !== "00:00") {
      this.logger.logError("BROKEN_CLOCK_FAILED", `Expected 00:00, got ${timeStr}`);
      return {
        ok: false,
        code: "WRONG_TIME",
        message: `破碎時鐘指針指往 ${timeStr} 後隨即龜裂震顫！古老車票標示的夾縫時刻為「00:00」。`
      };
    }

    this.gameState.updateObject("icar_broken_clock", { aligned: true, timeSet: "00:00" });
    this._completePuzzle("puzzle_s7_broken_clock", "time 00:00");

    return {
      ok: true,
      message: "午夜 23:59 跨越了那道看不見的界線——破碎時鐘拼合為完整金色鐘面，指針穩穩指向 00:00！"
    };
  }

  solveTimeGearOrder(orderArray) {
    const gears = this.gameState.getObject("icar_time_gears");
    const clock = this.gameState.getObject("icar_broken_clock");

    if (gears.solved) {
      return { ok: false, code: "ALREADY_SOLVED", message: "時間齒輪陣已全速運轉，通往最後車廂的大門已敞開。" };
    }
    if (!clock.aligned) {
      this.logger.logError("TIME_GEARS_FAILED", "Broken clock not aligned to 00:00");
      return {
        ok: false,
        code: "CLOCK_NOT_ALIGNED",
        message: "時間流速仍然混亂，請先將【破碎時鐘】調整至 00:00。"
      };
    }
    if (!this.inventory.hasItem("item_chrono_gear")) {
      this.logger.logError("TIME_GEARS_FAILED", "Missing item: item_chrono_gear");
      return {
        ok: false,
        code: "MISSING_GEAR",
        message: "齒輪陣缺了一枚關鍵齒輪，請先於【列車路線圖】定位第零站並取得【時間齒輪】。"
      };
    }

    const expected = ["gear_12", "gear_24", "gear_36"];
    const valid =
      Array.isArray(orderArray) &&
      orderArray.length === 3 &&
      expected.every((g, i) => orderArray[i] === g);

    if (!valid) {
      this.logger.logError("TIME_GEARS_FAILED", `Wrong gear order: ${JSON.stringify(orderArray)}`);
      return {
        ok: false,
        code: "WRONG_GEAR_ORDER",
        message: "齒輪互相卡死！請依線索從小到大排列：【12 齒 → 24 齒 → 36 齒】。"
      };
    }

    this.inventory.useItem("item_chrono_gear", "icar_time_gears", {
      consume: true,
      requirements: "item_chrono_gear + clock 00:00 + 12->24->36"
    });
    this.gameState.updateObject("icar_time_gears", { solved: true });
    this.gameState.updateObject("icar_door_to_final", { locked: false, opened: true });
    this.gameState.unlockScene("scene_08_final");
    this._completePuzzle("puzzle_s7_gear_order", "clock 00:00 + gear 12->24->36");

    return {
      ok: true,
      message: "時間齒輪咬合轉動！時空扭曲隨之平息，通往【最後一節車廂】的宏偉黑金大門緩緩打開。"
    };
  }

  // ====== 場景 8：最後一節車廂－終點站的真相 ======

  solveFinalTimeMachine(codeInput) {
    const machine = this.gameState.getObject("fcar_time_machine");
    const core = this.gameState.getObject("fcar_memory_core");
    const file = this.gameState.getObject("fcar_identity_file");
    const code = String(codeInput || "").trim();

    if (machine.repaired) {
      return { ok: false, code: "ALREADY_REPAIRED", message: "巨型時間機械已經完成修復並穩定運轉。" };
    }
    if (!file.read) {
      this.logger.logError("TIME_MACHINE_FAILED", "Identity file not read");
      return {
        ok: false,
        code: "TRUTH_UNREAD",
        message: "啟動終極時間機械前，請先閱讀【列車長的真實身分文件】取得最後密碼。"
      };
    }
    if (!core.activated) {
      this.logger.logError("TIME_MACHINE_FAILED", "Memory core not activated");
      return {
        ok: false,
        code: "CORE_INACTIVE",
        message: "機械缺乏靈魂共鳴，請先啟動旁邊的【乘客記憶核心】匯聚所有人的記憶。"
      };
    }
    if (code !== "1113") {
      this.logger.logError("TIME_MACHINE_FAILED", `Invalid final password: ${code}`);
      return {
        ok: false,
        code: "WRONG_PASSWORD",
        message: `密碼「${code || "空白"}」無法啟動時間機械！身分文件記載那起改變命運的日期密碼為「1113」。`
      };
    }

    this.gameState.updateObject("fcar_time_machine", { repaired: true });
    this._completePuzzle("puzzle_s8_repair_machine", "core activated + file read + code 1113");

    return {
      ok: true,
      message: "巨型黃銅時間機械轟鳴運轉，無數記憶化作金色星塵照亮終點站大門！現在可以操作【終點站控制裝置】做出最終選擇。"
    };
  }

  chooseFinalEnding(endingId) {
    const consoleObj = this.gameState.getObject("fcar_terminal_console");
    const machine = this.gameState.getObject("fcar_time_machine");

    if (consoleObj.endingChosen) {
      return {
        ok: false,
        code: "ALREADY_CHOSEN",
        message: "你已經做出了最終抉擇，命運的列車正駛向所選的終點。"
      };
    }
    if (!machine.repaired) {
      this.logger.logError("ENDING_FAILED", "Time machine not repaired yet");
      return {
        ok: false,
        code: "MACHINE_NOT_REPAIRED",
        message: "中央【巨型時間機械】尚未修復，終點站控制裝置無法啟動。"
      };
    }
    if (!this.inventory.hasItem("item_final_ticket")) {
      this.logger.logError("ENDING_FAILED", "Missing item: item_final_ticket");
      return {
        ok: false,
        code: "MISSING_FINAL_TICKET",
        message: "控制裝置需要你先拾取並持有【最後一張車票】。"
      };
    }

    const validEndings = ["ending_a_dawn", "ending_b_eternal", "ending_c_last_ticket"];
    if (!validEndings.includes(endingId)) {
      return { ok: false, code: "INVALID_ENDING", message: `無效的結局選項: ${endingId}` };
    }

    this.inventory.useItem("item_final_ticket", "fcar_terminal_console", {
      consume: false,
      requirements: "machine repaired + item_final_ticket"
    });
    this.gameState.updateObject("fcar_terminal_console", { endingChosen: endingId });
    this.gameState.setEnding(endingId);
    this._completePuzzle("puzzle_s8_final_choice", `ending=${endingId}`);

    const summaryMap = {
      ending_a_dawn:
        "【結局 A｜黎明歸來】金色晨曦湧入車廂，列車緩緩停靠真正的終點站。小女孩牽起母親的手、軍人與神秘男子微笑道別，所有幽靈終於獲得圓滿解脫。",
      ending_b_eternal:
        "【結局 B｜永恆旅程】你接過列車長手中的懷錶與制服，承接這班行駛於現實與亡者之間的列車，繼續引渡迷失在午夜的旅人。",
      ending_c_last_ticket:
        "【結局 C｜最後一張車票】你看著印有自己名字的車票，終於勇敢面對 11 月 13 日的真相與過去，在清晨微光中微笑邁步離開月台。"
    };

    return {
      ok: true,
      endingId,
      message: summaryMap[endingId]
    };
  }
}
