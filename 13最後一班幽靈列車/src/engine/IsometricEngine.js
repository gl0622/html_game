/**
 * 等角 3D 渲染引擎（IsometricEngine）
 * 使用 OrthographicCamera 維持一致的等角微縮模型視角、柔和陰影與 Raycasting 點擊互動
 */

import * as THREE from "three";
import { EVENTS } from "../core/EventBus.js";
import { Scene01Station } from "../scenes/Scene01Station.js";
import { Scene02PassengerCar } from "../scenes/Scene02PassengerCar.js";
import { Scene03DiningCar } from "../scenes/Scene03DiningCar.js";
import { Scene04LuggageCar } from "../scenes/Scene04LuggageCar.js";
import { Scene05ControlRoom } from "../scenes/Scene05ControlRoom.js";
import { Scene06MemoryCar } from "../scenes/Scene06MemoryCar.js";
import { Scene07ImpossibleCar } from "../scenes/Scene07ImpossibleCar.js";
import { Scene08FinalCar } from "../scenes/Scene08FinalCar.js";

export class IsometricEngine {
  /**
   * @param {object} options
   * @param {HTMLElement} options.container
   * @param {import('../core/GameState.js').GameState} options.gameState
   * @param {import('../core/EventBus.js').EventBus} options.eventBus
   * @param {(objectId: string) => void} options.onObjectClick
   * @param {(hoverInfo: { objectId: string|null, label: string, x: number, y: number }) => void} options.onHoverChange
   */
  constructor({ container, gameState, eventBus, onObjectClick, onHoverChange }) {
    this.container = container;
    this.gameState = gameState;
    this.eventBus = eventBus;
    this.onObjectClick = onObjectClick;
    this.onHoverChange = onHoverChange;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0f1a2e);
    this.scene.fog = new THREE.FogExp2(0x101c32, 0.0065);

    this.frustumSize = 11.2;
    this.zoom = 1;
    this.panOffset = new THREE.Vector3(0, 0, 0);

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    const aspect = width / height;

    this.camera = new THREE.OrthographicCamera(
      (-this.frustumSize * aspect) / 2,
      (this.frustumSize * aspect) / 2,
      this.frustumSize / 2,
      -this.frustumSize / 2,
      0.1,
      100
    );
    this.resetCamera();

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.28;
    container.appendChild(this.renderer.domElement);

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this._isPanning = false;
    this._panStart = { x: 0, y: 0 };

    this.sceneInstances = {
      scene_01_station: new Scene01Station(),
      scene_02_passenger: new Scene02PassengerCar(),
      scene_03_dining: new Scene03DiningCar(),
      scene_04_luggage: new Scene04LuggageCar(),
      scene_05_control: new Scene05ControlRoom(),
      scene_06_memory: new Scene06MemoryCar(),
      scene_07_impossible: new Scene07ImpossibleCar(),
      scene_08_final: new Scene08FinalCar()
    };
    this.activeScene = null;

