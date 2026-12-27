/**
 * 統一互動系統（InteractionSystem）
 * 嚴格遵守《解謎遊戲狀態.txt》：
 * 1. 所有描述與可用動作完全由最新 GameState 動態產生
 * 2. 所有狀態變更具冪等性，不得重複拾取、重複消耗或重複完成
 * 3. 每次互動完成後同步 Quest、執行 StateValidator 並自動存檔
 */

import { EVENTS } from "../core/EventBus.js";
import { ITEM_DEFINITIONS } from "../data/ItemRegistry.js";
import {
  LATE_OBJECT_TITLES,
  getLateDynamicDescription,
  getLateAvailableActions,
  handleLateInteraction
} from "./LateScenesHandlers.js";

const OBJECT_TITLES = {
  // 場景 1
  station_notice_board: "車站公告欄",
  station_lost_suitcase: "遺失的行李箱",
  station_clock: "巨型月台時鐘",
  station_broadcast: "月台廣播設備",
  station_ticket_machine: "廢棄售票機",
  station_conductor: "神秘列車長",
  // 場景 2
  pcar_passenger_letter: "乘客留下的信件",
  pcar_old_photo: "座位上的舊照片",
  pcar_broken_suitcase: "破損行李箱",
  pcar_wall_clock: "車廂壁鐘",
  pcar_girl_ghost: "抱著玩偶的小女孩",
  pcar_door_to_dining: "往第二節餐車的門",
  pcar_door_to_station: "返回午夜月台車門",
  // 場景 3
  dcar_broken_bottle: "破損酒瓶與桌邊小物",
  dcar_blank_menu: "空白菜單",
  dcar_passenger_diary: "乘客日記",
  dcar_nostalgic_photo: "餐桌上的懷舊照片",
  dcar_dining_table: "未完成的晚餐長桌",
  dcar_serving_cart: "古老餐車推車",
  dcar_service_bell: "銀製服務鈴",
  dcar_elderly_lady: "尋找孩子的母親（老婦）",
  dcar_retired_soldier: "沉思的退役軍人",
  dcar_door_to_luggage: "往第三節行李室的門",
  dcar_door_to_passenger: "返回第一節車廂的門"
};

export class InteractionSystem {
  /**
   * @param {object} deps
   * @param {import('../core/GameState.js').GameState} deps.gameState
   * @param {import('../core/EventBus.js').EventBus} deps.eventBus
   * @param {import('../core/StateValidator.js').StateValidator} deps.validator
   * @param {import('./InventorySystem.js').InventorySystem} deps.inventory
   * @param {import('./QuestSystem.js').QuestSystem} deps.questSystem
   * @param {import('./PuzzleSystem.js').PuzzleSystem} deps.puzzleSystem
   * @param {import('./SaveSystem.js').SaveSystem} deps.saveSystem
   * @param {import('../utils/Logger.js').Logger} deps.logger
   */
  constructor({
    gameState,
    eventBus,
    validator,
    inventory,
    questSystem,
    puzzleSystem,
    saveSystem,
    logger
  }) {
    this.gameState = gameState;
    this.eventBus = eventBus;
    this.validator = validator;
    this.inventory = inventory;
    this.questSystem = questSystem;
    this.puzzleSystem = puzzleSystem;
    this.saveSystem = saveSystem;
    this.logger = logger;
  }

  getObjectTitle(objectId) {
    return OBJECT_TITLES[objectId] || LATE_OBJECT_TITLES[objectId] || objectId;
  }

