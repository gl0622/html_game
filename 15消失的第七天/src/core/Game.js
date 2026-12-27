/**
 * 遊戲核心總裝配器（Game）
 * 統籌 AssetLoader、GameState、EventBus、Systems、Scenes、UI 與 GameLoop。
 */

import { EventBus, EVENTS } from './EventBus.js';
import { DebugLogger } from './DebugLogger.js';
import { GameState } from './GameState.js';
import { SaveManager } from './SaveManager.js';
import { GameLoop } from './GameLoop.js';
import { SceneManager } from './SceneManager.js';

import { AssetLoader } from '../utils/AssetLoader.js';
import { InputManager } from '../utils/InputManager.js';
import { findTopHitObject } from '../utils/CollisionHelper.js';

import { AudioSystem } from '../systems/AudioSystem.js';
import { PuzzleSystem } from '../systems/PuzzleSystem.js';
import { InventorySystem } from '../systems/InventorySystem.js';
import { QuestSystem } from '../systems/QuestSystem.js';
import { DialogueSystem } from '../systems/DialogueSystem.js';
import { TimeLoopSystem } from '../systems/TimeLoopSystem.js';
import { InteractionSystem } from '../systems/InteractionSystem.js';

import { DesertEntrance } from '../scenes/DesertEntrance.js';
import { LostCity } from '../scenes/LostCity.js';
import { SevenDayInn } from '../scenes/SevenDayInn.js';
import { Oasis } from '../scenes/Oasis.js';
import { UndergroundMarket } from '../scenes/UndergroundMarket.js';
import { Pyramid } from '../scenes/Pyramid.js';
import { AncientLibrary } from '../scenes/AncientLibrary.js';
import { Observatory } from '../scenes/Observatory.js';
import { TimeTemple } from '../scenes/TimeTemple.js';
import { FinalDay } from '../scenes/FinalDay.js';

import { InventoryUI } from '../ui/InventoryUI.js';
import { DialogueUI } from '../ui/DialogueUI.js';
import { PuzzleUI } from '../ui/PuzzleUI.js';
import { JournalUI } from '../ui/JournalUI.js';
import { MapUI } from '../ui/MapUI.js';
import { MainMenu } from '../ui/MainMenu.js';

