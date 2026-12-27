/**
 * 全部八個主要場景基本資料、初始物件與線索定義
 */

export const SCENE_METADATA = {
  scene_01_station: {
    sceneId: "scene_01_station",
    order: 1,
    name: "場景 1｜午夜廢棄車站",
    shortName: "1.車站",
    clockLabel: "23:59",
    subtitle: "Midnight 23:59 · Abandoned European Station",
    initialUnlocked: true,
    defaultPlayerPos: { x: -3.2, y: 0, z: 2.8 }
  },
  scene_02_passenger: {
    sceneId: "scene_02_passenger",
    order: 2,
    name: "場景 2｜第一節車廂・空蕩的乘客車廂",
    shortName: "2.客車",
    clockLabel: "23:59 → 07:15",
    subtitle: "Carriage I · The Empty Passenger Coach",
    initialUnlocked: false,
    defaultPlayerPos: { x: -4.2, y: 0, z: 0.4 }
  },
  scene_03_dining: {
    sceneId: "scene_03_dining",
    order: 3,
    name: "場景 3｜第二節車廂・幽靈乘客餐車",
    shortName: "3.餐車",
    clockLabel: "23:59 · 記憶共鳴",
    subtitle: "Carriage II · The Phantom Dining Car",
    initialUnlocked: false,
    defaultPlayerPos: { x: -4.2, y: 0, z: 0.4 }
  },
  scene_04_luggage: {
    sceneId: "scene_04_luggage",
    order: 4,
    name: "場景 4｜第三節車廂・遺失的行李室",
    shortName: "4.行李室",
    clockLabel: "23:59 · 塵封貨物",
    subtitle: "Carriage III · The Lost Luggage Car",
    initialUnlocked: false,
    defaultPlayerPos: { x: -4.4, y: 0, z: 1.4 }
  },
  scene_05_control: {
    sceneId: "scene_05_control",
    order: 5,
    name: "場景 5｜第四節車廂・列車長控制室",
    shortName: "5.控制室",
    clockLabel: "23:59 · 蒸汽動力",
    subtitle: "Carriage IV · The Conductor's Control Room",
    initialUnlocked: false,
    defaultPlayerPos: { x: -4.2, y: 0, z: 1.2 }
  },
  scene_06_memory: {
    sceneId: "scene_06_memory",
    order: 6,
    name: "場景 6｜第五節車廂・被遺忘的記憶車廂",
    shortName: "6.記憶室",
    clockLabel: "時間裂縫",
    subtitle: "Carriage V · The Forgotten Memory Carriage",
    initialUnlocked: false,
    defaultPlayerPos: { x: -4.3, y: 0, z: 1.3 }
  },
  scene_07_impossible: {
    sceneId: "scene_07_impossible",
    order: 7,
    name: "場景 7｜第六節車廂・不存在的車廂",
    shortName: "7.夾縫車",
    clockLabel: "00:00",
    subtitle: "Carriage VI · The Impossible Carriage",
    initialUnlocked: false,
    defaultPlayerPos: { x: -4.4, y: 0, z: 1.0 }
  },
  scene_08_final: {
    sceneId: "scene_08_final",
    order: 8,
    name: "場景 8｜最後一節車廂・終點站的真相",
    shortName: "8.終點站",
    clockLabel: "黎明前夕",
    subtitle: "Final Carriage · Truth of the Terminal",
    initialUnlocked: false,
    defaultPlayerPos: { x: -4.5, y: 0, z: 1.2 }
  }
};

