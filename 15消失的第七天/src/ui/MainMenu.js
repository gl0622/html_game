/**
 * 主選單、ESC 系統與存讀檔選單、場景 1 通關結算及 F9 狀態除錯面板
 */

import { EVENTS } from '../core/EventBus.js';
import { StateValidator } from '../core/StateValidator.js';

export class MainMenu {
  constructor({ gameState, eventBus, saveManager, logger, audioSystem, timeLoopSystem = null, onStartNewGame, onResumeGame }) {
    this.gameState = gameState;
    this.eventBus = eventBus;
    this.saveManager = saveManager;
    this.logger = logger;
    this.audioSystem = audioSystem;
    this.timeLoopSystem = timeLoopSystem;
    this.onStartNewGame = onStartNewGame;
    this.onResumeGame = onResumeGame;

    this.mainOverlay = document.getElementById('main-menu-overlay');
    this.btnNewGame = document.getElementById('btn-menu-new');
    this.btnContinue = document.getElementById('btn-menu-continue');
    this.btnWatchIntro = document.getElementById('btn-menu-intro');

    this.sysModal = document.getElementById('system-menu-modal');
    this.btnOpenMenu = document.getElementById('btn-open-menu');
    this.btnCloseSys = document.getElementById('btn-sys-close');
    this.btnSysAudio = document.getElementById('btn-sys-audio');
    this.btnSysReset = document.getElementById('btn-sys-reset');
    this.saveSlotsEl = document.getElementById('save-slots-container');

    this.completeModal = document.getElementById('scene-complete-modal');
    this.btnCompleteContinue = document.getElementById('btn-complete-stay');
    this.btnCompleteRestart = document.getElementById('btn-complete-restart');

    this.endingModal = document.getElementById('ending-modal');
    this.endingBadgeEl = document.getElementById('ending-code-badge');
    this.endingTitleEl = document.getElementById('ending-title');
    this.endingSubtitleEl = document.getElementById('ending-subtitle');
    this.endingSummaryEl = document.getElementById('ending-summary');
    this.endingUnlockedEl = document.getElementById('ending-unlocked-list');
    this.btnEndingReplayChoice = document.getElementById('btn-ending-replay-choice');
    this.btnEndingNewLoop = document.getElementById('btn-ending-new-loop');

    this.debugModal = document.getElementById('debug-modal');
    this.debugOutput = document.getElementById('debug-output');
    this.btnCloseDebug = document.getElementById('btn-debug-close');
    this.btnRunValidator = document.getElementById('btn-run-validator');

    this._bindEvents();
    this.refreshMainMenuButtons();
  }

