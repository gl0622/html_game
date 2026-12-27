/**
 * 解謎系統：集中驗證前置條件、道具需求與正解，並維持冪等狀態同步
 */

import { EVENTS } from '../core/EventBus.js';
import { ITEM_COMBINATIONS } from '../data/items.js';
import { PUZZLES } from '../data/puzzles.js';
import { ENDINGS } from '../data/storyEvents.js';

export class PuzzleSystem {
  constructor(gameState, eventBus, logger, saveManager = null, audioSystem = null) {
    this.gameState = gameState;
    this.eventBus = eventBus;
    this.logger = logger;
    this.saveManager = saveManager;
    this.audioSystem = audioSystem;
  }

  /**
   * 謎題 1：修復古代指南針（需 3 件零件齊全）
   */
  solveCompassRepair() {
    const puzzleId = 'p1_compass_repair';
    const puzState = this.gameState.getPuzzleState(puzzleId);
    if (puzState?.completed) {
      return {
        ok: false,
        duplicate: true,
        reason: 'PUZZLE_ALREADY_COMPLETED',
        message: '古代指南針已經修復完成了。'
      };
    }

    const recipe = ITEM_COMBINATIONS.find((r) => r.id === puzzleId);
    const missing = recipe.ingredients.filter((id) => !this.gameState.hasItem(id));
    if (missing.length > 0) {
      const hint = recipe.missingHintMap[missing[0]] || `缺少零件：${missing.join(', ')}`;
      this.logger?.logFailure('COMPASS_REPAIR_FAILED', [
        `Missing item(s): ${missing.join(', ')}`
      ]);
      this.audioSystem?.playError();
      return {
        ok: false,
        reason: 'MISSING_INGREDIENTS',
        missing,
        message: `指南針零件尚未齊全！${hint}`
      };
    }

    const res = this.gameState.consumeItemsAndGrant(
      recipe.ingredients,
      recipe.resultItemId,
      puzzleId
    );
    if (!res.ok) {
      return res;
    }

    this.gameState.updateQuestObjective('q1_enter_lost_city', 'repair_compass', true);
    this.audioSystem?.playCombine();
    this.saveManager?.save('autosave');

    return {
      ok: true,
      resultItemId: recipe.resultItemId,
      message: recipe.successMessage
    };
  }

  /**
   * 檢查能否開啟石碑解謎介面
   */
  canOpenStelePuzzle() {
    const puzState = this.gameState.getPuzzleState('p2_stele_direction');
    if (puzState?.completed) {
      return { ok: false, reason: 'ALREADY_SOLVED' };
    }
    if (!this.gameState.hasItem('repaired_compass')) {
      this.logger?.logFailure('STELE_INTERACTION_BLOCKED', [
        'Missing item: repaired_compass'
      ]);
      return {
        ok: false,
        reason: 'MISSING_REPAIRED_COMPASS',
        message: '石碑底部的羅盤槽目前空著，需要「修復的古代指南針」才能開始校準。'
      };
    }
    return { ok: true };
  }

  /**
   * 謎題 2：校準石碑方位與三符號順序
   */
  solveStelePuzzle(direction, symbols) {
    const puzzleId = 'p2_stele_direction';
    const def = PUZZLES[puzzleId];
    const puzState = this.gameState.getPuzzleState(puzzleId);

    if (puzState?.completed) {
      return {
        ok: false,
        duplicate: true,
        reason: 'PUZZLE_ALREADY_COMPLETED',
        message: '古老石碑已經校準並啟動完成。'
      };
    }

    if (!this.gameState.hasItem('repaired_compass')) {
      this.logger?.logFailure('STELE_SOLVE_FAILED', [
        'Missing item: repaired_compass'
      ]);
      this.audioSystem?.playError();
      return {
        ok: false,
        reason: 'MISSING_REPAIRED_COMPASS',
        message: '缺少「修復的古代指南針」，無法進行方位校準！'
      };
    }

    this.gameState.incrementPuzzleAttempt(puzzleId);

    const dirMatch = direction === def.solution.direction;
    const seqMatch =
      Array.isArray(symbols) &&
      symbols.length === def.solution.symbols.length &&
      def.solution.symbols.every((s, idx) => symbols[idx] === s);

    if (!dirMatch || !seqMatch) {
      const reasons = [];
      if (!dirMatch) reasons.push('羅盤方位尚未對準日出方向');
      if (!seqMatch) reasons.push('三枚古代符號的順序與商隊日誌／石碑銘文不符');
      const detail = reasons.join('，且');
      this.logger?.logFailure('STELE_SOLVE_FAILED', [
        `Direction=${direction} (expected ${def.solution.direction})`,
        `Symbols=${JSON.stringify(symbols)}`
      ]);
      this.audioSystem?.playError();
      this.eventBus?.emit(EVENTS.PUZZLE_FAILED, { puzzleId, reason: detail });
      return {
        ok: false,
        reason: 'WRONG_SOLUTION',
        message: `石碑沒有反應：${detail}。請先回想馬車日誌與沙地腳印的提示！`
      };
    }

    // 全部條件通過 → 原子更新道具、物件、場景、記憶水晶與任務
    this.gameState.markItemUsed('repaired_compass', { consume: false });
    this.gameState.updateObjectState('ancient_stele', {
      examined: true,
      compassCalibrated: true,
      solved: true
    });
    this.gameState.updateObjectState('city_gate_exit', {
      unlocked: true
    });
    this.gameState.unlockScene('lost_city');
    this.gameState.collectItem('memory_crystal_1', null);
    this.gameState.setPuzzleStatus(puzzleId, 'completed', {
      requirements: 'repaired_compass + EAST + sun->hourglass->city'
    });
    this.gameState.updateQuestObjective('q1_enter_lost_city', 'decode_stele', true);
    this.gameState.updateQuestObjective('q1_enter_lost_city', 'unlock_city_gate', true);
    this.gameState.setStoryFlag('scene1Completed', true);

    this.audioSystem?.playPuzzleSolved();
    this.saveManager?.save('autosave');

    return {
      ok: true,
      rewardItemId: 'memory_crystal_1',
      message: '藍光指針精準指向東方日出！石碑銘文發出青金色光輝，一枚「記憶水晶 I」自碑心浮現，遠方山谷的迷霧隨之散開，通往失落沙漠城市的道路已開啟！'
    };
  }

  /**
   * 謎題 3：枯井打撈青銅齒輪
   */
  solveWellSalvage() {
    const puzzleId = 'p3_well_salvage';
    const puzState = this.gameState.getPuzzleState(puzzleId);
    if (puzState?.completed) {
      return {
        ok: false,
        duplicate: true,
        reason: 'PUZZLE_ALREADY_COMPLETED',
        message: '枯井底的噴泉青銅齒輪已經打撈上來了。'
      };
    }

    if (!this.gameState.hasItem('caravan_rope')) {
      this.logger?.logFailure('WELL_SALVAGE_FAILED', [
        'Missing item: caravan_rope'
      ]);
      this.audioSystem?.playError();
      return {
        ok: false,
        reason: 'MISSING_ITEM',
        missingItemId: 'caravan_rope',
        message: '井太深了，徒手夠不到井底那枚反光的青銅齒輪。需要一條帶鐵鉤的繩索！'
      };
    }

    this.gameState.markItemUsed('caravan_rope', { consume: false });
    const collectRes = this.gameState.collectItem('fountain_gear', 'dry_well');
    if (!collectRes.ok) {
      return collectRes;
    }

    this.gameState.updateObjectState('dry_well', {
      examined: true,
      salvaged: true,
      emptied: true
    });
    this.gameState.setPuzzleStatus(puzzleId, 'completed', {
      requirements: 'caravan_rope'
    });
    this.gameState.updateQuestObjective('q1_caravan_mystery', 'salvage_well_gear', true);

    this.audioSystem?.playPuzzleSolved();
    this.saveManager?.save('autosave');

    return {
      ok: true,
      rewardItemId: 'fountain_gear',
      message: '你拋下帶鉤的商隊麻繩，鐵鉤精準勾住井底的齒輪！成功拉起「噴泉青銅齒輪」，上頭還刻著古城廣場的徽記。'
    };
  }

