/**
 * 狀態一致性檢查器（State Validator）
 * 嚴格對照《解謎遊戲狀態.txt》第十二節規範，主動抓出 Inventory、World Objects、Puzzles、Quests 與 Scenes 的狀態不同步。
 */

export class StateValidator {
  static validate(gameState) {
    const raw = typeof gameState.getRaw === 'function' ? gameState.getRaw() : gameState;
    const issues = [];

    // 1. 檢查每個帶 lootTaken 的場景物件是否與 Inventory 取得狀態 100% 同步
    for (const [objectId, objState] of Object.entries(raw.objects || {})) {
      if (objState.lootTaken) {
        for (const [itemId, taken] of Object.entries(objState.lootTaken)) {
          const invCollected = Boolean(raw.inventory?.[itemId]?.collected);
          if (Boolean(taken) !== invCollected) {
            issues.push({
              type: 'STATE MISMATCH',
              objectId,
              itemId,
              inventoryCollected: invCollected,
              worldObjectTaken: Boolean(taken),
              error: `道具 ${itemId} 的 Inventory.collected (${invCollected}) 與場景物件 ${objectId}.lootTaken (${Boolean(taken)}) 不一致。`
            });
          }
        }

        if ('emptied' in objState) {
          const expectedEmptied = Object.values(objState.lootTaken).every(Boolean);
          if (Boolean(objState.emptied) !== expectedEmptied) {
            issues.push({
              type: 'STATE MISMATCH',
              objectId,
              error: `物件 ${objectId}.emptied (${objState.emptied}) 與所有子道具領取結果 (${expectedEmptied}) 不符。`
            });
          }
        }
      }
    }

    // 2. 檢查 p1_compass_repair 與修復後指南針一致性
    const p1Done = Boolean(raw.puzzles?.p1_compass_repair?.completed);
    const hasRepairedCompass = Boolean(raw.inventory?.repaired_compass?.collected);
    if (p1Done !== hasRepairedCompass) {
      issues.push({
        type: 'PUZZLE STATE MISMATCH',
        puzzleId: 'p1_compass_repair',
        error: `指南針修復解謎完成狀態 (${p1Done}) 與 repaired_compass 取得狀態 (${hasRepairedCompass}) 不一致。`
      });
    }

    // 3. 檢查 p2_stele_direction 與石碑、古城入口、記憶水晶 I、場景解鎖一致性
    const p2Done = Boolean(raw.puzzles?.p2_stele_direction?.completed);
    const steleSolved = Boolean(raw.objects?.ancient_stele?.solved);
    const gateUnlocked = Boolean(raw.objects?.city_gate_exit?.unlocked);
    const lostCityUnlocked = Boolean(raw.unlockedScenes?.includes('lost_city'));
    const crystalCollected = Boolean(raw.inventory?.memory_crystal_1?.collected);

    if (!(p2Done === steleSolved && p2Done === gateUnlocked && p2Done === lostCityUnlocked && p2Done === crystalCollected)) {
      issues.push({
        type: 'PUZZLE STATE MISMATCH',
        objectId: 'ancient_stele',
        puzzleId: 'p2_stele_direction',
        error: `石碑謎題狀態不同步: p2=${p2Done}, stele.solved=${steleSolved}, exit.unlocked=${gateUnlocked}, lost_city=${lostCityUnlocked}, crystal_1=${crystalCollected}`
      });
    }

    // 4. 檢查 p3_well_salvage 與乾枯水井、噴泉齒輪一致性
    const p3Done = Boolean(raw.puzzles?.p3_well_salvage?.completed);
    const wellSalvaged = Boolean(raw.objects?.dry_well?.salvaged);
    const gearCollected = Boolean(raw.inventory?.fountain_gear?.collected);
    if (!(p3Done === wellSalvaged && p3Done === gearCollected)) {
      issues.push({
        type: 'PUZZLE STATE MISMATCH',
        objectId: 'dry_well',
        puzzleId: 'p3_well_salvage',
        error: `枯井打撈狀態不同步: p3=${p3Done}, well.salvaged=${wellSalvaged}, gear=${gearCollected}`
      });
    }

    // 4b. 場景 2：p4_market_code
    const p4Done = Boolean(raw.puzzles?.p4_market_code?.completed);
    const stallSolved = Boolean(raw.objects?.merchant_stall?.solved);
    const masterKey = Boolean(raw.inventory?.inn_master_key?.collected);
    const mc2 = Boolean(raw.inventory?.memory_crystal_2?.collected);
    if (!(p4Done === stallSolved && p4Done === masterKey && p4Done === mc2)) {
      issues.push({
        type: 'PUZZLE STATE MISMATCH',
        objectId: 'merchant_stall',
        puzzleId: 'p4_market_code',
        error: `市集密碼箱狀態不同步: p4=${p4Done}, solved=${stallSolved}, masterKey=${masterKey}, mc2=${mc2}`
      });
    }

    // 4c. 場景 2：p5_fountain_repair
    const p5Done = Boolean(raw.puzzles?.p5_fountain_repair?.completed);
    const fountainRepaired = Boolean(raw.objects?.plaza_fountain?.repaired);
    const wrenchCollected = Boolean(raw.inventory?.sluice_wrench?.collected);
    const oasisUnlocked = Boolean(raw.unlockedScenes?.includes('oasis'));
    if (!(p5Done === fountainRepaired && p5Done === wrenchCollected && p5Done === oasisUnlocked)) {
      issues.push({
        type: 'PUZZLE STATE MISMATCH',
        objectId: 'plaza_fountain',
        puzzleId: 'p5_fountain_repair',
        error: `廣場噴泉狀態不同步: p5=${p5Done}, repaired=${fountainRepaired}, wrench=${wrenchCollected}, oasis=${oasisUnlocked}`
      });
    }

    // 4d. 場景 2：p6_stone_calendar
    const p6Done = Boolean(raw.puzzles?.p6_stone_calendar?.completed);
    const calSolved = Boolean(raw.objects?.stone_calendar?.solved);
    const emblemCollected = Boolean(raw.inventory?.city_emblem?.collected);
    if (!(p6Done === calSolved && p6Done === emblemCollected)) {
      issues.push({
        type: 'PUZZLE STATE MISMATCH',
        objectId: 'stone_calendar',
        puzzleId: 'p6_stone_calendar',
        error: `七日石製日曆狀態不同步: p6=${p6Done}, solved=${calSolved}, emblem=${emblemCollected}`
      });
    }

    // 4e. 場景 3：p7_inn_register
    const p7Done = Boolean(raw.puzzles?.p7_inn_register?.completed);
    const regSolved = Boolean(raw.objects?.inn_register?.solved);
    const room4Key = Boolean(raw.inventory?.room4_key?.collected);
    const mc3 = Boolean(raw.inventory?.memory_crystal_3?.collected);
    if (!(p7Done === regSolved && p7Done === room4Key && p7Done === mc3)) {
      issues.push({
        type: 'PUZZLE STATE MISMATCH',
        objectId: 'inn_register',
        puzzleId: 'p7_inn_register',
        error: `旅客登記簿狀態不同步: p7=${p7Done}, solved=${regSolved}, room4Key=${room4Key}, mc3=${mc3}`
      });
    }

    // 4f. 場景 3：p8_wall_clock
    const p8Done = Boolean(raw.puzzles?.p8_wall_clock?.completed);
    const clockRepaired = Boolean(raw.objects?.wall_clock?.repaired);
    const lampCollected = Boolean(raw.inventory?.ancient_lamp?.collected);
    if (!(p8Done === clockRepaired && p8Done === lampCollected)) {
      issues.push({
        type: 'PUZZLE STATE MISMATCH',
        objectId: 'wall_clock',
        puzzleId: 'p8_wall_clock',
        error: `牆上老掛鐘狀態不同步: p8=${p8Done}, repaired=${clockRepaired}, lamp=${lampCollected}`
      });
    }

    // 4g. 場景 3：p9_hidden_passage
    const p9Done = Boolean(raw.puzzles?.p9_hidden_passage?.completed);
    const wallOpened = Boolean(raw.objects?.basement_secret_wall?.opened);
    const undergroundGate = Boolean(raw.objects?.exit_inn_to_underground?.unlocked);
    const marketToken = Boolean(raw.inventory?.market_token?.collected);
    const undergroundUnlocked = Boolean(raw.unlockedScenes?.includes('underground_market'));
    if (!(p9Done === wallOpened && p9Done === undergroundGate && p9Done === marketToken && p9Done === undergroundUnlocked)) {
      issues.push({
        type: 'PUZZLE STATE MISMATCH',
        objectId: 'basement_secret_wall',
        puzzleId: 'p9_hidden_passage',
        error: `客房隱藏通道狀態不同步: p9=${p9Done}, opened=${wallOpened}, exit=${undergroundGate}, token=${marketToken}, scene=${undergroundUnlocked}`
      });
    }

    // 4h–4j. 場景 4：p10–p12
    const p10Done = Boolean(raw.puzzles?.p10_irrigation_pipes?.completed);
    const wheelRepaired = Boolean(raw.objects?.water_wheel?.repaired);
    const seedsCollected = Boolean(raw.inventory?.glowing_seeds?.collected);
    if (!(p10Done === wheelRepaired && p10Done === seedsCollected)) {
      issues.push({
        type: 'PUZZLE STATE MISMATCH',
        objectId: 'water_wheel',
        puzzleId: 'p10_irrigation_pipes',
        error: `水車灌溉狀態不同步: p10=${p10Done}, wheel=${wheelRepaired}, seeds=${seedsCollected}`
      });
    }

    const p11Done = Boolean(raw.puzzles?.p11_glowing_seeds?.completed);
    const plantsBloomed = Boolean(raw.objects?.glowing_plants?.bloomed);
    const aquaCollected = Boolean(raw.inventory?.aqua_crystal?.collected);
    if (!(p11Done === plantsBloomed && p11Done === aquaCollected)) {
      issues.push({
        type: 'PUZZLE STATE MISMATCH',
        objectId: 'glowing_plants',
        puzzleId: 'p11_glowing_seeds',
        error: `發光植物狀態不同步: p11=${p11Done}, bloomed=${plantsBloomed}, aqua=${aquaCollected}`
      });
    }

    const p12Done = Boolean(raw.puzzles?.p12_sluice_gate?.completed);
    const sluiceOpened = Boolean(raw.objects?.sluice_gate?.opened);
    const pyramidGate = Boolean(raw.objects?.exit_oasis_to_pyramid?.unlocked);
    const sunLens = Boolean(raw.inventory?.sun_lens?.collected);
    const pyramidUnlocked = Boolean(raw.unlockedScenes?.includes('pyramid'));
    if (!(p12Done === sluiceOpened && p12Done === pyramidGate && p12Done === sunLens && p12Done === pyramidUnlocked)) {
      issues.push({
        type: 'PUZZLE STATE MISMATCH',
        objectId: 'sluice_gate',
        puzzleId: 'p12_sluice_gate',
        error: `綠洲石製水閘狀態不同步: p12=${p12Done}, opened=${sluiceOpened}, gate=${pyramidGate}, sunLens=${sunLens}, scene=${pyramidUnlocked}`
      });
    }

    // 4k–4m. 場景 5：p13–p15
    const p13Done = Boolean(raw.puzzles?.p13_ancient_scale?.completed);
    const scaleBalanced = Boolean(raw.objects?.ancient_scale?.balanced);
    const shardCollected = Boolean(raw.inventory?.time_crystal_shard?.collected);
    if (!(p13Done === scaleBalanced && p13Done === shardCollected)) {
      issues.push({
        type: 'PUZZLE STATE MISMATCH',
        objectId: 'ancient_scale',
        puzzleId: 'p13_ancient_scale',
        error: `古代天秤狀態不同步: p13=${p13Done}, balanced=${scaleBalanced}, shard=${shardCollected}`
      });
    }

    const p14Done = Boolean(raw.puzzles?.p14_trade_cipher?.completed);
    const ledgerSolved = Boolean(raw.objects?.trade_ledger_stall?.solved);
    const mc5 = Boolean(raw.inventory?.memory_crystal_5?.collected);
    const tornMap = Boolean(raw.inventory?.torn_map?.collected);
    if (!(p14Done === ledgerSolved && p14Done === mc5 && p14Done === tornMap)) {
      issues.push({
        type: 'PUZZLE STATE MISMATCH',
        objectId: 'trade_ledger_stall',
        puzzleId: 'p14_trade_cipher',
        error: `交易密碼櫃狀態不同步: p14=${p14Done}, solved=${ledgerSolved}, mc5=${mc5}, tornMap=${tornMap}`
      });
    }

    const p15Done = Boolean(raw.puzzles?.p15_golden_statues?.completed);
    const altarSolved = Boolean(raw.objects?.golden_altar?.solved);
    const libGate = Boolean(raw.objects?.exit_market_to_library?.unlocked);
    const libSeal = Boolean(raw.inventory?.library_seal?.collected);
    const libUnlocked = Boolean(raw.unlockedScenes?.includes('ancient_library'));
    if (!(p15Done === altarSolved && p15Done === libGate && p15Done === libSeal && p15Done === libUnlocked)) {
      issues.push({
        type: 'PUZZLE STATE MISMATCH',
        objectId: 'golden_altar',
        puzzleId: 'p15_golden_statues',
        error: `黃金雕像祭壇狀態不同步: p15=${p15Done}, solved=${altarSolved}, gate=${libGate}, seal=${libSeal}, scene=${libUnlocked}`
      });
    }

    // 4n–4p. 場景 6：p16–p18
    const p16Done = Boolean(raw.puzzles?.p16_sun_disc_light?.completed);
    const sunSolved = Boolean(raw.objects?.sun_disc_altar?.solved);
    const scarabKey = Boolean(raw.inventory?.scarab_key?.collected);
    if (!(p16Done === sunSolved && p16Done === scarabKey)) {
      issues.push({
        type: 'PUZZLE STATE MISMATCH',
        objectId: 'sun_disc_altar',
        puzzleId: 'p16_sun_disc_light',
        error: `太陽盤機關狀態不同步: p16=${p16Done}, solved=${sunSolved}, scarabKey=${scarabKey}`
      });
    }

    const p17Done = Boolean(raw.puzzles?.p17_rotating_pillars?.completed);
    const pillarsAligned = Boolean(raw.objects?.rotating_pillars?.aligned);
    if (p17Done !== pillarsAligned) {
      issues.push({
        type: 'PUZZLE STATE MISMATCH',
        objectId: 'rotating_pillars',
        puzzleId: 'p17_rotating_pillars',
        error: `旋轉石柱狀態不同步: p17=${p17Done}, aligned=${pillarsAligned}`
      });
    }

    const p18Done = Boolean(raw.puzzles?.p18_animal_statues?.completed);
    const statuesSolved = Boolean(raw.objects?.animal_statues?.solved);
    const mc6 = Boolean(raw.inventory?.memory_crystal_6?.collected);
    const pyrObsGate = Boolean(raw.objects?.exit_pyramid_to_observatory?.unlocked);
    if (!(p18Done === statuesSolved && p18Done === mc6 && p18Done === pyrObsGate)) {
      issues.push({
        type: 'PUZZLE STATE MISMATCH',
        objectId: 'animal_statues',
        puzzleId: 'p18_animal_statues',
        error: `四座動物雕像狀態不同步: p18=${p18Done}, solved=${statuesSolved}, mc6=${mc6}, gate=${pyrObsGate}`
      });
    }

    // 4q–4s. 場景 7：p19–p21 與天文台入口協調檢查
    const p19Done = Boolean(raw.puzzles?.p19_seven_diaries?.completed);
    const diariesSolved = Boolean(raw.objects?.seven_diaries_shelf?.solved);
    const astrolabeNeedle = Boolean(raw.inventory?.astrolabe_needle?.collected);
    if (!(p19Done === diariesSolved && p19Done === astrolabeNeedle)) {
      issues.push({
        type: 'PUZZLE STATE MISMATCH',
        objectId: 'seven_diaries_shelf',
        puzzleId: 'p19_seven_diaries',
        error: `七本日記書架狀態不同步: p19=${p19Done}, solved=${diariesSolved}, needle=${astrolabeNeedle}`
      });
    }

    const p20Done = Boolean(raw.puzzles?.p20_star_map_coords?.completed);
    const deskSolved = Boolean(raw.objects?.secret_archive_desk?.solved);
    if (p20Done !== deskSolved) {
      issues.push({
        type: 'PUZZLE STATE MISMATCH',
        objectId: 'secret_archive_desk',
        puzzleId: 'p20_star_map_coords',
        error: `檔案桌星象座標狀態不同步: p20=${p20Done}, solved=${deskSolved}`
      });
    }

    const p21Done = Boolean(raw.puzzles?.p21_history_scrolls?.completed);
    const wallSolved = Boolean(raw.objects?.glowing_rune_wall?.solved);
    const ancientTimeKey = Boolean(raw.inventory?.ancient_time_key?.collected);
    const libObsGate = Boolean(raw.objects?.exit_library_to_observatory?.unlocked);
    if (!(p21Done === wallSolved && p21Done === ancientTimeKey && p21Done === libObsGate)) {
      issues.push({
        type: 'PUZZLE STATE MISMATCH',
        objectId: 'glowing_rune_wall',
        puzzleId: 'p21_history_scrolls',
        error: `符文牆歷史卷軸狀態不同步: p21=${p21Done}, solved=${wallSolved}, timeKey=${ancientTimeKey}, gate=${libObsGate}`
      });
    }

    const obsUnlocked = Boolean(raw.unlockedScenes?.includes('observatory'));
    if ((p18Done || p20Done || p21Done) !== obsUnlocked) {
      issues.push({
        type: 'PUZZLE STATE MISMATCH',
        puzzleId: 'observatory_unlock',
        error: `天文台解鎖狀態不同步: obs=${obsUnlocked}, p18=${p18Done}, p20=${p20Done}, p21=${p21Done}`
      });
    }

    // 4t. 檢查時間核心鑰匙合成材料消耗一致性
    const hasCoreKey = Boolean(raw.inventory?.time_core_key?.collected);
    if (hasCoreKey) {
      const consumedKey = Boolean(raw.inventory?.ancient_time_key?.consumed);
      const consumedShard = Boolean(raw.inventory?.time_crystal_shard?.consumed);
      if (!consumedKey || !consumedShard) {
        issues.push({
          type: 'STATE MISMATCH',
          itemId: 'time_core_key',
          error: `已擁有 time_core_key 但來源合成材料未正確標記消耗: ancient_time_key.consumed=${consumedKey}, shard.consumed=${consumedShard}`
        });
      }
    }

    // 4u–4w. 場景 8：p22–p24 與記憶水晶 IV 合成材料消耗
    const p22Done = Boolean(raw.puzzles?.p22_seven_star_crystals?.completed);
    const astrolabeSolved = Boolean(raw.objects?.star_astrolabe?.solved);
    const starCrystal = Boolean(raw.inventory?.star_crystal?.collected);
    if (!(p22Done === astrolabeSolved && p22Done === starCrystal)) {
      issues.push({
        type: 'PUZZLE STATE MISMATCH',
        objectId: 'star_astrolabe',
        puzzleId: 'p22_seven_star_crystals',
        error: `星盤狀態不同步: p22=${p22Done}, solved=${astrolabeSolved}, starCrystal=${starCrystal}`
      });
    }

    const hasMc4 = Boolean(raw.inventory?.memory_crystal_4?.collected);
    if (hasMc4) {
      const consumedAqua = Boolean(raw.inventory?.aqua_crystal?.consumed);
      const consumedStar = Boolean(raw.inventory?.star_crystal?.consumed);
      if (!consumedAqua || !consumedStar) {
        issues.push({
          type: 'STATE MISMATCH',
          itemId: 'memory_crystal_4',
          error: `已擁有 memory_crystal_4 但材料未消耗: aqua=${consumedAqua}, star=${consumedStar}`
        });
      }
    }

    const p23Done = Boolean(raw.puzzles?.p23_sundial_moon?.completed);
    const dialSolved = Boolean(raw.objects?.sundial_moon_dial?.solved);
    if (p23Done !== dialSolved) {
      issues.push({
        type: 'PUZZLE STATE MISMATCH',
        objectId: 'sundial_moon_dial',
        puzzleId: 'p23_sundial_moon',
        error: `日晷月相狀態不同步: p23=${p23Done}, solved=${dialSolved}`
      });
    }

    const p24Done = Boolean(raw.puzzles?.p24_seventh_day_star?.completed);
    const scopeSolved = Boolean(raw.objects?.giant_telescope?.solved);
    const templeGate = Boolean(raw.objects?.exit_observatory_to_temple?.unlocked);
    const templeUnlocked = Boolean(raw.unlockedScenes?.includes('time_temple'));
    if (!(p24Done === scopeSolved && p24Done === templeGate && p24Done === templeUnlocked)) {
      issues.push({
        type: 'PUZZLE STATE MISMATCH',
        objectId: 'giant_telescope',
        puzzleId: 'p24_seventh_day_star',
        error: `天文望遠鏡狀態不同步: p24=${p24Done}, solved=${scopeSolved}, gate=${templeGate}, temple=${templeUnlocked}`
      });
    }

    // 4x–4z. 場景 9 & 10：p25–p28
    const p25Done = Boolean(raw.puzzles?.p25_seven_day_ring?.completed);
    const ringSolved = Boolean(raw.objects?.seven_day_ring?.solved);
    if (p25Done !== ringSolved) {
      issues.push({
        type: 'PUZZLE STATE MISMATCH',
        objectId: 'seven_day_ring',
        puzzleId: 'p25_seven_day_ring',
        error: `七日機械環狀態不同步: p25=${p25Done}, solved=${ringSolved}`
      });
    }

    const p26Done = Boolean(raw.puzzles?.p26_crystal_slots?.completed);
    const slotsSolved = Boolean(raw.objects?.memory_crystal_slots?.solved);
    const mc7 = Boolean(raw.inventory?.memory_crystal_7?.collected);
    if (!(p26Done === slotsSolved && p26Done === mc7)) {
      issues.push({
        type: 'PUZZLE STATE MISMATCH',
        objectId: 'memory_crystal_slots',
        puzzleId: 'p26_crystal_slots',
        error: `記憶水晶共振槽狀態不同步: p26=${p26Done}, solved=${slotsSolved}, mc7=${mc7}`
      });
    }

    const p27Done = Boolean(raw.puzzles?.p27_temple_gears?.completed);
    const gearsSolved = Boolean(raw.objects?.giant_gears?.solved);
    const diaryCollected = Boolean(raw.inventory?.archeologist_diary?.collected);
    const finalGate = Boolean(raw.objects?.exit_temple_to_final?.unlocked);
    const finalUnlocked = Boolean(raw.unlockedScenes?.includes('final_day'));
    if (!(p27Done === gearsSolved && p27Done === diaryCollected && p27Done === finalGate && p27Done === finalUnlocked)) {
      issues.push({
        type: 'PUZZLE STATE MISMATCH',
        objectId: 'giant_gears',
        puzzleId: 'p27_temple_gears',
        error: `神殿齒輪組狀態不同步: p27=${p27Done}, solved=${gearsSolved}, diary=${diaryCollected}, gate=${finalGate}, final=${finalUnlocked}`
      });
    }

    const p28Done = Boolean(raw.puzzles?.p28_final_memory_core?.completed);
    const coreResolved = Boolean(raw.objects?.time_core_device?.resolved);
    const hasEnding = Boolean(raw.storyFlags?.achievedEnding);
    if (!(p28Done === coreResolved && p28Done === hasEnding)) {
      issues.push({
        type: 'PUZZLE STATE MISMATCH',
        objectId: 'time_core_device',
        puzzleId: 'p28_final_memory_core',
        error: `最終時間核心抉擇不同步: p28=${p28Done}, resolved=${coreResolved}, ending=${raw.storyFlags?.achievedEnding}`
      });
    }

    // 5. 檢查任務目標與 completed 標記一致性
    for (const [questId, quest] of Object.entries(raw.quests || {})) {
      const allDone = Object.values(quest.objectives || {}).every((o) => Boolean(o.done));
      if (Boolean(quest.completed) !== allDone) {
        issues.push({
          type: 'QUEST STATE MISMATCH',
          questId,
          error: `任務 ${questId}.completed (${quest.completed}) 與實際目標達成 (${allDone}) 不一致。`
        });
      }
    }

    // 6. 檢查手持道具不可為已消耗或未取得道具
    if (raw.selectedItemId) {
      const sel = raw.inventory?.[raw.selectedItemId];
      if (!sel || !sel.collected || sel.consumed) {
        issues.push({
          type: 'INVENTORY SELECTION MISMATCH',
          itemId: raw.selectedItemId,
          error: `目前選取的道具 ${raw.selectedItemId} 不在可用持有狀態。`
        });
      }
    }

    return {
      valid: issues.length === 0,
      issues
    };
  }
}
