/**
 * 場景基底類別（BaseScene）
 * 統一管理場景物件群組、可互動物件註冊表、狀態同步與資源釋放
 */

import * as THREE from "three";

export class BaseScene {
  constructor(sceneId) {
    this.sceneId = sceneId;
    this.root = new THREE.Group();
    this.interactables = new Map();
    this.hoveredObjectId = null;
    this.particles = null;
  }

  /**
   * 註冊可互動物件及其狀態更新函式
   * @param {string} objectId
   * @param {string} label
   * @param {THREE.Object3D} group
   * @param {(state: object, group: THREE.Object3D) => void} visualUpdater
   */
  registerInteractable(objectId, label, group, visualUpdater = null) {
    this.interactables.set(objectId, {
      objectId,
      label,
      group,
      visualUpdater
    });
    this.root.add(group);
  }

  getObjectLabel(objectId) {
    return this.interactables.get(objectId)?.label || objectId;
  }

  /**
   * 根據最新 GameState 快照同步整個場景所有 3D 物件外觀
   */
  syncVisuals(state) {
    for (const entry of this.interactables.values()) {
      if (typeof entry.visualUpdater === "function") {
        entry.visualUpdater(state, entry.group);
      }
    }
  }

  /**
   * 更新滑鼠 Hover 高亮環顯示
   */
  setHovered(objectId) {
    if (this.hoveredObjectId === objectId) return;
    this.hoveredObjectId = objectId;
    for (const [id, entry] of this.interactables.entries()) {
      const ring = entry.group?.userData?.highlightRing;
      if (ring && ring.material) {
        ring.material.opacity = id === objectId ? 0.92 : 0;
      }
    }
  }

  /**
   * 每幀微動畫更新（子類別可覆寫）
   */
  update(_dt, _elapsed) {}

  /**
   * 釋放幾何體與材質
   */
  dispose() {
    this.root.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });
  }
}