  /**
   * 謎題 4：市集攤位商品密碼箱（場景 2）
   */
  solveMarketCode(sequence) {
    const puzzleId = 'p4_market_code';
    const def = PUZZLES[puzzleId];
    if (this.gameState.getPuzzleState(puzzleId)?.completed) {
      return { ok: false, duplicate: true, reason: 'PUZZLE_ALREADY_COMPLETED', message: '商人攤位密碼箱已經解鎖了。' };
    }

    this.gameState.incrementPuzzleAttempt(puzzleId);
    const match =
      Array.isArray(sequence) &&
      sequence.length === def.solution.length &&
      def.solution.every((v, idx) => sequence[idx] === v);

    if (!match) {
      this.logger?.logFailure('MARKET_CODE_FAILED', [`Sequence=${JSON.stringify(sequence)}`]);
      this.audioSystem?.playError();
      this.eventBus?.emit(EVENTS.PUZZLE_FAILED, { puzzleId, reason: '順序與市集開張習慣不符' });
      return {
        ok: false,
        reason: 'WRONG_SOLUTION',
        message: '密碼鎖卡住沒有彈開——商品排列順序不對！可以向廣場的商人哈桑打聽開市陳列歌訣。'
      };
    }

    this.gameState.updateObjectState('merchant_stall', { examined: true, solved: true });
    this.gameState.collectItem('inn_master_key', null);
    this.gameState.collectItem('memory_crystal_2', null);
    this.gameState.setPuzzleStatus(puzzleId, 'completed', { requirements: def.solution.join('->') });
    this.gameState.updateQuestObjective('q2_lost_city_secrets', 'solve_market_code', true);
    this.audioSystem?.playPuzzleSolved();
    this.saveManager?.save('autosave');

    return {
      ok: true,
      message: '青銅密碼鎖彈開！你取得「七日旅館萬能鑰匙」與閃耀琥珀金光的「記憶水晶 II（市集的誓言）」！'
    };
  }

  /**
   * 謎題 5：修復中央廣場噴泉（場景 2）
   */
  solveFountainRepair() {
    const puzzleId = 'p5_fountain_repair';
    if (this.gameState.getPuzzleState(puzzleId)?.completed) {
      return { ok: false, duplicate: true, reason: 'PUZZLE_ALREADY_COMPLETED', message: '中央廣場噴泉已經重新湧出清泉了。' };
    }

    if (!this.gameState.hasItem('fountain_gear')) {
      this.logger?.logFailure('FOUNTAIN_REPAIR_FAILED', ['Missing item: fountain_gear']);
      this.audioSystem?.playError();
      return {
        ok: false,
        reason: 'MISSING_ITEM',
        missingItemId: 'fountain_gear',
        message: '噴泉底座缺少核心咬合的「噴泉青銅齒輪」，或許就在沙漠入口那口乾枯水井底。'
      };
    }

    this.gameState.markItemUsed('fountain_gear', { consume: true });
    this.gameState.collectItem('sluice_wrench', 'plaza_fountain');
    this.gameState.updateObjectState('plaza_fountain', {
      examined: true,
      repaired: true,
      emptied: true
    });
    this.gameState.updateObjectState('exit_city_to_oasis', { unlocked: true });
    this.gameState.unlockScene('oasis');
    this.gameState.addClue('clue_fountain_calendar');
    this.gameState.setPuzzleStatus(puzzleId, 'completed', { requirements: 'fountain_gear (consumed)' });
    this.gameState.updateQuestObjective('q2_lost_city_secrets', 'repair_fountain', true);

    this.audioSystem?.playPuzzleSolved();
    this.saveManager?.save('autosave');

    return {
      ok: true,
      rewardItemId: 'sluice_wrench',
      message: '青銅齒輪完美嵌入噴泉轉軸！清澈地下水奔湧而出，池底刻文也隨之顯現，你順勢拾起「石製水閘扳手」，東側通往沙漠綠洲的道路亦開啟了！'
    };
  }

  /**
   * 謎題 6：七日石製日曆的秘密（場景 2）
   */
  solveStoneCalendar(stopDay, vanishedDay) {
    const puzzleId = 'p6_stone_calendar';
    const def = PUZZLES[puzzleId];
    if (this.gameState.getPuzzleState(puzzleId)?.completed) {
      return { ok: false, duplicate: true, reason: 'PUZZLE_ALREADY_COMPLETED', message: '七日石製日曆的祕密已經解開。' };
    }

    this.gameState.incrementPuzzleAttempt(puzzleId);
    const s = Number(stopDay);
    const v = Number(vanishedDay);
    if (s !== def.solution.stopDay || v !== def.solution.vanishedDay) {
      this.logger?.logFailure('STONE_CALENDAR_FAILED', [`stopDay=${s}, vanishedDay=${v}`]);
      this.audioSystem?.playError();
      this.eventBus?.emit(EVENTS.PUZZLE_FAILED, { puzzleId, reason: '停頓日或消失日設定不符' });
      return {
        ok: false,
        reason: 'WRONG_SOLUTION',
        message: '日曆轉盤發出沉悶的卡響——生活紀錄究竟停在第幾天、又於第幾天全員消失？請先查看噴泉刻文或向哈桑詢問。'
      };
    }

    this.gameState.updateObjectState('stone_calendar', { examined: true, solved: true });
    this.gameState.collectItem('city_emblem', null);
    this.gameState.setPuzzleStatus(puzzleId, 'completed', { requirements: 'stopDay=6, vanishedDay=7' });
    this.gameState.updateQuestObjective('q2_lost_city_secrets', 'decode_stone_calendar', true);

    this.audioSystem?.playPuzzleSolved();
    this.saveManager?.save('autosave');

    return {
      ok: true,
      rewardItemId: 'city_emblem',
      message: '第六日與第七日的刻度同時下沉！日曆中央彈出一枚鑲嵌綠松石的「失落城市徽章」。'
    };
  }

  /**
   * 謎題 7：七日旅客入住登記排序（場景 3）
   */
  solveInnRegister(assignments) {
    const puzzleId = 'p7_inn_register';
    const def = PUZZLES[puzzleId];
    if (this.gameState.getPuzzleState(puzzleId)?.completed) {
      return { ok: false, duplicate: true, reason: 'PUZZLE_ALREADY_COMPLETED', message: '前台旅客登記簿已經整理完成了。' };
    }

    this.gameState.incrementPuzzleAttempt(puzzleId);
    const sol = def.solution;
    const match =
      assignments &&
      assignments.day1 === sol.day1 &&
      assignments.day3 === sol.day3 &&
      assignments.day5 === sol.day5 &&
      assignments.day7 === sol.day7;

    if (!match) {
      this.logger?.logFailure('INN_REGISTER_FAILED', [`assignments=${JSON.stringify(assignments)}`]);
      this.audioSystem?.playError();
      this.eventBus?.emit(EVENTS.PUZZLE_FAILED, { puzzleId, reason: '房客順序與日記及行李記錄不符' });
      return {
        ok: false,
        reason: 'WRONG_SOLUTION',
        message: '核對失敗：入住日誌時間線並不連貫！先讀過左側餐廳的神秘日記與旅客行李吧。'
      };
    }

    this.gameState.updateObjectState('inn_register', { examined: true, solved: true });
    this.gameState.updateObjectState('npc_amon_echo', { revealed: true });
    this.gameState.collectItem('room4_key', null);
    this.gameState.collectItem('memory_crystal_3', null);
    this.gameState.setPuzzleStatus(puzzleId, 'completed', { requirements: 'day1->day3->day5->day7' });
    this.gameState.updateQuestObjective('q3_seven_day_inn_mystery', 'solve_inn_register', true);

    this.audioSystem?.playPuzzleSolved();
    this.saveManager?.save('autosave');

    return {
      ok: true,
      message: '真相浮現——七名旅客全都是循環中不同階段的同一批人！暗格隨之開啟，你得到「四號房黃銅鑰匙」與「記憶水晶 III」，走廊中央同時浮現一道古代王者的時間殘影！'
    };
  }