  _bindEvents() {
    this.btnNewGame?.addEventListener('click', () => {
      this.hideMainMenu();
      this.onStartNewGame?.();
    });

    this.btnContinue?.addEventListener('click', () => {
      const res = this.saveManager.load('autosave');
      if (res.ok) {
        this.hideMainMenu();
        this.onResumeGame?.();
        this.eventBus.emit(EVENTS.TOAST_MESSAGE, { text: '已讀取自動存檔並同步全部遊戲狀態！', type: 'success' });
      }
    });

    this.btnWatchIntro?.addEventListener('click', () => {
      window.location.href = 'intro.html';
    });

    this.btnOpenMenu?.addEventListener('click', () => this.openSystemMenu());
    this.btnCloseSys?.addEventListener('click', () => this.closeSystemMenu());
    this.sysModal?.addEventListener('click', (ev) => {
      if (ev.target === this.sysModal) this.closeSystemMenu();
    });

    this.btnSysAudio?.addEventListener('click', () => {
      const muted = this.audioSystem.setMuted(!this.audioSystem.muted);
      this.btnSysAudio.textContent = muted ? '🔇 音效已靜音（點擊開啟）' : '🔊 音效開啟中（點擊靜音）';
    });

    this.btnSysReset?.addEventListener('click', () => {
      this.closeSystemMenu();
      this.onStartNewGame?.();
    });

    this.eventBus.on(EVENTS.SCENE_COMPLETED_MODAL, ({ sceneId } = {}) => {
      const titleEl = document.getElementById('scene-complete-title');
      const leadEl = document.getElementById('scene-complete-lead');
      const nextEl = document.getElementById('scene-complete-next');
      if (sceneId === 'seven_day_inn' && titleEl && leadEl && nextEl) {
        titleEl.textContent = '✦ 場景 1～3 探索完成：揭開地下市場入口！';
        leadEl.innerHTML =
          '你成功穿梭於沙漠入口、失落的沙漠城市與七日旅館，收集了<strong>記憶水晶 I～III</strong>，揭露七名房客實為同一批循環者的秘密，並取得「地下市場通行代幣」！';
        nextEl.innerHTML =
          '通往 <strong>場景 5《被埋藏的地下市場》</strong> 的秘密石門已徹底開啟！';
      } else if ((sceneId === 'pyramid' || sceneId === 'ancient_library') && titleEl && leadEl && nextEl) {
        titleEl.textContent = '✦ 場景 4～7 探索完成：鎖定第七天星象座標！';
        leadEl.innerHTML =
          '你已穿越沙漠綠洲、地下市場、沙漠金字塔與地下圖書館，集齊<strong>記憶水晶 I～III、V～VI</strong>，掌握天文台星象座標並取得時間核心鑰匙材料！';
        nextEl.innerHTML =
          '通往最後三章 <strong>場景 8《失落天文台》、場景 9《時間核心神殿》與場景 10《第七天》</strong> 的大門已經解鎖！';
      }
      this.completeModal?.classList.add('is-open');
    });

    this.btnCompleteContinue?.addEventListener('click', () => {
      this.completeModal?.classList.remove('is-open');
    });

    this.btnCompleteRestart?.addEventListener('click', () => {
      this.completeModal?.classList.remove('is-open');
      this.onStartNewGame?.();
    });

    this.eventBus.on(EVENTS.ENDING_ACHIEVED, ({ ending, unlockedEndings } = {}) => {
      this.openEndingModal(ending, unlockedEndings);
    });

    this.btnEndingReplayChoice?.addEventListener('click', () => {
      this.closeEndingModal();
      this.eventBus.emit(EVENTS.TOAST_MESSAGE, {
        text: '已返回場景 10 時間核心，可再次點擊時間核心體驗其他結局！',
        type: 'info'
      });
    });

    this.btnEndingNewLoop?.addEventListener('click', () => {
      this.closeEndingModal();
      if (this.timeLoopSystem) {
        const res = this.timeLoopSystem.triggerLoopReset();
        this.onResumeGame?.();
        this.eventBus.emit(EVENTS.TOAST_MESSAGE, {
          text: `已開啟第 ${res.loopCount} 次七日時間循環（第 1 天）！全部記憶碎片與關鍵道具已永久保留。`,
          type: 'success'
        });
      } else {
        this.onStartNewGame?.();
      }
    });

    this.btnCloseDebug?.addEventListener('click', () => this.closeDebugModal());
    this.btnRunValidator?.addEventListener('click', () => this.renderDebugModal());
  }

  openEndingModal(ending, unlockedEndings = []) {
    if (!ending || !this.endingModal) return;
    if (this.endingBadgeEl) this.endingBadgeEl.textContent = `ENDING ${ending.code || ''}`;
    if (this.endingTitleEl) this.endingTitleEl.textContent = ending.title || '';
    if (this.endingSubtitleEl) this.endingSubtitleEl.textContent = ending.subtitle || '';
    if (this.endingSummaryEl) this.endingSummaryEl.textContent = ending.summary || '';
    if (this.endingUnlockedEl) {
      const list = Array.isArray(unlockedEndings) ? unlockedEndings : [];
      const labels = {
        ending_a: '結局 A · 時間終結',
        ending_b: '結局 B · 永恆循環',
        ending_c: '結局 C · 真正的第七天'
      };
      this.endingUnlockedEl.innerHTML = ['ending_a', 'ending_b', 'ending_c']
        .map((id) => {
          const done = list.includes(id);
          return `<span class="badge-tag ending-tag ${done ? 'is-unlocked' : 'is-locked'}">${done ? '✦' : '○'} ${labels[id]}</span>`;
        })
        .join('');
    }
    this.endingModal.classList.add('is-open');
  }

  closeEndingModal() {
    this.endingModal?.classList.remove('is-open');
  }

  refreshMainMenuButtons() {
    if (this.btnContinue) {
      const hasAuto = this.saveManager.hasSave('autosave');
      this.btnContinue.disabled = !hasAuto;
      this.btnContinue.textContent = hasAuto ? '繼續上次探索（讀取自動存檔）' : '繼續遊戲（尚無存檔）';
    }
  }

  showMainMenu() {
    this.refreshMainMenuButtons();
    this.mainOverlay?.classList.add('is-open');
  }

