/**
 * 場景 4～8 統一互動處理模組（LateScenesHandlers）
 * 維持單向依賴：僅由 InteractionSystem 匯入委派呼叫
 */

export const LATE_OBJECT_TITLES = {
  // 場景 4：遺失的行李室
  lcar_cargo_manifest: "褪色貨物清單",
  lcar_keyring: "貨架黃銅鑰匙串",
  lcar_tagged_trunks: "編號行李箱群（A-03 / B-07 / C-12）",
  lcar_torn_map: "破損地板下的地圖殘片",
  lcar_music_box: "神秘八音盒",
  lcar_door_to_control: "往第四節控制室的門",
  lcar_door_to_dining: "返回第二節餐車的門",

  // 場景 5：列車長控制室
  ccar_manual: "列車操作手冊",
  ccar_circuit_panel: "電路控制面板",
  ccar_fuel_valve: "燃料控制閥",
  ccar_pressure_gauge: "蒸汽壓力表",
  ccar_direction_levers: "機械方向控制桿",
  ccar_conductor_watch: "列車長懷錶暗屜",
  ccar_door_to_memory: "往第五節記憶車廂的門",
  ccar_door_to_luggage: "返回第三節行李室的門",

  // 場景 6：被遺忘的記憶車廂
  mcar_mystery_man: "神秘男子",
  mcar_childhood_toy: "乘客的童年木馬玩具",
  mcar_floating_photos: "漂浮的記憶照片",
  mcar_broken_mirror: "破碎的銀框鏡子",
  mcar_gramophone: "古老留聲機",
  mcar_crystal_pedestal: "記憶水晶基座",
  mcar_door_to_impossible: "往第六節車廂的門",
  mcar_door_to_control: "返回第四節控制室的門",

  // 場景 7：不存在的車廂
  icar_old_ticket: "1924 年古老車票",
  icar_route_map: "扭曲的列車路線圖",
  icar_broken_clock: "破碎時鐘",
  icar_time_gears: "巨型時間齒輪陣",
  icar_door_to_final: "往最後一節車廂的大門",
  icar_door_to_memory: "返回第五節記憶車廂的門",

  // 場景 8：最後一節車廂－終點站的真相
  fcar_identity_file: "列車長的真實身分文件",
  fcar_last_ticket: "最後一張車票",
  fcar_memory_core: "乘客記憶核心",
  fcar_time_machine: "巨型時間機械",
  fcar_terminal_console: "終點站控制裝置",
  fcar_door_to_impossible: "返回第六節車廂的門"
};