  /**
   * 謎題 8：修復牆上老掛鐘（場景 3）
   */
  solveWallClock() {
    const puzzleId = 'p8_wall_clock';
    if (this.gameState.getPuzzleState(puzzleId)?.completed) {
      return { ok: false, duplicate: true, reason: 'PUZZLE_ALREADY_COMPLETED', message: '牆上的老掛鐘已經恢復正常擺動。' };
    }

    if (!this.gameState.hasItem('inn_master_key')) {
      this.logger?.logFailure('WALL_CLOCK_FAILED', ['Missing item: inn_master_key']);
      this.audioSystem?.playError();
      return {
        ok: false,
        reason: 'MISSING_ITEM',
        missingItemId: 'inn_master_key',
        message: '老掛鐘的發條鎖孔封死了，需要從失落沙漠城市取得「七日旅館萬能鑰匙」。'
      };
    }

    this.gameState.markItemUsed('inn_master_key', { consume: false });
    this.gameState.collectItem('ancient_lamp', null);
    this.gameState.addClue('clue_clock_passage');
    this.gameState.updateObjectState('wall_clock', {
      examined: true,
      repaired: true,
      working: true
    });
    this.gameState.setPuzzleStatus(puzzleId, 'completed', { requirements: 'inn_master_key' });
    this.gameState.updateQuestObjective('q3_seven_day_inn_mystery', 'repair_wall_clock', true);

    this.audioSystem?.playPuzzleSolved();
    this.saveManager?.save('autosave');

    return {
      ok: true,
      rewardItemId: 'ancient_lamp',
      message: '萬能鑰匙旋開鐘箱！黃銅鐘擺重新左右擺動，內部彈出燃燒幽藍火焰的「幽藍古代油燈」，並刻著隱藏通道的客房暗號：1、4、7！'
    };
  }

  /**
   * 謎題 9：客房共鳴打開地下隱藏通道（場景 3）
   */
  solveHiddenPassage(selectedRooms) {
    const puzzleId = 'p9_hidden_passage';
    const def = PUZZLES[puzzleId];
    if (this.gameState.getPuzzleState(puzzleId)?.completed) {
      return { ok: false, duplicate: true, reason: 'PUZZLE_ALREADY_COMPLETED', message: '通往被埋藏地下市場的隱藏通道已經開啟。' };
    }

    if (!this.gameState.hasItem('room4_key')) {
      this.logger?.logFailure('HIDDEN_PASSAGE_FAILED', ['Missing item: room4_key']);
      this.audioSystem?.playError();
      return {
        ok: false,
        reason: 'MISSING_ITEM',
        missingItemId: 'room4_key',
        message: '需要先取得「四號房黃銅鑰匙」作為共鳴中樞，才能啟動客房機關。'
      };
    }

    this.gameState.incrementPuzzleAttempt(puzzleId);
    const normalized = Array.isArray(selectedRooms)
      ? [...new Set(selectedRooms.map(Number))].sort((a, b) => a - b)
      : [];
    const match =
      normalized.length === def.solution.length &&
      def.solution.every((room, idx) => normalized[idx] === room);

    if (!match) {
      this.logger?.logFailure('HIDDEN_PASSAGE_FAILED', [`rooms=${JSON.stringify(normalized)}`]);
      this.audioSystem?.playError();
      this.eventBus?.emit(EVENTS.PUZZLE_FAILED, { puzzleId, reason: '客房共鳴門號不正確' });
      return {
        ok: false,
        reason: 'WRONG_SOLUTION',
        message: '門鎖沒有共振反應——先修復牆上的老掛鐘，看看鐘箱內壁記下的三個共鳴房號吧！'
      };
    }

    this.gameState.markItemUsed('room4_key', { consume: false });
    this.gameState.updateObjectState('basement_secret_wall', { examined: true, opened: true });
    this.gameState.updateObjectState('exit_inn_to_underground', { unlocked: true });
    this.gameState.unlockScene('underground_market');
    this.gameState.collectItem('market_token', null);
    this.gameState.setPuzzleStatus(puzzleId, 'completed', { requirements: 'room4_key + rooms[1,4,7]' });
    this.gameState.updateQuestObjective('q3_seven_day_inn_mystery', 'open_hidden_passage', true);
    this.gameState.setStoryFlag('scenes1to3Completed', true);

    this.audioSystem?.playPuzzleSolved();
    this.saveManager?.save('autosave');

    return {
      ok: true,
      rewardItemId: 'market_token',
      message: '第 1、4、7 號房門鎖同時共鳴！走廊深處的石牆緩緩移開，露出通往地底的階梯，石台上留著一枚「地下市場通行代幣」！'
    };
  }

  /**
   * 背包組合配方 2：鍛造時間核心鑰匙（古代時間鑰匙 + 時間水晶碎片）
   */
  solveTimeCoreKeyCombine() {
    if (this.gameState.hasItem('time_core_key')) {
      return {
        ok: false,
        duplicate: true,
        reason: 'RESULT_ALREADY_COLLECTED',
        message: '你已經合成完成「時間核心鑰匙」了。'
      };
    }

    const recipe = ITEM_COMBINATIONS.find((r) => r.id === 'combine_time_core_key');
    const missing = recipe.ingredients.filter((id) => !this.gameState.hasItem(id));
    if (missing.length > 0) {
      const hint = recipe.missingHintMap[missing[0]] || `缺少材料：${missing.join(', ')}`;
      this.logger?.logFailure('TIME_CORE_KEY_COMBINE_FAILED', [`Missing: ${missing.join(', ')}`]);
      this.audioSystem?.playError();
      return { ok: false, reason: 'MISSING_INGREDIENTS', missing, message: hint };
    }

    const res = this.gameState.consumeItemsAndGrant(recipe.ingredients, recipe.resultItemId, null);
    if (!res.ok) return res;

    this.audioSystem?.playCombine();
    this.saveManager?.save('autosave');
    return {
      ok: true,
      resultItemId: recipe.resultItemId,
      message: recipe.successMessage
    };
  }

  /* ==================== 場景 4：沙漠綠洲（p10–p12） ==================== */

  solveIrrigationPipes(angles) {
    const puzzleId = 'p10_irrigation_pipes';
    const def = PUZZLES[puzzleId];
    if (this.gameState.getPuzzleState(puzzleId)?.completed) {
      return { ok: false, duplicate: true, reason: 'PUZZLE_ALREADY_COMPLETED', message: '古代灌溉系統已經恢復流暢運作。' };
    }

    this.gameState.incrementPuzzleAttempt(puzzleId);
    const match =
      Array.isArray(angles) &&
      angles.length === def.solution.length &&
      def.solution.every((deg, idx) => Number(angles[idx]) === deg);

    if (!match) {
      this.logger?.logFailure('IRRIGATION_PIPES_FAILED', [`angles=${JSON.stringify(angles)}`]);
      this.audioSystem?.playError();
      this.eventBus?.emit(EVENTS.PUZZLE_FAILED, { puzzleId, reason: '水管接駁角度不連通' });
      return {
        ok: false,
        reason: 'WRONG_SOLUTION',
        message: '水流在錯位的水管處溢散開來！請確認四段閥門轉動為 0° → 90° → 180° → 90°。'
      };
    }

    this.gameState.updateObjectState('water_wheel', { examined: true, repaired: true });
    this.gameState.collectItem('glowing_seeds', null);
    this.gameState.addClue('clue_oasis_water_origin');
    this.gameState.setPuzzleStatus(puzzleId, 'completed', { requirements: 'angles[0,90,180,90]' });
    this.gameState.updateQuestObjective('q4_oasis_water', 'repair_irrigation', true);
    this.audioSystem?.playPuzzleSolved();
    this.saveManager?.save('autosave');

    return {
      ok: true,
      rewardItemId: 'glowing_seeds',
      message: '四段灌溉石槽貫通！木製水車轟然轉動，水波居然逆時光倒流，同時你從輪軸盒取出「發光綠洲種子」！'
    };
  }