  /**
   * 根據最新 GameState 動態產生互動物件描述（嚴禁快取舊狀態或硬編碼單一文字）
   */
  getDynamicDescription(objectId) {
    const s = this.gameState.getSnapshot();
    const obj = s.objects[objectId];
    if (!obj) return "未知的物件。";

    switch (objectId) {
      // ====== 場景 1 ======
      case "station_notice_board":
        return obj.inspected
          ? "泛黃公告清楚寫著：「1994 年 11 月 13 日後本線廢止。若見 23:59 黑色蒸汽列車進站，請於售票機輸入班次密碼【2359】驗票。」"
          : "木框公告欄覆滿灰塵，玻璃背後釘著多張褪色車班表與一張緊急通告。";

      case "station_lost_suitcase": {
        if (!obj.opened) {
          return "月台長椅旁放著一只老舊皮箱，扣環只是虛掩著，裡面似乎有東西。";
        }
        const hasTicket = !obj.ticketCollected;
        const hasFuse = !obj.fuseCollected;
        if (hasTicket && hasFuse) {
          return "打開的皮箱裡放著一封【神秘車票】和一枚【黃銅齒輪保險絲】。";
        }
        if (!hasTicket && hasFuse) {
          return "你已拿走神秘車票，皮箱內層還留著一枚【黃銅齒輪保險絲】。";
        }
        if (hasTicket && !hasFuse) {
          return "你已拿走黃銅齒輪保險絲，皮箱夾層裡還有一封【神秘車票】。";
        }
        return "皮箱已經清空了，只剩一點乾涸的水漬。";
      }

      case "station_clock":
        if (obj.dateRevealed) {
          return "巨型月台鐘指針依舊停在 23:59。在暖黃燈光照射下，你已辨識出車票上的隱藏日期「11-13」。";
        }
        return obj.inspected
          ? "巨型月台時鐘的指針停滯在 23:59，散發著穩定的暖黃微光——或許能用來照亮車票上的暗紋。"
          : "高懸在月台拱門上的古老大鐘，玻璃面凝著水氣，指針靜靜停在 23:59。";

      case "station_broadcast":
        return obj.played
          ? "喇叭仍迴盪著沙啞餘韻：「開往終點站的最後一班列車即將發車，請持已驗證車票的旅客迅速登車。」"
          : "生鏽的黃銅廣播喇叭偶爾發出電流雜音，似乎仍連接著備用電源。";

      case "station_ticket_machine":
        if (obj.validated) {
          return "售票機黃銅齒輪穩定運轉，螢幕亮著「票券驗證完成：11-13 / 2359」，請向列車長出示車票。";
        }
        if (obj.repaired) {
          return "裝上黃銅保險絲後，售票機已恢復供電！密碼鍵盤閃著微光，等待放入車票並輸入 4 位數班次密碼。";
        }
        return "老式黃銅售票機外殼半開，內部保險絲座空空如也，無法啟動驗票功能。";

      case "station_conductor":
        if (obj.boardingApproved) {
          return "列車長微微欠身，讓開身後的車門：「您的車票已確認無誤，隨時可以踏入第一節車廂。」";
        }
        return obj.spoken
          ? "列車長手執懷錶與暖黃提燈凝視著你：「請先在月台完成車票驗證，再向我出示【已驗證的幽靈車票】。」"
          : "身穿黑色古董制服的高大列車長佇立在車門前，懷錶與提燈在迷霧中泛著微光。";

      // ====== 場景 2 ======
      case "pcar_passenger_letter":
        return obj.read
          ? "信紙背面重申著座位線索：「左排 3 枚鈕扣、中排 1 朵乾花、右排 4 枚車票角——314。」字跡稚嫩卻帶著思念。"
          : "紅色絨布座椅上遺留著一封折疊整齊的信件，信封並未封口。";

      case "pcar_old_photo":
        if (obj.collected && obj.hiddenFigureFound) {
          return "座位上的舊照片已收入背包，暗角中戴懷錶的列車長與老婦身影以及「07:15」時刻仍歷歷在目。";
        }
        if (obj.hiddenFigureFound) {
          return "你已找出照片暗角中戴懷錶的列車長與焦急老婦，並得知關鍵時刻「07:15」。你可以將照片收進背包。";
        }
        return "絨布座墊旁放著一張褪色黑白照片，表面拍著空蕩月台，但暗角似乎藏著模糊人影。";

      case "pcar_broken_suitcase": {
        if (!obj.unlocked) {
          return "木質破損行李箱被一只三位數黃銅密碼鎖扣住，需要輸入正確排列數字才能打開。";
        }
        const hasWatch = !obj.watchCollected;
        const hasKey = !obj.keyCollected;
        if (hasWatch && hasKey) {
          return "打開的行李箱內躺著一只【停擺的懷錶】與一枚【黃銅發條鑰匙】。";
        }
        if (!hasWatch && hasKey) {
          return "行李箱裡還剩一枚小巧的【黃銅發條鑰匙】。";
        }
        if (hasWatch && !hasKey) {
          return "行李箱裡還剩一只【停擺的懷錶】。";
        }
        return "這只破損行李箱已經清空了。";
      }

      case "pcar_wall_clock":
        if (obj.repaired && obj.working) {
          return "車廂壁鐘已經擺脫 23:59 的停滯，指針正在 07:15 之後穩定走動，發出柔和的暖金微光。";
        }
        return "車廂牆上的黃銅壁鐘指針死死卡在 23:59，玻璃罩內齒輪毫無動靜。";

      case "pcar_girl_ghost":
        if (obj.memoryRestored) {
          return "小女孩身上寒意褪去，露出了安心的微笑：「謝謝你讓時間重新流動。媽媽就在前面餐車等我，這把餐車鑰匙請收下。」";
        }
        if (s.puzzles.puzzle_s2_time_clock.completed) {
          return "壁鐘恢復運轉後，小女孩抬起頭望著你，眼神似乎正一點一滴想起什麼。";
        }
        return "抱著破舊玩偶的小女孩半透明地坐在角落，眼神空洞地呢喃：「為什麼時鐘一直停在 23:59……我等的人還沒來嗎？」";

      case "pcar_door_to_dining":
        return obj.opened
          ? "通往第二節幽靈乘客餐車的雕花木門已經解鎖敞開，隱約傳來遠處的玻璃輕碰聲。"
          : "通往第二節餐車的厚重木門上鎖了，鎖孔旁刻著「DINING CAR · II」。";

      case "pcar_door_to_station":
        return "車廂後門通往列車停靠的午夜廢棄月台，隨時可以返回確認線索。";

      // ====== 場景 3 ======
      case "dcar_broken_bottle": {
        if (!obj.inspected) {
          return "餐車角落的木箱旁散落著破碎紅酒瓶與一團深紅布料，瓶身旁還滾落著閃亮的金屬小物。";
        }
        const hasClapper = !obj.clapperCollected;
        const hasCloth = !obj.clothCollected;
        if (hasClapper && hasCloth) {
          return "碎酒瓶旁有一枚【銀質鈴錘】與一塊【沾酒餐巾】。";
        }
        if (!hasClapper && hasCloth) {
          return "你已撿起銀質鈴錘，地上還留著一塊【沾酒餐巾】。";
        }
        if (hasClapper && !hasCloth) {
          return "你已拿走沾酒餐巾，碎玻璃旁還有一枚【銀質鈴錘】。";
        }
        return "碎酒瓶旁的可用物品已經全部拾取完畢。";
      }

      case "dcar_blank_menu":
        return obj.revealed
          ? "顯影後的菜單清楚列出今晚排列：左【湯品與紅酒杯(2)】、中【主餐銀盤與燭台(4)】、右【熱茶與甜點盤(8)】——隱藏數字「248」。"
          : "攤在餐桌上的燙金菜單竟然一片空白，紙面散發著淡淡的隱形墨水氣味。";

      case "dcar_passenger_diary":
        return obj.read
          ? "日記寫道：「只要還原母女約定的晚餐排列並敲響銀製服務鈴，停滯的記憶就會回到餐桌。」"
          : "餐車角落放著一本皮面乘客日記，書頁停在某一頁被淚水暈開的筆記。";

      case "dcar_nostalgic_photo":
        return obj.inspected
          ? "懷舊照片裡，年輕時的母親正牽著抱玩偶的小女孩站在月台鐘下微笑，背面寫著「永遠的晚餐約定」。"
          : "餐桌邊緣立著一只銀框相架，裡面夾著一張懷舊雙人合照。";

      case "dcar_dining_table":
        if (obj.arranged) {
          return "長條木桌上的銀製餐具與瓷盤已按左（湯品紅酒）、中（主餐燭台）、右（熱茶甜點）完美歸位，燭火溫暖明亮。";
        }
        return "長條木桌上的未完成晚餐雜亂無章，銀製餐具與酒杯全放錯了位置，燭台也未曾點燃。";

      case "dcar_serving_cart": {
        if (!obj.unlocked) {
          return "雕花黃銅餐車推車的抽屜掛著三位數密碼鎖，旁邊刻著「取餐桌之序號」。";
        }
        if (!obj.locketCollected) {
          return "餐車推車抽屜已開啟，絲絨盒內靜靜躺著一枚【母女黃銅項墜】。";
        }
        return "古老餐車推車的抽屜已經空了。";
      }

      case "dcar_service_bell":
        if (obj.rung) {
          return "修復後的銀製服務鈴已經敲響，清亮餘音仍在餐車內緩緩迴盪。";
        }
        if (obj.repaired) {
          return "你已裝回銀質鈴錘，服務鈴恢復完好，正等待晚餐備妥後敲響。";
        }
        return "吧台上的銀製服務鈴外殼完整，但內部缺少了敲擊用的鈴錘，按下去沒有半點聲音。";

      case "dcar_elderly_lady":
        if (obj.memoryRestored) {
          return "老婦握緊胸前的黃銅項墜，眼中流露釋然與溫暖：「我終於想起來了……孩子就在前面車廂。這張第三節行李室通行證請你帶上。」";
        }
        if (s.objects.dcar_service_bell.rung) {
          return "服務鈴聲讓老婦身軀微微一震，她似乎還差一件能喚醒最後母女記憶的信物（母女黃銅項墜）。";
        }
        return "身穿深色舊洋裝的老婦望著空蕩餐桌低聲嘆息：「我好像在等誰一起吃這頓晚餐……可是怎麼也想不起她的臉。」";

      case "dcar_retired_soldier":
        if (obj.memoryHintGiven) {
          return "退役軍人望著窗外黑霧點了點頭：「服務鈴的聲音讓我想起了轟鳴的汽笛……第三節行李室藏著這班列車最後的貨物紀錄，小心前行吧。」";
        }
        return "披著舊軍大衣的男人在角落沉默坐著，眉頭緊鎖，彷彿被困在遺忘的戰場與車站之間。";

      case "dcar_door_to_luggage":
        return obj.opened
          ? "通往第三節車廂（遺失的行李室）的鐵門已經解鎖！前三節車廂的謎團已全數解開。"
          : "通往第三節行李室的厚重鐵門緊閉著，門鎖需要【第三節行李室通行證】才能解除。";

      case "dcar_door_to_passenger":
        return "餐車後方連通第一節乘客車廂，隨時可以回去查看先前的線索。";

      default: {
        const lateDesc = getLateDynamicDescription(objectId, s, this.inventory);
        return lateDesc ?? "這個物件似乎還有值得調查的地方。";
      }
    }
  }