export function getLateDynamicDescription(objectId, s, inventory) {
  const obj = s.objects[objectId];
  if (!obj) return null;

  switch (objectId) {
    // ====== 場景 4 ======
    case "lcar_cargo_manifest":
      return obj.read
        ? "貨物清單寫明：「退役軍人之隨行軍用皮箱已貼標籤【B-07】，內含私人物品與八音盒零件。」"
        : "貨箱上壓著一張褪色的鐵路貨物清單，墨跡尚可辨認。";

    case "lcar_keyring":
      return obj.collected
        ? "貨架掛鉤已經空了，【行李室黃銅鑰匙串】已在你的背包中。"
        : "生鏽鐵鉤上掛著一串沈甸甸的【行李室黃銅鑰匙串】。";

    case "lcar_tagged_trunks": {
      if (!obj.unlocked) {
        return "狹窄貨架旁堆著三只上鎖的舊皮箱，分別貼著【A-03】、【B-07】與【C-12】貨物標籤。";
      }
      const hasB = !obj.mapBCollected;
      const hasCyl = !obj.cylinderCollected;
      if (hasB && hasCyl) {
        return "已開啟的 B-07 軍用皮箱內放著【破舊地圖右半】與一枚【音樂盒黃銅滾軸】。";
      }
      if (!hasB && hasCyl) {
        return "B-07 軍用皮箱裡還剩一枚【音樂盒黃銅滾軸】。";
      }
      if (hasB && !hasCyl) {
        return "B-07 軍用皮箱裡還留著一張【破舊地圖右半】。";
      }
      return "B-07 軍用皮箱已經清空了。";
    }

    case "lcar_torn_map":
      return obj.mapACollected
        ? "破損木地板縫隙裡已經沒有其他地圖殘片了。"
        : "翹起的破損木地板縫隙中卡著一張【破舊地圖左半】。";

    case "lcar_music_box":
      if (obj.keyCollected) {
        return "神秘八音盒的暗格已經開啟，【控制室黃銅鑰匙】已收進背包，餘音仍在空氣中迴盪。";
      }
      if (obj.solved) {
        return "八音盒奏出優雅的「C - E - G - B」旋律並彈開了暗格！裡面躺著【控制室黃銅鑰匙】。";
      }
      if (obj.cylinderInserted) {
        return "你已裝入黃銅滾軸，現在只要依完整地圖上的音階順序撥奏 4 個音符即可開啟暗格。";
      }
      return "木桌上放著一只精緻的黃銅八音盒，掀開盒蓋卻發現內部缺少了黃銅滾軸。";

    case "lcar_door_to_control":
      return obj.opened
        ? "通往第四節列車長控制室的鐵門已經開啟，裡面透出儀表板的橘紅與暖黃微光。"
        : "通往第四節列車長控制室的厚重鐵門上鎖了，需要【控制室黃銅鑰匙】。";

    case "lcar_door_to_dining":
      return "後方連通第二節幽靈乘客餐車，隨時可以回去確認線索。";

    // ====== 場景 5 ======
    case "ccar_manual":
      return obj.read
        ? "操作手冊記載：「① 電路面板設為【開 / 關 / 開】→ ② 打開燃料閥並將蒸汽壓力調至【75 PSI】→ ③ 依序扳動【紅 → 銅 → 綠】控制桿。」"
        : "控制台側邊放著一本皮面裝訂的《蒸汽列車緊急操作手冊》。";

    case "ccar_circuit_panel":
      return obj.repaired
        ? "電路控制面板的三組開關（開 / 關 / 開）正穩定供電，控制室暖黃照明全面恢復。"
        : "牆側電路控制面板跳脫斷電，共有三組主開關等待依手冊重新設定。";

    case "ccar_fuel_valve":
      return obj.opened
        ? "黃銅燃料控制閥已經完全打開，高壓蒸汽正呼嘯湧入主鍋爐。"
        : "大型紅色手輪燃料閥目前處於緊閉狀態，阻斷了蒸汽管線。";

    case "ccar_pressure_gauge":
      return obj.calibrated
        ? "蒸汽壓力表指針穩穩指在 75 PSI 綠色標準工作區間！"
        : `大型黃銅蒸汽壓力表目前讀數僅為 ${obj.pressure} PSI，需要配合手冊調整至正確工作壓力。`;

    case "ccar_direction_levers":
      return obj.activated
        ? "紅、銅、綠三支機械方向控制桿已依序鎖定就位，紅色警示燈轉為穩定的航行暖光。"
        : "控制台前並列著紅、銅、綠三支厚重機械控制桿，必須在壓力穩定後依正確順序扳動。";

    case "ccar_conductor_watch": {
      if (!s.objects.ccar_direction_levers.activated) {
        return "列車長懷錶旁的黃銅暗屜被動力安全鎖扣住，需先完全恢復控制室動力系統才能開啟。";
      }
      if (!obj.opened) {
        return "動力恢復後，列車長懷錶旁的黃銅暗屜已經彈開一條縫隙！";
      }
      const hasLog = !obj.logCollected;
      const hasBadge = !obj.badgeCollected;
      if (hasLog && hasBadge) {
        return "暗屜內放著【列車長的秘密記錄】與一枚【記憶車廂通行徽章】。";
      }
      if (!hasLog && hasBadge) {
        return "暗屜內還留著一枚【記憶車廂通行徽章】。";
      }
      if (hasLog && !hasBadge) {
        return "暗屜內還放著一本【列車長的秘密記錄】。";
      }
      return "列車長懷錶旁的暗屜已經清空了。";
    }

    case "ccar_door_to_memory":
      return obj.opened
        ? "通往第五節被遺忘的記憶車廂大門已經打開，門縫透出金青交織的奇異光芒。"
        : "通往第五節記憶車廂的門鎖上刻著雙色徽章凹槽，需要【記憶車廂通行徽章】。";

    case "ccar_door_to_luggage":
      return "後方連通第三節遺失的行李室，隨時可以返回查看。";

    // ====== 場景 6 ======
    case "mcar_mystery_man":
      if (obj.memoryRestored) {
        return "神秘男子身上籠罩的迷霧散去：「我想起來了……這班列車並非帶人離開，而是為了讓遺忘者彼此道別。前進吧，最後的真相就在前方。」";
      }
      return obj.spoken
        ? "神秘男子望著中央的記憶基座低聲說：「將兩顆記憶水晶放回基座，你就能看見我們共同失去的過去。」"
        : "穿著深墨藍長風衣的神秘男子靜靜站在空間裂縫旁，似乎早就知道你的到來。";

    case "mcar_childhood_toy":
      if (obj.blueCrystalCollected) {
        return "木馬旁邊已經沒有其他物品，底座刻著的「第 3 首《午夜搖籃曲》」仍清晰可見。";
      }
      return obj.inspected
        ? "小木馬底座刻著：「爸爸最喜歡在睡前放第 3 首《午夜搖籃曲》」，馬鞍旁還閃著一顆【蔚藍記憶水晶】！"
        : "地板時間裂縫旁擺著一只褪色的童年木馬玩具，散發著淡淡的微光。";

    case "mcar_floating_photos":
      if (obj.shardCollected) {
        return "三張漂浮照片已在空中安靜定格，展現著列車啟程、雨夜事故與幽靈登車的完整記憶。";
      }
      if (obj.solved) {
        return "重組後的照片光帶下方懸浮著一片【銀框破鏡片】！";
      }
      return "牆壁半空中漂浮著三張順序錯亂的記憶照片，隱約記錄著一樁關鍵往事。";

    case "mcar_broken_mirror":
      if (obj.recordCollected) {
        return "補全後的銀鏡映照出曾被隱藏的記憶房間，裡面的黑膠唱片已經拿取。";
      }
      if (obj.repaired) {
        return "銀鏡補全後映出了牆後的隱藏隔間！架上放著一張【午夜搖籃曲黑膠唱片】。";
      }
      return "這面歐式銀框立鏡缺了一塊菱形鏡片，裂縫中隱約折射出不存在於此處的房間影像。";

    case "mcar_gramophone":
      if (obj.goldCrystalCollected) {
        return "古老留聲機仍輕輕轉動著《午夜搖籃曲》，曲聲溫柔安詳。";
      }
      if (obj.played) {
        return "留聲機喇叭口正閃耀著一顆剛凝結而成的【鎏金記憶水晶】！";
      }
      return "黃銅大喇叭留聲機靜靜立在角落，轉盤上空空如也，等待放入黑膠唱片。";

    case "mcar_crystal_pedestal":
      if (obj.completed) {
        return "蔚藍與鎏金兩顆記憶水晶在基座上方交輝共振，金青光柱已解開通往第六節車廂的封印！";
      }
      if (obj.bluePlaced && !obj.goldPlaced) {
        return "基座左側已嵌入【蔚藍記憶水晶】，右側仍空著，等待放入【鎏金記憶水晶】。";
      }
      if (!obj.bluePlaced && obj.goldPlaced) {
        return "基座右側已嵌入【鎏金記憶水晶】，左側仍空著，等待放入【蔚藍記憶水晶】。";
      }
      return "車廂中央的黃銅記憶基座有左右兩個凹槽，分別需要嵌入藍色與金色記憶水晶。";

    case "mcar_door_to_impossible":
      return obj.opened
        ? "通往第六節不存在的車廂大門已經打開，門外空間彷彿無限延伸。"
        : "這扇門被記憶車廂的空間法則鎖住，需在中央【記憶水晶基座】嵌入雙色水晶方能開啟。";

    case "mcar_door_to_control":
      return "後方連通第四節列車長控制室。";

    // ====== 場景 7 ======
    case "icar_old_ticket":
      if (obj.collected) {
        return "台座上的【1924 年古老車票】已收進背包，上面記載著「ZERO STATION · 00:00」與「12 → 24 → 36」齒輪順序。";
      }
      return obj.inspected
        ? "百年車票正反面寫著：「ZERO STATION · 00:00」以及時間齒輪口訣「12 → 24 → 36」。可以收進背包。"
        : "超現實浮空石台上靜放著一張邊緣焦黃的古老車票。";

    case "icar_route_map":
      if (obj.gearCollected) {
        return "列車路線圖上的第零站正閃爍著金光，暗槽內的時間齒輪已取得。";
      }
      if (obj.stationFound) {
        return "路線圖已成功鎖定「第零站：夾縫車站」，暗槽彈出一枚閃亮的【時間齒輪】！";
      }
      return "牆面展開一張扭曲變形的幽靈列車路線圖，所有站名都在緩緩漂移。";

    case "icar_broken_clock":
      return obj.aligned
        ? "破碎時鐘已修復成完整的金色星盤鐘面，指針穩穩指向 00:00！"
        : `半空中的破碎時鐘卡在 ${obj.timeSet} 不斷震顫，必須調整至兩界交會的零點時刻。`;

    case "icar_time_gears":
      return obj.solved
        ? "12、24、36 三枚巨型時間齒輪咬合轉動，穩定了這節超現實車廂的時空通道！"
        : "牆面上懸浮著缺少核心齒輪的時間齒輪陣，必須在時鐘歸零後依序裝入並排列齒輪。";

    case "icar_door_to_final":
      return obj.opened
        ? "通往最後一節車廂的宏偉黑金大門已經敞開！盡頭透出莊嚴而神聖的金色光輝。"
        : "巨大的黑金門扉緊閉著，需完成這節車廂的【巨型時間齒輪陣】才能打通終點入口。";

    case "icar_door_to_memory":
      return "後方連通第五節記憶車廂。";

    // ====== 場景 8 ======
    case "fcar_identity_file":
      return obj.read
        ? "文件寫著：「列車長是守護事故中最後班車的擺渡人，而你是在 1994 年 11 月 13 日（密碼 1113）帶著未竟承諾搭上這班列車的旅人。」"
        : "黑曜石講台上攤開著一份蓋有列車長火漆印的機密檔案。";

    case "fcar_last_ticket":
      return obj.collected
        ? "【最後一張車票】已握在你的手中，只待啟動終點站控制裝置。"
        : "光束中央的黃銅託盤上放著一張刻著你名字的【最後一張車票】。";

    case "fcar_memory_core":
      return obj.activated
        ? "小女孩、老婦、退役軍人與神秘男子的記憶碎片已匯入中央核心，綻放出溫暖耀眼的金色星環！"
        : "中央水晶記憶核心正等候將全體乘客找回的記憶碎片凝聚於此。";

    case "fcar_time_machine":
      return obj.repaired
        ? "巨型黃銅時間機械正以宏大節奏平穩運轉，車廂前方通往未知終點站的大門已隨之洞開！"
        : "聳立在車廂中央的巨型時間機械處於停滯狀態，需要記憶核心共鳴並輸入最後密碼才能啟動。";

    case "fcar_terminal_console":
      if (obj.endingChosen) {
        const titles = {
          ending_a_dawn: "結局 A｜黎明歸來",
          ending_b_eternal: "結局 B｜永恆旅程",
          ending_c_last_ticket: "結局 C｜最後一張車票"
        };
        return `你已做出最後的選擇：【${titles[obj.endingChosen] || obj.endingChosen}】。這趟午夜旅程已迎來屬於你的終章。`;
      }
      return s.objects.fcar_time_machine.repaired
        ? "終點站控制裝置已全面啟動！請持【最後一張車票】決定這班列車與你自己的最終命運。"
        : "終點站控制裝置的儀表仍是暗的，必須先修復中央【巨型時間機械】才能操作。";

    case "fcar_door_to_impossible":
      return "後方連通第六節不存在的車廂。";

    default:
      return null;
  }
}