    this._setupLighting();
    this._bindEvents();
    this._switchToCurrentScene();
    this._clock = new THREE.Clock();
    this._rafId = null;
    this._startLoop();
  }

  _setupLighting() {
    // 柔和基礎環境光（消除暗角）
    const ambient = new THREE.AmbientLight(0xdce6f7, 0.52);
    this.scene.add(ambient);

    // 半球光：夜空冷藍＋暖木地面反光
    const hemi = new THREE.HemisphereLight(0x9ec0f0, 0x6b4f3a, 0.92);
    this.scene.add(hemi);

    // 主方向光（斜上方柔和陰影）
    const dirLight = new THREE.DirectionalLight(0xffe6bd, 1.65);
    dirLight.position.set(11, 18, 12);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 1;
    dirLight.shadow.camera.far = 48;
    const d = 12;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    dirLight.shadow.bias = -0.0005;
    dirLight.shadow.normalBias = 0.02;
    this.scene.add(dirLight);

    // 輔助側向補光（照亮遠側牆面磚石、壁紙與護牆板細節）
    const fillLight = new THREE.DirectionalLight(0x99bef0, 0.58);
    fillLight.position.set(-10, 12, -8);
    this.scene.add(fillLight);
  }

  resetCamera() {
    this.zoom = 1;
    this.panOffset.set(0, 0, 0);
    this.camera.zoom = this.zoom;
    this.camera.position.set(13.5, 13.0, 13.5);
    this.camera.lookAt(0, 0.7, 0);
    this.camera.updateProjectionMatrix();
  }

  _switchToCurrentScene() {
    const targetId = this.gameState.getCurrentSceneId();
    const nextScene = this.sceneInstances[targetId];
    if (!nextScene) return;

    if (this.activeScene && this.activeScene !== nextScene) {
      this.scene.remove(this.activeScene.root);
      this.activeScene.setHovered(null);
    }
    if (this.activeScene !== nextScene) {
      this.activeScene = nextScene;
      this.scene.add(this.activeScene.root);
      this.resetCamera();
    }
    this.activeScene.syncVisuals(this.gameState.getSnapshot());
  }

  _bindEvents() {
    const dom = this.renderer.domElement;

    this._onResize = () => {
      const w = Math.max(1, this.container.clientWidth);
      const h = Math.max(1, this.container.clientHeight);
      const aspect = w / h;
      this.camera.left = (-this.frustumSize * aspect) / 2;
      this.camera.right = (this.frustumSize * aspect) / 2;
      this.camera.top = this.frustumSize / 2;
      this.camera.bottom = -this.frustumSize / 2;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };
    window.addEventListener("resize", this._onResize);

    dom.addEventListener("contextmenu", (e) => e.preventDefault());

    dom.addEventListener("pointerdown", (e) => {
      if (e.button === 2 || e.button === 1) {
        this._isPanning = true;
        this._panStart = { x: e.clientX, y: e.clientY };
      }
    });

    window.addEventListener("pointerup", () => {
      this._isPanning = false;
    });

    dom.addEventListener("pointermove", (e) => {
      if (this._isPanning) {
        const dx = (e.clientX - this._panStart.x) * 0.015;
        const dy = (e.clientY - this._panStart.y) * 0.015;
        this._panStart = { x: e.clientX, y: e.clientY };
        this.panOffset.x = THREE.MathUtils.clamp(this.panOffset.x - dx - dy, -4.5, 4.5);
        this.panOffset.z = THREE.MathUtils.clamp(this.panOffset.z + dx - dy, -4.5, 4.5);
        this.camera.position.set(
          13.5 + this.panOffset.x,
          13.0,
          13.5 + this.panOffset.z
        );
        this.camera.lookAt(this.panOffset.x, 0.7, this.panOffset.z);
        return;
      }

      const hitId = this._pickObjectId(e);
      if (this.activeScene) {
        this.activeScene.setHovered(hitId);
        const label = hitId ? this.activeScene.getObjectLabel(hitId) : "";
        dom.style.cursor = hitId ? "pointer" : "default";
        if (this.onHoverChange) {
          this.onHoverChange({
            objectId: hitId,
            label,
            x: e.clientX,
            y: e.clientY
          });
        }
      }
    });

    dom.addEventListener("click", (e) => {
      if (e.button !== 0) return;
      const hitId = this._pickObjectId(e);
      if (hitId && this.onObjectClick) {
        this.onObjectClick(hitId);
      }
    });

    dom.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        this.zoom = THREE.MathUtils.clamp(this.zoom + (e.deltaY < 0 ? 0.1 : -0.1), 0.78, 1.65);
        this.camera.zoom = this.zoom;
        this.camera.updateProjectionMatrix();
      },
      { passive: false }
    );

    // 監聽 GameState 變化，自動同步場景切換與 3D 外觀
    this.eventBus.on(EVENTS.SCENE_STATE_UPDATED, () => {
      this._switchToCurrentScene();
    });
    this.eventBus.on(EVENTS.GAME_STATE_CHANGED, () => {
      if (this.activeScene) {
        if (this.activeScene.sceneId !== this.gameState.getCurrentSceneId()) {
          this._switchToCurrentScene();
        } else {
          this.activeScene.syncVisuals(this.gameState.getSnapshot());
        }
      }
    });
    this.eventBus.on(EVENTS.GAME_STATE_LOADED, () => {
      this._switchToCurrentScene();
    });
  }

  _pickObjectId(pointerEvent) {
    if (!this.activeScene) return null;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((pointerEvent.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((pointerEvent.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.activeScene.root.children, true);
    for (const hit of hits) {
      if (hit.object?.userData?.isHighlightRing) continue;
      if (!hit.object.visible) continue;
      if (hit.object?.userData?.objectId) {
        return hit.object.userData.objectId;
      }
    }
    return null;
  }

  _startLoop() {
    const animate = () => {
      this._rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, this._clock.getDelta());
      const elapsed = this._clock.elapsedTime;
      if (this.activeScene) {
        this.activeScene.update(dt, elapsed);
      }
      this.renderer.render(this.scene, this.camera);
    };
    animate();
  }

  dispose() {
    if (this._rafId) cancelAnimationFrame(this._rafId);
    window.removeEventListener("resize", this._onResize);
    Object.values(this.sceneInstances).forEach((s) => s.dispose());
    this.renderer.dispose();
  }
}