  solveGlowingSeeds(sequence) {
    const puzzleId = 'p11_glowing_seeds';
    const def = PUZZLES[puzzleId];
    if (this.gameState.getPuzzleState(puzzleId)?.completed) {
      return { ok: false, duplicate: true, reason: 'PUZZLE_ALREADY_COMPLETED', message: '發光植物已經完成綻放並凝結出結晶。' };
    }

    if (!this.gameState.hasItem('glowing_seeds')) {
      this.logger?.logFailure('GLOWING_SEEDS_FAILED', ['Missing item: glowing_seeds']);
      this.audioSystem?.playError();
      return { ok: false, reason: 'MISSING_ITEM', missingItemId: 'glowing_seeds', message: '缺少「發光綠洲種子」，請先修復木製水車。' };
    }

    this.gameState.incrementPuzzleAttempt(puzzleId);
    const match =
      Array.isArray(sequence) &&
      sequence.length === def.solution.length &&
      def.solution.every((s, idx) => sequence[idx] === s);

    if (!match) {
      this.logger?.logFailure('GLOWING_SEEDS_FAILED', [`seq=${JSON.stringify(sequence)}`]);
      this.audioSystem?.playError();
      this.eventBus?.emit(EVENTS.PUZZLE_FAILED, { puzzleId, reason: '生長階段排列不正確' });
      return {
        ok: false,
        reason: 'WRONG_SOLUTION',
        message: '植物沒有產生共鳴！請依據石拱橋刻文「初生嫩芽 → 舒展葉脈 → 螢光綻放 → 凝結水光晶」排列。'
      };
    }

    this.gameState.markItemUsed('glowing_seeds', { consume: true });
    this.gameState.collectItem('aqua_crystal', null);
    this.gameState.updateObjectState('glowing_plants', { examined: true, bloomed: true });
    this.gameState.setPuzzleStatus(puzzleId, 'completed', { requirements: 'glowing_seeds (consumed) + growth cycle' });
    this.gameState.updateQuestObjective('q4_oasis_water', 'grow_aqua_crystal', true);
    this.audioSystem?.playPuzzleSolved();
    this.saveManager?.save('autosave');

    return {
      ok: true,
      rewardItemId: 'aqua_crystal',
      message: '發光綠洲種子瞬間跨越時間演化週期綻放，在葉心凝結出一枚晶瑩剔透的「水光結晶」！'
    };
  }

  solveSluiceGate(levels) {
    const puzzleId = 'p12_sluice_gate';
    const def = PUZZLES[puzzleId];
    if (this.gameState.getPuzzleState(puzzleId)?.completed) {
      return { ok: false, duplicate: true, reason: 'PUZZLE_ALREADY_COMPLETED', message: '石製水閘水位已經平衡開啟。' };
    }

    if (!this.gameState.hasItem('sluice_wrench')) {
      this.logger?.logFailure('SLUICE_GATE_FAILED', ['Missing item: sluice_wrench']);
      this.audioSystem?.playError();
      return { ok: false, reason: 'MISSING_ITEM', missingItemId: 'sluice_wrench', message: '石閘閥門太過沉重，需要從古城廣場噴泉取得的「石製水閘扳手」。' };
    }

    this.gameState.incrementPuzzleAttempt(puzzleId);
    const ok =
      levels &&
      Number(levels.left) === def.solution.left &&
      Number(levels.center) === def.solution.center &&
      Number(levels.right) === def.solution.right;

    if (!ok) {
      this.logger?.logFailure('SLUICE_GATE_FAILED', [`levels=${JSON.stringify(levels)}`]);
      this.audioSystem?.playError();
      this.eventBus?.emit(EVENTS.PUZZLE_FAILED, { puzzleId, reason: '三道閘門水位未平衡' });
      return {
        ok: false,
        reason: 'WRONG_SOLUTION',
        message: '水位沒有如預期下降！請回想石拱橋石刻的平衡水位「左 2 · 中 3 · 右 1」。'
      };
    }

    this.gameState.markItemUsed('sluice_wrench', { consume: false });
    this.gameState.updateObjectState('sluice_gate', { examined: true, opened: true });
    this.gameState.updateObjectState('exit_oasis_to_pyramid', { unlocked: true });
    this.gameState.unlockScene('pyramid');
    this.gameState.collectItem('sun_lens', null);
    this.gameState.setPuzzleStatus(puzzleId, 'completed', { requirements: 'sluice_wrench + 2-3-1' });
    this.gameState.updateQuestObjective('q4_oasis_water', 'open_oasis_sluice', true);
    this.audioSystem?.playPuzzleSolved();
    this.saveManager?.save('autosave');

    return {
      ok: true,
      rewardItemId: 'sun_lens',
      message: '三道水閘齊聲落位！池水迅速退去並露出橋下通往「沙漠金字塔」的水下古道石門，你在閘口托盤取走了閃耀金光的「太陽聚光透鏡」！'
    };
  }

  /* ==================== 場景 5：被埋藏的地下市場（p13–p15） ==================== */

  solveAncientScale(weights) {
    const puzzleId = 'p13_ancient_scale';
    const def = PUZZLES[puzzleId];
    if (this.gameState.getPuzzleState(puzzleId)?.completed) {
      return { ok: false, duplicate: true, reason: 'PUZZLE_ALREADY_COMPLETED', message: '古代天秤已經達成平衡。' };
    }

    this.gameState.incrementPuzzleAttempt(puzzleId);
    const chosen = Array.isArray(weights) ? [...new Set(weights.map(Number))].sort((a, b) => a - b) : [];
    const sum = chosen.reduce((acc, w) => acc + w, 0);
    const exactMatch =
      chosen.length === def.requiredCount &&
      sum === def.targetWeight &&
      def.solution.every((v, idx) => chosen[idx] === v);

    if (!exactMatch) {
      this.logger?.logFailure('ANCIENT_SCALE_FAILED', [`weights=${JSON.stringify(chosen)}, sum=${sum}`]);
      this.audioSystem?.playError();
      this.eventBus?.emit(EVENTS.PUZZLE_FAILED, { puzzleId, reason: '砝碼枚數或總重未達成十三兩平衡' });
      return {
        ok: false,
        reason: 'WRONG_SOLUTION',
        message: `天秤無法平衡（目前 ${chosen.length} 枚共 ${sum} 兩）。帳冊提示須選剛好 3 枚加總為 13 兩（2、4、7）。`
      };
    }

    this.gameState.updateObjectState('ancient_scale', { examined: true, balanced: true });
    this.gameState.collectItem('time_crystal_shard', null);
    this.gameState.setPuzzleStatus(puzzleId, 'completed', { requirements: 'weights[2,4,7]=13' });
    this.gameState.updateQuestObjective('q5_underground_market', 'balance_scale', true);
    this.audioSystem?.playPuzzleSolved();
    this.saveManager?.save('autosave');

    return {
      ok: true,
      rewardItemId: 'time_crystal_shard',
      message: '黃金雙盤精準停在水平線上！天秤底座暗格彈開，露出一枚散發電紫光芒的「時間水晶碎片」！'
    };
  }

  solveTradeCipher(code) {
    const puzzleId = 'p14_trade_cipher';
    const def = PUZZLES[puzzleId];
    if (this.gameState.getPuzzleState(puzzleId)?.completed) {
      return { ok: false, duplicate: true, reason: 'PUZZLE_ALREADY_COMPLETED', message: '記憶交易密碼保險櫃已經解鎖開啟。' };
    }

    this.gameState.incrementPuzzleAttempt(puzzleId);
    if (String(code || '').trim() !== def.solution) {
      this.logger?.logFailure('TRADE_CIPHER_FAILED', [`code=${code}`]);
      this.audioSystem?.playError();
      this.eventBus?.emit(EVENTS.PUZZLE_FAILED, { puzzleId, reason: '四位交易密碼不符' });
      return {
        ok: false,
        reason: 'WRONG_SOLUTION',
        message: '密碼轉輪沒有彈開！請仔細對照帳冊中的四個循環交易序號：1、6、7、3。'
      };
    }

    this.gameState.updateObjectState('trade_ledger_stall', { examined: true, ledgerRead: true, solved: true });
    this.gameState.collectItem('memory_crystal_5', null);
    this.gameState.collectItem('torn_map', null);
    this.gameState.setPuzzleStatus(puzzleId, 'completed', { requirements: 'code=1673' });
    this.gameState.updateQuestObjective('q5_underground_market', 'crack_trade_cipher', true);
    this.audioSystem?.playPuzzleSolved();
    this.saveManager?.save('autosave');

    return {
      ok: true,
      message: '密碼「1673」正確！保險櫃門彈開，裡面藏著紫羅蘭色的「記憶水晶 V（記憶交易）」以及一卷神秘的「破損的星象地圖」！'
    };
  }

