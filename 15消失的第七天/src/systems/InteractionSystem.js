/**
 * Point-and-Click 統一互動系統
 * 全部互動判斷一律讀取 GameState 最新狀態，並紀錄至 DebugLogger，禁止任何快取猜測。
 */

import { EVENTS } from '../core/EventBus.js';
import { ITEMS } from '../data/items.js';
import { OBJECTS } from '../data/objects.js';
import { findTopHitObject } from '../utils/CollisionHelper.js';

export class InteractionSystem {
  constructor({
    gameState,
    eventBus,
    logger,
    inventorySystem,
    puzzleSystem,
    dialogueSystem,
    saveManager,
    audioSystem
  }) {
    this.gameState = gameState;
    this.eventBus = eventBus;
    this.logger = logger;
    this.inventorySystem = inventorySystem;
    this.puzzleSystem = puzzleSystem;
    this.dialogueSystem = dialogueSystem;
    this.saveManager = saveManager;
    this.audioSystem = audioSystem;
  }

  handleObjectClick(objectId) {
    const def = OBJECTS[objectId];
    const objState = this.gameState.getObjectState(objectId);
    if (!def || !objState) {
      return { ok: false, reason: 'UNKNOWN_OBJECT' };
    }

    const prevSnapshot = JSON.parse(JSON.stringify(objState));
    const selectedItemId = this.gameState.getRaw().selectedItemId;
    let result;

    if (objectId === 'caravan_luggage') {
      result = this._interactLuggage(def, objState, selectedItemId);
    } else if (objectId === 'buried_wagon') {
      result = this._interactWagon(def, objState, selectedItemId);
    } else if (objectId === 'mysterious_footprints') {
      result = this._interactFootprints(def, objState);
    } else if (objectId === 'dry_well') {
      result = this._interactDryWell(def, objState, selectedItemId);
    } else if (objectId === 'ancient_stele') {
      result = this._interactAncientStele(def, objState, selectedItemId);
    } else if (objectId === 'city_gate_exit') {
      result = this._interactCityGate(def, objState);
    } else if (objectId === 'merchant_stall') {
      result = this._interactMerchantStall(def, objState);
    } else if (objectId === 'broken_pots') {
      result = this._interactBrokenPots(def, objState, selectedItemId);
    } else if (objectId === 'plaza_fountain') {
      result = this._interactPlazaFountain(def, objState, selectedItemId);
    } else if (objectId === 'stone_calendar') {
      result = this._interactStoneCalendar(def, objState);
    } else if (objectId === 'npc_hassan') {
      result = this._interactHassan(def, objState, selectedItemId);
    } else if (objectId === 'exit_city_to_desert') {
      result = this._requestSceneChange('desert_entrance');
    } else if (objectId === 'exit_city_to_inn') {
      result = this._requestSceneChange('seven_day_inn');
    } else if (objectId === 'exit_city_to_oasis') {
      result = this._interactConditionalExit(def, objState, 'oasis');
    } else if (objectId === 'inn_dining_diary') {
      result = this._interactInnDiningDiary(def, objState);
    } else if (objectId === 'inn_register') {
      result = this._interactInnRegister(def, objState);
    } else if (objectId === 'wall_clock') {
      result = this._interactWallClock(def, objState, selectedItemId);
    } else if (objectId === 'basement_secret_wall') {
      result = this._interactBasementWall(def, objState, selectedItemId);
    } else if (objectId === 'npc_amon_echo') {
      result = this._interactAmonEcho(def, objState);
    } else if (objectId === 'exit_inn_to_city') {
      result = this._requestSceneChange('lost_city');
    } else if (objectId === 'exit_inn_to_underground') {
      result = this._interactConditionalExit(def, objState, 'underground_market');
    } else if (objectId === 'water_wheel') {
      result = this._interactWaterWheel(def, objState);
    } else if (objectId === 'glowing_plants') {
      result = this._interactGlowingPlants(def, objState, selectedItemId);
    } else if (objectId === 'sluice_gate') {
      result = this._interactSluiceGate(def, objState, selectedItemId);
    } else if (objectId === 'oasis_bridge_clue') {
      result = this._interactOasisBridge(def, objState);
    } else if (objectId === 'exit_oasis_to_city') {
      result = this._requestSceneChange('lost_city');
    } else if (objectId === 'exit_oasis_to_pyramid') {
      result = this._interactConditionalExit(def, objState, 'pyramid');
    } else if (objectId === 'ancient_scale') {
      result = this._interactAncientScale(def, objState);
    } else if (objectId === 'trade_ledger_stall') {
      result = this._interactTradeLedger(def, objState);
    } else if (objectId === 'golden_altar') {
      result = this._interactGoldenAltar(def, objState, selectedItemId);
    } else if (objectId === 'npc_hassan_underground') {
      result = this._interactHassanUnderground(def, objState);
    } else if (objectId === 'exit_market_to_inn') {
      result = this._requestSceneChange('seven_day_inn');
    } else if (objectId === 'exit_market_to_library') {
      result = this._interactConditionalExit(def, objState, 'ancient_library');
    } else if (objectId === 'sun_disc_altar') {
      result = this._interactSunDisc(def, objState, selectedItemId);
    } else if (objectId === 'rotating_pillars') {
      result = this._interactRotatingPillars(def, objState);
    } else if (objectId === 'animal_statues') {
      result = this._interactAnimalStatues(def, objState, selectedItemId);
    } else if (objectId === 'pyramid_mural_wall') {
      result = this._interactPyramidMural(def, objState);
    } else if (objectId === 'exit_pyramid_to_oasis') {
      result = this._requestSceneChange('oasis');
    } else if (objectId === 'exit_pyramid_to_observatory') {
      result = this._interactConditionalExit(def, objState, 'observatory');
    } else if (objectId === 'npc_mira') {
      result = this._interactMira(def, objState);
    } else if (objectId === 'seven_diaries_shelf') {
      result = this._interactSevenDiaries(def, objState);
    } else if (objectId === 'secret_archive_desk') {
      result = this._interactSecretArchiveDesk(def, objState, selectedItemId);
    } else if (objectId === 'glowing_rune_wall') {
      result = this._interactGlowingRuneWall(def, objState, selectedItemId);
    } else if (objectId === 'exit_library_to_market') {
      result = this._requestSceneChange('underground_market');
    } else if (objectId === 'exit_library_to_observatory') {
      result = this._interactConditionalExit(def, objState, 'observatory');
    } else if (objectId === 'star_astrolabe') {
      result = this._interactStarAstrolabe(def, objState, selectedItemId);
    } else if (objectId === 'sundial_moon_dial') {
      result = this._interactSundialMoon(def, objState);
    } else if (objectId === 'giant_telescope') {
      result = this._interactGiantTelescope(def, objState);
    } else if (objectId === 'exit_observatory_to_library') {
      result = this._requestSceneChange('ancient_library');
    } else if (objectId === 'exit_observatory_to_pyramid') {
      result = this._requestSceneChange('pyramid');
    } else if (objectId === 'exit_observatory_to_temple') {
      result = this._interactConditionalExit(def, objState, 'time_temple');
    } else if (objectId === 'seven_day_ring') {
      result = this._interactSevenDayRing(def, objState, selectedItemId);
    } else if (objectId === 'memory_crystal_slots') {
      result = this._interactCrystalSlots(def, objState);
    } else if (objectId === 'giant_gears') {
      result = this._interactGiantGears(def, objState);
    } else if (objectId === 'exit_temple_to_observatory') {
      result = this._requestSceneChange('observatory');
    } else if (objectId === 'exit_temple_to_final') {
      result = this._interactConditionalExit(def, objState, 'final_day');
    } else if (objectId === 'npc_amon_final') {
      result = this._interactAmonFinal(def, objState);
    } else if (objectId === 'final_diary_pedestal') {
      result = this._interactFinalDiaryPedestal(def, objState);
    } else if (objectId === 'time_core_device') {
      result = this._interactTimeCoreDevice(def, objState);
    } else if (objectId === 'exit_final_to_temple') {
      result = this._requestSceneChange('time_temple');
    } else {
      const desc = def.getDescription(objState, this.gameState.getRaw());
      this.dialogueSystem.say('亞歷克斯', desc, 'idle');
      result = { ok: true, action: 'inspect', message: desc };
    }

    const newSnapshot = JSON.parse(JSON.stringify(this.gameState.getObjectState(objectId)));
    this.logger?.logInteraction({
      sceneId: def.sceneId,
      objectId,
      previousState: prevSnapshot,
      action: result.action || 'click',
      conditions: result.conditions || `selectedItem=${selectedItemId || 'none'}`,
      newState: newSnapshot
    });

    this.eventBus?.emit(EVENTS.OBJECT_INTERACTED, {
      objectId,
      result
    });

    return result;
  }

