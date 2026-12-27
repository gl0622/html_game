/**
 * 復古蒸汽龐克 UI 管理器（UIManager）
 * 所有顯示文字、背包、任務、線索與互動按鈕均直接從 GameState 與 InteractionSystem 動態產生
 */

import { EVENTS } from "../core/EventBus.js";
import { QUEST_DEFINITIONS } from "../data/QuestRegistry.js";
import { SCENE_METADATA } from "../data/SceneMetadata.js";

export class UIManager {
  /**
   * @param {object} deps
   * @param {import('../core/GameState.js').GameState} deps.gameState
   * @param {import('../core/EventBus.js').EventBus} deps.eventBus
   * @param {import('../core/StateValidator.js').StateValidator} deps.validator
   * @param {import('../systems/InventorySystem.js').InventorySystem} deps.inventory
   * @param {import('../systems/InteractionSystem.js').InteractionSystem} deps.interaction
   * @param {import('../systems/SaveSystem.js').SaveSystem} deps.saveSystem
   * @param {import('../systems/AudioSystem.js').AudioSystem} deps.audio
   * @param {import('../utils/Logger.js').Logger} deps.logger
   * @param {import('../engine/IsometricEngine.js').IsometricEngine} deps.engine
   */
  constructor({
    gameState,
    eventBus,
    validator,
    inventory,
    interaction,
    saveSystem,
    audio,
    logger,
    engine
  }) {
    this.gameState = gameState;
    this.eventBus = eventBus;
    this.validator = validator;
    this.inventory = inventory;
    this.interaction = interaction;
    this.saveSystem = saveSystem;
    this.audio = audio;
    this.logger = logger;
    this.engine = engine;

    this.selectedObjectId = null;
    this.combineFirstItemId = null;
    this.combineMode = false;

    this._cacheDom();
    this._bindStaticControls();
    this._bindEvents();
    this.renderAll("歡迎踏入《最後一班幽靈列車》！請點擊 3D 場景中的物件進行調查與解謎。");
  }

  _cacheDom() {
    this.el = {
      sceneTitle: document.getElementById("hudSceneTitle"),
      clockBadge: document.getElementById("hudClockBadge"),
      sceneNav: document.getElementById("sceneNav"),
      hoverTooltip: document.getElementById("hoverTooltip"),

      inventoryList: document.getElementById("inventoryList"),
      combineToggleBtn: document.getElementById("combineToggleBtn"),
      combineHint: document.getElementById("combineHint"),

      questList: document.getElementById("questList"),
      clueList: document.getElementById("clueList"),
      memoryStatus: document.getElementById("memoryStatus"),

      dialogSpeaker: document.getElementById("dialogSpeaker"),
      dialogText: document.getElementById("dialogText"),
      actionButtons: document.getElementById("actionButtons"),

      saveBtn: document.getElementById("saveBtn"),
      loadBtn: document.getElementById("loadBtn"),
      resetBtn: document.getElementById("resetBtn"),
      resetCamBtn: document.getElementById("resetCamBtn"),
      muteBtn: document.getElementById("muteBtn"),
      debugBtn: document.getElementById("debugBtn"),

      modalBackdrop: document.getElementById("puzzleModalBackdrop"),
      modalTitle: document.getElementById("puzzleModalTitle"),
      modalBody: document.getElementById("puzzleModalBody"),
      modalCloseBtn: document.getElementById("puzzleModalCloseBtn"),

      debugBackdrop: document.getElementById("debugModalBackdrop"),
      debugCloseBtn: document.getElementById("debugCloseBtn"),
      debugToggleLogBtn: document.getElementById("debugToggleLogBtn"),
      debugRunValidateBtn: document.getElementById("debugRunValidateBtn"),
      debugValidatorStatus: document.getElementById("debugValidatorStatus"),
      debugLogs: document.getElementById("debugLogs")
    };
  }