  solveGoldenStatues(order) {
    const puzzleId = 'p15_golden_statues';
    const def = PUZZLES[puzzleId];
    if (this.gameState.getPuzzleState(puzzleId)?.completed) {
      return { ok: false, duplicate: true, reason: 'PUZZLE_ALREADY_COMPLETED', message: '黃金雕像神秘祭壇已經喚醒完畢。' };
    }

    if (!this.gameState.hasItem('market_token')) {
      this.logger?.logFailure('GOLDEN_STATUES_FAILED', ['Missing item: market_token']);
      this.audioSystem?.playError();
      return { ok: false, reason: 'MISSING_ITEM', missingItemId: 'market_token', message: '祭壇中央的代幣凹槽空著，需要先從七日旅館取得「地下市場通行代幣」。' };
    }

    this.gameState.incrementPuzzleAttempt(puzzleId);
    const match =
      Array.isArray(order) &&
      order.length === def.solution.length &&
      def.solution.every((v, idx) => order[idx] === v);

    if (!match) {
      this.logger?.logFailure('GOLDEN_STATUES_FAILED', [`order=${JSON.stringify(order)}`]);
      this.audioSystem?.playError();
      this.eventBus?.emit(EVENTS.PUZZLE_FAILED, { puzzleId, reason: '神獸雕像朝拜順序不正確' });
      return {
        ok: false,
        reason: 'WRONG_SOLUTION',
        message: '黃金祭壇微微震動後恢復沉寂！請向地下市場的哈桑確認順序：貓頭鷹 → 獵鷹 → 胡狼。'
      };
    }

    this.gameState.markItemUsed('market_token', { consume: false });
    this.gameState.updateObjectState('golden_altar', { examined: true, solved: true });
    this.gameState.updateObjectState('exit_market_to_library', { unlocked: true });
    this.gameState.unlockScene('ancient_library');
    this.gameState.collectItem('library_seal', null);
    this.gameState.setPuzzleStatus(puzzleId, 'completed', { requirements: 'market_token + owl->falcon->jackal' });
    this.gameState.updateQuestObjective('q5_underground_market', 'awaken_golden_altar', true);
    this.audioSystem?.playPuzzleSolved();
    this.saveManager?.save('autosave');

    return {
      ok: true,
      rewardItemId: 'library_seal',
      message: '祭壇金光大作！你取得玉青色的「圖書館青銅印章」，右側通往「失落的地下圖書館」的深邃洞窟拱門封印應聲解除！'
    };
  }

  /* ==================== 場景 6：沙漠金字塔（p16–p18） ==================== */

  solveSunDiscLight(leftAngle, rightAngle) {
    const puzzleId = 'p16_sun_disc_light';
    const def = PUZZLES[puzzleId];
    if (this.gameState.getPuzzleState(puzzleId)?.completed) {
      return { ok: false, duplicate: true, reason: 'PUZZLE_ALREADY_COMPLETED', message: '石製太陽盤聚光折射機關已完成啟動。' };
    }

    if (!this.gameState.hasItem('sun_lens')) {
      this.logger?.logFailure('SUN_DISC_FAILED', ['Missing item: sun_lens']);
      this.audioSystem?.playError();
      return { ok: false, reason: 'MISSING_ITEM', missingItemId: 'sun_lens', message: '太陽盤中心缺少匯聚日光用的「太陽聚光透鏡」。' };
    }

    this.gameState.incrementPuzzleAttempt(puzzleId);
    const ok = Number(leftAngle) === def.solution.leftAngle && Number(rightAngle) === def.solution.rightAngle;
    if (!ok) {
      this.logger?.logFailure('SUN_DISC_FAILED', [`left=${leftAngle}, right=${rightAngle}`]);
      this.audioSystem?.playError();
      this.eventBus?.emit(EVENTS.PUZZLE_FAILED, { puzzleId, reason: '左右鏡面反射角度不對' });
      return {
        ok: false,
        reason: 'WRONG_SOLUTION',
        message: '金色光束打偏在石柱上！請查閱金字塔壁畫線索：左反射鏡 45°、右反射鏡 135°。'
      };
    }

    this.gameState.markItemUsed('sun_lens', { consume: false });
    this.gameState.updateObjectState('sun_disc_altar', { examined: true, solved: true });
    this.gameState.collectItem('scarab_key', null);
    this.gameState.addClue('clue_pyramid_pillars');
    this.gameState.setPuzzleStatus(puzzleId, 'completed', { requirements: 'sun_lens + 45/135 deg' });
    this.gameState.updateQuestObjective('q6_pyramid_machine', 'calibrate_sun_disc', true);
    this.audioSystem?.playPuzzleSolved();
    this.saveManager?.save('autosave');

    return {
      ok: true,
      rewardItemId: 'scarab_key',
      message: '光柱同時貫通左右太陽鏡！祭壇升起閃耀藍寶石光輝的「聖甲蟲金鑰」，盤面並刻顯旋轉石柱順序：太陽 → 天秤 → 沙漏！'
    };
  }

  solveRotatingPillars(symbols) {
    const puzzleId = 'p17_rotating_pillars';
    const def = PUZZLES[puzzleId];
    if (this.gameState.getPuzzleState(puzzleId)?.completed) {
      return { ok: false, duplicate: true, reason: 'PUZZLE_ALREADY_COMPLETED', message: '旋轉象形石柱已經全部對齊。' };
    }

    this.gameState.incrementPuzzleAttempt(puzzleId);
    const match =
      Array.isArray(symbols) &&
      symbols.length === def.solution.length &&
      def.solution.every((v, idx) => symbols[idx] === v);

    if (!match) {
      this.logger?.logFailure('ROTATING_PILLARS_FAILED', [`symbols=${JSON.stringify(symbols)}`]);
      this.audioSystem?.playError();
      this.eventBus?.emit(EVENTS.PUZZLE_FAILED, { puzzleId, reason: '石柱符號排序不對' });
      return {
        ok: false,
        reason: 'WRONG_SOLUTION',
        message: '石柱齒輪卡住無法下沉！太陽盤金光刻文提示順序為「☀ 太陽 → ⚖ 天秤 → ⏳ 沙漏」。'
      };
    }

    this.gameState.updateObjectState('rotating_pillars', { examined: true, aligned: true });
    this.gameState.addClue('clue_four_statues');
    this.gameState.setPuzzleStatus(puzzleId, 'completed', { requirements: def.solution.join('->') });
    this.gameState.updateQuestObjective('q6_pyramid_machine', 'align_pillars', true);
    this.audioSystem?.playPuzzleSolved();
    this.saveManager?.save('autosave');

    return {
      ok: true,
      message: '轟隆一聲，三根巨型象形石柱齊齊鎖入槽位！四座動物雕像基座的機械安全鎖已經解除。'
    };
  }

  solveAnimalStatues(order) {
    const puzzleId = 'p18_animal_statues';
    const def = PUZZLES[puzzleId];
    if (this.gameState.getPuzzleState(puzzleId)?.completed) {
      return { ok: false, duplicate: true, reason: 'PUZZLE_ALREADY_COMPLETED', message: '四座動物雕像機關已經完成喚醒。' };
    }

    if (!this.gameState.getPuzzleState('p17_rotating_pillars')?.completed) {
      this.logger?.logFailure('ANIMAL_STATUES_FAILED', ['Prerequisite puzzle p17_rotating_pillars not completed']);
      this.audioSystem?.playError();
      return { ok: false, reason: 'PREREQUISITE_NOT_MET', message: '雕像基座仍被暗鎖固定著，請先解開左方的「旋轉象形石柱」！' };
    }

    if (!this.gameState.hasItem('scarab_key')) {
      this.logger?.logFailure('ANIMAL_STATUES_FAILED', ['Missing item: scarab_key']);
      this.audioSystem?.playError();
      return { ok: false, reason: 'MISSING_ITEM', missingItemId: 'scarab_key', message: '缺少啟動雕像基座所需的「聖甲蟲金鑰」。' };
    }

    this.gameState.incrementPuzzleAttempt(puzzleId);
    const match =
      Array.isArray(order) &&
      order.length === def.solution.length &&
      def.solution.every((v, idx) => order[idx] === v);

    if (!match) {
      this.logger?.logFailure('ANIMAL_STATUES_FAILED', [`order=${JSON.stringify(order)}`]);
      this.audioSystem?.playError();
      this.eventBus?.emit(EVENTS.PUZZLE_FAILED, { puzzleId, reason: '四座守護獸順序不正確' });
      return {
        ok: false,
        reason: 'WRONG_SOLUTION',
        message: '守護獸底座沒有共鳴！壁畫記載的喚醒順序為「獵鷹 → 獅子 → 胡狼 → 聖甲蟲」。'
      };
    }

    this.gameState.markItemUsed('scarab_key', { consume: false });
    this.gameState.updateObjectState('animal_statues', { examined: true, solved: true });
    this.gameState.updateObjectState('exit_pyramid_to_observatory', { unlocked: true });
    this.gameState.unlockScene('observatory');
    this.gameState.collectItem('memory_crystal_6', null);
    this.gameState.setPuzzleStatus(puzzleId, 'completed', { requirements: 'p17 + scarab_key + 4 statues' });
    this.gameState.updateQuestObjective('q6_pyramid_machine', 'awaken_statues', true);
    this.audioSystem?.playPuzzleSolved();
    this.saveManager?.save('autosave');

    return {
      ok: true,
      rewardItemId: 'memory_crystal_6',
      message: '四座動物雕像同時雙目發光！深緋色的「記憶水晶 VI（時間實驗）」自中心降下，正後方通往失落天文台的聖殿密門隨之敞開！'
    };
  }