  _interactLuggage(def, objState, selectedItemId) {
    if (selectedItemId) {
      this.gameState.setSelectedItem(null);
    }
    if (!objState.opened) {
      this.gameState.updateObjectState('caravan_luggage', { opened: true });
    }

    const nextLoot = (def.lootOrder || []).find(
      (itemId) => !this.gameState.getObjectState('caravan_luggage').lootTaken?.[itemId]
    );

    if (nextLoot) {
      const collectRes = this.inventorySystem.collectItem(nextLoot, 'caravan_luggage', def.hotspot);
      const itemDef = ITEMS[nextLoot];
      const latestDesc = def.getDescription(
        this.gameState.getObjectState('caravan_luggage'),
        this.gameState.getRaw()
      );
      this.saveManager?.save('autosave');
      this.dialogueSystem.playSequence([
        {
          speaker: '亞歷克斯',
          emotion: 'happy',
          text: `在商隊行李箱裡找到了【${itemDef.name}】！${itemDef.description}`
        },
        {
          speaker: '亞歷克斯',
          emotion: 'idle',
          text: latestDesc
        }
      ]);
      return { ok: true, action: 'collect_loot', itemId: nextLoot, collectRes };
    }

    const emptyDesc = def.getDescription(
      this.gameState.getObjectState('caravan_luggage'),
      this.gameState.getRaw()
    );
    this.audioSystem?.playClick();
    this.dialogueSystem.say('亞歷克斯', emptyDesc, 'idle');
    return { ok: true, action: 'inspect_empty', message: emptyDesc };
  }

  _interactWagon(def, objState, selectedItemId) {
    if (selectedItemId) {
      this.gameState.setSelectedItem(null);
    }

    // 首次先讀出商隊失蹤紀錄與線索
    if (!objState.logRead) {
      this.gameState.updateObjectState('buried_wagon', {
        examined: true,
        logRead: true
      });
      this.gameState.addClue('clue_caravan_log');
      this.audioSystem?.playPickup();
      this.saveManager?.save('autosave');

      this.dialogueSystem.playSequence([
        {
          speaker: '亞歷克斯',
          emotion: 'surprised',
          text: '車斗裡夾著一本沾滿沙塵的商隊帳簿與日誌——最後一頁寫著：「第一日至第六日平安，第七日拂曉全隊隨『☀ 日出』面向東方，經『⏳ 沙漏』之門進入『🏛 古城』⋯⋯」'
        },
        {
          speaker: '亞歷克斯',
          emotion: 'talking',
          text: '後面字跡突然中斷，所有旅人都在第七天消失了。車斗的工具盒與車轅上似乎還留著東西，再搜查一次看看！'
        }
      ]);
      return { ok: true, action: 'read_log', clueId: 'clue_caravan_log' };
    }

    const nextLoot = (def.lootOrder || []).find(
      (itemId) => !this.gameState.getObjectState('buried_wagon').lootTaken?.[itemId]
    );

    if (nextLoot) {
      const collectRes = this.inventorySystem.collectItem(nextLoot, 'buried_wagon', def.hotspot);
      const itemDef = ITEMS[nextLoot];
      const latestDesc = def.getDescription(
        this.gameState.getObjectState('buried_wagon'),
        this.gameState.getRaw()
      );
      this.saveManager?.save('autosave');
      this.dialogueSystem.playSequence([
        {
          speaker: '亞歷克斯',
          emotion: 'happy',
          text: `從半埋馬車上取得了【${itemDef.name}】！${itemDef.description}`
        },
        {
          speaker: '亞歷克斯',
          emotion: 'idle',
          text: latestDesc
        }
      ]);
      return { ok: true, action: 'collect_loot', itemId: nextLoot, collectRes };
    }

    const emptyDesc = def.getDescription(
      this.gameState.getObjectState('buried_wagon'),
      this.gameState.getRaw()
    );
    this.audioSystem?.playClick();
    this.dialogueSystem.say('亞歷克斯', emptyDesc, 'idle');
    return { ok: true, action: 'inspect_empty', message: emptyDesc };
  }

  _interactFootprints(def, objState) {
    if (!objState.clueFound) {
      this.gameState.updateObjectState('mysterious_footprints', {
        examined: true,
        clueFound: true
      });
      this.gameState.addClue('clue_footprints');
      this.audioSystem?.playPickup();
      this.saveManager?.save('autosave');

      const desc = def.getDescription(this.gameState.getObjectState('mysterious_footprints'));
      this.dialogueSystem.say('亞歷克斯', desc, 'surprised');
      return { ok: true, action: 'discover_clue', clueId: 'clue_footprints' };
    }

    const desc = def.getDescription(objState);
    this.audioSystem?.playClick();
    this.dialogueSystem.say('亞歷克斯', desc, 'talking');
    return { ok: true, action: 'inspect_clue', message: desc };
  }

  _interactDryWell(def, objState, selectedItemId) {
    if (objState.salvaged) {
      const desc = def.getDescription(objState);
      this.audioSystem?.playClick();
      this.dialogueSystem.say('亞歷克斯', desc, 'idle');
      return { ok: true, action: 'inspect_salvaged', message: desc };
    }

    if (selectedItemId === 'caravan_rope') {
      const res = this.puzzleSystem.solveWellSalvage();
      this.gameState.setSelectedItem(null);
      if (res.ok) {
        this.eventBus?.emit(EVENTS.ITEM_FLY_EFFECT, {
          itemId: 'fountain_gear',
          fromRect: def.hotspot
        });
        this.dialogueSystem.say('亞歷克斯', res.message, 'happy');
      } else {
        this.dialogueSystem.say('亞歷克斯', res.message, 'sad');
      }
      return { ok: res.ok, action: 'use_rope', res };
    }

    if (selectedItemId && selectedItemId !== 'caravan_rope') {
      this.audioSystem?.playError();
      const itemName = ITEMS[selectedItemId]?.name || selectedItemId;
      const msg = `「${itemName}」沒辦法用來勾起深井底部的重物，或許需要帶鐵鉤的長繩。`;
      this.dialogueSystem.say('亞歷克斯', msg, 'idle');
      return { ok: false, action: 'wrong_item', itemId: selectedItemId, message: msg };
    }

    this.gameState.updateObjectState('dry_well', { examined: true });
    this.gameState.addClue('clue_dry_well');
    this.audioSystem?.playClick();

    if (this.gameState.hasItem('caravan_rope')) {
      this.dialogueSystem.say(
        '亞歷克斯',
        '井底有枚反光的「噴泉青銅齒輪」！對了，先在底部背包點選【商隊麻繩與鐵鉤】，再點擊水井把它勾上來吧。',
        'talking'
      );
    } else {
      this.dialogueSystem.say('亞歷克斯', def.getDescription(objState), 'talking');
    }
    return { ok: true, action: 'inspect_well' };
  }

