/**
 * 解謎註冊表（唯一 puzzleId 定義）
 * 涵蓋場景 1 至場景 8 共 31 項解謎
 */

export const PUZZLE_DEFINITIONS = {
  // ====== 場景 1：午夜廢棄車站 ======
  puzzle_s1_ticket_date: {
    puzzleId: "puzzle_s1_ticket_date",
    sceneId: "scene_01_station",
    title: "找出車票上的隱藏日期",
    initialStatus: "available",
    requirements: "取得【神秘車票】並在月台時鐘暖黃微光下檢視"
  },
  puzzle_s1_repair_machine: {
    puzzleId: "puzzle_s1_repair_machine",
    sceneId: "scene_01_station",
    title: "修復廢棄售票機",
    initialStatus: "available",
    requirements: "取得【黃銅齒輪保險絲】並安裝至售票機"
  },
  puzzle_s1_train_password: {
    puzzleId: "puzzle_s1_train_password",
    sceneId: "scene_01_station",
    title: "輸入列車密碼驗證車票",
    initialStatus: "available",
    requirements: "已修復售票機、找出車票隱藏日期，並從公告欄得知班次密碼 2359"
  },
  puzzle_s1_board_train: {
    puzzleId: "puzzle_s1_board_train",
    sceneId: "scene_01_station",
    title: "出示車票登上幽靈列車",
    initialStatus: "available",
    requirements: "持有【已驗證的幽靈車票】並向列車長出示"
  },

  // ====== 場景 2：第一節車廂－空蕩的乘客車廂 ======
  puzzle_s2_suitcase_code: {
    puzzleId: "puzzle_s2_suitcase_code",
    sceneId: "scene_02_passenger",
    title: "解開破損行李箱密碼鎖",
    initialStatus: "available",
    requirements: "從乘客留下的信件得知座位物品排列密碼 314"
  },
  puzzle_s2_hidden_photo: {
    puzzleId: "puzzle_s2_hidden_photo",
    sceneId: "scene_02_passenger",
    title: "找出舊照片中隱藏的人物",
    initialStatus: "available",
    requirements: "仔細檢查舊照片暗角中的列車長與老婦身影"
  },
  puzzle_s2_time_clock: {
    puzzleId: "puzzle_s2_time_clock",
    sceneId: "scene_02_passenger",
    title: "利用懷錶校準車廂壁鐘",
    initialStatus: "available",
    requirements: "組合【已修復的懷錶】並依照片線索將壁鐘調至 07:15"
  },
  puzzle_s2_girl_memory: {
    puzzleId: "puzzle_s2_girl_memory",
    sceneId: "scene_02_passenger",
    title: "喚醒第一位乘客（小女孩）的記憶",
    initialStatus: "available",
    requirements: "校準車廂壁鐘後與小女孩對話"
  },

  // ====== 場景 3：第二節車廂－幽靈乘客餐車 ======
  puzzle_s3_reveal_menu: {
    puzzleId: "puzzle_s3_reveal_menu",
    sceneId: "scene_03_dining",
    title: "顯影空白菜單上的字跡",
    initialStatus: "available",
    requirements: "使用【沾酒餐巾】擦拭空白菜單"
  },
  puzzle_s3_meal_arrangement: {
    puzzleId: "puzzle_s3_meal_arrangement",
    sceneId: "scene_03_dining",
    title: "還原餐桌上的正確餐點排列",
    initialStatus: "available",
    requirements: "顯影菜單後依序排列左（湯品紅酒）、中（主餐燭台）、右（熱茶甜點）"
  },
  puzzle_s3_cart_code: {
    puzzleId: "puzzle_s3_cart_code",
    sceneId: "scene_03_dining",
    title: "解開古老餐車隱藏數字鎖",
    initialStatus: "available",
    requirements: "從顯影菜單與餐桌記號取得數字 248"
  },
  puzzle_s3_repair_bell: {
    puzzleId: "puzzle_s3_repair_bell",
    sceneId: "scene_03_dining",
    title: "修復銀製服務鈴",
    initialStatus: "available",
    requirements: "取得【銀質鈴錘】並裝回服務鈴"
  },
  puzzle_s3_dining_memory: {
    puzzleId: "puzzle_s3_dining_memory",
    sceneId: "scene_03_dining",
    title: "敲響服務鈴並喚醒餐車幽靈記憶",
    initialStatus: "available",
    requirements: "擺妥餐點、敲響已修復的服務鈴並持有【母女黃銅項墜】與老婦對話"
  },

  // ====== 場景 4：第三節車廂－遺失的行李室 ======
  puzzle_s4_find_trunk: {
    puzzleId: "puzzle_s4_find_trunk",
    sceneId: "scene_04_luggage",
    title: "依標籤與鑰匙開啟正確行李箱",
    initialStatus: "available",
    requirements: "讀貨物清單確認軍人編號 B-07，持【行李室黃銅鑰匙串】開啟 B-07 行李箱"
  },
  puzzle_s4_map_puzzle: {
    puzzleId: "puzzle_s4_map_puzzle",
    sceneId: "scene_04_luggage",
    title: "拼湊破碎列車地圖",
    initialStatus: "available",
    requirements: "收集【破舊地圖左半】與【破舊地圖右半】於背包中組合"
  },
  puzzle_s4_music_box: {
    puzzleId: "puzzle_s4_music_box",
    sceneId: "scene_04_luggage",
    title: "奏響神秘音樂盒取得隱藏訊息",
    initialStatus: "available",
    requirements: "裝入【音樂盒黃銅滾軸】並依地圖旋律【C - E - G - B】演奏"
  },

  // ====== 場景 5：第四節車廂－列車長控制室 ======
  puzzle_s5_circuit_repair: {
    puzzleId: "puzzle_s5_circuit_repair",
    sceneId: "scene_05_control",
    title: "修復電路控制面板",
    initialStatus: "available",
    requirements: "依操作手冊將三組開關設為【開 / 關 / 開】恢復控制室照明"
  },
  puzzle_s5_steam_pressure: {
    puzzleId: "puzzle_s5_steam_pressure",
    sceneId: "scene_05_control",
    title: "打開燃料閥並校準蒸汽壓力",
    initialStatus: "available",
    requirements: "開啟燃料控制閥後將蒸汽壓力表調整至 75 PSI"
  },
  puzzle_s5_lever_sequence: {
    puzzleId: "puzzle_s5_lever_sequence",
    sceneId: "scene_05_control",
    title: "依正確順序操作方向控制桿",
    initialStatus: "available",
    requirements: "在蒸汽壓力達 75 PSI 後，依序扳動【紅 → 銅 → 綠】控制桿"
  },
  puzzle_s5_secret_record: {
    puzzleId: "puzzle_s5_secret_record",
    sceneId: "scene_05_control",
    title: "發現列車長留下的秘密記錄",
    initialStatus: "available",
    requirements: "恢復動力後打開列車長懷錶暗屜，取得日誌與通行徽章"
  },

  // ====== 場景 6：第五節車廂－被遺忘的記憶車廂 ======
  puzzle_s6_photo_memory: {
    puzzleId: "puzzle_s6_photo_memory",
    sceneId: "scene_06_memory",
    title: "重組牆面漂浮照片的時間記憶",
    initialStatus: "available",
    requirements: "依正確事件先後順序排列三張漂浮照片"
  },
  puzzle_s6_mirror_room: {
    puzzleId: "puzzle_s6_mirror_room",
    sceneId: "scene_06_memory",
    title: "補全破碎鏡子找出隱藏房間",
    initialStatus: "available",
    requirements: "將【銀框破鏡片】裝回破碎鏡面，發現隱藏的黑膠唱片"
  },
  puzzle_s6_gramophone: {
    puzzleId: "puzzle_s6_gramophone",
    sceneId: "scene_06_memory",
    title: "播放留聲機中的正確音樂",
    initialStatus: "available",
    requirements: "使用【午夜搖籃曲黑膠唱片】播放第 3 首《午夜搖籃曲》"
  },
  puzzle_s6_place_crystals: {
    puzzleId: "puzzle_s6_place_crystals",
    sceneId: "scene_06_memory",
    title: "將雙色記憶水晶放入基座",
    initialStatus: "available",
    requirements: "將【蔚藍記憶水晶】與【鎏金記憶水晶】放入中央記憶基座喚醒神秘男子"
  },

  // ====== 場景 7：第六節車廂－不存在的車廂 ======
  puzzle_s7_hidden_station: {
    puzzleId: "puzzle_s7_hidden_station",
    sceneId: "scene_07_impossible",
    title: "找出不存在車站的真正位置",
    initialStatus: "available",
    requirements: "檢視【1924 年古老車票】並於路線圖定位「第零站：夾縫車站」"
  },
  puzzle_s7_broken_clock: {
    puzzleId: "puzzle_s7_broken_clock",
    sceneId: "scene_07_impossible",
    title: "將破碎時鐘調整至零點時刻",
    initialStatus: "available",
    requirements: "依古老車票提示將破碎時鐘調至 00:00"
  },
  puzzle_s7_gear_order: {
    puzzleId: "puzzle_s7_gear_order",
    sceneId: "scene_07_impossible",
    title: "依時間線索排列時間齒輪",
    initialStatus: "available",
    requirements: "破碎時鐘歸零後，持【時間齒輪】依 12 → 24 → 36 齒排列齒輪陣"
  },

  // ====== 場景 8：最後一節車廂－終點站的真相 ======
  puzzle_s8_conductor_truth: {
    puzzleId: "puzzle_s8_conductor_truth",
    sceneId: "scene_08_final",
    title: "揭開列車長與玩家之間的真正關係",
    initialStatus: "available",
    requirements: "閱讀終點車廂的【列車長真實身分文件】"
  },
  puzzle_s8_memory_core: {
    puzzleId: "puzzle_s8_memory_core",
    sceneId: "scene_08_final",
    title: "將乘客記憶碎片放回記憶核心",
    initialStatus: "available",
    requirements: "已恢復前段乘客記憶並啟動中央【乘客記憶核心】"
  },
  puzzle_s8_repair_machine: {
    puzzleId: "puzzle_s8_repair_machine",
    sceneId: "scene_08_final",
    title: "修復巨型時間機械並解開最後密碼",
    initialStatus: "available",
    requirements: "啟動記憶核心與閱讀身分文件後，輸入最後密碼 1113"
  },
  puzzle_s8_final_choice: {
    puzzleId: "puzzle_s8_final_choice",
    sceneId: "scene_08_final",
    title: "決定列車最終目的地（三重結局）",
    initialStatus: "available",
    requirements: "修復時間機械並取得【最後一張車票】後，於終點站控制裝置做出抉擇"
  }
};