  _bindStaticControls() {
    this.el.combineToggleBtn.addEventListener("click", () => {
      this.combineMode = !this.combineMode;
      this.combineFirstItemId = null;
      this.renderInventory();
    });

    this.el.saveBtn.addEventListener("click", () => {
      this.audio.playSfx("pickup");
      this.saveSystem.save(false);
      this.setDialog("系統存檔", "已將目前所有物品、解謎與場景進度儲存至本機。");
    });

    this.el.loadBtn.addEventListener("click", () => {
      const res = this.saveSystem.load();
      if (res.ok) {
        this.audio.playSfx("unlock");
        this.selectedObjectId = null;
        this.renderAll("已成功讀取存檔並還原所有場景與解謎狀態！");
      } else {
        this.audio.playSfx("error");
        this.setDialog("系統提示", res.reason);
      }
    });

    this.el.resetBtn.addEventListener("click", () => {
      if (!window.confirm("確定要重設全部進度並清除存檔，從場景 1 重新開始嗎？")) return;
      this.saveSystem.clear();
      this.inventory.clearSelection();
      this.selectedObjectId = null;
      this.gameState.reset();
      this.audio.playSfx("whistle");
      this.renderAll("遊戲已重設為初始狀態，午夜 23:59 的車站再次響起列車汽笛……");
    });

    this.el.resetCamBtn.addEventListener("click", () => {
      this.engine.resetCamera();
    });

    this.el.muteBtn.addEventListener("click", () => {
      this.audio.init();
      const muted = this.audio.toggleMute();
      this.el.muteBtn.textContent = muted ? "🔇 靜音" : "🔊 音效";
    });

    this.el.debugBtn.addEventListener("click", () => {
      this._refreshDebugPanel();
      this.el.debugBackdrop.classList.remove("hidden");
    });

    this.el.debugCloseBtn.addEventListener("click", () => {
      this.el.debugBackdrop.classList.add("hidden");
    });

    this.el.debugToggleLogBtn.addEventListener("click", () => {
      const next = !this.logger.enabled;
      this.logger.setEnabled(next);
      this.el.debugToggleLogBtn.textContent = next ? "Debug Log：開啟" : "Debug Log：關閉";
    });

    this.el.debugRunValidateBtn.addEventListener("click", () => {
      this._refreshDebugPanel();
    });

    this.el.modalCloseBtn.addEventListener("click", () => {
      this.closeModal();
    });
  }

  _bindEvents() {
    this.eventBus.on(EVENTS.GAME_STATE_CHANGED, () => {
      this.renderHUD();
      this.renderInventory();
      this.renderRightPanel();
      if (this.selectedObjectId) {
        this._renderObjectPanel(this.selectedObjectId, null);
      }
    });
  }

  updateHoverTooltip({ objectId, label, x, y }) {
    if (!objectId) {
      this.el.hoverTooltip.classList.add("hidden");
      return;
    }
    this.el.hoverTooltip.textContent = label;
    this.el.hoverTooltip.style.left = `${x + 14}px`;
    this.el.hoverTooltip.style.top = `${y - 10}px`;
    this.el.hoverTooltip.classList.remove("hidden");
  }

  handleSceneObjectClick(objectId) {
    this.audio.init();
    this.selectedObjectId = objectId;
    const res = this.interaction.interact(objectId, "inspect");
    if (res.sceneChangedTo) {
      this.selectedObjectId = null;
      this.renderAll(res.message);
      return;
    }
    this.audio.playSfx(res.sfx || "click");
    this._renderObjectPanel(objectId, res.message);
  }

  renderAll(overrideMessage = null) {
    this.renderHUD();
    this.renderInventory();
    this.renderRightPanel();
    if (this.selectedObjectId) {
      this._renderObjectPanel(this.selectedObjectId, overrideMessage);
    } else {
      this.setDialog(
        SCENE_METADATA[this.gameState.getCurrentSceneId()]?.name || "幽靈列車",
        overrideMessage || "請點擊場景中的可互動物件（滑鼠移入會顯示名稱與黃銅光環）。"
      );
      this.el.actionButtons.innerHTML = "";
    }
  }

  renderHUD() {
    const s = this.gameState.getSnapshot();
    const meta = SCENE_METADATA[s.currentSceneId];
    this.el.sceneTitle.textContent = meta?.name || s.currentSceneId;
    const clockText =
      s.currentSceneId === "scene_02_passenger" && s.objects.pcar_wall_clock.repaired
        ? "07:15 ✓"
        : meta?.clockLabel || "23:59";
    this.el.clockBadge.textContent = clockText;

    // 場景快速切換按鈕
    this.el.sceneNav.innerHTML = "";
    for (const [sceneId, sMeta] of Object.entries(SCENE_METADATA)) {
      const sceneState = s.scenes[sceneId];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "scene-nav-btn";
      if (sceneId === s.currentSceneId) btn.classList.add("active");
      btn.disabled = !sceneState.unlocked;
      btn.textContent = sceneState.unlocked
        ? `${sMeta.shortName} (${sceneState.progress}%)`
        : `🔒 ${sMeta.shortName}`;
      btn.addEventListener("click", () => {
        if (!sceneState.unlocked || sceneId === s.currentSceneId) return;
        this.gameState.enterScene(sceneId);
        this.selectedObjectId = null;
        this.audio.playSfx("door");
        this.renderAll(`已切換至【${sMeta.name}】。`);
      });
      this.el.sceneNav.appendChild(btn);
    }
  }