  _interactAncientStele(def, objState, selectedItemId) {
    if (objState.solved) {
      const desc = def.getDescription(objState, this.gameState.getRaw());
      this.audioSystem?.playClick();
      this.dialogueSystem.say('亞歷克斯', desc, 'happy');
      return { ok: true, action: 'inspect_solved', message: desc };
    }

    if (selectedItemId && selectedItemId !== 'repaired_compass') {
      this.audioSystem?.playError();
      const itemName = ITEMS[selectedItemId]?.name || selectedItemId;
      const msg = `「${itemName}」放不進石碑底部的羅盤校準槽，上面需要的是修復完成的古代指南針。`;
      this.dialogueSystem.say('亞歷克斯', msg, 'idle');
      return { ok: false, action: 'wrong_item', itemId: selectedItemId, message: msg };
    }

    const check = this.puzzleSystem.canOpenStelePuzzle();
    if (!check.ok) {
      this.gameState.updateObjectState('ancient_stele', { examined: true });
      this.gameState.addClue('clue_stele_symbols');
      this.audioSystem?.playError();
      this.dialogueSystem.playSequence([
        {
          speaker: '亞歷克斯',
          emotion: 'talking',
          text: '石碑上刻著三段順序銘文：「當晨光初升（太陽昇起），沙漏開始計時（七日沙漏），門扉為追尋者開啟（失落古城）。」'
        },
        {
          speaker: '亞歷克斯',
          emotion: 'sad',
          text: check.message + ' 先搜查行李箱與馬車集齊 3 件零件，在背包組裝指南針吧！'
        }
      ]);
      return { ok: false, action: 'blocked_missing_compass', reason: check.reason };
    }

    this.gameState.setSelectedItem(null);
    this.gameState.setPuzzleStatus('p2_stele_direction', 'in_progress');
    this.audioSystem?.playClick();
    this.eventBus?.emit(EVENTS.PUZZLE_MODAL_OPENED, {
      puzzleId: 'p2_stele_direction'
    });
    return { ok: true, action: 'open_stele_puzzle' };
  }

  _interactCityGate(def, objState) {
    if (!objState.unlocked) {
      this.audioSystem?.playError();
      const msg = def.getDescription(objState, this.gameState.getRaw());
      this.dialogueSystem.say('亞歷克斯', msg, 'talking');
      return { ok: false, action: 'exit_locked', message: msg };
    }

    this.gameState.updateObjectState('city_gate_exit', { entered: true });
    this.audioSystem?.playClick();
    this.saveManager?.save('autosave');
    this.eventBus?.emit(EVENTS.SCENE_CHANGE_REQUESTED, {
      sceneId: 'lost_city',
      source: 'city_gate_exit'
    });
    return { ok: true, action: 'enter_next_scene', targetScene: 'lost_city' };
  }

  _requestSceneChange(targetScene) {
    this.gameState.setSelectedItem(null);
    this.audioSystem?.playClick();
    this.eventBus?.emit(EVENTS.SCENE_CHANGE_REQUESTED, { sceneId: targetScene });
    return { ok: true, action: 'change_scene', targetScene };
  }

  _interactMerchantStall(def, objState) {
    if (objState.solved) {
      const desc = def.getDescription(objState);
      this.audioSystem?.playClick();
      this.dialogueSystem.say('亞歷克斯', desc, 'happy');
      return { ok: true, action: 'inspect_solved', message: desc };
    }
    this.gameState.updateObjectState('merchant_stall', { examined: true });
    this.gameState.setPuzzleStatus('p4_market_code', 'in_progress');
    this.audioSystem?.playClick();
    this.eventBus?.emit(EVENTS.PUZZLE_MODAL_OPENED, { puzzleId: 'p4_market_code' });
    return { ok: true, action: 'open_market_puzzle' };
  }

  _interactBrokenPots(def, objState, selectedItemId) {
    if (selectedItemId) this.gameState.setSelectedItem(null);
    if (!objState.lootTaken?.ancient_coin) {
      const res = this.inventorySystem.collectItem('ancient_coin', 'broken_pots', def.hotspot);
      this.gameState.updateObjectState('broken_pots', { examined: true });
      this.saveManager?.save('autosave');
      this.dialogueSystem.say(
        '亞歷克斯',
        '在破碎陶罐堆裡找到了一枚閃亮的【古代太陽金幣】！或許可以拿去和廣場上的商人聊聊。',
        'happy'
      );
      return { ok: true, action: 'collect_loot', itemId: 'ancient_coin', res };
    }
    const desc = def.getDescription(objState);
    this.audioSystem?.playClick();
    this.dialogueSystem.say('亞歷克斯', desc, 'idle');
    return { ok: true, action: 'inspect_empty', message: desc };
  }

  _interactPlazaFountain(def, objState, selectedItemId) {
    if (objState.repaired) {
      const desc = def.getDescription(objState);
      this.audioSystem?.playClick();
      this.dialogueSystem.say('亞歷克斯', desc, 'happy');
      return { ok: true, action: 'inspect_repaired', message: desc };
    }

    if (selectedItemId === 'fountain_gear') {
      const res = this.puzzleSystem.solveFountainRepair();
      this.gameState.setSelectedItem(null);
      if (res.ok) {
        this.eventBus?.emit(EVENTS.ITEM_FLY_EFFECT, {
          itemId: 'sluice_wrench',
          fromRect: def.hotspot
        });
        this.dialogueSystem.say('亞歷克斯', res.message, 'happy');
      } else {
        this.dialogueSystem.say('亞歷克斯', res.message, 'sad');
      }
      return { ok: res.ok, action: 'repair_fountain', res };
    }

    if (selectedItemId && selectedItemId !== 'fountain_gear') {
      this.audioSystem?.playError();
      const name = ITEMS[selectedItemId]?.name || selectedItemId;
      const msg = `「${name}」沒辦法取代噴泉的青銅齒輪。`;
      this.dialogueSystem.say('亞歷克斯', msg, 'idle');
      return { ok: false, action: 'wrong_item', message: msg };
    }

    this.gameState.updateObjectState('plaza_fountain', { examined: true });
    this.audioSystem?.playClick();
    if (this.gameState.hasItem('fountain_gear')) {
      this.dialogueSystem.say(
        '亞歷克斯',
        '底座軸槽正好缺一枚齒輪——選取背包裡的【噴泉青銅齒輪】裝進噴泉裡吧！',
        'talking'
      );
    } else {
      this.dialogueSystem.say('亞歷克斯', def.getDescription(objState), 'talking');
    }
    return { ok: true, action: 'inspect_fountain' };
  }

  _interactStoneCalendar(def, objState) {
    if (objState.solved) {
      const desc = def.getDescription(objState);
      this.audioSystem?.playClick();
      this.dialogueSystem.say('亞歷克斯', desc, 'happy');
      return { ok: true, action: 'inspect_solved', message: desc };
    }
    this.gameState.updateObjectState('stone_calendar', { examined: true });
    this.gameState.setPuzzleStatus('p6_stone_calendar', 'in_progress');
    this.audioSystem?.playClick();
    this.eventBus?.emit(EVENTS.PUZZLE_MODAL_OPENED, { puzzleId: 'p6_stone_calendar' });
    return { ok: true, action: 'open_calendar_puzzle' };
  }