export function getLateAvailableActions(objectId, s, inventory) {
  const obj = s.objects[objectId];
  if (!obj) return null;

  const actions = [];

  switch (objectId) {
    // ====== 場景 4 ======
    case "lcar_cargo_manifest":
      actions.push({ actionId: "read_manifest", label: obj.read ? "重讀貨物清單" : "查閱貨物清單" });
      break;

    case "lcar_keyring":
      if (!obj.collected) {
        actions.push({ actionId: "take_keyring", label: "拾取【行李室黃銅鑰匙串】", highlight: true });
      } else {
        actions.push({ actionId: "inspect", label: "查看空掛鉤" });
      }
      break;

    case "lcar_tagged_trunks":
      if (!obj.unlocked) {
        actions.push({
          actionId: "open_trunk_modal",
          label: "選擇行李箱編號並用鑰匙開啟",
          modalType: "trunk_select",
          highlight: inventory.hasItem("item_luggage_keyring")
        });
      } else {
        if (!obj.mapBCollected) {
          actions.push({ actionId: "take_map_b", label: "拾取【破舊地圖右半】" });
        }
        if (!obj.cylinderCollected) {
          actions.push({ actionId: "take_cylinder", label: "拾取【音樂盒黃銅滾軸】" });
        }
        if (obj.emptied) {
          actions.push({ actionId: "inspect", label: "查看 B-07 空皮箱" });
        }
      }
      break;

    case "lcar_torn_map":
      if (!obj.mapACollected) {
        actions.push({ actionId: "take_map_a", label: "拾取【破舊地圖左半】", highlight: true });
      } else {
        actions.push({ actionId: "inspect", label: "查看地板縫隙" });
      }
      break;

    case "lcar_music_box":
      if (!obj.cylinderInserted) {
        actions.push({
          actionId: "insert_cylinder",
          label: inventory.hasItem("item_musicbox_cylinder")
            ? "裝入【音樂盒黃銅滾軸】"
            : "檢查八音盒內部",
          highlight: inventory.hasItem("item_musicbox_cylinder")
        });
      } else if (!obj.solved) {
        actions.push({
          actionId: "open_melody_modal",
          label: "撥奏八音盒旋律",
          modalType: "melody",
          highlight: inventory.hasItem("item_complete_map")
        });
      } else if (!obj.keyCollected) {
        actions.push({ actionId: "take_control_key", label: "拾取【控制室黃銅鑰匙】", highlight: true });
      } else {
        actions.push({ actionId: "inspect", label: "聆聽八音盒餘韻" });
      }
      break;

    case "lcar_door_to_control":
      if (!obj.opened) {
        actions.push({
          actionId: "unlock_control_door",
          label: inventory.hasItem("item_control_room_key")
            ? "使用【控制室黃銅鑰匙】開門"
            : "檢查上鎖的控制室鐵門",
          highlight: inventory.hasItem("item_control_room_key")
        });
      } else {
        actions.push({
          actionId: "enter_control_room",
          label: "進入第四節列車長控制室 ▶",
          highlight: true
        });
      }
      break;

    case "lcar_door_to_dining":
      actions.push({ actionId: "return_to_dining", label: "◀ 返回第二節幽靈餐車" });
      break;

    // ====== 場景 5 ======
    case "ccar_manual":
      actions.push({ actionId: "read_manual", label: obj.read ? "重讀操作手冊" : "翻閱列車操作手冊" });
      break;

    case "ccar_circuit_panel":
      if (!obj.repaired) {
        actions.push({
          actionId: "open_circuit_modal",
          label: "調整電路開關組合",
          modalType: "circuit",
          highlight: true
        });
      } else {
        actions.push({ actionId: "inspect", label: "查看穩定供電的電路面板" });
      }
      break;

    case "ccar_fuel_valve":
      if (!obj.opened) {
        actions.push({ actionId: "open_valve", label: "轉開燃料控制閥", highlight: true });
      } else {
        actions.push({ actionId: "inspect", label: "確認燃料蒸汽管線暢通" });
      }
      break;

    case "ccar_pressure_gauge":
      if (!obj.calibrated) {
        actions.push({
          actionId: "open_pressure_modal",
          label: "調節蒸汽壓力數值",
          modalType: "pressure",
          highlight: s.objects.ccar_fuel_valve.opened
        });
      } else {
        actions.push({ actionId: "inspect", label: "查看 75 PSI 壓力表" });
      }
      break;

    case "ccar_direction_levers":
      if (!obj.activated) {
        actions.push({
          actionId: "open_levers_modal",
          label: "依序操作機械控制桿",
          modalType: "levers",
          highlight: s.objects.ccar_pressure_gauge.calibrated
        });
      } else {
        actions.push({ actionId: "inspect", label: "查看已鎖定的控制桿" });
      }
      break;

    case "ccar_conductor_watch":
      if (!s.objects.ccar_direction_levers.activated) {
        actions.push({ actionId: "inspect", label: "檢查懷錶暗屜安全鎖" });
      } else if (!obj.opened) {
        actions.push({ actionId: "open_watch_drawer", label: "打開列車長懷錶暗屜", highlight: true });
      } else {
        if (!obj.logCollected) {
          actions.push({ actionId: "take_conductor_log", label: "拾取【列車長的秘密記錄】" });
        }
        if (!obj.badgeCollected) {
          actions.push({ actionId: "take_memory_badge", label: "拾取【記憶車廂通行徽章】" });
        }
        if (obj.emptied) {
          actions.push({ actionId: "inspect", label: "查看懷錶空暗屜" });
        }
      }
      break;

    case "ccar_door_to_memory":
      if (!obj.opened) {
        actions.push({
          actionId: "unlock_memory_door",
          label: inventory.hasItem("item_memory_car_badge")
            ? "嵌入【記憶車廂通行徽章】開門"
            : "檢查記憶車廂密封門",
          highlight: inventory.hasItem("item_memory_car_badge")
        });
      } else {
        actions.push({
          actionId: "enter_memory_car",
          label: "踏入第五節被遺忘的記憶車廂 ▶",
          highlight: true
        });
      }
      break;

    case "ccar_door_to_luggage":
      actions.push({ actionId: "return_to_luggage", label: "◀ 返回第三節遺失的行李室" });
      break;

    // ====== 場景 6 ======
    case "mcar_mystery_man":
      actions.push({ actionId: "talk_mystery_man", label: "與神秘男子交談" });
      break;

    case "mcar_childhood_toy":
      if (!obj.inspected) {
        actions.push({ actionId: "inspect_toy", label: "檢視童年木馬玩具" });
      } else if (!obj.blueCrystalCollected) {
        actions.push({ actionId: "take_blue_crystal", label: "拾取【蔚藍記憶水晶】", highlight: true });
      } else {
        actions.push({ actionId: "inspect", label: "查看木馬底座刻字" });
      }
      break;

    case "mcar_floating_photos":
      if (!obj.solved) {
        actions.push({
          actionId: "open_photo_order_modal",
          label: "重組漂浮照片時間順序",
          modalType: "photo_order",
          highlight: true
        });
      } else if (!obj.shardCollected) {
        actions.push({ actionId: "take_mirror_shard", label: "拾取【銀框破鏡片】", highlight: true });
      } else {
        actions.push({ actionId: "inspect", label: "觀賞已排齊的記憶照片" });
      }
      break;

    case "mcar_broken_mirror":
      if (!obj.repaired) {
        actions.push({
          actionId: "repair_mirror",
          label: inventory.hasItem("item_mirror_shard")
            ? "裝上【銀框破鏡片】修復鏡子"
            : "觀察破碎的銀框鏡面",
          highlight: inventory.hasItem("item_mirror_shard")
        });
      } else if (!obj.recordCollected) {
        actions.push({
          actionId: "take_vinyl_record",
          label: "從隱藏房間取得【午夜搖籃曲黑膠唱片】",
          highlight: true
        });
      } else {
        actions.push({ actionId: "inspect", label: "查看鏡中隱藏空間" });
      }
      break;

    case "mcar_gramophone":
      if (!obj.played) {
        actions.push({
          actionId: "open_gramophone_modal",
          label: "放置黑膠並選擇曲目播放",
          modalType: "gramophone",
          highlight: inventory.hasItem("item_vinyl_record")
        });
      } else if (!obj.goldCrystalCollected) {
        actions.push({ actionId: "take_gold_crystal", label: "拾取【鎏金記憶水晶】", highlight: true });
      } else {
        actions.push({ actionId: "inspect", label: "聆聽午夜搖籃曲" });
      }
      break;

    case "mcar_crystal_pedestal":
      if (!obj.bluePlaced && inventory.hasItem("item_memory_crystal_blue")) {
        actions.push({ actionId: "place_blue_crystal", label: "放入【蔚藍記憶水晶】", highlight: true });
      }
      if (!obj.goldPlaced && inventory.hasItem("item_memory_crystal_gold")) {
        actions.push({ actionId: "place_gold_crystal", label: "放入【鎏金記憶水晶】", highlight: true });
      }
      if (actions.length === 0) {
        actions.push({ actionId: "inspect", label: "觀察記憶水晶基座" });
      }
      break;

    case "mcar_door_to_impossible":
      if (!obj.opened) {
        actions.push({ actionId: "inspect", label: "檢視被記憶法則封印的車門" });
      } else {
        actions.push({
          actionId: "enter_impossible_car",
          label: "踏入第六節不存在的車廂 ▶",
          highlight: true
        });
      }
      break;

    case "mcar_door_to_control":
      actions.push({ actionId: "return_to_control", label: "◀ 返回第四節列車長控制室" });
      break;

    // ====== 場景 7 ======
    case "icar_old_ticket":
      if (!obj.inspected) {
        actions.push({ actionId: "inspect_old_ticket", label: "細讀 1924 年古老車票" });
      } else if (!obj.collected) {
        actions.push({ actionId: "take_ancient_ticket", label: "拾取【1924 年古老車票】", highlight: true });
      } else {
        actions.push({ actionId: "inspect", label: "查看石台" });
      }
      break;

    case "icar_route_map":
      if (!obj.stationFound) {
        actions.push({
          actionId: "open_route_map_modal",
          label: "在路線圖定位不存在車站",
          modalType: "route_map",
          highlight: s.objects.icar_old_ticket.inspected
        });
      } else if (!obj.gearCollected) {
        actions.push({ actionId: "take_chrono_gear", label: "拾取【時間齒輪】", highlight: true });
      } else {
        actions.push({ actionId: "inspect", label: "查看第零站座標" });
      }
      break;

    case "icar_broken_clock":
      if (!obj.aligned) {
        actions.push({
          actionId: "open_broken_clock_modal",
          label: "將破碎時鐘調至零點",
          modalType: "broken_clock",
          highlight: true
        });
      } else {
        actions.push({ actionId: "inspect", label: "查看 00:00 金色鐘面" });
      }
      break;

    case "icar_time_gears":
      if (!obj.solved) {
        actions.push({
          actionId: "open_gears_modal",
          label: "裝入並排列時間齒輪",
          modalType: "gears",
          highlight: s.objects.icar_broken_clock.aligned && inventory.hasItem("item_chrono_gear")
        });
      } else {
        actions.push({ actionId: "inspect", label: "觀察穩定運轉的齒輪陣" });
      }
      break;

    case "icar_door_to_final":
      if (!obj.opened) {
        actions.push({ actionId: "inspect", label: "檢查未開啟的終點大門" });
      } else {
        actions.push({
          actionId: "enter_final_car",
          label: "踏入最後一節車廂・終點站的真相 ▶",
          highlight: true
        });
      }
      break;

    case "icar_door_to_memory":
      actions.push({ actionId: "return_to_memory", label: "◀ 返回第五節記憶車廂" });
      break;

    // ====== 場景 8 ======
    case "fcar_identity_file":
      actions.push({ actionId: "read_identity_file", label: obj.read ? "重讀身分文件" : "閱讀列車長真實身分文件" });
      break;

    case "fcar_last_ticket":
      if (!obj.collected) {
        actions.push({ actionId: "take_last_ticket", label: "拾取【最後一張車票】", highlight: true });
      } else {
        actions.push({ actionId: "inspect", label: "查看黃銅託盤" });
      }
      break;

    case "fcar_memory_core":
      if (!obj.activated) {
        actions.push({ actionId: "activate_memory_core", label: "匯聚記憶碎片啟動記憶核心", highlight: true });
      } else {
        actions.push({ actionId: "inspect", label: "觀賞閃耀的記憶星環" });
      }
      break;

    case "fcar_time_machine":
      if (!obj.repaired) {
        actions.push({
          actionId: "open_final_password_modal",
          label: "輸入最後密碼修復時間機械",
          modalType: "password",
          title: "巨型時間機械密碼鎖",
          hint: "請輸入身分文件中記載的 4 位數最後密碼：",
          highlight: s.objects.fcar_memory_core.activated && s.objects.fcar_identity_file.read
        });
      } else {
        actions.push({ actionId: "inspect", label: "檢視運轉中的時間機械" });
      }
      break;

    case "fcar_terminal_console":
      if (!obj.endingChosen) {
        actions.push({
          actionId: "open_ending_modal",
          label: "啟動終點站控制裝置・決定命運",
          modalType: "ending_choice",
          highlight: s.objects.fcar_time_machine.repaired && inventory.hasItem("item_final_ticket")
        });
      } else {
        actions.push({
          actionId: "open_ending_modal",
          label: "回顧最終結局報告",
          modalType: "ending_choice"
        });
      }
      break;

    case "fcar_door_to_impossible":
      actions.push({ actionId: "return_to_impossible", label: "◀ 返回第六節不存在的車廂" });
      break;

    default:
      return null;
  }

  return actions;
}