import {
  INTRO_MONOLOGUE,
  LOST_CITY_INTRO_MONOLOGUE,
  SEVEN_DAY_INN_INTRO_MONOLOGUE,
  OASIS_INTRO_MONOLOGUE,
  UNDERGROUND_MARKET_INTRO_MONOLOGUE,
  PYRAMID_INTRO_MONOLOGUE,
  ANCIENT_LIBRARY_INTRO_MONOLOGUE,
  OBSERVATORY_INTRO_MONOLOGUE,
  TIME_TEMPLE_INTRO_MONOLOGUE,
  FINAL_DAY_INTRO_MONOLOGUE
} from '../data/storyEvents.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');

    this.eventBus = new EventBus();
    this.logger = new DebugLogger(true);
    this.gameState = new GameState(this.eventBus, this.logger);
    this.saveManager = new SaveManager(this.gameState, this.eventBus);
    this.assetLoader = new AssetLoader();
    this.inputManager = new InputManager(canvas, 1600, 900);

    this.audioSystem = new AudioSystem();
    this.puzzleSystem = new PuzzleSystem(
      this.gameState,
      this.eventBus,
      this.logger,
      this.saveManager,
      this.audioSystem
    );
    this.inventorySystem = new InventorySystem(
      this.gameState,
      this.eventBus,
      this.puzzleSystem,
      this.audioSystem
    );
    this.questSystem = new QuestSystem(this.gameState, this.eventBus);
    this.dialogueSystem = new DialogueSystem(this.gameState, this.eventBus);
    this.timeLoopSystem = new TimeLoopSystem(this.gameState, this.eventBus, this.saveManager);
    this.interactionSystem = new InteractionSystem({
      gameState: this.gameState,
      eventBus: this.eventBus,
      logger: this.logger,
      inventorySystem: this.inventorySystem,
      puzzleSystem: this.puzzleSystem,
      dialogueSystem: this.dialogueSystem,
      saveManager: this.saveManager,
      audioSystem: this.audioSystem
    });

    this.sceneManager = new SceneManager(this.gameState, this.eventBus);
    this.gameLoop = new GameLoop(
      (dt) => this.sceneManager.update(dt),
      () => this.sceneManager.render(this.ctx)
    );

    this.hudSceneEl = document.getElementById('hud-scene-name');
    this.hudDayEl = document.getElementById('hud-day-badge');
    this.hudProgressEl = document.getElementById('hud-progress');
    this.btnAdvanceDay = document.getElementById('btn-advance-day');
    this.toastEl = document.getElementById('toast-banner');
    this.toastTimer = null;
  }

  async init() {
    const loadingText = document.getElementById('menu-loading-status');
    const preloadResult = await this.assetLoader.preloadAll((loaded, total) => {
      if (loadingText) {
        loadingText.textContent = `正在載入 PixelLab 美術素材（${loaded} / ${total}）⋯⋯`;
      }
    });

    if (loadingText) {
      loadingText.textContent =
        preloadResult.failed.length === 0
          ? `已就緒全部 ${preloadResult.loaded} 項正式美術素材`
          : `素材載入完成（失敗 ${preloadResult.failed.length} 項）`;
    }

    // 註冊全部 10 個場景
    const deps = { gameState: this.gameState, assetLoader: this.assetLoader };
    this.sceneManager.register('desert_entrance', new DesertEntrance(deps));
    this.sceneManager.register('lost_city', new LostCity(deps));
    this.sceneManager.register('seven_day_inn', new SevenDayInn(deps));
    this.sceneManager.register('oasis', new Oasis(deps));
    this.sceneManager.register('underground_market', new UndergroundMarket(deps));
    this.sceneManager.register('pyramid', new Pyramid(deps));
    this.sceneManager.register('ancient_library', new AncientLibrary(deps));
    this.sceneManager.register('observatory', new Observatory(deps));
    this.sceneManager.register('time_temple', new TimeTemple(deps));
    this.sceneManager.register('final_day', new FinalDay(deps));
    this.sceneManager.enter('desert_entrance');

    // 初始化全部 UI 模組
    this.inventoryUI = new InventoryUI({
      gameState: this.gameState,
      eventBus: this.eventBus,
      inventorySystem: this.inventorySystem
    });
    this.dialogueUI = new DialogueUI({
      eventBus: this.eventBus,
      assetLoader: this.assetLoader
    });
    this.puzzleUI = new PuzzleUI({
      gameState: this.gameState,
      eventBus: this.eventBus,
      puzzleSystem: this.puzzleSystem,
      dialogueSystem: this.dialogueSystem
    });
    this.journalUI = new JournalUI({
      gameState: this.gameState,
      eventBus: this.eventBus
    });
    this.mapUI = new MapUI({
      gameState: this.gameState,
      eventBus: this.eventBus
    });
    this.mainMenu = new MainMenu({
      gameState: this.gameState,
      eventBus: this.eventBus,
      saveManager: this.saveManager,
      logger: this.logger,
      audioSystem: this.audioSystem,
      timeLoopSystem: this.timeLoopSystem,
      onStartNewGame: () => this.startNewGame(),
      onResumeGame: () => this.resumeExistingGame()
    });

    this._bindCoreEvents();
    this._bindInput();
    this._updateHud();
    this.gameLoop.start();

    // 若從 intro.html 點擊「開始調查」導向 (?start=1)，直接開始新遊戲
    const params = new URLSearchParams(window.location.search);
    if (params.get('start') === '1') {
      this.mainMenu.hideMainMenu();
      this.startNewGame();
    } else {
      this.mainMenu.showMainMenu();
    }
  }

  startNewGame() {
    this.audioSystem.unlockAndStartAmbient();
    this.gameState.reset();
    this.sceneManager.enter('desert_entrance');
    this._syncSceneAudio();
    this._updateHud();
    this.gameState.setStoryFlag('introMonologueShown', true);
    this.dialogueSystem.playSequence(INTRO_MONOLOGUE);
  }

  resumeExistingGame() {
    this.audioSystem.unlockAndStartAmbient();
    const targetScene = this.gameState.getRaw().currentScene || 'desert_entrance';
    this.sceneManager.enter(targetScene);
    this._syncSceneAudio();
    this._updateHud();
  }

  switchScene(sceneId) {
    this.audioSystem.unlockAndStartAmbient();
    if (sceneId === 'lost_city' || sceneId === 'seven_day_inn') {
      this.gameState.unlockScene('seven_day_inn');
    }
    const ok = this.sceneManager.enter(sceneId);
    if (!ok) {
      this.eventBus.emit(EVENTS.TOAST_MESSAGE, {
        text: '該區域將於後續章節開放。',
        type: 'warn'
      });
      return;
    }

    const active = this.sceneManager.getActive();
    if (active) active.hoveredObjectId = null;

    const flags = this.gameState.getRaw().storyFlags;
    if (sceneId === 'lost_city' && !flags.enteredLostCity) {
      this.gameState.setStoryFlag('enteredLostCity', true);
      this.dialogueSystem.playSequence(LOST_CITY_INTRO_MONOLOGUE);
    } else if (sceneId === 'seven_day_inn' && !flags.enteredSevenDayInn) {
      this.gameState.setStoryFlag('enteredSevenDayInn', true);
      this.dialogueSystem.playSequence(SEVEN_DAY_INN_INTRO_MONOLOGUE);
    } else if (sceneId === 'oasis' && !flags.enteredOasis) {
      this.gameState.setStoryFlag('enteredOasis', true);
      this.dialogueSystem.playSequence(OASIS_INTRO_MONOLOGUE);
    } else if (sceneId === 'underground_market' && !flags.enteredUndergroundMarket) {
      this.gameState.setStoryFlag('enteredUndergroundMarket', true);
      this.dialogueSystem.playSequence(UNDERGROUND_MARKET_INTRO_MONOLOGUE);
    } else if (sceneId === 'pyramid' && !flags.enteredPyramid) {
      this.gameState.setStoryFlag('enteredPyramid', true);
      this.dialogueSystem.playSequence(PYRAMID_INTRO_MONOLOGUE);
    } else if (sceneId === 'ancient_library' && !flags.enteredAncientLibrary) {
      this.gameState.setStoryFlag('enteredAncientLibrary', true);
      this.dialogueSystem.playSequence(ANCIENT_LIBRARY_INTRO_MONOLOGUE);
    } else if (sceneId === 'observatory' && !flags.enteredObservatory) {
      this.gameState.setStoryFlag('enteredObservatory', true);
      this.dialogueSystem.playSequence(OBSERVATORY_INTRO_MONOLOGUE);
    } else if (sceneId === 'time_temple' && !flags.enteredTimeTemple) {
      this.gameState.setStoryFlag('enteredTimeTemple', true);
      this.dialogueSystem.playSequence(TIME_TEMPLE_INTRO_MONOLOGUE);
    } else if (sceneId === 'final_day' && !flags.enteredFinalDay) {
      this.gameState.setStoryFlag('enteredFinalDay', true);
      this.dialogueSystem.playSequence(FINAL_DAY_INTRO_MONOLOGUE);
    }

    this.saveManager.save('autosave');
    this._syncSceneAudio();
    this._updateHud();
  }

  _bindCoreEvents() {
    this.eventBus.on(EVENTS.SCENE_CHANGE_REQUESTED, ({ sceneId }) => {
      this.switchScene(sceneId);
    });

    this.eventBus.on(EVENTS.ITEM_FLY_EFFECT, ({ itemId, fromRect }) => {
      this.sceneManager.getActive()?.spawnFlyItem(itemId, fromRect);
    });

    this.eventBus.on(EVENTS.TOAST_MESSAGE, ({ text, type = 'info' }) => {
      if (!this.toastEl || !text) return;
      this.toastEl.textContent = text;
      this.toastEl.className = `toast-banner is-visible is-${type}`;
      if (this.toastTimer) window.clearTimeout(this.toastTimer);
      this.toastTimer = window.setTimeout(() => {
        this.toastEl.classList.remove('is-visible');
      }, 3600);
    });

    [
      EVENTS.GAME_STATE_CHANGED,
      EVENTS.GAME_STATE_LOADED,
      EVENTS.PUZZLE_COMPLETED,
      EVENTS.SCENE_CHANGED,
      EVENTS.DAY_CHANGED
    ].forEach((ev) => {
      this.eventBus.on(ev, () => this._updateHud());
    });

    [EVENTS.SCENE_CHANGED, EVENTS.GAME_STATE_LOADED, EVENTS.PUZZLE_COMPLETED].forEach((ev) => {
      this.eventBus.on(ev, () => this._syncSceneAudio());
    });

    this.btnAdvanceDay?.addEventListener('click', () => {
      const res = this.timeLoopSystem.advanceDay();
      if (res.loopReset) {
        this.eventBus.emit(EVENTS.TOAST_MESSAGE, {
          text: `第七天結束，時間循環重置！進入第 ${res.loopCount} 輪第 1 天（已永久保留記憶碎片與關鍵道具）。`,
          type: 'warn'
        });
      } else {
        this.eventBus.emit(EVENTS.TOAST_MESSAGE, {
          text: `時間推進：${res.event?.title || `第 ${res.currentDay} 天`}（循環 #${res.loopCount}）`,
          type: 'info'
        });
      }
    });
  }

  _bindInput() {
    this.inputManager.onMove((pos) => {
      const scene = this.sceneManager.getActive();
      if (!scene) return;
      const hit = scene.updateHover(pos);
      this.canvas.style.cursor = hit ? 'pointer' : 'default';
    });

    this.inputManager.onClick((pos) => {
      this.audioSystem.unlockAndStartAmbient();
      if (this.dialogueUI.isOpen()) {
        this.dialogueUI.advance();
        return;
      }
      const scene = this.sceneManager.getActive();
      if (!scene) return;
      const hit = findTopHitObject(pos.x, pos.y, scene.getInteractiveDefs());
      if (hit) {
        this.interactionSystem.handleObjectClick(hit.objectId);
      } else if (this.gameState.getRaw().selectedItemId) {
        this.inventorySystem.clearSelection();
      }
    });

    this.inputManager.onRightClick(() => {
      if (this.gameState.getRaw().selectedItemId) {
        this.inventorySystem.clearSelection();
      }
    });

    this.inputManager.onKey((ev) => {
      if (ev.key === 'Escape') {
        if (this.dialogueUI.isOpen()) {
          this.dialogueUI.close();
        } else {
          this.mainMenu.toggleSystemMenu();
        }
      } else if (ev.key === 'j' || ev.key === 'J') {
        this.journalUI.toggle();
      } else if (ev.key === 'm' || ev.key === 'M') {
        this.mapUI.toggle();
      } else if (ev.key === 'F9') {
        ev.preventDefault();
        this.mainMenu.toggleDebugModal();
      }
    });

    const ensureAudioUnlocked = () => {
      if (!this.audioSystem.ambientStarted || this.audioSystem.ctx?.state === 'suspended') {
        this.audioSystem.unlockAndStartAmbient();
      }
    };
    window.addEventListener('pointerdown', ensureAudioUnlocked, { passive: true });
    window.addEventListener('keydown', ensureAudioUnlocked, { passive: true });
  }

  _syncSceneAudio() {
    const raw = this.gameState.getRaw();
    const sceneId = raw.currentScene || 'desert_entrance';
    const waterBoost = Boolean(raw.objects?.water_wheel?.repaired);
    const fountainActive = Boolean(raw.objects?.plaza_fountain?.repaired);
    this.audioSystem.setSceneAmbient(sceneId, { waterBoost, fountainActive });
  }

  _updateHud() {
    const raw = this.gameState.getRaw();
    const activeScene = this.sceneManager.getActive();
    if (this.hudSceneEl && activeScene) {
      this.hudSceneEl.textContent = activeScene.sceneDef.name;
    }
    if (this.hudDayEl) {
      const ev = this.timeLoopSystem.getCurrentDayEvent();
      const shortLabel = (ev?.title || '').replace(/^第\s*\d+\s*天\s*[·・]\s*/, '');
      this.hudDayEl.textContent = `第 ${raw.currentDay || 1}/7 天 · 循環 #${raw.loopCount || 1} · ${shortLabel}`;
    }
    if (this.hudProgressEl) {
      const done = Object.values(raw.puzzles || {}).filter((p) => p.completed).length;
      const total = Object.keys(raw.puzzles || {}).length;
      this.hudProgressEl.textContent = `謎題進度：${done} / ${total}`;
    }
  }
}
