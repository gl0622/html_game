/**
 * 底部背包欄 UI：使用 assets/ui/panels/inventory_slot.png 作為格框，支援道具選取、檢視與兩兩組合
 */

import { EVENTS } from '../core/EventBus.js';
import { ITEMS } from '../data/items.js';

const SLOT_COUNT = 12;

export class InventoryUI {
  constructor({ gameState, eventBus, inventorySystem }) {
    this.gameState = gameState;
    this.eventBus = eventBus;
    this.inventorySystem = inventorySystem;

    this.combineMode = false;
    this.combineFirstItemId = null;

    this.slotsContainer = document.getElementById('inventory-slots');
    this.selectedBanner = document.getElementById('selected-item-banner');
    this.btnCombine = document.getElementById('btn-combine-mode');
    this.btnInspect = document.getElementById('btn-inspect-item');

    this.detailModal = document.getElementById('item-detail-modal');
    this.detailImg = document.getElementById('item-detail-img');
    this.detailName = document.getElementById('item-detail-name');
    this.detailCategory = document.getElementById('item-detail-category');
    this.detailDesc = document.getElementById('item-detail-desc');
    this.btnDetailSelect = document.getElementById('btn-item-detail-select');
    this.btnDetailClose = document.getElementById('btn-item-detail-close');

    this.inspectedItemId = null;

    this._bindEvents();
    this.render();
  }

  _bindEvents() {
    this.eventBus.on(EVENTS.INVENTORY_UPDATED, () => this.render());
    this.eventBus.on(EVENTS.ITEM_SELECTED, () => this.render());
    this.eventBus.on(EVENTS.GAME_STATE_LOADED, () => {
      this.combineMode = false;
      this.combineFirstItemId = null;
      this.render();
    });

    this.btnCombine?.addEventListener('click', () => {
      this.combineMode = !this.combineMode;
      this.combineFirstItemId = null;
      if (this.combineMode) {
        this.inventorySystem.clearSelection();
        this.eventBus.emit(EVENTS.TOAST_MESSAGE, {
          text: '已開啟組合模式：請依序點選兩件要組裝的道具（點「組合道具」可取消）。'
        });
      }
      this.render();
    });

    this.btnInspect?.addEventListener('click', () => {
      const sel = this.inventorySystem.getSelectedItemId();
      if (!sel) {
        this.eventBus.emit(EVENTS.TOAST_MESSAGE, { text: '請先在背包點選一件道具再檢視說明。' });
        return;
      }
      this.openDetail(sel);
    });

    this.btnDetailClose?.addEventListener('click', () => this.closeDetail());
    this.detailModal?.addEventListener('click', (ev) => {
      if (ev.target === this.detailModal) this.closeDetail();
    });
    this.btnDetailSelect?.addEventListener('click', () => {
      if (this.inspectedItemId) {
        this.inventorySystem.selectItem(this.inspectedItemId);
        this.closeDetail();
      }
    });
  }

  _handleSlotClick(itemId) {
    if (!itemId) return;

    if (this.combineMode) {
      if (!this.combineFirstItemId) {
        this.combineFirstItemId = itemId;
        this.render();
        return;
      }
      if (this.combineFirstItemId === itemId) {
        this.combineFirstItemId = null;
        this.render();
        return;
      }
      const res = this.inventorySystem.tryCombine(this.combineFirstItemId, itemId);
      this.combineMode = false;
      this.combineFirstItemId = null;
      this.render();
      this.eventBus.emit(EVENTS.TOAST_MESSAGE, {
        text: res.message,
        type: res.ok ? 'success' : 'warn'
      });
      return;
    }

    this.inventorySystem.selectItem(itemId);
  }

  openDetail(itemId) {
    const def = ITEMS[itemId];
    if (!def || !this.detailModal) return;
    this.inspectedItemId = itemId;
    this.detailImg.src = def.iconPath;
    this.detailImg.alt = def.name;
    this.detailName.textContent = def.name;
    this.detailCategory.textContent = def.category;
    this.detailDesc.textContent = def.description;
    this.detailModal.classList.add('is-open');
  }

  closeDetail() {
    this.detailModal?.classList.remove('is-open');
    this.inspectedItemId = null;
  }

  render() {
    if (!this.slotsContainer) return;
    const items = this.inventorySystem.getActiveItems();
    const selectedId = this.inventorySystem.getSelectedItemId();

    this.slotsContainer.innerHTML = '';
    const slotTotal = Math.max(SLOT_COUNT, items.length + 1);

    for (let i = 0; i < slotTotal; i++) {
      const item = items[i] || null;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'inv-slot';

      if (item) {
        btn.dataset.itemId = item.itemId;
        btn.title = `${item.name}（點擊選取／雙擊看詳情）`;

        if (selectedId === item.itemId) btn.classList.add('is-selected');
        if (this.combineFirstItemId === item.itemId) btn.classList.add('is-combine-first');

        const img = document.createElement('img');
        img.src = item.iconPath;
        img.alt = item.name;
        btn.appendChild(img);

        if (item.isKeyItem) {
          const badge = document.createElement('span');
          badge.className = 'inv-key-dot';
          badge.title = '任務關鍵物品';
          btn.appendChild(badge);
        }

        btn.addEventListener('click', () => this._handleSlotClick(item.itemId));
        btn.addEventListener('dblclick', () => this.openDetail(item.itemId));
      } else {
        btn.disabled = true;
        btn.classList.add('is-empty');
      }

      this.slotsContainer.appendChild(btn);
    }

    if (this.btnCombine) {
      this.btnCombine.classList.toggle('is-active', this.combineMode);
      this.btnCombine.textContent = this.combineMode ? '✕ 取消組合' : '⚙ 組合道具';
    }

    if (this.selectedBanner) {
      if (this.combineMode) {
        this.selectedBanner.textContent = this.combineFirstItemId
          ? `組合模式：已選【${ITEMS[this.combineFirstItemId]?.name}】，請點第二件道具`
          : '組合模式：請先點選第 1 件道具';
      } else if (selectedId && ITEMS[selectedId]) {
        this.selectedBanner.textContent = `手持道具：【${ITEMS[selectedId].name}】（點擊場景物件使用 · 右鍵取消）`;
      } else {
        this.selectedBanner.textContent = `已收集道具：${items.length} 件`;
      }
    }
  }
}