  _interactHassan(def, objState, selectedItemId) {
    if (selectedItemId === 'ancient_coin' && !objState.tradedCoin) {
      this.gameState.markItemUsed('ancient_coin', { consume: true });
      this.gameState.setSelectedItem(null);
      this.gameState.updateObjectState('npc_hassan', { met: true, tradedCoin: true });
      this.gameState.addClue('clue_sixth_day_records');
      this.audioSystem?.playPickup();
      this.saveManager?.save('autosave');

      this.dialogueSystem.playSequence([
        {
          speaker: '哈桑',
          charId: 'hassan',
          emotion: 'surprised',
          text: '哎呀！這枚古代太陽金幣我肯定見過——不對，我明明記不得昨天吃過什麼，怎麼會記得你上次也來過市集？'
        },
        {
          speaker: '哈桑',
          charId: 'hassan',
          emotion: 'talking',
          text: '拿著這條秘密作為交換吧：整座城市的商業帳冊與生活紀錄全都停在「第 6 天」，每當「第 7 天」到來，所有人就會同時消失歸零！'
        }
      ]);
      return { ok: true, action: 'trade_coin_hassan', clueId: 'clue_sixth_day_records' };
    }

    if (selectedItemId && selectedItemId !== 'ancient_coin') {
      this.audioSystem?.playClick();
      this.dialogueSystem.playSequence([
        {
          speaker: '哈桑',
          charId: 'hassan',
          emotion: 'idle',
          text: '旅人啊，哈桑只認閃亮的「古代太陽金幣」作記憶交易，別的東西我可不收！'
        }
      ]);
      this.gameState.setSelectedItem(null);
      return { ok: true, action: 'hassan_decline_item' };
    }

    if (!objState.met) {
      this.gameState.updateObjectState('npc_hassan', { met: true });
      this.gameState.addClue('clue_hassan_hint');
      this.audioSystem?.playPickup();
      this.saveManager?.save('autosave');

      this.dialogueSystem.playSequence([
        {
          speaker: '哈桑',
          charId: 'hassan',
          emotion: 'happy',
          text: '歡迎來到繁華的沙漠市集，年輕的考古學家！雖然街道今天格外安靜⋯⋯咦，我好像在上一輪也見過你的背影？'
        },
        {
          speaker: '哈桑',
          charId: 'hassan',
          emotion: 'talking',
          text: '若想打開那邊攤位的青銅密碼箱，記得我祖傳的擺攤歌訣：「晨擺『彩繪陶罐』，午懸『織錦布幔』，午後陳『鮮甜椰棗水果』，暮燃『青銅夜燈』。」'
        },
        {
          speaker: '哈桑',
          charId: 'hassan',
          emotion: 'idle',
          text: '如果你在街角陶罐找到「古代太陽金幣」，拿來給我，我會告訴你這座城市真正的秘密！'
        }
      ]);
      return { ok: true, action: 'meet_hassan', clueId: 'clue_hassan_hint' };
    }

    this.audioSystem?.playClick();
    if (objState.tradedCoin) {
      this.dialogueSystem.say(
        '哈桑',
        '千萬記住：生活停在第六天（6），消失在第七天（7）。另外，廣場左邊的拱門就是「七日旅館」，不妨進去問問登記簿的秘密！',
        'happy'
      );
    } else {
      this.dialogueSystem.say(
        '哈桑',
        '市集開市順序是「陶罐 → 布幔 → 水果 → 夜燈」。如果拿到古代太陽金幣，記得選取交給我哦！',
        'talking'
      );
    }
    return { ok: true, action: 'talk_hassan' };
  }

  _interactConditionalExit(def, objState, targetScene) {
    if (!objState.unlocked) {
      this.audioSystem?.playError();
      const msg = def.getDescription(objState);
      this.dialogueSystem.say('亞歷克斯', msg, 'idle');
      return { ok: false, action: 'exit_locked', message: msg };
    }
    this.gameState.updateObjectState(def.objectId, { entered: true });
    return this._requestSceneChange(targetScene);
  }

  _interactObservatoryPreviewExit(def, objState, sourceScene) {
    if (!objState.unlocked) {
      this.audioSystem?.playError();
      const msg = def.getDescription(objState);
      this.dialogueSystem.say('亞歷克斯', msg, 'talking');
      return { ok: false, action: 'exit_locked', message: msg };
    }
    this.gameState.updateObjectState(def.objectId, { entered: true });
    this.audioSystem?.playPuzzleSolved();
    this.saveManager?.save('autosave');
    this.eventBus?.emit(EVENTS.SCENE_COMPLETED_MODAL, {
      sceneId: sourceScene,
      nextSceneId: 'observatory'
    });
    return { ok: true, action: 'enter_observatory_preview', targetScene: 'observatory' };
  }

  /* ==================== 場景 3：七日旅館 ==================== */

  _interactInnDiningDiary(def, objState) {
    if (!objState.diaryRead) {
      this.gameState.updateObjectState('inn_dining_diary', { examined: true, diaryRead: true });
      this.gameState.addClue('clue_inn_diary');
      this.audioSystem?.playPickup();
      this.saveManager?.save('autosave');

      this.dialogueSystem.playSequence([
        {
          speaker: '亞歷克斯',
          charId: 'alex',
          emotion: 'surprised',
          text: '餐廳矮桌上攤著一本泛黃日記：「今天是第一天。明天我們就能離開這裡。第七天到了。所有人都不見了。我又回到了第一天。」'
        },
        {
          speaker: '亞歷克斯',
          charId: 'alex',
          emotion: 'talking',
          text: '旁邊還堆著旅客的行李皮箱，再仔細翻查一次行李標籤看看！'
        }
      ]);
      return { ok: true, action: 'read_inn_diary', clueId: 'clue_inn_diary' };
    }

    if (!objState.luggageChecked) {
      this.gameState.updateObjectState('inn_dining_diary', { luggageChecked: true });
      this.gameState.addClue('clue_guest_luggage');
      this.audioSystem?.playPickup();
      this.saveManager?.save('autosave');

      this.dialogueSystem.playSequence([
        {
          speaker: '亞歷克斯',
          charId: 'alex',
          emotion: 'surprised',
          text: '行李牌記載著四位房客：第 1 日（背全新行囊初抵沙漠的探險者）、第 3 日（指南針遺失在商隊者）、第 5 日（提幽藍古燈尋暗道者）、第 7 日（在沙暴寄出警告信者）。'
        },
        {
          speaker: '亞歷克斯',
          charId: 'alex',
          emotion: 'talking',
          text: '天啊⋯⋯這些特徵全部都像是我自己在不同時間循環裡的紀錄！快去右側前台整理「旅客登記簿」吧。'
        }
      ]);
      return { ok: true, action: 'check_guest_luggage', clueId: 'clue_guest_luggage' };
    }

    const desc = def.getDescription(objState);
    this.audioSystem?.playClick();
    this.dialogueSystem.say('亞歷克斯', desc, 'idle');
    return { ok: true, action: 'inspect_diary_done', message: desc };
  }

  _interactInnRegister(def, objState) {
    if (objState.solved) {
      const desc = def.getDescription(objState);
      this.audioSystem?.playClick();
      this.dialogueSystem.say('亞歷克斯', desc, 'happy');
      return { ok: true, action: 'inspect_solved', message: desc };
    }
    this.gameState.updateObjectState('inn_register', { examined: true });
    this.gameState.setPuzzleStatus('p7_inn_register', 'in_progress');
    this.audioSystem?.playClick();
    this.eventBus?.emit(EVENTS.PUZZLE_MODAL_OPENED, { puzzleId: 'p7_inn_register' });
    return { ok: true, action: 'open_register_puzzle' };
  }