  renderInventory() {
    const items = this.inventory.getHeldItems();
    const selectedId = this.inventory.getSelectedItemId();

    this.el.combineToggleBtn.classList.toggle("active", this.combineMode);
    this.el.combineToggleBtn.textContent = this.combineMode ? "取消組合" : "🔧 組合道具";
    this.el.combineHint.textContent = this.combineMode
      ? this.combineFirstItemId
        ? "請再點選第二件要組合的道具"
        : "請點選第一件要組合的道具"
      : "點選道具可標記使用或查看說明";

    this.el.inventoryList.innerHTML = "";
    if (items.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-hint";
      empty.textContent = "背包目前空空如也。";
      this.el.inventoryList.appendChild(empty);
      return;
    }

    for (const item of items) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "inv-item";
      if (item.itemId === selectedId || item.itemId === this.combineFirstItemId) {
        card.classList.add("selected");
      }
      card.innerHTML = `
        <span class="inv-icon">${item.icon}</span>
        <span class="inv-info">
          <span class="inv-name">${item.name}</span>
          <span class="inv-desc">${item.description}</span>
        </span>
      `;
      card.addEventListener("click", () => {
        this.audio.init();
        if (this.combineMode) {
          if (!this.combineFirstItemId) {
            this.combineFirstItemId = item.itemId;
            this.audio.playSfx("click");
            this.renderInventory();
          } else if (this.combineFirstItemId === item.itemId) {
            this.combineFirstItemId = null;
            this.renderInventory();
          } else {
            const res = this.interaction.combineItems(this.combineFirstItemId, item.itemId);
            this.combineFirstItemId = null;
            this.combineMode = false;
            this.audio.playSfx(res.ok ? "puzzle" : "error");
            this.setDialog("道具組合", res.message);
            this.renderInventory();
          }
          return;
        }
        this.inventory.selectItem(item.itemId);
        this.audio.playSfx("click");
        this.setDialog(`道具檢視｜${item.name}`, item.description);
        this.renderInventory();
        if (this.selectedObjectId) {
          this._renderObjectPanel(this.selectedObjectId, null);
        }
      });
      this.el.inventoryList.appendChild(card);
    }
  }

  renderRightPanel() {
    const s = this.gameState.getSnapshot();

    // 任務清單
    this.el.questList.innerHTML = "";
    for (const [questId, def] of Object.entries(QUEST_DEFINITIONS)) {
      const qState = s.quests[questId];
      if (qState.status === "not_started") continue;

      const box = document.createElement("div");
      box.className = `quest-card ${qState.completed ? "completed" : ""}`;
      const objsHtml = Object.entries(def.objectiveLabels)
        .map(([key, label]) => {
          const done = Boolean(qState.objectives[key]);
          return `<li class="${done ? "done" : ""}">${done ? "✔" : "○"} ${label}</li>`;
        })
        .join("");
      box.innerHTML = `
        <div class="quest-title">${qState.completed ? "✅ " : "🕯️ "}${def.title}</div>
        <ul class="quest-objectives">${objsHtml}</ul>
      `;
      this.el.questList.appendChild(box);
    }

    // 線索紀錄
    this.el.clueList.innerHTML = "";
    const discovered = Object.values(s.clues).filter((c) => c.discovered);
    if (discovered.length === 0) {
      this.el.clueList.innerHTML = `<div class="empty-hint">尚未紀錄任何關鍵線索。</div>`;
    } else {
      for (const clue of discovered) {
        const div = document.createElement("div");
        div.className = "clue-item";
        div.innerHTML = `<strong>${clue.title}</strong><p>${clue.text}</p>`;
        this.el.clueList.appendChild(div);
      }
    }

    // 記憶狀態
    const labelMap = {
      lost: "遺忘中",
      clue_found: "已尋得線索",
      restored: "已恢復記憶 ✨"
    };
    this.el.memoryStatus.innerHTML = `
      <div class="mem-row"><span>小女孩</span><span>${labelMap[s.memories.girl]}</span></div>
      <div class="mem-row"><span>老婦乘客</span><span>${labelMap[s.memories.elderlyLady]}</span></div>
      <div class="mem-row"><span>退役軍人</span><span>${labelMap[s.memories.soldier]}</span></div>
      <div class="mem-row"><span>神秘男子</span><span>${labelMap[s.memories.mysteryMan]}</span></div>
      <div class="mem-row"><span>你的過去</span><span>${labelMap[s.memories.playerPast]}</span></div>
    `;
  }

  _renderObjectPanel(objectId, overrideMessage) {
    const title = this.interaction.getObjectTitle(objectId);
    const desc = overrideMessage || this.interaction.getDynamicDescription(objectId);
    this.setDialog(title, desc);

    const actions = this.interaction.getAvailableActions(objectId);
    this.el.actionButtons.innerHTML = "";
    for (const act of actions) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "action-btn";
      if (act.highlight) btn.classList.add("highlight");
      btn.textContent = act.label;
      btn.addEventListener("click", () => {
        if (act.modalType) {
          this._openPuzzleModal(objectId, act);
          return;
        }
        const res = this.interaction.interact(objectId, act.actionId);
        this.audio.playSfx(res.sfx || "click");
        if (res.sceneChangedTo) {
          this.selectedObjectId = null;
          this.renderAll(res.message);
          return;
        }
        this._renderObjectPanel(objectId, res.message);
        if (res.chapterComplete) {
          this._openChapterCompleteModal(res.message);
        }
      });
      this.el.actionButtons.appendChild(btn);
    }
  }

  setDialog(speaker, text) {
    this.el.dialogSpeaker.textContent = speaker;
    this.el.dialogText.textContent = text;
  }

  closeModal() {
    this.el.modalBackdrop.classList.add("hidden");
    this.el.modalBody.innerHTML = "";
  }

  _openPuzzleModal(objectId, act) {
    this.el.modalTitle.textContent = act.title || act.label;
    this.el.modalBody.innerHTML = "";

    if (act.modalType === "password") {
      const p = document.createElement("p");
      p.textContent = act.hint || "請輸入密碼：";
      const input = document.createElement("input");
      input.type = "text";
      input.className = "modal-input";
      input.placeholder = "輸入數字密碼";
      const submit = document.createElement("button");
      submit.type = "button";
      submit.className = "action-btn highlight";
      submit.textContent = "確認輸入";
      const feedback = document.createElement("div");
      feedback.className = "modal-feedback";

      const handleSubmit = () => {
        const res = this.interaction.interact(objectId, "submit_password", { code: input.value });
        this.audio.playSfx(res.sfx || "click");
        if (res.ok) {
          this.closeModal();
          this._renderObjectPanel(objectId, res.message);
        } else {
          feedback.textContent = res.message;
        }
      };

      submit.addEventListener("click", handleSubmit);
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") handleSubmit();
      });
      this.el.modalBody.append(p, input, submit, feedback);
      setTimeout(() => input.focus(), 20);
    } else if (act.modalType === "photo") {
      this.el.modalTitle.textContent = "泛黃舊照片檢視";
      const p = document.createElement("p");
      p.textContent = "點擊照片中的三個區域仔細辨認隱藏人物與線索：";
      const grid = document.createElement("div");
      grid.className = "photo-regions";
      const feedback = document.createElement("div");
      feedback.className = "modal-feedback";

      const regions = [
        { id: "left_bench", label: "左側空木椅與霧氣" },
        { id: "center_tracks", label: "中央空白鐵軌" },
        { id: "shadow_conductor_and_lady", label: "右後玻璃倒影中的神秘人影" }
      ];
      regions.forEach((r) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "action-btn";
        btn.textContent = r.label;
        btn.addEventListener("click", () => {
          const res = this.interaction.interact(objectId, "inspect_photo_region", { regionId: r.id });
          this.audio.playSfx(res.sfx || "click");
          if (res.ok) {
            this.closeModal();
            this._renderObjectPanel(objectId, res.message);
          } else {
            feedback.textContent = res.message;
          }
        });
        grid.appendChild(btn);
      });
      this.el.modalBody.append(p, grid, feedback);
    } else if (act.modalType === "clock") {
      this.el.modalTitle.textContent = "車廂壁鐘時間校準";
      const p = document.createElement("p");
      p.textContent = "利用懷錶將停在 23:59 的指針撥至正確的約定時刻：";
      const row = document.createElement("div");
      row.className = "clock-inputs";
      const hourInput = document.createElement("input");
      hourInput.type = "number";
      hourInput.min = 0;
      hourInput.max = 23;
      hourInput.value = "23";
      hourInput.className = "modal-input small";
      const colon = document.createElement("span");
      colon.textContent = "：";
      const minInput = document.createElement("input");
      minInput.type = "number";
      minInput.min = 0;
      minInput.max = 59;
      minInput.value = "59";
      minInput.className = "modal-input small";

      const submit = document.createElement("button");
      submit.type = "button";
      submit.className = "action-btn highlight";
      submit.textContent = "同步校準時間";
      const feedback = document.createElement("div");
      feedback.className = "modal-feedback";

      submit.addEventListener("click", () => {
        const res = this.interaction.interact(objectId, "submit_clock", {
          hour: Number(hourInput.value),
          minute: Number(minInput.value)
        });
        this.audio.playSfx(res.sfx || "click");
        if (res.ok) {
          this.closeModal();
          this._renderObjectPanel(objectId, res.message);
        } else {
          feedback.textContent = res.message;
        }
      });

      row.append(hourInput, colon, minInput);
      this.el.modalBody.append(p, row, submit, feedback);
    } else if (act.modalType === "meal") {
      this.el.modalTitle.textContent = "餐桌晚餐排列";
      const p = document.createElement("p");
      p.textContent = "請依照顯影菜單，選擇左、中、右三個餐盤的正確擺放：";

      const options = [
        { value: "soup_wine", label: "湯品與紅酒杯" },
        { value: "main_candle", label: "主餐銀盤與燭台" },
        { value: "tea_dessert", label: "熱茶與甜點盤" }
      ];
      const selects = ["左側", "中央", "右側"].map((posLabel, idx) => {
        const wrap = document.createElement("label");
        wrap.className = "meal-select-row";
        wrap.textContent = `${posLabel}：`;
        const sel = document.createElement("select");
        sel.className = "modal-input";
        options.forEach((opt) => {
          const o = document.createElement("option");
          o.value = opt.value;
          o.textContent = opt.label;
          sel.appendChild(o);
        });
        sel.selectedIndex = (idx + 1) % 3;
        wrap.appendChild(sel);
        return { wrap, sel };
      });

      const submit = document.createElement("button");
      submit.type = "button";
      submit.className = "action-btn highlight";
      submit.textContent = "擺放並點亮燭台";
      const feedback = document.createElement("div");
      feedback.className = "modal-feedback";

      submit.addEventListener("click", () => {
        const order = selects.map((s) => s.sel.value);
        const res = this.interaction.interact(objectId, "submit_meals", { order });
        this.audio.playSfx(res.sfx || "click");
        if (res.ok) {
          this.closeModal();
          this._renderObjectPanel(objectId, res.message);
        } else {
          feedback.textContent = res.message;
        }
      });

      selects.forEach((s) => this.el.modalBody.appendChild(s.wrap));
      this.el.modalBody.append(submit, feedback);
    } else if (act.modalType === "trunk_select") {
      this.el.modalTitle.textContent = "編號行李箱選擇";
      const p = document.createElement("p");
      p.textContent = "請依貨物清單選擇要以鑰匙串開啟的行李箱編號：";
      const grid = document.createElement("div");
      grid.className = "photo-regions";
      const feedback = document.createElement("div");
      feedback.className = "modal-feedback";
      ["A-03", "B-07", "C-12"].forEach((id) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "action-btn";
        btn.textContent = `開啟行李箱【${id}】`;
        btn.addEventListener("click", () => {
          const res = this.interaction.interact(objectId, "submit_trunk", { trunkId: id });
          this.audio.playSfx(res.sfx || "click");
          if (res.ok) {
            this.closeModal();
            this._renderObjectPanel(objectId, res.message);
          } else {
            feedback.textContent = res.message;
          }
        });
        grid.appendChild(btn);
      });
      this.el.modalBody.append(p, grid, feedback);
    } else if (act.modalType === "melody") {
      this.el.modalTitle.textContent = "神秘八音盒旋律撥奏";
      const p = document.createElement("p");
      p.textContent = "請依序點擊 4 個音階鍵演奏（需符合完整地圖指示）：";
      const chosen = [];
      const preview = document.createElement("div");
      preview.className = "modal-input";
      preview.textContent = "已選音階：（尚無）";
      const keysRow = document.createElement("div");
      keysRow.className = "photo-regions";
      const feedback = document.createElement("div");
      feedback.className = "modal-feedback";
      ["C", "D", "E", "F", "G", "A", "B"].forEach((note) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "action-btn";
        btn.textContent = note;
        btn.addEventListener("click", () => {
          if (chosen.length >= 4) return;
          chosen.push(note);
          this.audio.playSfx("clue");
          preview.textContent = `已選音階：${chosen.join(" - ")}`;
        });
        keysRow.appendChild(btn);
      });
      const btnRow = document.createElement("div");
      btnRow.className = "photo-regions";
      const clearBtn = document.createElement("button");
      clearBtn.type = "button";
      clearBtn.className = "action-btn";
      clearBtn.textContent = "重選";
      clearBtn.addEventListener("click", () => {
        chosen.length = 0;
        preview.textContent = "已選音階：（尚無）";
      });
      const submit = document.createElement("button");
      submit.type = "button";
      submit.className = "action-btn highlight";
      submit.textContent = "演奏旋律";
      submit.addEventListener("click", () => {
        const res = this.interaction.interact(objectId, "submit_melody", { notes: chosen.slice() });
        this.audio.playSfx(res.sfx || "click");
        if (res.ok) {
          this.closeModal();
          this._renderObjectPanel(objectId, res.message);
        } else {
          feedback.textContent = res.message;
        }
      });
      btnRow.append(clearBtn, submit);
      this.el.modalBody.append(p, preview, keysRow, btnRow, feedback);
    } else if (act.modalType === "circuit") {
      this.el.modalTitle.textContent = "電路控制面板設定";
      const p = document.createElement("p");
      p.textContent = "請依操作手冊切換三組開關（開 / 關）：";
      const stateArr = [false, false, false];
      const row = document.createElement("div");
      row.className = "photo-regions";
      const feedback = document.createElement("div");
      feedback.className = "modal-feedback";
      [0, 1, 2].forEach((idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "action-btn";
        const refresh = () => {
          btn.textContent = `開關 ${idx + 1}：${stateArr[idx] ? "開 (ON)" : "關 (OFF)"}`;
          btn.classList.toggle("highlight", stateArr[idx]);
        };
        refresh();
        btn.addEventListener("click", () => {
          stateArr[idx] = !stateArr[idx];
          this.audio.playSfx("click");
          refresh();
        });
        row.appendChild(btn);
      });
      const submit = document.createElement("button");
      submit.type = "button";
      submit.className = "action-btn highlight";
      submit.textContent = "啟動主電源";
      submit.addEventListener("click", () => {
        const res = this.interaction.interact(objectId, "submit_circuit", { switches: stateArr.slice() });
        this.audio.playSfx(res.sfx || "click");
        if (res.ok) {
          this.closeModal();
          this._renderObjectPanel(objectId, res.message);
        } else {
          feedback.textContent = res.message;
        }
      });
      this.el.modalBody.append(p, row, submit, feedback);
    } else if (act.modalType === "pressure") {
      this.el.modalTitle.textContent = "蒸汽壓力調節";
      const p = document.createElement("p");
      p.textContent = "拖曳滑桿將鍋爐蒸汽壓力校準至標準工作壓力：";
      const valLabel = document.createElement("div");
      valLabel.className = "modal-input";
      valLabel.textContent = "目前壓力：50 PSI";
      const slider = document.createElement("input");
      slider.type = "range";
      slider.min = "0";
      slider.max = "100";
      slider.step = "5";
      slider.value = "50";
      slider.addEventListener("input", () => {
        valLabel.textContent = `目前壓力：${slider.value} PSI`;
      });
      const submit = document.createElement("button");
      submit.type = "button";
      submit.className = "action-btn highlight";
      submit.textContent = "鎖定壓力值";
      const feedback = document.createElement("div");
      feedback.className = "modal-feedback";
      submit.addEventListener("click", () => {
        const res = this.interaction.interact(objectId, "submit_pressure", { psi: Number(slider.value) });
        this.audio.playSfx(res.sfx || "click");
        if (res.ok) {
          this.closeModal();
          this._renderObjectPanel(objectId, res.message);
        } else {
          feedback.textContent = res.message;
        }
      });
      this.el.modalBody.append(p, valLabel, slider, submit, feedback);
    } else if (act.modalType === "levers") {
      this.el.modalTitle.textContent = "機械方向控制桿順序";
      const p = document.createElement("p");
      p.textContent = "請依操作手冊順序依序扳動三支控制桿：";
      const seq = [];
      const preview = document.createElement("div");
      preview.className = "modal-input";
      preview.textContent = "操作順序：（尚無）";
      const row = document.createElement("div");
      row.className = "photo-regions";
      const feedback = document.createElement("div");
      feedback.className = "modal-feedback";
      const names = { red: "紅桿", brass: "銅桿", emerald: "綠桿" };
      ["red", "brass", "emerald"].forEach((col) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "action-btn";
        btn.textContent = `扳動${names[col]}`;
        btn.addEventListener("click", () => {
          if (seq.includes(col)) return;
          seq.push(col);
          this.audio.playSfx("unlock");
          preview.textContent = `操作順序：${seq.map((c) => names[c]).join(" → ")}`;
        });
        row.appendChild(btn);
      });
      const btnRow = document.createElement("div");
      btnRow.className = "photo-regions";
      const reset = document.createElement("button");
      reset.type = "button";
      reset.className = "action-btn";
      reset.textContent = "重置";
      reset.addEventListener("click", () => {
        seq.length = 0;
        preview.textContent = "操作順序：（尚無）";
      });
      const submit = document.createElement("button");
      submit.type = "button";
      submit.className = "action-btn highlight";
      submit.textContent = "啟動控制桿";
      submit.addEventListener("click", () => {
        const res = this.interaction.interact(objectId, "submit_levers", { sequence: seq.slice() });
        this.audio.playSfx(res.sfx || "click");
        if (res.ok) {
          this.closeModal();
          this._renderObjectPanel(objectId, res.message);
        } else {
          feedback.textContent = res.message;
        }
      });
      btnRow.append(reset, submit);
      this.el.modalBody.append(p, preview, row, btnRow, feedback);
    } else if (act.modalType === "photo_order") {
      this.el.modalTitle.textContent = "重組漂浮記憶照片";
      const p = document.createElement("p");
      p.textContent = "依事件發生先後順序排列三張漂浮照片：";
      const opts = [
        { value: "departure", label: "① 月台啟程合照" },
        { value: "bridge_crash", label: "② 雨夜橋樑事故" },
        { value: "ghost_boarding", label: "③ 午夜幽靈登車" }
      ];
      const selects = ["最初", "經過", "結果"].map((lbl, idx) => {
        const wrap = document.createElement("label");
        wrap.className = "meal-select-row";
        wrap.textContent = `${lbl}：`;
        const sel = document.createElement("select");
        sel.className = "modal-input";
        opts.forEach((o) => {
          const op = document.createElement("option");
          op.value = o.value;
          op.textContent = o.label;
          sel.appendChild(op);
        });
        sel.selectedIndex = (idx + 1) % 3;
        wrap.appendChild(sel);
        return { wrap, sel };
      });
      const submit = document.createElement("button");
      submit.type = "button";
      submit.className = "action-btn highlight";
      submit.textContent = "重組時間線";
      const feedback = document.createElement("div");
      feedback.className = "modal-feedback";
      submit.addEventListener("click", () => {
        const res = this.interaction.interact(objectId, "submit_photo_order", {
          order: selects.map((s) => s.sel.value)
        });
        this.audio.playSfx(res.sfx || "click");
        if (res.ok) {
          this.closeModal();
          this._renderObjectPanel(objectId, res.message);
        } else {
          feedback.textContent = res.message;
        }
      });
      selects.forEach((s) => this.el.modalBody.appendChild(s.wrap));
      this.el.modalBody.append(submit, feedback);
    } else if (act.modalType === "gramophone") {
      this.el.modalTitle.textContent = "古老留聲機點播";
      const p = document.createElement("p");
      p.textContent = "選擇要以黑膠唱片播放的曲目：";
      const grid = document.createElement("div");
      grid.className = "photo-regions";
      const feedback = document.createElement("div");
      feedback.className = "modal-feedback";
      [
        { id: "track_1_march", label: "No.1 鐵道進行曲" },
        { id: "track_2_waltz", label: "No.2 車站圓舞曲" },
        { id: "track_3_lullaby", label: "No.3 午夜搖籃曲" }
      ].forEach((t) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "action-btn";
        btn.textContent = t.label;
        btn.addEventListener("click", () => {
          const res = this.interaction.interact(objectId, "submit_gramophone", { trackId: t.id });
          this.audio.playSfx(res.sfx || "click");
          if (res.ok) {
            this.closeModal();
            this._renderObjectPanel(objectId, res.message);
          } else {
            feedback.textContent = res.message;
          }
        });
        grid.appendChild(btn);
      });
      this.el.modalBody.append(p, grid, feedback);
    } else if (act.modalType === "route_map") {
      this.el.modalTitle.textContent = "扭曲路線圖定位";
      const p = document.createElement("p");
      p.textContent = "依據 1924 年古老車票線索，指出不存在車站的真正位置：";
      const grid = document.createElement("div");
      grid.className = "photo-regions";
      const feedback = document.createElement("div");
      feedback.className = "modal-feedback";
      [
        { id: "station_old_port", label: "霧港舊站（現實地圖）" },
        { id: "station_liminal_zero", label: "第零站：夾縫車站（00:00）" },
        { id: "station_tokyo", label: "東都中央站（現實終點）" }
      ].forEach((st) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "action-btn";
        btn.textContent = st.label;
        btn.addEventListener("click", () => {
          const res = this.interaction.interact(objectId, "submit_station", { stationId: st.id });
          this.audio.playSfx(res.sfx || "click");
          if (res.ok) {
            this.closeModal();
            this._renderObjectPanel(objectId, res.message);
          } else {
            feedback.textContent = res.message;
          }
        });
        grid.appendChild(btn);
      });
      this.el.modalBody.append(p, grid, feedback);
    } else if (act.modalType === "broken_clock") {
      this.el.modalTitle.textContent = "破碎時鐘零點校準";
      const p = document.createElement("p");
      p.textContent = "將時鐘調整至兩界交會的零點時刻：";
      const row = document.createElement("div");
      row.className = "clock-inputs";
      const hIn = document.createElement("input");
      hIn.type = "number";
      hIn.min = 0;
      hIn.max = 23;
      hIn.value = "23";
      hIn.className = "modal-input small";
      const colon = document.createElement("span");
      colon.textContent = "：";
      const mIn = document.createElement("input");
      mIn.type = "number";
      mIn.min = 0;
      mIn.max = 59;
      mIn.value = "59";
      mIn.className = "modal-input small";
      const submit = document.createElement("button");
      submit.type = "button";
      submit.className = "action-btn highlight";
      submit.textContent = "校準時刻";
      const feedback = document.createElement("div");
      feedback.className = "modal-feedback";
      submit.addEventListener("click", () => {
        const res = this.interaction.interact(objectId, "submit_broken_clock", {
          hour: Number(hIn.value),
          minute: Number(mIn.value)
        });
        this.audio.playSfx(res.sfx || "click");
        if (res.ok) {
          this.closeModal();
          this._renderObjectPanel(objectId, res.message);
        } else {
          feedback.textContent = res.message;
        }
      });
      row.append(hIn, colon, mIn);
      this.el.modalBody.append(p, row, submit, feedback);
    } else if (act.modalType === "gears") {
      this.el.modalTitle.textContent = "時間齒輪排列";
      const p = document.createElement("p");
      p.textContent = "將時間齒輪依正確齒數順序安裝至左、中、右槽位：";
      const opts = [
        { value: "gear_12", label: "12 齒小齒輪" },
        { value: "gear_24", label: "24 齒中齒輪" },
        { value: "gear_36", label: "36 齒大齒輪" }
      ];
      const selects = ["左槽", "中槽", "右槽"].map((lbl, idx) => {
        const wrap = document.createElement("label");
        wrap.className = "meal-select-row";
        wrap.textContent = `${lbl}：`;
        const sel = document.createElement("select");
        sel.className = "modal-input";
        opts.forEach((o) => {
          const op = document.createElement("option");
          op.value = o.value;
          op.textContent = o.label;
          sel.appendChild(op);
        });
        sel.selectedIndex = (idx + 1) % 3;
        wrap.appendChild(sel);
        return { wrap, sel };
      });
      const submit = document.createElement("button");
      submit.type = "button";
      submit.className = "action-btn highlight";
      submit.textContent = "啟動時間齒輪陣";
      const feedback = document.createElement("div");
      feedback.className = "modal-feedback";
      submit.addEventListener("click", () => {
        const res = this.interaction.interact(objectId, "submit_gears", {
          order: selects.map((s) => s.sel.value)
        });
        this.audio.playSfx(res.sfx || "click");
        if (res.ok) {
          this.closeModal();
          this._renderObjectPanel(objectId, res.message);
        } else {
          feedback.textContent = res.message;
        }
      });
      selects.forEach((s) => this.el.modalBody.appendChild(s.wrap));
      this.el.modalBody.append(submit, feedback);
    } else if (act.modalType === "ending_choice") {
      this.el.modalTitle.textContent = "終點站控制裝置｜決定最終命運";
      const s = this.gameState.getSnapshot();
      const chosen = s.ending;
      if (chosen) {
        const msg = this.interaction.getDynamicDescription(objectId);
        this.el.modalBody.innerHTML = `<p style="line-height:1.65;">${msg}</p>`;
      } else {
        const p = document.createElement("p");
        p.textContent = "列車即將駛抵未知終點站。請選擇你要為全員與自己開啟的最終結局：";
        const feedback = document.createElement("div");
        feedback.className = "modal-feedback";
        const endings = [
          {
            id: "ending_a_dawn",
            title: "結局 A｜黎明歸來",
            desc: "將列車駛往真正的終點站，讓小女孩、老婦、軍人與神秘男子全數獲得解脫。"
          },
          {
            id: "ending_b_eternal",
            title: "結局 B｜永恆旅程",
            desc: "接下列車長的懷錶與職責，成為新的擺渡人，繼續引領午夜迷失的旅人。"
          },
          {
            id: "ending_c_last_ticket",
            title: "結局 C｜最後一張車票",
            desc: "直面自己與 11 月 13 日的過往真相，帶著最後一張車票邁步離開車站。"
          }
        ];
        const list = document.createElement("div");
        list.className = "ending-choice-list";
        endings.forEach((ed) => {
          const card = document.createElement("button");
          card.type = "button";
          card.className = "ending-choice-card";
          card.innerHTML = `<strong>${ed.title}</strong><span>${ed.desc}</span>`;
          card.addEventListener("click", () => {
            const res = this.interaction.interact(objectId, "submit_ending", { endingId: ed.id });
            this.audio.playSfx(res.sfx || "click");
            if (res.ok) {
              this.closeModal();
              this._renderObjectPanel(objectId, res.message);
              this._openChapterCompleteModal(res.message);
            } else {
              feedback.textContent = res.message;
            }
          });
          list.appendChild(card);
        });
        this.el.modalBody.append(p, list, feedback);
      }
    }

    this.el.modalBackdrop.classList.remove("hidden");
  }

  _openChapterCompleteModal(message) {
    const s = this.gameState.getSnapshot();
    const collectedCount = s.collectibles.length;
    this.el.modalTitle.textContent = "全八章通關｜《最後一班幽靈列車》結局達成";
    this.el.modalBody.innerHTML = `
      <p style="line-height:1.65;">${message}</p>
      <p style="margin-top:8px;color:#d4a84b;">已發現線索：${Object.values(s.clues).filter((c) => c.discovered).length} 條 ｜ 收藏品：${collectedCount} 件 ｜ 乘客記憶全數喚醒</p>
      <div style="margin-top:14px;display:flex;gap:10px;justify-content:flex-end;">
        <a class="action-btn" href="index.html">回開場介紹</a>
        <button id="continueExploreBtn" type="button" class="action-btn highlight">繼續自由檢視列車</button>
      </div>
    `;
    this.el.modalBody.querySelector("#continueExploreBtn").addEventListener("click", () => {
      this.closeModal();
    });
    this.el.modalBackdrop.classList.remove("hidden");
  }

  _refreshDebugPanel() {
    const val = this.validator.validate(this.gameState);
    this.el.debugValidatorStatus.className = `validator-badge ${val.valid ? "pass" : "fail"}`;
    this.el.debugValidatorStatus.textContent = val.valid
      ? "StateValidator：通過（0 處狀態衝突）"
      : `StateValidator：發現 ${val.errors.length} 處不一致！`;

    const history = this.logger.getHistory().slice().reverse();
    this.el.debugLogs.textContent =
      history.length === 0
        ? "尚無互動除錯紀錄。"
        : history.map((h) => `[${h.timestamp}]\n${h.formatted}`).join("\n\n----------------\n\n");
  }
}
