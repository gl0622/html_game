/**
 * 世界地圖 UI：以 SVG 繪製失落沙漠 10 個場景與路線，即時反映已解鎖狀態
 */

import { EVENTS } from '../core/EventBus.js';
import { getAllScenes } from '../data/scenes.js';

export class MapUI {
  constructor({ gameState, eventBus }) {
    this.gameState = gameState;
    this.eventBus = eventBus;

    this.modal = document.getElementById('map-modal');
    this.svg = document.getElementById('world-map-svg');
    this.infoBox = document.getElementById('world-map-info');
    this.btnOpen = document.getElementById('btn-open-map');
    this.btnClose = document.getElementById('btn-close-map');

    this._bindEvents();
  }

  _bindEvents() {
    this.btnOpen?.addEventListener('click', () => this.open());
    this.btnClose?.addEventListener('click', () => this.close());
    this.modal?.addEventListener('click', (ev) => {
      if (ev.target === this.modal) this.close();
    });
    this.eventBus.on(EVENTS.SCENE_STATE_UPDATED, () => {
      if (this.modal?.classList.contains('is-open')) this.render();
    });
  }

  open() {
    this.render();
    this.modal?.classList.add('is-open');
  }

  close() {
    this.modal?.classList.remove('is-open');
  }

  toggle() {
    if (this.modal?.classList.contains('is-open')) {
      this.close();
    } else {
      this.open();
    }
  }

  render() {
    if (!this.svg) return;
    const scenes = getAllScenes();
    const raw = this.gameState.getRaw();
    const sceneMap = Object.fromEntries(scenes.map((s) => [s.sceneId, s]));

    let linesMarkup = '';
    const drawnPairs = new Set();
    for (const sc of scenes) {
      for (const targetId of sc.connections || []) {
        const pairKey = [sc.sceneId, targetId].sort().join('--');
        if (drawnPairs.has(pairKey)) continue;
        drawnPairs.add(pairKey);
        const target = sceneMap[targetId];
        if (!target) continue;
        const unlocked =
          raw.unlockedScenes.includes(sc.sceneId) && raw.unlockedScenes.includes(targetId);
        linesMarkup += `<line x1="${sc.mapPos.x}" y1="${sc.mapPos.y}" x2="${target.mapPos.x}" y2="${target.mapPos.y}" stroke="${unlocked ? '#22d3ee' : 'rgba(232,168,56,0.3)'}" stroke-width="${unlocked ? 5 : 3}" stroke-dasharray="${unlocked ? '' : '8 6'}" />`;
      }
    }

    let nodesMarkup = '';
    for (const sc of scenes) {
      const isCurrent = raw.currentScene === sc.sceneId;
      const isUnlocked = raw.unlockedScenes.includes(sc.sceneId);
      const fill = isCurrent ? '#fde68a' : isUnlocked ? '#2a9d8f' : '#2a2f45';
      const stroke = isCurrent ? '#ffffff' : isUnlocked ? '#67e8f9' : '#64748b';
      nodesMarkup += `
        <g class="map-node" data-scene-id="${sc.sceneId}" style="cursor:pointer;">
          <circle cx="${sc.mapPos.x}" cy="${sc.mapPos.y}" r="${isCurrent ? 22 : 16}" fill="${fill}" stroke="${stroke}" stroke-width="3" />
          <text x="${sc.mapPos.x}" y="${sc.mapPos.y + 4}" text-anchor="middle" fill="${isCurrent ? '#1f1407' : '#f8fafc'}" font-size="13" font-weight="bold">${sc.order}</text>
          <text x="${sc.mapPos.x}" y="${sc.mapPos.y + 38}" text-anchor="middle" fill="${isUnlocked ? '#fde68a' : '#94a3b8'}" font-size="14" font-weight="bold">${sc.name}</text>
        </g>`;
    }

    this.svg.innerHTML = `
      <rect width="1500" height="800" rx="18" fill="rgba(26,20,12,0.55)" stroke="rgba(232,168,56,0.35)" stroke-width="2" />
      ${linesMarkup}
      ${nodesMarkup}
    `;

    this.svg.querySelectorAll('.map-node').forEach((node) => {
      node.addEventListener('click', () => {
        const scId = node.dataset.sceneId;
        const sc = sceneMap[scId];
        const unlocked = raw.unlockedScenes.includes(scId);
        if (!sc || !this.infoBox) return;
        if (scId === raw.currentScene) {
          this.infoBox.textContent = `目前位置：${sc.name}（探索進行中）`;
        } else if (unlocked && sc.implemented) {
          this.close();
          this.eventBus.emit(EVENTS.SCENE_CHANGE_REQUESTED, { sceneId: scId, source: 'map' });
        } else if (unlocked && !sc.implemented) {
          this.infoBox.textContent = `【已解鎖】${sc.name}：道路已開啟！（目前實作進度已涵蓋場景 1～3，此區域將於後續章節實裝。）`;
        } else {
          this.infoBox.textContent = `【尚未解鎖】${sc.name}：需先解決前置場景的謎題與時間線索。`;
        }
      });
    });
  }
}