  _interactWallClock(def, objState, selectedItemId) {
    if (objState.repaired) {
      const desc = def.getDescription(objState);
      this.audioSystem?.playClick();
      this.dialogueSystem.say('亞歷克斯', desc, 'happy');
      return { ok: true, action: 'inspect_working_clock', message: desc };
    }

    if (selectedItemId === 'inn_master_key') {
      const res = this.puzzleSystem.solveWallClock();
      this.gameState.setSelectedItem(null);
      if (res.ok) {
        this.eventBus?.emit(EVENTS.ITEM_FLY_EFFECT, {
          itemId: 'ancient_lamp',
          fromRect: def.hotspot
        });
        this.dialogueSystem.say('亞歷克斯', res.message, 'happy');
      } else {
        this.dialogueSystem.say('亞歷克斯', res.message, 'sad');
      }
      return { ok: res.ok, action: 'repair_wall_clock', res };
    }

    if (selectedItemId && selectedItemId !== 'inn_master_key') {
      this.audioSystem?.playError();
      const name = ITEMS[selectedItemId]?.name || selectedItemId;
      const msg = `「${name}」打不開老掛鐘的發條鎖孔，需要從市集找回的旅館萬能鑰匙。`;
      this.dialogueSystem.say('亞歷克斯', msg, 'idle');
      return { ok: false, action: 'wrong_item', message: msg };
    }

    this.gameState.updateObjectState('wall_clock', { examined: true });
    this.audioSystem?.playClick();
    if (this.gameState.hasItem('inn_master_key')) {
      this.dialogueSystem.say(
        '亞歷克斯',
        '發條孔正好能插入我的【七日旅館萬能鑰匙】！請在背包點選萬能鑰匙後再點擊老掛鐘。',
        'talking'
      );
    } else {
      this.dialogueSystem.say('亞歷克斯', def.getDescription(objState), 'talking');
    }
    return { ok: true, action: 'inspect_clock' };
  }

  _interactBasementWall(def, objState, selectedItemId) {
    if (objState.opened) {
      const desc = def.getDescription(objState);
      this.audioSystem?.playClick();
      this.dialogueSystem.say('亞歷克斯', desc, 'happy');
      return { ok: true, action: 'inspect_opened_passage', message: desc };
    }

    if (selectedItemId && selectedItemId !== 'room4_key') {
      this.audioSystem?.playError();
      const name = ITEMS[selectedItemId]?.name || selectedItemId;
      const msg = `「${name}」無法插入四號房門鎖孔，需要先解開前台登記簿取得「四號房黃銅鑰匙」。`;
      this.dialogueSystem.say('亞歷克斯', msg, 'idle');
      return { ok: false, action: 'wrong_item', message: msg };
    }

    if (!this.gameState.hasItem('room4_key')) {
      this.gameState.updateObjectState('basement_secret_wall', { examined: true });
      this.audioSystem?.playError();
      this.dialogueSystem.say(
        '亞歷克斯',
        def.getDescription(objState) + ' 請先到前台核對「旅客登記簿」取得四號房黃銅鑰匙！',
        'sad'
      );
      return { ok: false, action: 'blocked_missing_room4_key' };
    }

    this.gameState.setSelectedItem(null);
    this.gameState.setPuzzleStatus('p9_hidden_passage', 'in_progress');
    this.audioSystem?.playClick();
    this.eventBus?.emit(EVENTS.PUZZLE_MODAL_OPENED, { puzzleId: 'p9_hidden_passage' });
    return { ok: true, action: 'open_passage_puzzle' };
  }

  _interactAmonEcho(def, objState) {
    if (!objState.revealed) {
      this.audioSystem?.playClick();
      this.dialogueSystem.say('亞歷克斯', def.getDescription(objState), 'idle');
      return { ok: true, action: 'echo_unrevealed' };
    }

    this.gameState.updateObjectState('npc_amon_echo', { talked: true });
    this.gameState.addClue('clue_amon_echo');
    this.audioSystem?.playPickup();
    this.saveManager?.save('autosave');

    this.dialogueSystem.playSequence([
      {
        speaker: '阿蒙的殘影',
        charId: 'amon',
        emotion: 'sad',
        text: '終於有人察覺這份循環的真相了……這座城市為了躲避湮滅，才被封鎖在永無止境的七日之中。'
      },
      {
        speaker: '阿蒙的殘影',
        charId: 'amon',
        emotion: 'talking',
        text: '記住牆上掛鐘給你的三個數字吧，穿過七號房後的地下市場，真正的「時間核心」正在沙海深處等待你的最終抉擇。'
      }
    ]);
    return { ok: true, action: 'talk_amon_echo', clueId: 'clue_amon_echo' };
  }

  /* ==================== 場景 4：沙漠綠洲 ==================== */

  _interactWaterWheel(def, objState) {
    if (objState.repaired) {
      this.audioSystem?.playClick();
      this.dialogueSystem.say('亞歷克斯', def.getDescription(objState), 'happy');
      return { ok: true, action: 'inspect_repaired' };
    }
    this.gameState.updateObjectState('water_wheel', { examined: true });
    this.gameState.setPuzzleStatus('p10_irrigation_pipes', 'in_progress');
    this.audioSystem?.playClick();
    this.eventBus?.emit(EVENTS.PUZZLE_MODAL_OPENED, { puzzleId: 'p10_irrigation_pipes' });
    return { ok: true, action: 'open_irrigation_puzzle' };
  }

  _interactGlowingPlants(def, objState, selectedItemId) {
    if (objState.bloomed) {
      this.audioSystem?.playClick();
      this.dialogueSystem.say('亞歷克斯', def.getDescription(objState), 'happy');
      return { ok: true, action: 'inspect_bloomed' };
    }
    if (selectedItemId && selectedItemId !== 'glowing_seeds') {
      this.audioSystem?.playError();
      const msg = `「${ITEMS[selectedItemId]?.name}」無法種在發光植物培育槽裡，需要「發光綠洲種子」。`;
      this.dialogueSystem.say('亞歷克斯', msg, 'idle');
      return { ok: false, action: 'wrong_item', message: msg };
    }
    if (!this.gameState.hasItem('glowing_seeds')) {
      this.gameState.updateObjectState('glowing_plants', { examined: true });
      this.audioSystem?.playError();
      this.dialogueSystem.say('亞歷克斯', def.getDescription(objState), 'talking');
      return { ok: false, action: 'blocked_missing_seeds' };
    }
    this.gameState.setSelectedItem(null);
    this.gameState.setPuzzleStatus('p11_glowing_seeds', 'in_progress');
    this.audioSystem?.playClick();
    this.eventBus?.emit(EVENTS.PUZZLE_MODAL_OPENED, { puzzleId: 'p11_glowing_seeds' });
    return { ok: true, action: 'open_glowing_seeds_puzzle' };
  }

  _interactSluiceGate(def, objState, selectedItemId) {
    if (objState.opened) {
      this.audioSystem?.playClick();
      this.dialogueSystem.say('亞歷克斯', def.getDescription(objState), 'happy');
      return { ok: true, action: 'inspect_opened' };
    }
    if (selectedItemId && selectedItemId !== 'sluice_wrench') {
      this.audioSystem?.playError();
      const msg = `「${ITEMS[selectedItemId]?.name}」搬不動沉重的石閘閥門，需要「石製水閘扳手」。`;
      this.dialogueSystem.say('亞歷克斯', msg, 'idle');
      return { ok: false, action: 'wrong_item', message: msg };
    }
    if (!this.gameState.hasItem('sluice_wrench')) {
      this.gameState.updateObjectState('sluice_gate', { examined: true });
      this.audioSystem?.playError();
      this.dialogueSystem.say('亞歷克斯', def.getDescription(objState), 'sad');
      return { ok: false, action: 'blocked_missing_wrench' };
    }
    this.gameState.setSelectedItem(null);
    this.gameState.setPuzzleStatus('p12_sluice_gate', 'in_progress');
    this.audioSystem?.playClick();
    this.eventBus?.emit(EVENTS.PUZZLE_MODAL_OPENED, { puzzleId: 'p12_sluice_gate' });
    return { ok: true, action: 'open_sluice_puzzle' };
  }

  _interactOasisBridge(def, objState) {
    if (!objState.clueRead) {
      this.gameState.updateObjectState('oasis_bridge_clue', { examined: true, clueRead: true });
      this.gameState.addClue('clue_bridge_levels');
      this.gameState.addClue('clue_plant_cycle');
      this.audioSystem?.playPickup();
      this.saveManager?.save('autosave');
    } else {
      this.audioSystem?.playClick();
    }
    this.dialogueSystem.say('亞歷克斯', def.getDescription(this.gameState.getObjectState('oasis_bridge_clue')), 'talking');
    return { ok: true, action: 'read_oasis_bridge' };
  }