  /* ==================== 場景 7：失落的地下圖書館（p19–p21） ==================== */

  solveSevenDiaries(order) {
    const puzzleId = 'p19_seven_diaries';
    const def = PUZZLES[puzzleId];
    if (this.gameState.getPuzzleState(puzzleId)?.completed) {
      return { ok: false, duplicate: true, reason: 'PUZZLE_ALREADY_COMPLETED', message: '七本古代日記已經按時間順序整理完畢。' };
    }

    this.gameState.incrementPuzzleAttempt(puzzleId);
    const match =
      Array.isArray(order) &&
      order.length === def.solution.length &&
      def.solution.every((v, idx) => order[idx] === v);

    if (!match) {
      this.logger?.logFailure('SEVEN_DIARIES_FAILED', [`order=${JSON.stringify(order)}`]);
      this.audioSystem?.playError();
      this.eventBus?.emit(EVENTS.PUZZLE_FAILED, { puzzleId, reason: '日記時間線前後倒置' });
      return {
        ok: false,
        reason: 'WRONG_SOLUTION',
        message: '書架鎖扣沒有開啟！請依第 1 日初建 → 第 3 日裂痕 → 第 6 日封存 → 第 7 日成功逃離順序排列。'
      };
    }

    this.gameState.updateObjectState('seven_diaries_shelf', { examined: true, solved: true });
    this.gameState.collectItem('astrolabe_needle', null);
    this.gameState.setPuzzleStatus(puzzleId, 'completed', { requirements: def.solution.join('->') });
    this.gameState.updateQuestObjective('q7_library_truth', 'sort_seven_diaries', true);
    this.audioSystem?.playPuzzleSolved();
    this.saveManager?.save('autosave');

    return {
      ok: true,
      rewardItemId: 'astrolabe_needle',
      message: '七本日記書脊連成完整圖紋！書架底座暗格滑出，裡面躺著打造精緻的「星盤黃銅指針」！'
    };
  }

  solveStarMapCoords(constellation, degree) {
    const puzzleId = 'p20_star_map_coords';
    const def = PUZZLES[puzzleId];
    if (this.gameState.getPuzzleState(puzzleId)?.completed) {
      return { ok: false, duplicate: true, reason: 'PUZZLE_ALREADY_COMPLETED', message: '星象圖上的秘密座標已經完成登錄。' };
    }

    const missing = def.requiredItems.filter((id) => !this.gameState.hasItem(id));
    if (missing.length > 0) {
      this.logger?.logFailure('STAR_MAP_FAILED', [`Missing item(s): ${missing.join(', ')}`]);
      this.audioSystem?.playError();
      return {
        ok: false,
        reason: 'MISSING_ITEMS',
        missing,
        message: '無法辨識破損星象圖上的隱形刻字！需同時持有「破損的星象地圖」與「幽藍古代油燈」。'
      };
    }

    this.gameState.incrementPuzzleAttempt(puzzleId);
    const ok = constellation === def.solution.constellation && Number(degree) === def.solution.degree;
    if (!ok) {
      this.logger?.logFailure('STAR_MAP_FAILED', [`constellation=${constellation}, degree=${degree}`]);
      this.audioSystem?.playError();
      this.eventBus?.emit(EVENTS.PUZZLE_FAILED, { puzzleId, reason: '星象星座或方位角度不符' });
      return {
        ok: false,
        reason: 'WRONG_SOLUTION',
        message: '顯影出的星軌出現偏差！油燈照出的正確標記為「沙漏星象 (HOURGLASS)」與刻度「77°」。'
      };
    }

    this.gameState.markItemUsed('torn_map', { consume: false });
    this.gameState.markItemUsed('ancient_lamp', { consume: false });
    this.gameState.updateObjectState('secret_archive_desk', { examined: true, solved: true });
    this.gameState.addClue('clue_seventh_star_coords');
    this.gameState.unlockScene('observatory');
    this.gameState.setPuzzleStatus(puzzleId, 'completed', { requirements: 'torn_map + ancient_lamp + HOURGLASS 77' });
    this.gameState.updateQuestObjective('q7_library_truth', 'reveal_star_coords', true);
    this.audioSystem?.playPuzzleSolved();
    this.saveManager?.save('autosave');

    return {
      ok: true,
      message: '幽藍冷焰完美照出第七天特殊星象：「沙漏星象 77°」！失落天文台的觀測方位已被寫入探險日誌！'
    };
  }

  solveHistoryScrolls(order) {
    const puzzleId = 'p21_history_scrolls';
    const def = PUZZLES[puzzleId];
    if (this.gameState.getPuzzleState(puzzleId)?.completed) {
      return { ok: false, duplicate: true, reason: 'PUZZLE_ALREADY_COMPLETED', message: '發光歷史符文牆已經完成重組。' };
    }

    if (!this.gameState.hasItem('library_seal')) {
      this.logger?.logFailure('HISTORY_SCROLLS_FAILED', ['Missing item: library_seal']);
      this.audioSystem?.playError();
      return {
        ok: false,
        reason: 'MISSING_ITEM',
        missingItemId: 'library_seal',
        message: '符文牆中央印槽是空的，需要先取得「圖書館青銅印章」。'
      };
    }

    this.gameState.incrementPuzzleAttempt(puzzleId);
    const match =
      Array.isArray(order) &&
      order.length === def.solution.length &&
      def.solution.every((v, idx) => order[idx] === v);

    if (!match) {
      this.logger?.logFailure('HISTORY_SCROLLS_FAILED', [`order=${JSON.stringify(order)}`]);
      this.audioSystem?.playError();
      this.eventBus?.emit(EVENTS.PUZZLE_FAILED, { puzzleId, reason: '文明編年史順序不正確' });
      return {
        ok: false,
        reason: 'WRONG_SOLUTION',
        message: '符文閃爍紅光退回原位！請依米拉所述順序：黃金王朝 → 災變預警 → 七日封印 → 首次逃離。'
      };
    }

    this.gameState.markItemUsed('library_seal', { consume: false });
    this.gameState.updateObjectState('glowing_rune_wall', { examined: true, solved: true });
    this.gameState.updateObjectState('exit_library_to_observatory', { unlocked: true });
    this.gameState.unlockScene('observatory');
    this.gameState.collectItem('ancient_time_key', null);
    this.gameState.setPuzzleStatus(puzzleId, 'completed', { requirements: 'library_seal + 4 eras' });
    this.gameState.updateQuestObjective('q7_library_truth', 'rebuild_history_wall', true);
    this.gameState.setStoryFlag('scenes4to7Completed', true);
    this.audioSystem?.playPuzzleSolved();
    this.saveManager?.save('autosave');

    return {
      ok: true,
      rewardItemId: 'ancient_time_key',
      message: '青銅印章烙下光紋，整面符文牆連成完整歷史！你取得「古代時間鑰匙」（可與時間水晶碎片組合！），中央星象秘密拱門隨之開啟！'
    };
  }

  /**
   * 背包組合配方 3：合成記憶水晶 IV（水光結晶 + 第七星辰水晶）
   */
  solveMemoryCrystal4Combine() {
    if (this.gameState.hasItem('memory_crystal_4')) {
      return {
        ok: false,
        duplicate: true,
        reason: 'RESULT_ALREADY_COLLECTED',
        message: '你已經融合完成「記憶水晶 IV（逆流之泉）」了。'
      };
    }

    const recipe = ITEM_COMBINATIONS.find((r) => r.id === 'combine_memory_crystal_4');
    const missing = recipe.ingredients.filter((id) => !this.gameState.hasItem(id));
    if (missing.length > 0) {
      const hint = recipe.missingHintMap[missing[0]] || `缺少材料：${missing.join(', ')}`;
      this.logger?.logFailure('MEMORY_CRYSTAL_4_COMBINE_FAILED', [`Missing: ${missing.join(', ')}`]);
      this.audioSystem?.playError();
      return { ok: false, reason: 'MISSING_INGREDIENTS', missing, message: hint };
    }

    const res = this.gameState.consumeItemsAndGrant(recipe.ingredients, recipe.resultItemId, null);
    if (!res.ok) return res;

    this.audioSystem?.playCombine();
    this.saveManager?.save('autosave');
    return {
      ok: true,
      resultItemId: recipe.resultItemId,
      message: recipe.successMessage
    };
  }