export function handleLateInteraction(ctx, objectId, actionId, payload = {}) {
  const { gameState, inventory, puzzleSystem, logger } = ctx;
  const prevObj = gameState.getObject(objectId);
  const s = gameState.getSnapshot();
  const key = `${objectId}:${actionId}`;

  const finish = (patch) => ({
    handled: true,
    ok: true,
    sfx: "click",
    sceneChangedTo: null,
    chapterComplete: false,
    ...patch
  });

  switch (key) {
    // ====== 場景 4 ======
    case "lcar_cargo_manifest:read_manifest":
      if (!prevObj.read) {
        gameState.updateObject(objectId, { read: true });
        gameState.discoverClue("clue_luggage_tag");
        return finish({ sfx: "clue", message: getLateDynamicDescription(objectId, gameState.getSnapshot(), inventory) });
      }
      return finish({ message: getLateDynamicDescription(objectId, s, inventory) });

    case "lcar_keyring:take_keyring": {
      const res = inventory.collectItem("item_luggage_keyring", objectId);
      if (!res.ok) return finish({ ok: false, sfx: "error", message: res.reason });
      gameState.updateObject(objectId, { collected: true });
      return finish({ sfx: "pickup", message: "你取下掛在貨架上的【行李室黃銅鑰匙串】。" });
    }

    case "lcar_tagged_trunks:submit_trunk": {
      const pRes = puzzleSystem.solveLuggageTrunkSelection(payload.trunkId);
      return finish({ ok: pRes.ok, sfx: pRes.ok ? "unlock" : "error", message: pRes.message });
    }

    case "lcar_tagged_trunks:take_map_b": {
      if (!prevObj.unlocked) return finish({ ok: false, sfx: "error", message: "行李箱尚未打開。" });
      const res = inventory.collectItem("item_map_piece_b", objectId);
      if (!res.ok) return finish({ ok: false, sfx: "error", message: res.reason });
      gameState.updateObject(objectId, {
        mapBCollected: true,
        emptied: Boolean(prevObj.cylinderCollected)
      });
      return finish({ sfx: "pickup", message: "你從 B-07 皮箱取出【破舊地圖右半】，可與左半地圖在背包組合。" });
    }

    case "lcar_tagged_trunks:take_cylinder": {
      if (!prevObj.unlocked) return finish({ ok: false, sfx: "error", message: "行李箱尚未打開。" });
      const res = inventory.collectItem("item_musicbox_cylinder", objectId);
      if (!res.ok) return finish({ ok: false, sfx: "error", message: res.reason });
      gameState.updateObject(objectId, {
        cylinderCollected: true,
        emptied: Boolean(prevObj.mapBCollected)
      });
      return finish({ sfx: "pickup", message: "你取得【音樂盒黃銅滾軸】。" });
    }

    case "lcar_torn_map:take_map_a": {
      const res = inventory.collectItem("item_map_piece_a", objectId);
      if (!res.ok) return finish({ ok: false, sfx: "error", message: res.reason });
      gameState.updateObject(objectId, { mapACollected: true });
      return finish({ sfx: "pickup", message: "你撿起地板縫隙的【破舊地圖左半】。" });
    }

    case "lcar_music_box:insert_cylinder": {
      if (prevObj.cylinderInserted) {
        return finish({ message: getLateDynamicDescription(objectId, s, inventory) });
      }
      if (!inventory.hasItem("item_musicbox_cylinder")) {
        logger.logError("MUSIC_BOX_FAILED", "Missing item: item_musicbox_cylinder");
        return finish({
          ok: false,
          sfx: "error",
          message: "缺少【音樂盒黃銅滾軸】，先打開正確編號的行李箱找找吧。"
        });
      }
      inventory.useItem("item_musicbox_cylinder", objectId, {
        consume: true,
        requirements: "item_musicbox_cylinder"
      });
      gameState.updateObject(objectId, { cylinderInserted: true });
      return finish({ sfx: "unlock", message: "滾軸卡入八音盒轉軸！現在可以依照完整地圖上的旋律撥奏音符了。" });
    }

    case "lcar_music_box:submit_melody": {
      const pRes = puzzleSystem.solveMusicBoxMelody(payload.notes);
      return finish({ ok: pRes.ok, sfx: pRes.ok ? "puzzle" : "error", message: pRes.message });
    }

    case "lcar_music_box:take_control_key": {
      if (!prevObj.solved) return finish({ ok: false, sfx: "error", message: "音樂盒暗格尚未開啟。" });
      const res = inventory.collectItem("item_control_room_key", objectId);
      if (!res.ok) return finish({ ok: false, sfx: "error", message: res.reason });
      gameState.updateObject(objectId, { keyCollected: true });
      return finish({ sfx: "pickup", message: "你取得【控制室黃銅鑰匙】！" });
    }

    case "lcar_door_to_control:unlock_control_door": {
      if (prevObj.opened) return finish({ message: getLateDynamicDescription(objectId, s, inventory) });
      if (!inventory.hasItem("item_control_room_key")) {
        logger.logError("CONTROL_DOOR_LOCKED", "Missing item: item_control_room_key");
        return finish({ ok: false, sfx: "error", message: "鐵門需要【控制室黃銅鑰匙】才能解鎖。" });
      }
      inventory.useItem("item_control_room_key", objectId, { consume: false, requirements: "item_control_room_key" });
      gameState.updateObject(objectId, { locked: false, opened: true });
      gameState.unlockScene("scene_05_control");
      return finish({ sfx: "door", message: "控制室大門解鎖！你可以進入第四節列車長控制室。" });
    }

    case "lcar_door_to_control:enter_control_room": {
      const er = gameState.enterScene("scene_05_control");
      return er.ok
        ? finish({ sceneChangedTo: "scene_05_control", sfx: "door", message: "你走進閃爍著紅色警示燈的列車長控制室……" })
        : finish({ ok: false, sfx: "error", message: er.reason });
    }

    case "lcar_door_to_dining:return_to_dining": {
      const er = gameState.enterScene("scene_03_dining");
      return finish({ sceneChangedTo: er.ok ? "scene_03_dining" : null, sfx: "door", message: "你回到第二節幽靈乘客餐車。" });
    }

    // ====== 場景 5 ======
    case "ccar_manual:read_manual":
      if (!prevObj.read) {
        gameState.updateObject(objectId, { read: true });
        gameState.discoverClue("clue_control_manual");
        return finish({ sfx: "clue", message: getLateDynamicDescription(objectId, gameState.getSnapshot(), inventory) });
      }
      return finish({ message: getLateDynamicDescription(objectId, s, inventory) });

    case "ccar_circuit_panel:submit_circuit": {
      const pRes = puzzleSystem.solveCircuitPanel(payload.switches);
      return finish({ ok: pRes.ok, sfx: pRes.ok ? "puzzle" : "error", message: pRes.message });
    }

    case "ccar_fuel_valve:open_valve":
      if (!s.objects.ccar_circuit_panel.repaired) {
        logger.logError("VALVE_BLOCKED", "Circuit panel not repaired yet");
        return finish({ ok: false, sfx: "error", message: "安全閥被電磁鎖鎖住，請先修復【電路控制面板】恢復供電。" });
      }
      if (!prevObj.opened) {
        gameState.updateObject(objectId, { opened: true });
        return finish({ sfx: "unlock", message: "你轉開紅色燃料控制閥，蒸汽管線立刻傳來強勁氣流聲！" });
      }
      return finish({ message: getLateDynamicDescription(objectId, s, inventory) });

    case "ccar_pressure_gauge:submit_pressure": {
      const pRes = puzzleSystem.solveSteamPressure(payload.psi);
      return finish({ ok: pRes.ok, sfx: pRes.ok ? "puzzle" : "error", message: pRes.message });
    }

    case "ccar_direction_levers:submit_levers": {
      const pRes = puzzleSystem.solveLeverSequence(payload.sequence);
      return finish({ ok: pRes.ok, sfx: pRes.ok ? "puzzle" : "error", message: pRes.message });
    }

    case "ccar_conductor_watch:open_watch_drawer":
      if (!s.objects.ccar_direction_levers.activated) {
        return finish({ ok: false, sfx: "error", message: "安全鎖仍鎖住暗屜，需先完成所有控制室動力重啟步驟。" });
      }
      if (!prevObj.opened) {
        gameState.updateObject(objectId, { opened: true });
        return finish({ sfx: "unlock", message: "懷錶暗屜緩緩彈開，裡面收著日誌與銀金雙色通行徽章。" });
      }
      return finish({ message: getLateDynamicDescription(objectId, s, inventory) });

    case "ccar_conductor_watch:take_conductor_log": {
      if (!prevObj.opened) return finish({ ok: false, sfx: "error", message: "暗屜尚未開啟。" });
      const res = inventory.collectItem("item_conductor_log", objectId);
      if (!res.ok) return finish({ ok: false, sfx: "error", message: res.reason });
      gameState.updateObject(objectId, {
        logCollected: true,
        emptied: Boolean(prevObj.badgeCollected)
      });
      gameState.discoverClue("clue_conductor_secret");
      gameState.setPuzzleStatus("puzzle_s5_secret_record", "completed");
      logger.logPuzzleCompleted({
        puzzleId: "puzzle_s5_secret_record",
        requirements: "ccar_direction_levers.activated + open_watch_drawer",
        conditionsPassed: true,
        worldStateUpdated: true,
        questUpdated: true
      });
      return finish({ sfx: "clue", message: "你讀完了【列車長的秘密記錄】（已收錄至收藏品），真相輪廓越發清晰。" });
    }

    case "ccar_conductor_watch:take_memory_badge": {
      if (!prevObj.opened) return finish({ ok: false, sfx: "error", message: "暗屜尚未開啟。" });
      const res = inventory.collectItem("item_memory_car_badge", objectId);
      if (!res.ok) return finish({ ok: false, sfx: "error", message: res.reason });
      gameState.updateObject(objectId, {
        badgeCollected: true,
        emptied: Boolean(prevObj.logCollected)
      });
      return finish({ sfx: "pickup", message: "你取得【記憶車廂通行徽章】。" });
    }

    case "ccar_door_to_memory:unlock_memory_door": {
      if (prevObj.opened) return finish({ message: getLateDynamicDescription(objectId, s, inventory) });
      if (!inventory.hasItem("item_memory_car_badge")) {
        logger.logError("MEMORY_DOOR_LOCKED", "Missing item: item_memory_car_badge");
        return finish({ ok: false, sfx: "error", message: "需要【記憶車廂通行徽章】才能解鎖。" });
      }
      inventory.useItem("item_memory_car_badge", objectId, { consume: false, requirements: "item_memory_car_badge" });
      gameState.updateObject(objectId, { locked: false, opened: true });
      gameState.unlockScene("scene_06_memory");
      return finish({ sfx: "door", message: "門鎖解除！通往第五節被遺忘的記憶車廂大門敞開。" });
    }

    case "ccar_door_to_memory:enter_memory_car": {
      const er = gameState.enterScene("scene_06_memory");
      return er.ok
        ? finish({ sceneChangedTo: "scene_06_memory", sfx: "door", message: "你步入時間裂縫縱橫、漂浮著泛黃照片的記憶車廂……" })
        : finish({ ok: false, sfx: "error", message: er.reason });
    }

    case "ccar_door_to_luggage:return_to_luggage": {
      const er = gameState.enterScene("scene_04_luggage");
      return finish({ sceneChangedTo: er.ok ? "scene_04_luggage" : null, sfx: "door", message: "你回到第三節遺失的行李室。" });
    }

    // ====== 場景 6 ======
    case "mcar_mystery_man:talk_mystery_man":
      if (!prevObj.spoken) {
        gameState.updateObject(objectId, { spoken: true });
        if (!prevObj.memoryRestored) gameState.setMemoryState("mysteryMan", "clue_found");
      }
      return finish({ message: getLateDynamicDescription(objectId, gameState.getSnapshot(), inventory) });

    case "mcar_childhood_toy:inspect_toy":
      if (!prevObj.inspected) {
        gameState.updateObject(objectId, { inspected: true });
        gameState.discoverClue("clue_gramophone_record");
        return finish({ sfx: "clue", message: getLateDynamicDescription(objectId, gameState.getSnapshot(), inventory) });
      }
      return finish({ message: getLateDynamicDescription(objectId, s, inventory) });

    case "mcar_childhood_toy:take_blue_crystal": {
      if (!prevObj.inspected) return finish({ ok: false, sfx: "error", message: "先檢查童年玩具吧。" });
      const res = inventory.collectItem("item_memory_crystal_blue", objectId);
      if (!res.ok) return finish({ ok: false, sfx: "error", message: res.reason });
      gameState.updateObject(objectId, { blueCrystalCollected: true });
      return finish({ sfx: "pickup", message: "你拾取了【蔚藍記憶水晶】。" });
    }

    case "mcar_floating_photos:submit_photo_order": {
      const pRes = puzzleSystem.solveMemoryPhotos(payload.order);
      return finish({ ok: pRes.ok, sfx: pRes.ok ? "puzzle" : "error", message: pRes.message });
    }

    case "mcar_floating_photos:take_mirror_shard": {
      if (!prevObj.solved) return finish({ ok: false, sfx: "error", message: "請先重組漂浮照片。" });
      const res = inventory.collectItem("item_mirror_shard", objectId);
      if (!res.ok) return finish({ ok: false, sfx: "error", message: res.reason });
      gameState.updateObject(objectId, { shardCollected: true });
      return finish({ sfx: "pickup", message: "你取得了【銀框破鏡片】。" });
    }

    case "mcar_broken_mirror:repair_mirror": {
      if (prevObj.repaired) return finish({ message: getLateDynamicDescription(objectId, s, inventory) });
      if (!inventory.hasItem("item_mirror_shard")) {
        logger.logError("MIRROR_REPAIR_FAILED", "Missing item: item_mirror_shard");
        return finish({ ok: false, sfx: "error", message: "鏡面缺了一塊菱形鏡片，請先重組牆上漂浮照片取得【銀框破鏡片】。" });
      }
      inventory.useItem("item_mirror_shard", objectId, { consume: true, requirements: "item_mirror_shard" });
      gameState.updateObject(objectId, { repaired: true });
      gameState.setPuzzleStatus("puzzle_s6_mirror_room", "completed");
      logger.logPuzzleCompleted({
        puzzleId: "puzzle_s6_mirror_room",
        requirements: "item_mirror_shard",
        conditionsPassed: true,
        worldStateUpdated: true,
        questUpdated: true
      });
      return finish({ sfx: "puzzle", message: "鏡面補全的一瞬間，鏡中映出了隱藏記憶房間，架上閃著一張黑膠唱片！" });
    }

    case "mcar_broken_mirror:take_vinyl_record": {
      if (!prevObj.repaired) return finish({ ok: false, sfx: "error", message: "鏡子尚未修復。" });
      const res = inventory.collectItem("item_vinyl_record", objectId);
      if (!res.ok) return finish({ ok: false, sfx: "error", message: res.reason });
      gameState.updateObject(objectId, { recordCollected: true });
      return finish({ sfx: "pickup", message: "你取得【午夜搖籃曲黑膠唱片】。" });
    }

    case "mcar_gramophone:submit_gramophone": {
      const pRes = puzzleSystem.solveGramophoneTrack(payload.trackId);
      return finish({ ok: pRes.ok, sfx: pRes.ok ? "puzzle" : "error", message: pRes.message });
    }

    case "mcar_gramophone:take_gold_crystal": {
      if (!prevObj.played) return finish({ ok: false, sfx: "error", message: "請先在留聲機播放正確樂曲。" });
      const res = inventory.collectItem("item_memory_crystal_gold", objectId);
      if (!res.ok) return finish({ ok: false, sfx: "error", message: res.reason });
      gameState.updateObject(objectId, { goldCrystalCollected: true });
      return finish({ sfx: "pickup", message: "你取得【鎏金記憶水晶】。" });
    }

    case "mcar_crystal_pedestal:place_blue_crystal":
    case "mcar_crystal_pedestal:place_gold_crystal": {
      const isBlue = actionId === "place_blue_crystal";
      const itemId = isBlue ? "item_memory_crystal_blue" : "item_memory_crystal_gold";
      const field = isBlue ? "bluePlaced" : "goldPlaced";
      if (prevObj[field]) return finish({ message: "這側凹槽已經鑲嵌了記憶水晶。" });
      if (!inventory.hasItem(itemId)) {
        return finish({ ok: false, sfx: "error", message: `背包中沒有對應的記憶水晶。` });
      }
      inventory.useItem(itemId, objectId, { consume: true, requirements: itemId });
      const otherDone = isBlue ? prevObj.goldPlaced : prevObj.bluePlaced;
      const bothDone = Boolean(otherDone);
      gameState.updateObject(objectId, { [field]: true, completed: bothDone });

      if (bothDone) {
        gameState.updateObject("mcar_mystery_man", { spoken: true, memoryRestored: true });
        gameState.setMemoryState("mysteryMan", "restored");
        gameState.updateObject("mcar_door_to_impossible", { locked: false, opened: true });
        gameState.unlockScene("scene_07_impossible");
        gameState.setPuzzleStatus("puzzle_s6_place_crystals", "completed");
        logger.logPuzzleCompleted({
          puzzleId: "puzzle_s6_place_crystals",
          requirements: "bluePlaced && goldPlaced",
          conditionsPassed: true,
          worldStateUpdated: true,
          questUpdated: true
        });
        return finish({
          sfx: "puzzle",
          message: "雙色水晶交輝共鳴，神秘男子恢復記憶並微笑致意！通往第六節不存在車廂的門已解鎖開啟。"
        });
      }
      return finish({ sfx: "unlock", message: "記憶水晶嵌入基座發出微光，另一側凹槽仍在等待。" });
    }

    case "mcar_door_to_impossible:enter_impossible_car": {
      const er = gameState.enterScene("scene_07_impossible");
      return er.ok
        ? finish({ sceneChangedTo: "scene_07_impossible", sfx: "door", message: "你跨入超現實扭曲、窗外閃過不同年代城市的第六節車廂……" })
        : finish({ ok: false, sfx: "error", message: er.reason });
    }

    case "mcar_door_to_control:return_to_control": {
      const er = gameState.enterScene("scene_05_control");
      return finish({ sceneChangedTo: er.ok ? "scene_05_control" : null, sfx: "door", message: "你回到第四節列車長控制室。" });
    }

    // ====== 場景 7 ======
    case "icar_old_ticket:inspect_old_ticket":
      if (!prevObj.inspected) {
        gameState.updateObject(objectId, { inspected: true });
        return finish({ sfx: "clue", message: getLateDynamicDescription(objectId, gameState.getSnapshot(), inventory) });
      }
      return finish({ message: getLateDynamicDescription(objectId, s, inventory) });

    case "icar_old_ticket:take_ancient_ticket": {
      if (!prevObj.inspected) return finish({ ok: false, sfx: "error", message: "請先細讀車票內容。" });
      const res = inventory.collectItem("item_ancient_ticket", objectId);
      if (!res.ok) return finish({ ok: false, sfx: "error", message: res.reason });
      gameState.updateObject(objectId, { collected: true });
      return finish({ sfx: "pickup", message: "你收起【1924 年古老車票】（已收錄至收藏品）。" });
    }

    case "icar_route_map:submit_station": {
      const pRes = puzzleSystem.solveHiddenStation(payload.stationId);
      return finish({ ok: pRes.ok, sfx: pRes.ok ? "puzzle" : "error", message: pRes.message });
    }

    case "icar_route_map:take_chrono_gear": {
      if (!prevObj.stationFound) return finish({ ok: false, sfx: "error", message: "請先在路線圖定位第零站。" });
      const res = inventory.collectItem("item_chrono_gear", objectId);
      if (!res.ok) return finish({ ok: false, sfx: "error", message: res.reason });
      gameState.updateObject(objectId, { gearCollected: true });
      return finish({ sfx: "pickup", message: "你取得了【時間齒輪】。" });
    }

    case "icar_broken_clock:submit_broken_clock": {
      const pRes = puzzleSystem.solveBrokenClock(payload.hour, payload.minute);
      return finish({ ok: pRes.ok, sfx: pRes.ok ? "puzzle" : "error", message: pRes.message });
    }

    case "icar_time_gears:submit_gears": {
      const pRes = puzzleSystem.solveTimeGearOrder(payload.order);
      return finish({ ok: pRes.ok, sfx: pRes.ok ? "puzzle" : "error", message: pRes.message });
    }

    case "icar_door_to_final:enter_final_car": {
      const er = gameState.enterScene("scene_08_final");
      return er.ok
        ? finish({ sceneChangedTo: "scene_08_final", sfx: "whistle", message: "你踏入宏偉的黑金最終車廂，中央巨型時間機械正靜候最後的真相……" })
        : finish({ ok: false, sfx: "error", message: er.reason });
    }

    case "icar_door_to_memory": {
      const er = gameState.enterScene("scene_06_memory");
      return finish({ sceneChangedTo: er.ok ? "scene_06_memory" : null, sfx: "door", message: "你回到第五節記憶車廂。" });
    }

    // ====== 場景 8 ======
    case "fcar_identity_file:read_identity_file":
      if (!prevObj.read) {
        gameState.updateObject(objectId, { read: true });
        gameState.discoverClue("clue_final_password");
        gameState.setMemoryState("playerPast", "clue_found");
        gameState.setPuzzleStatus("puzzle_s8_conductor_truth", "completed");
        logger.logPuzzleCompleted({
          puzzleId: "puzzle_s8_conductor_truth",
          requirements: "read fcar_identity_file",
          conditionsPassed: true,
          worldStateUpdated: true,
          questUpdated: true
        });
        return finish({ sfx: "clue", message: getLateDynamicDescription(objectId, gameState.getSnapshot(), inventory) });
      }
      return finish({ message: getLateDynamicDescription(objectId, s, inventory) });

    case "fcar_last_ticket:take_last_ticket": {
      const res = inventory.collectItem("item_final_ticket", objectId);
      if (!res.ok) return finish({ ok: false, sfx: "error", message: res.reason });
      gameState.updateObject(objectId, { collected: true });
      return finish({ sfx: "pickup", message: "你拿起刻有自己名字的【最後一張車票】（已收錄至收藏品）。" });
    }

    case "fcar_memory_core:activate_memory_core": {
      if (prevObj.activated) return finish({ message: getLateDynamicDescription(objectId, s, inventory) });
      const mem = s.memories;
      const ready =
        mem.girl === "restored" &&
        mem.elderlyLady === "restored" &&
        mem.soldier === "restored" &&
        mem.mysteryMan === "restored";
      if (!ready) {
        logger.logError("MEMORY_CORE_FAILED", `Unrestored passenger memories: ${JSON.stringify(mem)}`);
        return finish({
          ok: false,
          sfx: "error",
          message: "還有乘客的記憶尚未恢復，請確認前幾節車廂的記憶解謎均已完成。"
        });
      }
      gameState.updateObject(objectId, { activated: true });
      gameState.setMemoryState("playerPast", "restored");
      gameState.setPuzzleStatus("puzzle_s8_memory_core", "completed");
      logger.logPuzzleCompleted({
        puzzleId: "puzzle_s8_memory_core",
        requirements: "all passenger memories restored",
        conditionsPassed: true,
        worldStateUpdated: true,
        questUpdated: true
      });
      return finish({ sfx: "puzzle", message: "全體乘客記憶化作溫暖星環匯入記憶核心，屬於你的過去也隨之甦醒！" });
    }

    case "fcar_time_machine:submit_password": {
      const pRes = puzzleSystem.solveFinalTimeMachine(payload.code);
      return finish({ ok: pRes.ok, sfx: pRes.ok ? "puzzle" : "error", message: pRes.message });
    }

    case "fcar_terminal_console:submit_ending": {
      const pRes = puzzleSystem.chooseFinalEnding(payload.endingId);
      return finish({
        ok: pRes.ok,
        sfx: pRes.ok ? "whistle" : "error",
        message: pRes.message,
        chapterComplete: pRes.ok
      });
    }

    case "fcar_door_to_impossible": {
      const er = gameState.enterScene("scene_07_impossible");
      return finish({ sceneChangedTo: er.ok ? "scene_07_impossible" : null, sfx: "door", message: "你回到第六節不存在的車廂。" });
    }

    default:
      return null;
  }
}