  /* ==================== 場景 5：被埋藏的地下市場 ==================== */

  _interactAncientScale(def, objState) {
    if (objState.balanced) {
      this.audioSystem?.playClick();
      this.dialogueSystem.say('亞歷克斯', def.getDescription(objState), 'happy');
      return { ok: true, action: 'inspect_balanced' };
    }
    this.gameState.updateObjectState('ancient_scale', { examined: true });
    this.gameState.setPuzzleStatus('p13_ancient_scale', 'in_progress');
    this.audioSystem?.playClick();
    this.eventBus?.emit(EVENTS.PUZZLE_MODAL_OPENED, { puzzleId: 'p13_ancient_scale' });
    return { ok: true, action: 'open_scale_puzzle' };
  }

  _interactTradeLedger(def, objState) {
    if (!objState.ledgerRead) {
      this.gameState.updateObjectState('trade_ledger_stall', { examined: true, ledgerRead: true });
      this.gameState.addClue('clue_scale_weight');
      this.gameState.addClue('clue_market_cipher');
      this.audioSystem?.playPickup();
      this.saveManager?.save('autosave');
      this.dialogueSystem.say('亞歷克斯', def.getDescription(this.gameState.getObjectState('trade_ledger_stall')), 'surprised');
      return { ok: true, action: 'read_trade_ledger' };
    }
    if (objState.solved) {
      this.audioSystem?.playClick();
      this.dialogueSystem.say('亞歷克斯', def.getDescription(objState), 'happy');
      return { ok: true, action: 'inspect_solved' };
    }
    this.gameState.setPuzzleStatus('p14_trade_cipher', 'in_progress');
    this.audioSystem?.playClick();
    this.eventBus?.emit(EVENTS.PUZZLE_MODAL_OPENED, { puzzleId: 'p14_trade_cipher' });
    return { ok: true, action: 'open_cipher_puzzle' };
  }

  _interactGoldenAltar(def, objState, selectedItemId) {
    if (objState.solved) {
      this.audioSystem?.playClick();
      this.dialogueSystem.say('亞歷克斯', def.getDescription(objState), 'happy');
      return { ok: true, action: 'inspect_solved' };
    }
    if (selectedItemId && selectedItemId !== 'market_token') {
      this.audioSystem?.playError();
      const msg = `「${ITEMS[selectedItemId]?.name}」與祭壇的天秤凹槽形狀不合，需要「地下市場通行代幣」。`;
      this.dialogueSystem.say('亞歷克斯', msg, 'idle');
      return { ok: false, action: 'wrong_item', message: msg };
    }
    if (!this.gameState.hasItem('market_token')) {
      this.gameState.updateObjectState('golden_altar', { examined: true });
      this.audioSystem?.playError();
      this.dialogueSystem.say('亞歷克斯', def.getDescription(objState), 'sad');
      return { ok: false, action: 'blocked_missing_token' };
    }
    this.gameState.setSelectedItem(null);
    this.gameState.setPuzzleStatus('p15_golden_statues', 'in_progress');
    this.audioSystem?.playClick();
    this.eventBus?.emit(EVENTS.PUZZLE_MODAL_OPENED, { puzzleId: 'p15_golden_statues' });
    return { ok: true, action: 'open_altar_puzzle' };
  }

  _interactHassanUnderground(def, objState) {
    if (!objState.talked) {
      this.gameState.updateObjectState('npc_hassan_underground', { talked: true });
      this.gameState.addClue('clue_altar_order');
      this.audioSystem?.playPickup();
      this.saveManager?.save('autosave');
      this.dialogueSystem.playSequence([
        {
          speaker: '哈桑',
          charId: 'hassan',
          emotion: 'surprised',
          text: '又見面了，旅人！別驚訝——這座地下市場過去專門交易能夠封存人類記憶的時間水晶。'
        },
        {
          speaker: '哈桑',
          charId: 'hassan',
          emotion: 'talking',
          text: '想要打開祭壇後面前往圖書館的路，三尊黃金雕像務必排對：「智慧貓頭鷹居首、銳眼獵鷹在側、守門胡狼殿後」！'
        }
      ]);
      return { ok: true, action: 'talk_hassan_underground', clueId: 'clue_altar_order' };
    }
    this.audioSystem?.playClick();
    this.dialogueSystem.playSequence([
      {
        speaker: '哈桑',
        charId: 'hassan',
        emotion: 'happy',
        text: def.getDescription(objState)
      }
    ]);
    return { ok: true, action: 'talk_hassan_underground' };
  }

  /* ==================== 場景 6：沙漠金字塔 ==================== */

  _interactSunDisc(def, objState, selectedItemId) {
    if (objState.solved) {
      this.audioSystem?.playClick();
      this.dialogueSystem.say('亞歷克斯', def.getDescription(objState), 'happy');
      return { ok: true, action: 'inspect_solved' };
    }
    if (selectedItemId && selectedItemId !== 'sun_lens') {
      this.audioSystem?.playError();
      const msg = `「${ITEMS[selectedItemId]?.name}」無法聚集頂端天光，需要「太陽聚光透鏡」。`;
      this.dialogueSystem.say('亞歷克斯', msg, 'idle');
      return { ok: false, action: 'wrong_item', message: msg };
    }
    if (!this.gameState.hasItem('sun_lens')) {
      this.gameState.updateObjectState('sun_disc_altar', { examined: true });
      this.audioSystem?.playError();
      this.dialogueSystem.say('亞歷克斯', def.getDescription(objState), 'sad');
      return { ok: false, action: 'blocked_missing_lens' };
    }
    this.gameState.setSelectedItem(null);
    this.gameState.setPuzzleStatus('p16_sun_disc_light', 'in_progress');
    this.audioSystem?.playClick();
    this.eventBus?.emit(EVENTS.PUZZLE_MODAL_OPENED, { puzzleId: 'p16_sun_disc_light' });
    return { ok: true, action: 'open_sun_disc_puzzle' };
  }

  _interactRotatingPillars(def, objState) {
    if (objState.aligned) {
      this.audioSystem?.playClick();
      this.dialogueSystem.say('亞歷克斯', def.getDescription(objState), 'happy');
      return { ok: true, action: 'inspect_aligned' };
    }
    this.gameState.updateObjectState('rotating_pillars', { examined: true });
    this.gameState.setPuzzleStatus('p17_rotating_pillars', 'in_progress');
    this.audioSystem?.playClick();
    this.eventBus?.emit(EVENTS.PUZZLE_MODAL_OPENED, { puzzleId: 'p17_rotating_pillars' });
    return { ok: true, action: 'open_pillars_puzzle' };
  }

  _interactAnimalStatues(def, objState, selectedItemId) {
    if (objState.solved) {
      this.audioSystem?.playClick();
      this.dialogueSystem.say('亞歷克斯', def.getDescription(objState), 'happy');
      return { ok: true, action: 'inspect_solved' };
    }
    if (selectedItemId && selectedItemId !== 'scarab_key') {
      this.audioSystem?.playError();
      const msg = `「${ITEMS[selectedItemId]?.name}」無法插入動物雕像的聖甲蟲鎖孔。`;
      this.dialogueSystem.say('亞歷克斯', msg, 'idle');
      return { ok: false, action: 'wrong_item', message: msg };
    }
    if (!this.gameState.getPuzzleState('p17_rotating_pillars')?.completed) {
      this.gameState.updateObjectState('animal_statues', { examined: true });
      this.audioSystem?.playError();
      this.dialogueSystem.say('亞歷克斯', '雕像基座仍被石柱連桿鎖死著！先解開左側「旋轉象形石柱」吧。', 'sad');
      return { ok: false, action: 'blocked_pillars_first' };
    }
    if (!this.gameState.hasItem('scarab_key')) {
      this.gameState.updateObjectState('animal_statues', { examined: true });
      this.audioSystem?.playError();
      this.dialogueSystem.say('亞歷克斯', def.getDescription(objState), 'sad');
      return { ok: false, action: 'blocked_missing_scarab_key' };
    }
    this.gameState.setSelectedItem(null);
    this.gameState.setPuzzleStatus('p18_animal_statues', 'in_progress');
    this.audioSystem?.playClick();
    this.eventBus?.emit(EVENTS.PUZZLE_MODAL_OPENED, { puzzleId: 'p18_animal_statues' });
    return { ok: true, action: 'open_statues_puzzle' };
  }

