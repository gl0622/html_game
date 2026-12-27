/**
 * 任務註冊表（唯一 questId 定義）
 * 涵蓋第一章至第八章全主線任務
 */

export const QUEST_DEFINITIONS = {
  quest_s1_board_train: {
    questId: "quest_s1_board_train",
    sceneId: "scene_01_station",
    title: "第一章｜登上午夜幽靈列車",
    initialStatus: "active",
    objectiveLabels: {
      revealTicketDate: "找出車票上的隱藏日期（11-13）",
      repairTicketMachine: "使用黃銅保險絲修復售票機",
      validateTicket: "輸入列車密碼 2359 驗證車票",
      boardTrain: "向列車長出示車票登上列車"
    }
  },
  quest_s2_passenger_memory: {
    questId: "quest_s2_passenger_memory",
    sceneId: "scene_02_passenger",
    title: "第二章｜第一節車廂的靜止時光",
    initialStatus: "not_started",
    objectiveLabels: {
      unlockSuitcase: "解開破損行李箱（密碼 314）取得懷錶與發條",
      findHiddenFigure: "檢查舊照片找出隱藏人物與約定時刻 07:15",
      repairWallClock: "組裝懷錶並將車廂壁鐘校準至 07:15",
      restoreGirlMemory: "喚醒小女孩的記憶並取得餐車鑰匙",
      unlockDiningCar: "開啟通往第二節餐車的大門"
    }
  },
  quest_s3_dining_memory: {
    questId: "quest_s3_dining_memory",
    sceneId: "scene_03_dining",
    title: "第三章｜重逢的幽靈晚餐",
    initialStatus: "not_started",
    objectiveLabels: {
      revealMenu: "以沾酒餐巾顯影空白菜單",
      arrangeDinner: "還原餐桌上的正確晚餐排列",
      unlockServingCart: "輸入隱藏數字 248 解開古老餐車取得項墜",
      repairAndRingBell: "修復服務鈴並在擺妥餐桌後敲響",
      restoreLadyMemory: "持項墜與老婦對話喚醒記憶",
      unlockLuggageCar: "使用通行證解鎖第三節行李室大門"
    }
  },
  quest_s4_luggage_mystery: {
    questId: "quest_s4_luggage_mystery",
    sceneId: "scene_04_luggage",
    title: "第四章｜遺失行李室的旋律",
    initialStatus: "not_started",
    objectiveLabels: {
      findTrunk: "依貨物清單持鑰匙開啟編號 B-07 行李箱",
      completeMap: "收集兩半破舊地圖並於背包組合完整地圖",
      solveMusicBox: "裝入滾軸並奏出 C-E-G-B 取得控制室鑰匙",
      unlockControlRoom: "開啟通往第四節列車長控制室的鐵門"
    }
  },
  quest_s5_control_room: {
    questId: "quest_s5_control_room",
    sceneId: "scene_05_control",
    title: "第五章｜無人駕駛的控制室",
    initialStatus: "not_started",
    objectiveLabels: {
      repairCircuit: "將電路面板設為【開/關/開】恢復供電",
      setSteamPressure: "開啟燃料閥並調整蒸汽壓力至 75 PSI",
      pullLevers: "依【紅 → 銅 → 綠】順序操作方向控制桿",
      readSecretLog: "開啟列車長暗屜取得日誌與通行徽章",
      unlockMemoryCar: "使用通行徽章進入第五節記憶車廂"
    }
  },
  quest_s6_memory_carriage: {
    questId: "quest_s6_memory_carriage",
    sceneId: "scene_06_memory",
    title: "第六章｜被遺忘的記憶裂縫",
    initialStatus: "not_started",
    objectiveLabels: {
      arrangePhotos: "依時間順序重組漂浮照片取得破鏡片",
      fixMirror: "將破鏡片裝回破碎鏡子取得黑膠唱片",
      playGramophone: "於留聲機播放《No.3 午夜搖籃曲》取得鎏金水晶",
      placeCrystals: "將雙色記憶水晶放入基座並開啟第六節車門"
    }
  },
  quest_s7_impossible_car: {
    questId: "quest_s7_impossible_car",
    sceneId: "scene_07_impossible",
    title: "第七章｜不存在的車廂與第零站",
    initialStatus: "not_started",
    objectiveLabels: {
      findZeroStation: "於路線圖定位夾縫車站取得時間齒輪",
      alignBrokenClock: "將破碎時鐘調整至 00:00",
      orderTimeGears: "依 12 → 24 → 36 齒排列時間齒輪並開啟最終車門"
    }
  },
  quest_s8_final_truth: {
    questId: "quest_s8_final_truth",
    sceneId: "scene_08_final",
    title: "最終章｜終點站的真相與抉擇",
    initialStatus: "not_started",
    objectiveLabels: {
      uncoverTruth: "閱讀列車長真實身分文件並拾取最後一張車票",
      activateMemoryCore: "將全體乘客記憶碎片放入中央記憶核心",
      repairTimeMachine: "輸入最後密碼 1113 修復巨型時間機械",
      chooseEnding: "於終點站控制裝置決定列車最終命運"
    }
  }
};