  /**
   * 根據最新 GameState 動態產生可用互動動作清單
   */
  getAvailableActions(objectId) {
    const s = this.gameState.getSnapshot();
    const obj = s.objects[objectId];
    if (!obj) return [];

    const actions = [];
    const selectedItem = this.inventory.getSelectedItemId();

    switch (objectId) {
      // ====== 場景 1 ======
      case "station_notice_board":
        actions.push({ actionId: "inspect", label: obj.inspected ? "再次查看公告" : "調查公告欄" });
        break;

      case "station_lost_suitcase":
        if (!obj.opened) {
          actions.push({ actionId: "open_suitcase", label: "打開遺失的行李箱" });
        } else {
          if (!obj.ticketCollected) {
            actions.push({ actionId: "take_ticket", label: "拾取【神秘車票】" });
          }
          if (!obj.fuseCollected) {
            actions.push({ actionId: "take_fuse", label: "拾取【黃銅齒輪保險絲】" });
          }
          if (obj.emptied) {
            actions.push({ actionId: "inspect", label: "檢查空行李箱" });
          }
        }
        break;

      case "station_clock":
        actions.push({ actionId: "inspect", label: "觀察月台時鐘" });
        if (!obj.dateRevealed && this.inventory.hasItem("item_mysterious_ticket")) {
          actions.push({
            actionId: "reveal_ticket_date",
            label: "在暖黃鐘光下檢視【神秘車票】",
            highlight: selectedItem === "item_mysterious_ticket"
          });
        }
        break;

      case "station_broadcast":
        actions.push({ actionId: "play_broadcast", label: obj.played ? "重播月台廣播" : "啟動月台廣播" });
        break;

      case "station_ticket_machine":
        if (!obj.repaired) {
          actions.push({
            actionId: "repair_machine",
            label: this.inventory.hasItem("item_brass_fuse")
              ? "裝入【黃銅齒輪保險絲】修復售票機"
              : "檢查售票機故障處",
            highlight: selectedItem === "item_brass_fuse"
          });
        } else if (!obj.validated) {
          actions.push({
            actionId: "open_password_modal",
            label: "輸入班次密碼驗證車票",
            modalType: "password",
            puzzleId: "puzzle_s1_train_password",
            title: "售票機驗票密碼鎖",
            hint: "請輸入車站公告欄記載的 4 位數發車密碼："
          });
        } else {
          actions.push({ actionId: "inspect", label: "查看驗票紀錄" });
        }
        break;

      case "station_conductor":
        actions.push({ actionId: "talk", label: "與列車長交談" });
        if (!obj.boardingApproved && this.inventory.hasItem("item_stamped_ticket")) {
          actions.push({
            actionId: "show_stamped_ticket",
            label: "出示【已驗證的幽靈車票】登車",
            highlight: true
          });
        }
        if (obj.boardingApproved) {
          actions.push({
            actionId: "enter_passenger_car",
            label: "踏入第一節乘客車廂 ▶",
            highlight: true
          });
        }
        break;

      // ====== 場景 2 ======
      case "pcar_passenger_letter":
        actions.push({ actionId: "read_letter", label: obj.read ? "重讀乘客信件" : "閱讀乘客信件" });
        break;

      case "pcar_old_photo":
        if (!obj.hiddenFigureFound) {
          actions.push({
            actionId: "open_photo_modal",
            label: "仔細放大觀察舊照片",
            modalType: "photo",
            puzzleId: "puzzle_s2_hidden_photo",
            highlight: true
          });
        } else {
          actions.push({ actionId: "inspect", label: "查看舊照片線索" });
          if (!obj.collected) {
            actions.push({ actionId: "take_photo", label: "拾取【泛黃舊照片】" });
          }
        }
        break;

      case "pcar_broken_suitcase":
        if (!obj.unlocked) {
          actions.push({
            actionId: "open_suitcase_modal",
            label: "輸入行李箱密碼鎖",
            modalType: "password",
            puzzleId: "puzzle_s2_suitcase_code",
            title: "破損行李箱三位數密碼鎖",
            hint: "依據信件記載的座位物品排列，輸入 3 位數密碼："
          });
        } else {
          if (!obj.watchCollected) {
            actions.push({ actionId: "take_watch", label: "拾取【停擺的懷錶】" });
          }
          if (!obj.keyCollected) {
            actions.push({ actionId: "take_winding_key", label: "拾取【黃銅發條鑰匙】" });
          }
          if (obj.emptied) {
            actions.push({ actionId: "inspect", label: "檢查空行李箱" });
          }
        }
        break;

      case "pcar_wall_clock":
        if (!obj.repaired) {
          actions.push({
            actionId: "open_clock_modal",
            label: "校準車廂壁鐘時間",
            modalType: "clock",
            puzzleId: "puzzle_s2_time_clock",
            highlight: this.inventory.hasItem("item_repaired_watch")
          });
        } else {
          actions.push({ actionId: "inspect", label: "查看正常運作的壁鐘" });
        }
        break;

      case "pcar_girl_ghost":
        actions.push({
          actionId: "talk_girl",
          label: obj.memoryRestored ? "再次和小女孩說話" : "與小女孩對話",
          highlight: s.puzzles.puzzle_s2_time_clock.completed && !obj.memoryRestored
        });
        break;

      case "pcar_door_to_dining":
        if (!obj.opened) {
          actions.push({
            actionId: "unlock_dining_door",
            label: this.inventory.hasItem("item_dining_car_key")
              ? "使用【餐車黃銅鑰匙】開門"
              : "嘗試推開餐車木門",
            highlight: this.inventory.hasItem("item_dining_car_key")
          });
        } else {
          actions.push({
            actionId: "enter_dining_car",
            label: "進入第二節幽靈餐車 ▶",
            highlight: true
          });
        }
        break;

      case "pcar_door_to_station":
        actions.push({ actionId: "return_to_station", label: "◀ 返回午夜廢棄車站" });
        break;

      // ====== 場景 3 ======
      case "dcar_broken_bottle":
        if (!obj.inspected) {
          actions.push({ actionId: "inspect_bottle", label: "檢查碎酒瓶與桌邊" });
        } else {
          if (!obj.clapperCollected) {
            actions.push({ actionId: "take_clapper", label: "拾取【銀質鈴錘】" });
          }
          if (!obj.clothCollected) {
            actions.push({ actionId: "take_wine_cloth", label: "拾取【沾酒餐巾】" });
          }
          if (obj.emptied) {
            actions.push({ actionId: "inspect", label: "查看碎酒瓶殘骸" });
          }
        }
        break;

      case "dcar_blank_menu":
        if (!obj.revealed) {
          actions.push({
            actionId: "reveal_menu",
            label: this.inventory.hasItem("item_wine_cloth")
              ? "使用【沾酒餐巾】擦拭顯影菜單"
              : "檢視空白菜單",
            highlight: this.inventory.hasItem("item_wine_cloth")
          });
        } else {
          actions.push({ actionId: "inspect", label: "查看已顯影的菜單" });
        }
        break;

      case "dcar_passenger_diary":
        actions.push({ actionId: "read_diary", label: obj.read ? "重讀乘客日記" : "翻閱乘客日記" });
        break;

      case "dcar_nostalgic_photo":
        actions.push({ actionId: "inspect_nostalgic_photo", label: "觀察餐桌上的懷舊合照" });
        break;

      case "dcar_dining_table":
        if (!obj.arranged) {
          actions.push({
            actionId: "open_meal_modal",
            label: "重新擺放餐桌上的晚餐",
            modalType: "meal",
            puzzleId: "puzzle_s3_meal_arrangement",
            highlight: s.objects.dcar_blank_menu.revealed
          });
        } else {
          actions.push({ actionId: "inspect", label: "欣賞擺妥的溫暖晚餐" });
        }
        break;

      case "dcar_serving_cart":
        if (!obj.unlocked) {
          actions.push({
            actionId: "open_cart_modal",
            label: "輸入餐車抽屜密碼",
            modalType: "password",
            puzzleId: "puzzle_s3_cart_code",
            title: "古老餐車隱藏數字鎖",
            hint: "請輸入菜單與餐桌揭示的三位數密碼："
          });
        } else if (!obj.locketCollected) {
          actions.push({ actionId: "take_locket", label: "拾取【母女黃銅項墜】", highlight: true });
        } else {
          actions.push({ actionId: "inspect", label: "查看空推車抽屜" });
        }
        break;

      case "dcar_service_bell":
        if (!obj.repaired) {
          actions.push({
            actionId: "repair_bell",
            label: this.inventory.hasItem("item_silver_clapper")
              ? "裝入【銀質鈴錘】修復服務鈴"
              : "檢查無聲的服務鈴",
            highlight: this.inventory.hasItem("item_silver_clapper")
          });
        } else if (!obj.rung) {
          actions.push({
            actionId: "ring_bell",
            label: "敲響銀製服務鈴",
            highlight: s.objects.dcar_dining_table.arranged
          });
        } else {
          actions.push({ actionId: "ring_bell", label: "再次輕敲服務鈴" });
        }
        break;

      case "dcar_elderly_lady":
        actions.push({
          actionId: "talk_elderly_lady",
          label: obj.memoryRestored ? "再次與老婦交談" : "與老婦對話",
          highlight:
            s.objects.dcar_service_bell.rung &&
            this.inventory.hasItem("item_locket_pendant") &&
            !obj.memoryRestored
        });
        break;

      case "dcar_retired_soldier":
        actions.push({ actionId: "talk_soldier", label: "與退役軍人交談" });
        break;

      case "dcar_door_to_luggage":
        if (!obj.opened) {
          actions.push({
            actionId: "unlock_luggage_door",
            label: this.inventory.hasItem("item_luggage_car_pass")
              ? "出示【第三節行李室通行證】開門"
              : "檢查第三節行李室鐵門",
            highlight: this.inventory.hasItem("item_luggage_car_pass")
          });
        } else {
          actions.push({
            actionId: "enter_luggage_car",
            label: "進入第三節遺失的行李室 ▶",
            highlight: true
          });
        }
        break;

      case "dcar_door_to_passenger":
        actions.push({ actionId: "return_to_passenger", label: "◀ 返回第一節乘客車廂" });
        break;

      default: {
        const lateActions = getLateAvailableActions(objectId, s, this.inventory);
        if (lateActions) return lateActions;
        break;
      }
    }

    return actions;
  }