  /* ==================== 場景 8：沙漠中的失落天文台（p22–p24） ==================== */

  solveSevenStarCrystals(order) {
    const puzzleId = 'p22_seven_star_crystals';
    const def = PUZZLES[puzzleId];
    if (this.gameState.getPuzzleState(puzzleId)?.completed) {
      return { ok: false, duplicate: true, reason: 'PUZZLE_ALREADY_COMPLETED', message: '七星水晶星盤已經完成排列。' };
    }

    if (!this.gameState.hasItem('astrolabe_needle')) {
      this.logger?.logFailure('ASTROLABE_FAILED', ['Missing item: astrolabe_needle']);
      this.audioSystem?.playError();
      return { ok: false, reason: 'MISSING_ITEM', missingItemId: 'astrolabe_needle', message: '星盤中央指針槽空著，需要從地下圖書館取回「星盤黃銅指針」。' };
    }

    this.gameState.incrementPuzzleAttempt(puzzleId);
    const match =
      Array.isArray(order) &&
      order.length === def.solution.length &&
      def.solution.every((v, idx) => order[idx] === v);

    if (!match) {
      this.logger?.logFailure('ASTROLABE_FAILED', [`order=${JSON.stringify(order)}`]);
      this.audioSystem?.playError();
      this.eventBus?.emit(EVENTS.PUZZLE_FAILED, { puzzleId, reason: '星座排列順序不對' });
      return {
        ok: false,
        reason: 'WRONG_SOLUTION',
        message: '星盤指針發出異響停止轉動！請依演化順序「天極北星 → 太陽王冠 → 沙漏星心 → 第七黎明」排列。'
      };
    }

    this.gameState.markItemUsed('astrolabe_needle', { consume: false });
    this.gameState.updateObjectState('star_astrolabe', { examined: true, solved: true });
    this.gameState.collectItem('star_crystal', null);
    this.gameState.addClue('clue_celestial_alignment');
    this.gameState.setPuzzleStatus(puzzleId, 'completed', { requirements: 'astrolabe_needle + 4 stars' });
    this.gameState.updateQuestObjective('q8_observatory_stars', 'align_star_astrolabe', true);
    this.audioSystem?.playPuzzleSolved();
    this.saveManager?.save('autosave');

    return {
      ok: true,
      rewardItemId: 'star_crystal',
      message: '渾天儀七星同時亮起！獲得「第七星辰水晶」（快在背包將它與水光結晶合成記憶水晶 IV！），底座同時刻出日晷與月相時刻！'
    };
  }

  solveSundialMoon(timeOfDay, moonPhase) {
    const puzzleId = 'p23_sundial_moon';
    const def = PUZZLES[puzzleId];
    if (this.gameState.getPuzzleState(puzzleId)?.completed) {
      return { ok: false, duplicate: true, reason: 'PUZZLE_ALREADY_COMPLETED', message: '日晷與月相機關已經完成校準。' };
    }

    this.gameState.incrementPuzzleAttempt(puzzleId);
    const ok = timeOfDay === def.solution.timeOfDay && moonPhase === def.solution.moonPhase;
    if (!ok) {
      this.logger?.logFailure('SUNDIAL_MOON_FAILED', [`time=${timeOfDay}, moon=${moonPhase}`]);
      this.audioSystem?.playError();
      this.eventBus?.emit(EVENTS.PUZZLE_FAILED, { puzzleId, reason: '日晷時刻或月相不對' });
      return {
        ok: false,
        reason: 'WRONG_SOLUTION',
        message: '日晷刻度毫無動靜！請檢視七星水晶星盤揭示的時刻：「拂曉黎明 (DAWN)」與「日蝕暗月 (ECLIPSE)」。'
      };
    }

    this.gameState.updateObjectState('sundial_moon_dial', { examined: true, solved: true });
    this.gameState.addClue('clue_telescope_target');
    this.gameState.setPuzzleStatus(puzzleId, 'completed', { requirements: 'DAWN + ECLIPSE' });
    this.gameState.updateQuestObjective('q8_observatory_stars', 'calibrate_sundial_moon', true);
    this.audioSystem?.playPuzzleSolved();
    this.saveManager?.save('autosave');

    return {
      ok: true,
      message: '黎明與日蝕輪盤精準吻合！右側「巨型古銅天文望遠鏡」的制動鎖隨之打開！'
    };
  }

  solveSeventhDayStar(degree, starId) {
    const puzzleId = 'p24_seventh_day_star';
    const def = PUZZLES[puzzleId];
    if (this.gameState.getPuzzleState(puzzleId)?.completed) {
      return { ok: false, duplicate: true, reason: 'PUZZLE_ALREADY_COMPLETED', message: '望遠鏡已經鎖定第七日特殊星象。' };
    }

    if (!this.gameState.getPuzzleState('p23_sundial_moon')?.completed) {
      this.logger?.logFailure('TELESCOPE_FAILED', ['Prerequisite puzzle p23_sundial_moon not completed']);
      this.audioSystem?.playError();
      return { ok: false, reason: 'PREREQUISITE_NOT_MET', message: '巨型望遠鏡齒輪仍被鎖定，請先調整左側的「古代日晷與月相機關」。' };
    }

    this.gameState.incrementPuzzleAttempt(puzzleId);
    const ok = Number(degree) === def.solution.degree && starId === def.solution.starId;
    if (!ok) {
      this.logger?.logFailure('TELESCOPE_FAILED', [`degree=${degree}, starId=${starId}`]);
      this.audioSystem?.playError();
      this.eventBus?.emit(EVENTS.PUZZLE_FAILED, { puzzleId, reason: '望遠鏡仰角或鎖定星象不符' });
      return {
        ok: false,
        reason: 'WRONG_SOLUTION',
        message: '夜空中沒有浮現異常星軌！目標為「77°」與「第七日奇點：沙漏主星」。'
      };
    }

    this.gameState.updateObjectState('giant_telescope', { examined: true, solved: true });
    this.gameState.updateObjectState('exit_observatory_to_temple', { unlocked: true });
    this.gameState.unlockScene('time_temple');
    this.gameState.setPuzzleStatus(puzzleId, 'completed', { requirements: 'p23 + 77 deg + SEVENTH_STAR' });
    this.gameState.updateQuestObjective('q8_observatory_stars', 'observe_seventh_star', true);
    this.audioSystem?.playPuzzleSolved();
    this.saveManager?.save('autosave');

    return {
      ok: true,
      message: '望遠鏡鏡筒對準 77° 沙漏奇點！星河光柱投射至右後方階梯拱門，通往「時間核心神殿」的通路徹底開啟！'
    };
  }

  /* ==================== 場景 9：時間核心神殿（p25–p27） ==================== */

  solveSevenDayRing(ringCount, direction) {
    const puzzleId = 'p25_seven_day_ring';
    const def = PUZZLES[puzzleId];
    if (this.gameState.getPuzzleState(puzzleId)?.completed) {
      return { ok: false, duplicate: true, reason: 'PUZZLE_ALREADY_COMPLETED', message: '七日機械環已經處於運轉狀態。' };
    }

    if (!this.gameState.hasItem('time_core_key')) {
      this.logger?.logFailure('SEVEN_DAY_RING_FAILED', ['Missing item: time_core_key']);
      this.audioSystem?.playError();
      return {
        ok: false,
        reason: 'MISSING_ITEM',
        missingItemId: 'time_core_key',
        message: '中央祭壇需要「時間核心鑰匙」（請先在背包將古代時間鑰匙與時間水晶碎片合成）才能開啟控制台！'
      };
    }

    this.gameState.incrementPuzzleAttempt(puzzleId);
    const ok = Number(ringCount) === def.solution.ringCount && direction === def.solution.direction;
    if (!ok) {
      this.logger?.logFailure('SEVEN_DAY_RING_FAILED', [`ringCount=${ringCount}, direction=${direction}`]);
      this.audioSystem?.playError();
      this.eventBus?.emit(EVENTS.PUZZLE_FAILED, { puzzleId, reason: '機械環數或轉向設定錯誤' });
      return {
        ok: false,
        reason: 'WRONG_SOLUTION',
        message: '控制台發出嗡鳴警報！須調整為「7 重圓環」並設定為「正向恢復 (FORWARD)」。'
      };
    }

    this.gameState.markItemUsed('time_core_key', { consume: false });
    this.gameState.updateObjectState('seven_day_ring', { examined: true, solved: true });
    this.gameState.setPuzzleStatus(puzzleId, 'completed', { requirements: 'time_core_key + 7 FORWARD' });
    this.gameState.updateQuestObjective('q9_time_temple_core', 'activate_seven_day_ring', true);
    this.audioSystem?.playPuzzleSolved();
    this.saveManager?.save('autosave');

    return {
      ok: true,
      message: '七重青銅機械環緩緩旋轉起來！神殿祭壇旁的記憶水晶共振槽與頂部巨型齒輪組同時解除封印！'
    };
  }