  _interactPyramidMural(def, objState) {
    if (!objState.muralRead) {
      this.gameState.updateObjectState('pyramid_mural_wall', { examined: true, muralRead: true });
      this.gameState.addClue('clue_sun_angles');
      this.gameState.addClue('clue_four_statues');
      this.audioSystem?.playPickup();
      this.saveManager?.save('autosave');
    } else {
      this.audioSystem?.playClick();
    }
    this.dialogueSystem.say('亞歷克斯', def.getDescription(this.gameState.getObjectState('pyramid_mural_wall')), 'surprised');
    return { ok: true, action: 'read_pyramid_mural' };
  }

  /* ==================== 場景 7：失落的地下圖書館 ==================== */

  _interactMira(def, objState) {
    if (!objState.met) {
      this.gameState.updateObjectState('npc_mira', { met: true });
      this.gameState.addClue('clue_mira_diaries');
      this.gameState.addClue('clue_history_order');
      this.audioSystem?.playPickup();
      this.saveManager?.save('autosave');
      this.dialogueSystem.playSequence([
        {
          speaker: '米拉',
          charId: 'mira',
          emotion: 'surprised',
          text: '又有一位還記得自己名字的探險者走進這裡了？我是守護這座藏書室的米拉。'
        },
        {
          speaker: '米拉',
          charId: 'mira',
          emotion: 'talking',
          text: '告訴你一個連阿蒙都不願多提的事實：我們的古文明其實早已知道時間循環的存在，而且先賢曾經成功逃離過一次！'
        },
        {
          speaker: '米拉',
          charId: 'mira',
          emotion: 'happy',
          text: '請先幫我依第 1、3、6、7 日順序整理書架上的日記，再用油燈照出你手中的星象圖，最後以圖書館印章將四段編年史重組於符文牆上。'
        }
      ]);
      return { ok: true, action: 'meet_mira' };
    }
    this.audioSystem?.playClick();
    this.dialogueSystem.playSequence([
      {
        speaker: '米拉',
        charId: 'mira',
        emotion: 'talking',
        text: def.getDescription(objState)
      }
    ]);
    return { ok: true, action: 'talk_mira' };
  }

  _interactSevenDiaries(def, objState) {
    if (objState.solved) {
      this.audioSystem?.playClick();
      this.dialogueSystem.say('亞歷克斯', def.getDescription(objState), 'happy');
      return { ok: true, action: 'inspect_solved' };
    }
    this.gameState.updateObjectState('seven_diaries_shelf', { examined: true });
    this.gameState.setPuzzleStatus('p19_seven_diaries', 'in_progress');
    this.audioSystem?.playClick();
    this.eventBus?.emit(EVENTS.PUZZLE_MODAL_OPENED, { puzzleId: 'p19_seven_diaries' });
    return { ok: true, action: 'open_diaries_puzzle' };
  }

  _interactSecretArchiveDesk(def, objState, selectedItemId) {
    if (objState.solved) {
      this.audioSystem?.playClick();
      this.dialogueSystem.say('亞歷克斯', def.getDescription(objState), 'happy');
      return { ok: true, action: 'inspect_solved' };
    }
    if (selectedItemId && selectedItemId !== 'torn_map' && selectedItemId !== 'ancient_lamp') {
      this.audioSystem?.playError();
      const msg = `「${ITEMS[selectedItemId]?.name}」對解讀星象圖沒有幫助，需要「破損的星象地圖」與「幽藍古代油燈」。`;
      this.dialogueSystem.say('亞歷克斯', msg, 'idle');
      return { ok: false, action: 'wrong_item', message: msg };
    }
    if (!this.gameState.hasItem('torn_map') || !this.gameState.hasItem('ancient_lamp')) {
      this.gameState.updateObjectState('secret_archive_desk', { examined: true });
      this.audioSystem?.playError();
      this.dialogueSystem.say('亞歷克斯', def.getDescription(objState), 'sad');
      return { ok: false, action: 'blocked_missing_map_or_lamp' };
    }
    this.gameState.setSelectedItem(null);
    this.gameState.setPuzzleStatus('p20_star_map_coords', 'in_progress');
    this.audioSystem?.playClick();
    this.eventBus?.emit(EVENTS.PUZZLE_MODAL_OPENED, { puzzleId: 'p20_star_map_coords' });
    return { ok: true, action: 'open_star_map_puzzle' };
  }

  _interactGlowingRuneWall(def, objState, selectedItemId) {
    if (objState.solved) {
      this.audioSystem?.playClick();
      this.dialogueSystem.say('亞歷克斯', def.getDescription(objState), 'happy');
      return { ok: true, action: 'inspect_solved' };
    }
    if (selectedItemId && selectedItemId !== 'library_seal') {
      this.audioSystem?.playError();
      const msg = `「${ITEMS[selectedItemId]?.name}」無法烙入符文牆中央的青銅印槽，需要「圖書館青銅印章」。`;
      this.dialogueSystem.say('亞歷克斯', msg, 'idle');
      return { ok: false, action: 'wrong_item', message: msg };
    }
    if (!this.gameState.hasItem('library_seal')) {
      this.gameState.updateObjectState('glowing_rune_wall', { examined: true });
      this.audioSystem?.playError();
      this.dialogueSystem.say('亞歷克斯', def.getDescription(objState), 'sad');
      return { ok: false, action: 'blocked_missing_seal' };
    }
    this.gameState.setSelectedItem(null);
    this.gameState.setPuzzleStatus('p21_history_scrolls', 'in_progress');
    this.audioSystem?.playClick();
    this.eventBus?.emit(EVENTS.PUZZLE_MODAL_OPENED, { puzzleId: 'p21_history_scrolls' });
    return { ok: true, action: 'open_history_puzzle' };
  }

  /* ==================== 場景 8：沙漠中的失落天文台 ==================== */

  _interactStarAstrolabe(def, objState, selectedItemId) {
    if (objState.solved) {
      this.audioSystem?.playClick();
      this.dialogueSystem.say('亞歷克斯', def.getDescription(objState), 'happy');
      return { ok: true, action: 'inspect_solved' };
    }
    if (selectedItemId && selectedItemId !== 'astrolabe_needle') {
      this.audioSystem?.playError();
      const msg = `「${ITEMS[selectedItemId]?.name}」無法裝入星盤中心，需要「星盤黃銅指針」。`;
      this.dialogueSystem.say('亞歷克斯', msg, 'idle');
      return { ok: false, action: 'wrong_item', message: msg };
    }
    if (!this.gameState.hasItem('astrolabe_needle')) {
      this.gameState.updateObjectState('star_astrolabe', { examined: true });
      this.audioSystem?.playError();
      this.dialogueSystem.say('亞歷克斯', def.getDescription(objState), 'sad');
      return { ok: false, action: 'blocked_missing_needle' };
    }
    this.gameState.setSelectedItem(null);
    this.gameState.setPuzzleStatus('p22_seven_star_crystals', 'in_progress');
    this.audioSystem?.playClick();
    this.eventBus?.emit(EVENTS.PUZZLE_MODAL_OPENED, { puzzleId: 'p22_seven_star_crystals' });
    return { ok: true, action: 'open_astrolabe_puzzle' };
  }