  /**
   * 統一執行互動入口（11 步一致流程）
   */
  interact(objectId, actionId = "inspect", payload = {}) {
    const prevObj = this.gameState.getObject(objectId);
    if (!prevObj) {
      return { ok: false, message: `未知的物件 ID: ${objectId}` };
    }

    let result = {
      ok: true,
      message: this.getDynamicDescription(objectId),
      sfx: "click",
      sceneChangedTo: null,
      chapterComplete: false
    };

    // 執行動作分支
    switch (`${objectId}:${actionId}`) {
      // ====== 場景 1 ======
      case "station_notice_board:inspect": {
        if (!prevObj.inspected) {
          this.gameState.updateObject(objectId, { inspected: true });
          this.gameState.discoverClue("clue_train_code");
          result.sfx = "clue";
        }
        result.message = this.getDynamicDescription(objectId);
        break;
      }

      case "station_lost_suitcase:open_suitcase": {
        if (!prevObj.opened) {
          this.gameState.updateObject(objectId, { opened: true });
          result.sfx = "unlock";
        }
        result.message = this.getDynamicDescription(objectId);
        break;
      }

      case "station_lost_suitcase:take_ticket": {
        const res = this.inventory.collectItem("item_mysterious_ticket", objectId);
        if (!res.ok) {
          result = { ok: false, message: res.reason, sfx: "error" };
          break;
        }
        const emptied = Boolean(prevObj.fuseCollected);
        this.gameState.updateObject(objectId, { ticketCollected: true, emptied });
        result.sfx = "pickup";
        result.message = "你從行李箱夾層取出【神秘車票】！卡紙邊緣似乎印著極淡的隱藏字跡。";
        break;
      }

      case "station_lost_suitcase:take_fuse": {
        const res = this.inventory.collectItem("item_brass_fuse", objectId);
        if (!res.ok) {
          result = { ok: false, message: res.reason, sfx: "error" };
          break;
        }
        const emptied = Boolean(prevObj.ticketCollected);
        this.gameState.updateObject(objectId, { fuseCollected: true, emptied });
        result.sfx = "pickup";
        result.message = "你撿起【黃銅齒輪保險絲】，金屬齒輪仍相當完好。";
        break;
      }

      case "station_clock:inspect": {
        if (!prevObj.inspected) {
          this.gameState.updateObject(objectId, { inspected: true });
        }
        result.message = this.getDynamicDescription(objectId);
        break;
      }

      case "station_clock:reveal_ticket_date": {
        if (prevObj.dateRevealed) {
          result.message = this.getDynamicDescription(objectId);
          break;
        }
        if (!this.inventory.hasItem("item_mysterious_ticket")) {
          this.logger.logError("TICKET_DATE_FAILED", "Missing item: item_mysterious_ticket");
          result = { ok: false, message: "你需要先取得【神秘車票】才能對照鐘光檢查。", sfx: "error" };
          break;
        }
        this.inventory.useItem("item_mysterious_ticket", objectId, {
          consume: false,
          requirements: "item_mysterious_ticket under warm clock light"
        });
        this.gameState.updateObject(objectId, { inspected: true, dateRevealed: true });
        this.gameState.discoverClue("clue_ticket_hidden_date");
        this.gameState.setPuzzleStatus("puzzle_s1_ticket_date", "completed");
        this.logger.logPuzzleCompleted({
          puzzleId: "puzzle_s1_ticket_date",
          requirements: "item_mysterious_ticket + station_clock",
          conditionsPassed: true,
          worldStateUpdated: true,
          questUpdated: true
        });
        result.sfx = "clue";
        result.message = "暖黃鐘光穿透車票纖維，浮現出隱藏鋼印日期「11-13」！";
        break;
      }

      case "station_broadcast:play_broadcast": {
        if (!prevObj.played) {
          this.gameState.updateObject(objectId, { played: true });
        }
        result.sfx = "whistle";
        result.message = "月台廣播響起沙啞女聲：「23:59 往終點站的幽靈列車已停靠月台，請持有驗證車票的旅客登車。」";
        break;
      }

      case "station_ticket_machine:repair_machine": {
        if (prevObj.repaired) {
          result.message = this.getDynamicDescription(objectId);
          break;
        }
        if (!this.inventory.hasItem("item_brass_fuse")) {
          this.logger.logError("TICKET_MACHINE_REPAIR_FAILED", "Missing item: item_brass_fuse");
          result = {
            ok: false,
            message: "售票機缺少保險絲無法通電。請搜尋月台周圍尋找【黃銅齒輪保險絲】。",
            sfx: "error"
          };
          break;
        }
        this.inventory.useItem("item_brass_fuse", objectId, {
          consume: true,
          requirements: "item_brass_fuse"
        });
        this.gameState.updateObject(objectId, { repaired: true });
        this.gameState.setPuzzleStatus("puzzle_s1_repair_machine", "completed");
        this.logger.logPuzzleCompleted({
          puzzleId: "puzzle_s1_repair_machine",
          requirements: "item_brass_fuse",
          conditionsPassed: true,
          worldStateUpdated: true,
          questUpdated: true
        });
        result.sfx = "unlock";
        result.message = "你將黃銅齒輪保險絲裝入槽位，售票機齒輪隨即轉動，螢幕亮起暖黃背光！";
        break;
      }

      case "station_ticket_machine:submit_password": {
        const pRes = this.puzzleSystem.solveTicketMachinePassword(payload.code);
        result = {
          ok: pRes.ok,
          message: pRes.message,
          sfx: pRes.ok ? "puzzle" : "error"
        };
        break;
      }

      case "station_conductor:talk": {
        if (!prevObj.spoken) {
          this.gameState.updateObject(objectId, { spoken: true });
        }
        result.message = this.getDynamicDescription(objectId);
        break;
      }

      case "station_conductor:show_stamped_ticket": {
        if (prevObj.boardingApproved) {
          result.message = this.getDynamicDescription(objectId);
          break;
        }
        if (!this.inventory.hasItem("item_stamped_ticket")) {
          this.logger.logError("BOARD_TRAIN_FAILED", "Missing item: item_stamped_ticket");
          result = {
            ok: false,
            message: "你尚未持有【已驗證的幽靈車票】，無法登車。",
            sfx: "error"
          };
          break;
        }
        this.inventory.useItem("item_stamped_ticket", objectId, {
          consume: false,
          requirements: "item_stamped_ticket"
        });
        this.gameState.updateObject(objectId, { spoken: true, boardingApproved: true });
        this.gameState.unlockScene("scene_02_passenger");
        this.gameState.setPuzzleStatus("puzzle_s1_board_train", "completed");
        this.logger.logPuzzleCompleted({
          puzzleId: "puzzle_s1_board_train",
          requirements: "item_stamped_ticket",
          conditionsPassed: true,
          worldStateUpdated: true,
          questUpdated: true
        });
        result.sfx = "whistle";
        result.message = "列車長檢視鋼印後點頭：「歡迎搭乘最後一班幽靈列車。」身後的黑色車廂大門緩緩滑開！";
        break;
      }

      case "station_conductor:enter_passenger_car": {
        const enterRes = this.gameState.enterScene("scene_02_passenger");
        if (!enterRes.ok) {
          result = { ok: false, message: enterRes.reason, sfx: "error" };
        } else {
          result.sceneChangedTo = "scene_02_passenger";
          result.sfx = "door";
          result.message = "你踏入第一節車廂，身後車門隨即關上，列車駛入無盡的黑霧之中……";
        }
        break;
      }

      // ====== 場景 2 ======
      case "pcar_passenger_letter:read_letter": {
        if (!prevObj.read) {
          this.gameState.updateObject(objectId, { read: true });
          this.gameState.discoverClue("clue_seat_order");
          result.sfx = "clue";
        }
        result.message = this.getDynamicDescription(objectId);
        break;
      }

      case "pcar_old_photo:inspect_photo_region": {
        const pRes = this.puzzleSystem.solveHiddenPhotoFigure(payload.regionId);
        result = {
          ok: pRes.ok,
          message: pRes.message,
          sfx: pRes.ok ? "clue" : "error"
        };
        break;
      }

      case "pcar_old_photo:take_photo": {
        if (!prevObj.hiddenFigureFound) {
          result = { ok: false, message: "請先仔細放大觀察照片找出線索。", sfx: "error" };
          break;
        }
        const res = this.inventory.collectItem("item_old_photo", objectId);
        if (!res.ok) {
          result = { ok: false, message: res.reason, sfx: "error" };
          break;
        }
        this.gameState.updateObject(objectId, { collected: true });
        result.sfx = "pickup";
        result.message = "你將【泛黃舊照片】收進背包（已收錄至收藏品）。";
        break;
      }

      case "pcar_broken_suitcase:submit_password": {
        const pRes = this.puzzleSystem.solveSuitcasePassword(payload.code);
        result = {
          ok: pRes.ok,
          message: pRes.message,
          sfx: pRes.ok ? "unlock" : "error"
        };
        break;
      }

      case "pcar_broken_suitcase:take_watch": {
        if (!prevObj.unlocked) {
          result = { ok: false, message: "行李箱尚未解鎖。", sfx: "error" };
          break;
        }
        const res = this.inventory.collectItem("item_broken_watch", objectId);
        if (!res.ok) {
          result = { ok: false, message: res.reason, sfx: "error" };
          break;
        }
        const emptied = Boolean(prevObj.keyCollected);
        this.gameState.updateObject(objectId, { watchCollected: true, emptied });
        result.sfx = "pickup";
        result.message = "你取得【停擺的懷錶】，指針仍停在 23:59。";
        break;
      }

      case "pcar_broken_suitcase:take_winding_key": {
        if (!prevObj.unlocked) {
          result = { ok: false, message: "行李箱尚未解鎖。", sfx: "error" };
          break;
        }
        const res = this.inventory.collectItem("item_winding_key", objectId);
        if (!res.ok) {
          result = { ok: false, message: res.reason, sfx: "error" };
          break;
        }
        const emptied = Boolean(prevObj.watchCollected);
        this.gameState.updateObject(objectId, { keyCollected: true, emptied });
        result.sfx = "pickup";
        result.message = "你取得【黃銅發條鑰匙】！或許能在背包中和停擺的懷錶組合使用。";
        break;
      }

      case "pcar_wall_clock:submit_clock": {
        const pRes = this.puzzleSystem.solveWallClockCalibration(payload.hour, payload.minute);
        result = {
          ok: pRes.ok,
          message: pRes.message,
          sfx: pRes.ok ? "puzzle" : "error"
        };
        break;
      }

      case "pcar_girl_ghost:talk_girl": {
        const clockDone = this.gameState.getPuzzle("puzzle_s2_time_clock").completed;
        if (!prevObj.spoken) {
          this.gameState.updateObject(objectId, { spoken: true });
        }
        if (clockDone && !prevObj.memoryRestored) {
          this.gameState.updateObject(objectId, {
            spoken: true,
            memoryRestored: true,
            keyGiven: true
          });
          this.gameState.setMemoryState("girl", "restored");
          this.inventory.collectItem("item_dining_car_key", objectId);
          this.gameState.setPuzzleStatus("puzzle_s2_girl_memory", "completed");
          this.logger.logPuzzleCompleted({
            puzzleId: "puzzle_s2_girl_memory",
            requirements: "puzzle_s2_time_clock completed",
            conditionsPassed: true,
            worldStateUpdated: true,
            questUpdated: true
          });
          result.sfx = "puzzle";
          result.message =
            "「滴答、滴答……我記起來了！那天早上 07:15，媽媽說會在餐車等我！」小女孩展露笑顏，遞給你一把【餐車黃銅鑰匙】。";
        } else {
          if (!clockDone) {
            this.gameState.setMemoryState("girl", "clue_found");
          }
          result.message = this.getDynamicDescription(objectId);
        }
        break;
      }

      case "pcar_door_to_dining:unlock_dining_door": {
        if (prevObj.opened) {
          result.message = this.getDynamicDescription(objectId);
          break;
        }
        if (!this.inventory.hasItem("item_dining_car_key")) {
          this.logger.logError("DINING_DOOR_LOCKED", "Missing item: item_dining_car_key");
          result = {
            ok: false,
            message: "餐車大門緊鎖著。先想辦法喚醒小女孩的記憶，拿到【餐車黃銅鑰匙】吧。",
            sfx: "error"
          };
          break;
        }
        this.inventory.useItem("item_dining_car_key", objectId, {
          consume: false,
          requirements: "item_dining_car_key"
        });
        this.gameState.updateObject(objectId, { locked: false, opened: true });
        this.gameState.unlockScene("scene_03_dining");
        result.sfx = "door";
        result.message = "你轉動【餐車黃銅鑰匙】，雕花木門隨即解鎖開啟！可以前往第二節幽靈乘客餐車。";
        break;
      }

      case "pcar_door_to_dining:enter_dining_car": {
        const enterRes = this.gameState.enterScene("scene_03_dining");
        if (!enterRes.ok) {
          result = { ok: false, message: enterRes.reason, sfx: "error" };
        } else {
          result.sceneChangedTo = "scene_03_dining";
          result.sfx = "door";
          result.message = "你推門走進第二節車廂——彌漫著陳年紅酒與燭蠟氣息的幽靈餐車。";
        }
        break;
      }

      case "pcar_door_to_station:return_to_station": {
        const enterRes = this.gameState.enterScene("scene_01_station");
        result.sceneChangedTo = enterRes.ok ? "scene_01_station" : null;
        result.sfx = "door";
        result.message = "你回到停靠著幽靈列車的午夜廢棄月台。";
        break;
      }

      // ====== 場景 3 ======
      case "dcar_broken_bottle:inspect_bottle": {
        if (!prevObj.inspected) {
          this.gameState.updateObject(objectId, { inspected: true });
          result.sfx = "clue";
        }
        result.message = this.getDynamicDescription(objectId);
        break;
      }

      case "dcar_broken_bottle:take_clapper": {
        const res = this.inventory.collectItem("item_silver_clapper", objectId);
        if (!res.ok) {
          result = { ok: false, message: res.reason, sfx: "error" };
          break;
        }
        const emptied = Boolean(prevObj.clothCollected);
        this.gameState.updateObject(objectId, { clapperCollected: true, emptied });
        result.sfx = "pickup";
        result.message = "你拾取了【銀質鈴錘】，似乎正好能裝進吧台的服務鈴裡。";
        break;
      }

      case "dcar_broken_bottle:take_wine_cloth": {
        const res = this.inventory.collectItem("item_wine_cloth", objectId);
        if (!res.ok) {
          result = { ok: false, message: res.reason, sfx: "error" };
          break;
        }
        const emptied = Boolean(prevObj.clapperCollected);
        this.gameState.updateObject(objectId, { clothCollected: true, emptied });
        result.sfx = "pickup";
        result.message = "你拾取了【沾酒餐巾】，深紅布料散發著微微酒酸氣味。";
        break;
      }

      case "dcar_blank_menu:reveal_menu": {
        if (prevObj.revealed) {
          result.message = this.getDynamicDescription(objectId);
          break;
        }
        if (!this.inventory.hasItem("item_wine_cloth")) {
          this.logger.logError("MENU_REVEAL_FAILED", "Missing item: item_wine_cloth");
          result = {
            ok: false,
            message: "菜單表面一片空白，似乎用了隱形墨水書寫。找點微酸液體（例如【沾酒餐巾】）來顯影看看。",
            sfx: "error"
          };
          break;
        }
        this.inventory.useItem("item_wine_cloth", objectId, {
          consume: true,
          requirements: "item_wine_cloth"
        });
        this.gameState.updateObject(objectId, { revealed: true });
        this.gameState.discoverClue("clue_menu_order");
        this.gameState.discoverClue("clue_table_numbers");
        this.gameState.setPuzzleStatus("puzzle_s3_reveal_menu", "completed");
        this.logger.logPuzzleCompleted({
          puzzleId: "puzzle_s3_reveal_menu",
          requirements: "item_wine_cloth",
          conditionsPassed: true,
          worldStateUpdated: true,
          questUpdated: true
        });
        result.sfx = "clue";
        result.message =
          "紅酒微酸讓燙金菜單浮現出清晰字跡：左【湯品與紅酒杯(2)】、中【主餐銀盤與燭台(4)】、右【熱茶與甜點盤(8)】——隱藏數字「248」！";
        break;
      }

      case "dcar_passenger_diary:read_diary": {
        if (!prevObj.read) {
          this.gameState.updateObject(objectId, { read: true });
          this.gameState.discoverClue("clue_diary_reunion");
          result.sfx = "clue";
        }
        result.message = this.getDynamicDescription(objectId);
        break;
      }

      case "dcar_nostalgic_photo:inspect_nostalgic_photo": {
        if (!prevObj.inspected) {
          this.gameState.updateObject(objectId, { inspected: true });
          result.sfx = "clue";
        }
        result.message = this.getDynamicDescription(objectId);
        break;
      }

      case "dcar_dining_table:submit_meals": {
        const pRes = this.puzzleSystem.solveMealArrangement(payload.order);
        result = {
          ok: pRes.ok,
          message: pRes.message,
          sfx: pRes.ok ? "puzzle" : "error"
        };
        break;
      }

      case "dcar_serving_cart:submit_password": {
        const pRes = this.puzzleSystem.solveServingCartPassword(payload.code);
        result = {
          ok: pRes.ok,
          message: pRes.message,
          sfx: pRes.ok ? "unlock" : "error"
        };
        break;
      }

      case "dcar_serving_cart:take_locket": {
        if (!prevObj.unlocked) {
          result = { ok: false, message: "餐車推車尚未解鎖。", sfx: "error" };
          break;
        }
        const res = this.inventory.collectItem("item_locket_pendant", objectId);
        if (!res.ok) {
          result = { ok: false, message: res.reason, sfx: "error" };
          break;
        }
        this.gameState.updateObject(objectId, { locketCollected: true, emptied: true });
        result.sfx = "pickup";
        result.message = "你取得【母女黃銅項墜】（已收錄至收藏品），墜飾正散發著溫暖微光。";
        break;
      }

      case "dcar_service_bell:repair_bell": {
        if (prevObj.repaired) {
          result.message = this.getDynamicDescription(objectId);
          break;
        }
        if (!this.inventory.hasItem("item_silver_clapper")) {
          this.logger.logError("BELL_REPAIR_FAILED", "Missing item: item_silver_clapper");
          result = {
            ok: false,
            message: "服務鈴缺少內部鈴錘，按下去沒有聲音。找找餐車裡是否有【銀質鈴錘】。",
            sfx: "error"
          };
          break;
        }
        this.inventory.useItem("item_silver_clapper", objectId, {
          consume: true,
          requirements: "item_silver_clapper"
        });
        this.gameState.updateObject(objectId, { repaired: true });
        this.gameState.setPuzzleStatus("puzzle_s3_repair_bell", "completed");
        this.logger.logPuzzleCompleted({
          puzzleId: "puzzle_s3_repair_bell",
          requirements: "item_silver_clapper",
          conditionsPassed: true,
          worldStateUpdated: true,
          questUpdated: true
        });
        result.sfx = "unlock";
        result.message = "你將銀質鈴錘裝回服務鈴內部，機關咔噠一聲卡緊就位！";
        break;
      }

      case "dcar_service_bell:ring_bell": {
        if (!prevObj.repaired) {
          this.logger.logError("BELL_RING_FAILED", "Service bell is not repaired yet");
          result = { ok: false, message: "服務鈴尚未修復，無法敲響。", sfx: "error" };
          break;
        }
        const table = this.gameState.getObject("dcar_dining_table");
        if (!table.arranged) {
          this.logger.logError("BELL_RING_FAILED", "Dining table dinner not arranged yet");
          result = {
            ok: false,
            message: "你輕按服務鈴發出清脆鈴聲，但晚餐尚未擺妥，幽靈乘客們仍毫無反應。先把餐桌晚餐擺好再敲響吧！",
            sfx: "bell"
          };
          break;
        }
        if (!prevObj.rung) {
          this.gameState.updateObject(objectId, { rung: true });
        }
        result.sfx = "bell";
        result.message =
          "「叮——！」清澈的銀鈴聲穿透整節餐車，燭光隨之搖曳！老婦與退役軍人同時抬起了頭。";
        break;
      }

      case "dcar_elderly_lady:talk_elderly_lady": {
        if (!prevObj.spoken) {
          this.gameState.updateObject(objectId, { spoken: true });
        }
        const bellRung = this.gameState.getObject("dcar_service_bell").rung;
        const hasLocket = this.inventory.hasItem("item_locket_pendant");

        if (prevObj.memoryRestored) {
          result.message = this.getDynamicDescription(objectId);
          break;
        }

        if (bellRung && hasLocket) {
          this.inventory.useItem("item_locket_pendant", objectId, {
            consume: false,
            requirements: "bellRung && item_locket_pendant"
          });
          this.gameState.updateObject(objectId, {
            spoken: true,
            memoryRestored: true,
            passGiven: true
          });
          this.gameState.setMemoryState("elderlyLady", "restored");
          this.inventory.collectItem("item_luggage_car_pass", objectId);
          this.gameState.setPuzzleStatus("puzzle_s3_dining_memory", "completed");
          this.logger.logPuzzleCompleted({
            puzzleId: "puzzle_s3_dining_memory",
            requirements: "dcar_service_bell.rung && item_locket_pendant",
            conditionsPassed: true,
            worldStateUpdated: true,
            questUpdated: true
          });
          result.sfx = "puzzle";
          result.message =
            "看見【母女黃銅項墜】與聽見鈴聲的老婦熱淚盈眶：「這是我的女兒最喜歡的鈴聲與項墜……謝謝你幫我記起這場約定。」她將【第三節行李室通行證】交給了你！";
        } else {
          this.gameState.setMemoryState("elderlyLady", "clue_found");
          if (!bellRung) {
            result.message =
              "老婦眼神迷茫地望著雜亂的餐桌：「晚餐還沒準備好嗎……等服務鈴響起時，或許我就能想起來了。」";
          } else {
            result.message =
              "「這鈴聲好熟悉……但我似乎還遺落了一枚刻著母女合照的【母女黃銅項墜】，你能在這節餐車找到嗎？」";
          }
        }
        break;
      }

      case "dcar_retired_soldier:talk_soldier": {
        const bellRung = this.gameState.getObject("dcar_service_bell").rung;
        if (!prevObj.spoken) {
          this.gameState.updateObject(objectId, { spoken: true });
        }
        if (bellRung && !prevObj.memoryHintGiven) {
          this.gameState.updateObject(objectId, { spoken: true, memoryHintGiven: true });
          this.gameState.setMemoryState("soldier", "clue_found");
          result.sfx = "clue";
        }
        result.message = this.getDynamicDescription(objectId);
        break;
      }

      case "dcar_door_to_luggage:unlock_luggage_door": {
        if (prevObj.opened) {
          result.message = this.getDynamicDescription(objectId);
          break;
        }
        if (!this.inventory.hasItem("item_luggage_car_pass")) {
          this.logger.logError("LUGGAGE_DOOR_LOCKED", "Missing item: item_luggage_car_pass");
          result = {
            ok: false,
            message: "通往第三節行李室的鐵門需要【第三節行李室通行證】才能解除封印。",
            sfx: "error"
          };
          break;
        }
        this.inventory.useItem("item_luggage_car_pass", objectId, {
          consume: false,
          requirements: "item_luggage_car_pass"
        });
        this.gameState.updateObject(objectId, { locked: false, opened: true });
        this.gameState.unlockScene("scene_04_luggage");
        result.sfx = "door";
        result.message =
          "通行證嵌入門鎖槽口，厚重鐵門隨蒸汽嘶鳴緩緩滑開！你可以前往第三節【遺失的行李室】。";
        break;
      }

      case "dcar_door_to_luggage:enter_luggage_car": {
        const enterRes = this.gameState.enterScene("scene_04_luggage");
        if (!enterRes.ok) {
          result = { ok: false, message: enterRes.reason, sfx: "error" };
        } else {
          result.sceneChangedTo = "scene_04_luggage";
          result.sfx = "door";
          result.message = "你推門踏入堆滿古老皮箱與木箱的第三節遺失行李室……";
        }
        break;
      }

      case "dcar_door_to_passenger:return_to_passenger": {
        const enterRes = this.gameState.enterScene("scene_02_passenger");
        result.sceneChangedTo = enterRes.ok ? "scene_02_passenger" : null;
        result.sfx = "door";
        result.message = "你推門回到第一節乘客車廂。";
        break;
      }

      default: {
        const lateRes = handleLateInteraction(
          {
            gameState: this.gameState,
            inventory: this.inventory,
            puzzleSystem: this.puzzleSystem,
            logger: this.logger
          },
          objectId,
          actionId,
          payload
        );
        if (lateRes) {
          result = lateRes;
        } else {
          result.message = this.getDynamicDescription(objectId);
        }
        break;
      }
    }

    // 同步任務進度
    this.questSystem.syncQuests();

    // 寫入互動 Debug Log
    const newObj = this.gameState.getObject(objectId);
    this.logger.logInteraction({
      sceneId: newObj.sceneId,
      objectId,
      previousState: prevObj,
      action: actionId,
      conditions: result.ok ? "passed" : "blocked",
      newState: newObj
    });

    // 發送互動事件
    this.eventBus.emit(EVENTS.OBJECT_INTERACTED, {
      objectId,
      actionId,
      result,
      state: newObj
    });

    // 開發模式狀態一致性驗證
    const validation = this.validator.validate(this.gameState);
    if (!validation.valid) {
      for (const err of validation.errors) {
        this.logger.logError(err.type, err.formatted);
      }
    }

    // 自動存檔
    this.saveSystem.save(true);

    return {
      ...result,
      validation
    };
  }

  /**
   * 統一道具組合入口（確保完成相關解謎、同步任務、驗證與存檔）
   */
  combineItems(itemIdA, itemIdB) {
    const res = this.inventory.combineItems(itemIdA, itemIdB);
    if (!res.ok) return res;

    if (res.outputItemId === "item_complete_map") {
      this.gameState.discoverClue("clue_map_melody");
      this.gameState.setPuzzleStatus("puzzle_s4_map_puzzle", "completed");
      this.logger.logPuzzleCompleted({
        puzzleId: "puzzle_s4_map_puzzle",
        requirements: "combine item_map_piece_a + item_map_piece_b",
        conditionsPassed: true,
        worldStateUpdated: true,
        questUpdated: true
      });
    }

    this.questSystem.syncQuests();
    const validation = this.validator.validate(this.gameState);
    this.saveSystem.save(true);
    return { ...res, validation };
  }
}