  solveCrystalSlots(phases) {
    const puzzleId = 'p26_crystal_slots';
    const def = PUZZLES[puzzleId];
    if (this.gameState.getPuzzleState(puzzleId)?.completed) {
      return { ok: false, duplicate: true, reason: 'PUZZLE_ALREADY_COMPLETED', message: '記憶水晶底座槽已經共振完畢。' };
    }

    if (!this.gameState.getPuzzleState('p25_seven_day_ring')?.completed) {
      this.logger?.logFailure('CRYSTAL_SLOTS_FAILED', ['Prerequisite puzzle p25_seven_day_ring not completed']);
      this.audioSystem?.playError();
      return { ok: false, reason: 'PREREQUISITE_NOT_MET', message: '請先用時間核心鑰匙啟動中央的「七日機械環」。' };
    }

    this.gameState.incrementPuzzleAttempt(puzzleId);
    const match =
      Array.isArray(phases) &&
      phases.length === def.solution.length &&
      def.solution.every((v, idx) => phases[idx] === v);

    if (!match) {
      this.logger?.logFailure('CRYSTAL_SLOTS_FAILED', [`phases=${JSON.stringify(phases)}`]);
      this.audioSystem?.playError();
      this.eventBus?.emit(EVENTS.PUZZLE_FAILED, { puzzleId, reason: '記憶槽共振階段不對' });
      return {
        ok: false,
        reason: 'WRONG_SOLUTION',
        message: '水晶光柱閃爍熄滅！請依「初起 → 輪迴 → 記憶 → 真相」順序喚醒底座。'
      };
    }

    this.gameState.updateObjectState('memory_crystal_slots', { examined: true, solved: true });
    this.gameState.collectItem('memory_crystal_7', null);
    this.gameState.setPuzzleStatus(puzzleId, 'completed', { requirements: 'p25 + 4 phases' });
    this.gameState.updateQuestObjective('q9_time_temple_core', 'resonate_crystal_slots', true);
    this.audioSystem?.playPuzzleSolved();
    this.saveManager?.save('autosave');

    return {
      ok: true,
      rewardItemId: 'memory_crystal_7',
      message: '七座水晶底座同時射出耀眼金光！最核心的「記憶水晶 VII（最後的承諾）」已飛入你的掌心！'
    };
  }

  solveTempleGears(directions) {
    const puzzleId = 'p27_temple_gears';
    const def = PUZZLES[puzzleId];
    if (this.gameState.getPuzzleState(puzzleId)?.completed) {
      return { ok: false, duplicate: true, reason: 'PUZZLE_ALREADY_COMPLETED', message: '神殿巨型齒輪已經恢復正常運轉。' };
    }

    if (!this.gameState.getPuzzleState('p25_seven_day_ring')?.completed) {
      this.logger?.logFailure('TEMPLE_GEARS_FAILED', ['Prerequisite puzzle p25_seven_day_ring not completed']);
      this.audioSystem?.playError();
      return { ok: false, reason: 'PREREQUISITE_NOT_MET', message: '神殿頂部齒輪目前被控制中樞鎖住，請先啟動「七日機械環」。' };
    }

    this.gameState.incrementPuzzleAttempt(puzzleId);
    const match =
      Array.isArray(directions) &&
      directions.length === def.solution.length &&
      def.solution.every((v, idx) => directions[idx] === v);

    if (!match) {
      this.logger?.logFailure('TEMPLE_GEARS_FAILED', [`directions=${JSON.stringify(directions)}`]);
      this.audioSystem?.playError();
      this.eventBus?.emit(EVENTS.PUZZLE_FAILED, { puzzleId, reason: '咬合齒輪旋向衝突' });
      return {
        ok: false,
        reason: 'WRONG_SOLUTION',
        message: '巨型齒輪發出劇烈摩擦聲！相鄰齒輪必須反向咬合：「順時針 (CW) → 逆時針 (CCW) → 順時針 (CW)」。'
      };
    }

    this.gameState.updateObjectState('giant_gears', { examined: true, solved: true });
    this.gameState.updateObjectState('exit_temple_to_final', { unlocked: true });
    this.gameState.unlockScene('final_day');
    this.gameState.collectItem('archeologist_diary', null);
    this.gameState.setDay(7);
    this.gameState.setPuzzleStatus(puzzleId, 'completed', { requirements: 'p25 + CW-CCW-CW' });
    this.gameState.updateQuestObjective('q9_time_temple_core', 'align_temple_gears', true);
    this.audioSystem?.playPuzzleSolved();
    this.saveManager?.save('autosave');

    return {
      ok: true,
      rewardItemId: 'archeologist_diary',
      message: '巨型齒輪轟然運轉，時間推進至第七天！一本寫著你筆跡的「亞歷克斯的考古日記」自齒輪心降下，中央「第七天」金色時空光門正式打開！'
    };
  }

  /* ==================== 場景 10：第七天與三重結局（p28） ==================== */

  canUnlockTrueEnding() {
    const raw = this.gameState.getRaw();
    const requiredMemories = [
      'memory_1',
      'memory_2',
      'memory_3',
      'memory_4',
      'memory_5',
      'memory_6',
      'memory_7'
    ];
    const missingMemories = requiredMemories.filter((m) => !raw.memories?.[m]);
    const hasDiary = this.gameState.hasItem('archeologist_diary');
    return {
      ok: missingMemories.length === 0 && hasDiary,
      missingMemories,
      hasDiary
    };
  }

  chooseFinalEnding(endingId) {
    const def = ENDINGS[endingId];
    if (!def) {
      return { ok: false, reason: 'UNKNOWN_ENDING', message: '未知的結局選擇。' };
    }

    if (endingId === 'ending_c') {
      const check = this.canUnlockTrueEnding();
      if (!check.ok) {
        const missingList = [];
        if (check.missingMemories.length > 0) missingList.push(`缺少記憶：${check.missingMemories.join(', ')}`);
        if (!check.hasDiary) missingList.push('缺少亞歷克斯的考古日記');
        this.logger?.logFailure('TRUE_ENDING_LOCKED', missingList);
        this.audioSystem?.playError();
        return {
          ok: false,
          reason: 'TRUE_ENDING_REQUIREMENTS_NOT_MET',
          missingMemories: check.missingMemories,
          hasDiary: check.hasDiary,
          message: `無法開啟真結局 C！必須集齊全部 7 塊記憶水晶與考古日記（目前${missingList.join('；')}）。`
        };
      }
    }

    this.gameState.updateObjectState('time_core_device', { examined: true, resolved: true });
    this.gameState.setStoryFlag('achievedEnding', endingId);
    const unlocked = this.gameState.getRaw().storyFlags.unlockedEndings || [];
    if (!unlocked.includes(endingId)) {
      unlocked.push(endingId);
      this.gameState.setStoryFlag('unlockedEndings', unlocked);
    }

    const p28 = this.gameState.getPuzzleState('p28_final_memory_core');
    if (!p28?.completed) {
      this.gameState.setPuzzleStatus('p28_final_memory_core', 'completed', { requirements: endingId });
    }
    this.gameState.updateQuestObjective('q10_final_seventh_day', 'resolve_time_core', true);

    this.audioSystem?.playPuzzleSolved();
    this.saveManager?.save('autosave');
    this.eventBus?.emit(EVENTS.ENDING_ACHIEVED, {
      endingId,
      ending: def,
      unlockedEndings: [...unlocked]
    });

    return {
      ok: true,
      endingId,
      ending: def
    };
  }
}