  _interactSundialMoon(def, objState) {
    if (objState.solved) {
      this.audioSystem?.playClick();
      this.dialogueSystem.say('亞歷克斯', def.getDescription(objState), 'happy');
      return { ok: true, action: 'inspect_solved' };
    }
    this.gameState.updateObjectState('sundial_moon_dial', { examined: true });
    this.gameState.setPuzzleStatus('p23_sundial_moon', 'in_progress');
    this.audioSystem?.playClick();
    this.eventBus?.emit(EVENTS.PUZZLE_MODAL_OPENED, { puzzleId: 'p23_sundial_moon' });
    return { ok: true, action: 'open_sundial_puzzle' };
  }

  _interactGiantTelescope(def, objState) {
    if (objState.solved) {
      this.audioSystem?.playClick();
      this.dialogueSystem.say('亞歷克斯', def.getDescription(objState), 'happy');
      return { ok: true, action: 'inspect_solved' };
    }
    if (!this.gameState.getPuzzleState('p23_sundial_moon')?.completed) {
      this.gameState.updateObjectState('giant_telescope', { examined: true });
      this.audioSystem?.playError();
      this.dialogueSystem.say('亞歷克斯', def.getDescription(objState), 'sad');
      return { ok: false, action: 'blocked_sundial_first' };
    }
    this.gameState.setPuzzleStatus('p24_seventh_day_star', 'in_progress');
    this.audioSystem?.playClick();
    this.eventBus?.emit(EVENTS.PUZZLE_MODAL_OPENED, { puzzleId: 'p24_seventh_day_star' });
    return { ok: true, action: 'open_telescope_puzzle' };
  }

  /* ==================== 場景 9：時間核心神殿 ==================== */

  _interactSevenDayRing(def, objState, selectedItemId) {
    if (objState.solved) {
      this.audioSystem?.playClick();
      this.dialogueSystem.say('亞歷克斯', def.getDescription(objState), 'happy');
      return { ok: true, action: 'inspect_solved' };
    }
    if (selectedItemId && selectedItemId !== 'time_core_key') {
      this.audioSystem?.playError();
      const msg = `「${ITEMS[selectedItemId]?.name}」沒有足夠的神聖能量啟動七日機械環，必須在背包鍛造「時間核心鑰匙」。`;
      this.dialogueSystem.say('亞歷克斯', msg, 'idle');
      return { ok: false, action: 'wrong_item', message: msg };
    }
    if (!this.gameState.hasItem('time_core_key')) {
      this.gameState.updateObjectState('seven_day_ring', { examined: true });
      this.audioSystem?.playError();
      this.dialogueSystem.say('亞歷克斯', def.getDescription(objState), 'sad');
      return { ok: false, action: 'blocked_missing_core_key' };
    }
    this.gameState.setSelectedItem(null);
    this.gameState.setPuzzleStatus('p25_seven_day_ring', 'in_progress');
    this.audioSystem?.playClick();
    this.eventBus?.emit(EVENTS.PUZZLE_MODAL_OPENED, { puzzleId: 'p25_seven_day_ring' });
    return { ok: true, action: 'open_ring_puzzle' };
  }

  _interactCrystalSlots(def, objState) {
    if (objState.solved) {
      this.audioSystem?.playClick();
      this.dialogueSystem.say('亞歷克斯', def.getDescription(objState), 'happy');
      return { ok: true, action: 'inspect_solved' };
    }
    if (!this.gameState.getPuzzleState('p25_seven_day_ring')?.completed) {
      this.gameState.updateObjectState('memory_crystal_slots', { examined: true });
      this.audioSystem?.playError();
      this.dialogueSystem.say('亞歷克斯', def.getDescription(objState), 'sad');
      return { ok: false, action: 'blocked_ring_first' };
    }
    this.gameState.setPuzzleStatus('p26_crystal_slots', 'in_progress');
    this.audioSystem?.playClick();
    this.eventBus?.emit(EVENTS.PUZZLE_MODAL_OPENED, { puzzleId: 'p26_crystal_slots' });
    return { ok: true, action: 'open_crystal_slots_puzzle' };
  }

  _interactGiantGears(def, objState) {
    if (objState.solved) {
      this.audioSystem?.playClick();
      this.dialogueSystem.say('亞歷克斯', def.getDescription(objState), 'happy');
      return { ok: true, action: 'inspect_solved' };
    }
    if (!this.gameState.getPuzzleState('p25_seven_day_ring')?.completed) {
      this.gameState.updateObjectState('giant_gears', { examined: true });
      this.audioSystem?.playError();
      this.dialogueSystem.say('亞歷克斯', def.getDescription(objState), 'sad');
      return { ok: false, action: 'blocked_ring_first' };
    }
    this.gameState.setPuzzleStatus('p27_temple_gears', 'in_progress');
    this.audioSystem?.playClick();
    this.eventBus?.emit(EVENTS.PUZZLE_MODAL_OPENED, { puzzleId: 'p27_temple_gears' });
    return { ok: true, action: 'open_gears_puzzle' };
  }

  /* ==================== 場景 10：第七天 — 消失的真相 ==================== */

  _interactAmonFinal(def, objState) {
    if (!objState.met) {
      this.gameState.updateObjectState('npc_amon_final', { met: true });
      this.gameState.addClue('clue_final_truth');
      this.gameState.updateQuestObjective('q10_final_seventh_day', 'talk_amon_final', true);
      this.audioSystem?.playPickup();
      this.saveManager?.save('autosave');

      this.dialogueSystem.playSequence([
        {
          speaker: '阿蒙',
          charId: 'amon',
          emotion: 'surprised',
          text: '你真的走到了這裡……而且這一次，你的眼神裡不再是完全的陌生。'
        },
        {
          speaker: '阿蒙',
          charId: 'amon',
          emotion: 'talking',
          text: '亞歷克斯，你從來不是第一次踏入這座城市的外來考古學家——當年為阻止沙海大災變而參與時間實驗的原始學者中，就有你。'
        },
        {
          speaker: '阿蒙',
          charId: 'amon',
          emotion: 'sad',
          text: '每一次循環重置，時間核心就會抹去一段記憶，讓你忘記自己的身分再一次寄信回來。如今你的全部線索都在手裡，抬頭去「七日時間沙漏核心」做最終抉擇吧！'
        }
      ]);
      return { ok: true, action: 'meet_amon_final', clueId: 'clue_final_truth' };
    }

    this.audioSystem?.playClick();
    this.dialogueSystem.playSequence([
      {
        speaker: '阿蒙',
        charId: 'amon',
        emotion: 'talking',
        text: def.getDescription(objState)
      }
    ]);
    return { ok: true, action: 'talk_amon_final' };
  }

  _interactFinalDiaryPedestal(def, objState) {
    this.gameState.updateObjectState('final_diary_pedestal', { examined: true });
    this.audioSystem?.playClick();
    this.dialogueSystem.say(
      '亞歷克斯',
      def.getDescription(objState, this.gameState.getRaw()),
      this.puzzleSystem.canUnlockTrueEnding().ok ? 'happy' : 'talking'
    );
    return { ok: true, action: 'inspect_final_diary' };
  }

  _interactTimeCoreDevice(def, objState) {
    this.gameState.updateObjectState('time_core_device', { examined: true });
    this.gameState.setPuzzleStatus('p28_final_memory_core', 'in_progress');
    this.audioSystem?.playClick();
    this.eventBus?.emit(EVENTS.PUZZLE_MODAL_OPENED, { puzzleId: 'p28_final_memory_core' });
    return { ok: true, action: 'open_final_ending_choice' };
  }
}