export const INITIAL_CLUE_DEFINITIONS = {
  // 場景 1～3
  clue_train_code: {
    clueId: "clue_train_code",
    sceneId: "scene_01_station",
    title: "公告欄班次密碼",
    text: "最後一班幽靈列車的緊急驗票密碼為發車時刻「2359」。"
  },
  clue_ticket_hidden_date: {
    clueId: "clue_ticket_hidden_date",
    sceneId: "scene_01_station",
    title: "車票隱藏日期",
    text: "在月台時鐘暖黃微光照射下，車票浮現出「11-13」的模糊鋼印日期。"
  },
  clue_seat_order: {
    clueId: "clue_seat_order",
    sceneId: "scene_02_passenger",
    title: "座位物品排列密碼",
    text: "乘客信件記載：左排 3 枚鈕扣、中排 1 朵乾花、右排 4 枚車票角——密碼為「314」。"
  },
  clue_photo_secret: {
    clueId: "clue_photo_secret",
    sceneId: "scene_02_passenger",
    title: "舊照片中的隱藏人物",
    text: "照片暗角站著手持懷錶的列車長與一名焦急的老婦，背面寫著她們最後見面的時刻「07:15」。"
  },
  clue_menu_order: {
    clueId: "clue_menu_order",
    sceneId: "scene_03_dining",
    title: "空白菜單上的餐點排列",
    text: "顯影後的菜單寫著：左側「湯品與紅酒杯」、中央「主餐銀盤與燭台」、右側「熱茶與甜點盤」。"
  },
  clue_table_numbers: {
    clueId: "clue_table_numbers",
    sceneId: "scene_03_dining",
    title: "餐桌隱藏數字",
    text: "菜單上對應左、中、右三道餐點的桌號標記依序組成三位數密碼「248」。"
  },
  clue_diary_reunion: {
    clueId: "clue_diary_reunion",
    sceneId: "scene_03_dining",
    title: "重逢晚餐的約定",
    text: "乘客日記提到：只要重新擺好母女倆約定的晚餐並敲響銀製服務鈴，遺忘的記憶便會被喚醒。"
  },

  // 場景 4～8
  clue_luggage_tag: {
    clueId: "clue_luggage_tag",
    sceneId: "scene_04_luggage",
    title: "貨物清單與行李標籤",
    text: "退役軍人的遺失軍用皮箱編號為「B-07」，裡面收著音樂盒零件與地圖殘片。"
  },
  clue_map_melody: {
    clueId: "clue_map_melody",
    sceneId: "scene_04_luggage",
    title: "完整地圖背面的音階",
    text: "拼合完整地圖後，背面五線譜標記著音樂盒正確旋律：「C - E - G - B」。"
  },
  clue_musicbox_message: {
    clueId: "clue_musicbox_message",
    sceneId: "scene_04_luggage",
    title: "音樂盒隱藏訊息",
    text: "軍人想起了那年橋樑坍塌的夜雨——控制室的操作員其實早已離去，列車靠懷錶餘溫自行行駛。"
  },
  clue_control_manual: {
    clueId: "clue_control_manual",
    sceneId: "scene_05_control",
    title: "蒸汽控制室操作手冊",
    text: "緊急重啟流程：電路設為【開 / 關 / 開】→ 開燃料閥並調至【75 PSI】→ 依序扳動【紅 → 銅 → 綠】控制桿。"
  },
  clue_conductor_secret: {
    clueId: "clue_conductor_secret",
    sceneId: "scene_05_control",
    title: "列車長的秘密記錄",
    text: "1994 年 11 月 13 日，一位母親在月台尋找孩子時遭遇事故；列車長接載了所有無家可歸的記憶。"
  },
  clue_gramophone_record: {
    clueId: "clue_gramophone_record",
    sceneId: "scene_06_memory",
    title: "童年玩具上的曲目提示",
    text: "破舊木馬底部刻著：「爸爸最喜歡在睡前放第 3 首《午夜搖籃曲》」。"
  },
  clue_zero_station: {
    clueId: "clue_zero_station",
    sceneId: "scene_07_impossible",
    title: "不存在車站與時間密碼",
    text: "1924 年古老車票指明「第零站：夾縫車站」位於兩界交會的 00:00，須將齒輪依 12 → 24 → 36 齒排列。"
  },
  clue_final_password: {
    clueId: "clue_final_password",
    sceneId: "scene_08_final",
    title: "列車長真實身分與最後密碼",
    text: "列車長正是當年守候在最後一節車廂的守護者，而你是唯一帶著「最後一張車票」的生還者；最後密碼為「1113」。"
  }
};