  hideMainMenu() {
    this.mainOverlay?.classList.remove('is-open');
  }

  openSystemMenu() {
    this._renderSaveSlots();
    this.sysModal?.classList.add('is-open');
  }

  closeSystemMenu() {
    this.sysModal?.classList.remove('is-open');
  }

  toggleSystemMenu() {
    if (this.sysModal?.classList.contains('is-open')) {
      this.closeSystemMenu();
    } else {
      this.openSystemMenu();
    }
  }

  _renderSaveSlots() {
    if (!this.saveSlotsEl) return;
    const slots = ['autosave', 'slot_1', 'slot_2', 'slot_3'];
    const labels = {
      autosave: '自動存檔槽',
      slot_1: '手動存檔 1',
      slot_2: '手動存檔 2',
      slot_3: '手動存檔 3'
    };

    this.saveSlotsEl.innerHTML = '';
    for (const slotId of slots) {
      const meta = this.saveManager.getSlotMetadata(slotId);
      const row = document.createElement('div');
      row.className = 'save-slot-row';
      row.innerHTML = `
        <div>
          <strong>${labels[slotId]}</strong>
          <div class="save-meta">${
            meta
              ? `第 ${meta.currentDay} 天 · 謎題完成 ${meta.puzzlesCompleted}/3 · 持有道具 ${meta.itemCount} 件`
              : '空白存檔槽'
          }</div>
        </div>
        <div class="save-actions">
          ${slotId !== 'autosave' ? `<button class="btn-mini btn-save" data-slot="${slotId}" type="button">儲存</button>` : ''}
          <button class="btn-mini btn-load" data-slot="${slotId}" type="button" ${meta ? '' : 'disabled'}>讀取</button>
        </div>`;
      this.saveSlotsEl.appendChild(row);
    }

    this.saveSlotsEl.querySelectorAll('.btn-save').forEach((b) => {
      b.addEventListener('click', () => {
        const res = this.saveManager.save(b.dataset.slot);
        this._renderSaveSlots();
        this.eventBus.emit(EVENTS.TOAST_MESSAGE, {
          text: res.ok ? `已儲存進度至 ${b.dataset.slot}！` : '儲存失敗',
          type: res.ok ? 'success' : 'warn'
        });
      });
    });

    this.saveSlotsEl.querySelectorAll('.btn-load').forEach((b) => {
      b.addEventListener('click', () => {
        const res = this.saveManager.load(b.dataset.slot);
        if (res.ok) {
          this.audioSystem?.unlockAndStartAmbient();
          this.closeSystemMenu();
          this.eventBus.emit(EVENTS.TOAST_MESSAGE, {
            text: `已成功讀取 ${b.dataset.slot}（狀態一致性檢查：${res.validation.valid ? 'PASS' : 'WARNING'}）`,
            type: 'success'
          });
        }
      });
    });
  }

  openDebugModal() {
    this.renderDebugModal();
    this.debugModal?.classList.add('is-open');
  }

  closeDebugModal() {
    this.debugModal?.classList.remove('is-open');
  }

  toggleDebugModal() {
    if (this.debugModal?.classList.contains('is-open')) {
      this.closeDebugModal();
    } else {
      this.openDebugModal();
    }
  }

  renderDebugModal() {
    if (!this.debugOutput) return;
    const validation = StateValidator.validate(this.gameState);
    const logs = this.logger.getEntries().slice(-15).reverse();
    const raw = this.gameState.getRaw();

    this.debugOutput.textContent = [
      `=== STATE VALIDATOR ===`,
      `Valid: ${validation.valid ? 'PASS (0 mismatch)' : 'FAIL'}`,
      ...(validation.issues.length > 0 ? validation.issues.map((i) => JSON.stringify(i, null, 2)) : ['All Inventory / World Object / Puzzle / Quest / Scene states are synchronized.']),
      '',
      `=== GAME STATE SNAPSHOT ===`,
      `Scene: ${raw.currentScene} | Day: ${raw.currentDay} | Unlocked: ${raw.unlockedScenes.join(', ')}`,
      `Inventory (collected): ${Object.values(raw.inventory).filter((i) => i.collected).map((i) => `${i.itemId}(consumed=${i.consumed})`).join(', ') || 'none'}`,
      '',
      `=== RECENT DEBUG LOGS (${logs.length}) ===`,
      ...logs.map((l) => l.text)
    ].join('\n');
  }
}
