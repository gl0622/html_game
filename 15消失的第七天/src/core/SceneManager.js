/**
 * 場景管理器：負責註冊、切換場景與淡入淡出轉場狀態控制。
 * 場景切換時一律透過 GameState 讀取最新狀態，不保存任何獨立場景副本。
 */

import { EVENTS } from './EventBus.js';

export class SceneManager {
  constructor(gameState, eventBus) {
    this.gameState = gameState;
    this.eventBus = eventBus;
    this.scenes = new Map();
    this.activeScene = null;
    this.transitionAlpha = 0;
    this.transitionDir = 0;
  }

  register(sceneId, sceneInstance) {
    this.scenes.set(sceneId, sceneInstance);
  }

  getActive() {
    return this.activeScene;
  }

  enter(sceneId) {
    const target = this.scenes.get(sceneId);
    if (!target) {
      return false;
    }
    if (this.activeScene && this.activeScene.onExit) {
      this.activeScene.onExit();
    }
    this.gameState.getRaw().currentScene = sceneId;
    if (this.gameState.getRaw().scenes[sceneId]) {
      this.gameState.getRaw().scenes[sceneId].visited = true;
    }
    this.activeScene = target;
    if (this.activeScene.onEnter) {
      this.activeScene.onEnter();
    }
    this.transitionAlpha = 1;
    this.transitionDir = -1;
    this.eventBus?.emit(EVENTS.SCENE_CHANGED, { sceneId });
    return true;
  }

  update(dt) {
    if (this.transitionDir !== 0) {
      this.transitionAlpha = Math.max(0, this.transitionAlpha - dt * 2.1);
      if (this.transitionAlpha <= 0) {
        this.transitionDir = 0;
      }
    }
    if (this.activeScene && this.activeScene.update) {
      this.activeScene.update(dt);
    }
  }

  render(ctx) {
    if (this.activeScene && this.activeScene.render) {
      this.activeScene.render(ctx);
    }
    if (this.transitionAlpha > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(8, 10, 18, ${this.transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      ctx.restore();
    }
  }
}