export function createInitialObjectsState() {
  return {
    // 場景 1：午夜廢棄車站
    station_notice_board: { sceneId: "scene_01_station", inspected: false },
    station_lost_suitcase: {
      sceneId: "scene_01_station",
      opened: false,
      ticketCollected: false,
      fuseCollected: false,
      emptied: false
    },
    station_clock: { sceneId: "scene_01_station", inspected: false, dateRevealed: false },
    station_broadcast: { sceneId: "scene_01_station", played: false },
    station_ticket_machine: {
      sceneId: "scene_01_station",
      repaired: false,
      codeEntered: false,
      validated: false
    },
    station_conductor: {
      sceneId: "scene_01_station",
      spoken: false,
      boardingApproved: false
    },

    // 場景 2：第一節車廂－空蕩的乘客車廂
    pcar_passenger_letter: { sceneId: "scene_02_passenger", read: false },
    pcar_old_photo: {
      sceneId: "scene_02_passenger",
      inspected: false,
      hiddenFigureFound: false,
      collected: false
    },
    pcar_broken_suitcase: {
      sceneId: "scene_02_passenger",
      unlocked: false,
      watchCollected: false,
      keyCollected: false,
      emptied: false
    },
    pcar_wall_clock: {
      sceneId: "scene_02_passenger",
      repaired: false,
      working: false,
      timeSet: "23:59"
    },
    pcar_girl_ghost: {
      sceneId: "scene_02_passenger",
      spoken: false,
      memoryRestored: false,
      keyGiven: false
    },
    pcar_door_to_dining: { sceneId: "scene_02_passenger", locked: true, opened: false },
    pcar_door_to_station: { sceneId: "scene_02_passenger", opened: true },

    // 場景 3：第二節車廂－幽靈乘客餐車
    dcar_broken_bottle: {
      sceneId: "scene_03_dining",
      inspected: false,
      clapperCollected: false,
      clothCollected: false,
      emptied: false
    },
    dcar_blank_menu: { sceneId: "scene_03_dining", revealed: false },
    dcar_passenger_diary: { sceneId: "scene_03_dining", read: false },
    dcar_nostalgic_photo: { sceneId: "scene_03_dining", inspected: false },
    dcar_dining_table: { sceneId: "scene_03_dining", arranged: false },
    dcar_serving_cart: {
      sceneId: "scene_03_dining",
      unlocked: false,
      locketCollected: false,
      emptied: false
    },
    dcar_service_bell: { sceneId: "scene_03_dining", repaired: false, rung: false },
    dcar_elderly_lady: {
      sceneId: "scene_03_dining",
      spoken: false,
      memoryRestored: false,
      passGiven: false
    },
    dcar_retired_soldier: { sceneId: "scene_03_dining", spoken: false, memoryHintGiven: false },
    dcar_door_to_luggage: { sceneId: "scene_03_dining", locked: true, opened: false },
    dcar_door_to_passenger: { sceneId: "scene_03_dining", opened: true },

    // 場景 4：第三節車廂－遺失的行李室
    lcar_cargo_manifest: { sceneId: "scene_04_luggage", read: false },
    lcar_keyring: { sceneId: "scene_04_luggage", collected: false },
    lcar_tagged_trunks: {
      sceneId: "scene_04_luggage",
      unlocked: false,
      mapBCollected: false,
      cylinderCollected: false,
      emptied: false
    },
    lcar_torn_map: { sceneId: "scene_04_luggage", mapACollected: false },
    lcar_music_box: {
      sceneId: "scene_04_luggage",
      cylinderInserted: false,
      solved: false,
      keyCollected: false
    },
    lcar_door_to_control: { sceneId: "scene_04_luggage", locked: true, opened: false },
    lcar_door_to_dining: { sceneId: "scene_04_luggage", opened: true },

    // 場景 5：第四節車廂－列車長控制室
    ccar_manual: { sceneId: "scene_05_control", read: false },
    ccar_circuit_panel: { sceneId: "scene_05_control", repaired: false },
    ccar_fuel_valve: { sceneId: "scene_05_control", opened: false },
    ccar_pressure_gauge: { sceneId: "scene_05_control", calibrated: false, pressure: 25 },
    ccar_direction_levers: { sceneId: "scene_05_control", activated: false },
    ccar_conductor_watch: {
      sceneId: "scene_05_control",
      opened: false,
      logCollected: false,
      badgeCollected: false,
      emptied: false
    },
    ccar_door_to_memory: { sceneId: "scene_05_control", locked: true, opened: false },
    ccar_door_to_luggage: { sceneId: "scene_05_control", opened: true },

    // 場景 6：第五節車廂－被遺忘的記憶車廂
    mcar_mystery_man: { sceneId: "scene_06_memory", spoken: false, memoryRestored: false },
    mcar_childhood_toy: {
      sceneId: "scene_06_memory",
      inspected: false,
      blueCrystalCollected: false
    },
    mcar_floating_photos: {
      sceneId: "scene_06_memory",
      solved: false,
      shardCollected: false
    },
    mcar_broken_mirror: {
      sceneId: "scene_06_memory",
      repaired: false,
      recordCollected: false
    },
    mcar_gramophone: {
      sceneId: "scene_06_memory",
      played: false,
      goldCrystalCollected: false
    },
    mcar_crystal_pedestal: {
      sceneId: "scene_06_memory",
      bluePlaced: false,
      goldPlaced: false,
      completed: false
    },
    mcar_door_to_impossible: { sceneId: "scene_06_memory", locked: true, opened: false },
    mcar_door_to_control: { sceneId: "scene_06_memory", opened: true },

    // 場景 7：第六節車廂－不存在的車廂
    icar_old_ticket: { sceneId: "scene_07_impossible", inspected: false, collected: false },
    icar_route_map: {
      sceneId: "scene_07_impossible",
      stationFound: false,
      gearCollected: false
    },
    icar_broken_clock: { sceneId: "scene_07_impossible", aligned: false, timeSet: "23:59" },
    icar_time_gears: { sceneId: "scene_07_impossible", solved: false },
    icar_door_to_final: { sceneId: "scene_07_impossible", locked: true, opened: false },
    icar_door_to_memory: { sceneId: "scene_07_impossible", opened: true },

    // 場景 8：最後一節車廂－終點站的真相
    fcar_identity_file: { sceneId: "scene_08_final", read: false },
    fcar_last_ticket: { sceneId: "scene_08_final", collected: false },
    fcar_memory_core: { sceneId: "scene_08_final", activated: false },
    fcar_time_machine: { sceneId: "scene_08_final", repaired: false },
    fcar_terminal_console: { sceneId: "scene_08_final", endingChosen: null },
    fcar_door_to_impossible: { sceneId: "scene_08_final", opened: true }
  };
}
