/**
 * 《最後一班幽靈列車》前三個場景主進入點
 * 單向組裝 Core、Systems、Engine 與 UI，並於 window.__GHOST_TRAIN__ 暴露測試介面
 */

import { EventBus } from "./core/EventBus.js";
import { GameState } from "./core/GameState.js";
import { StateValidator } from "./core/StateValidator.js";
import { Logger } from "./utils/Logger.js";
import { SaveSystem } from "./systems/SaveSystem.js";
import { InventorySystem } from "./systems/InventorySystem.js";
import { QuestSystem } from "./systems/QuestSystem.js";
import { PuzzleSystem } from "./systems/PuzzleSystem.js";
import { InteractionSystem } from "./systems/InteractionSystem.js";
import { AudioSystem } from "./systems/AudioSystem.js";
import { IsometricEngine } from "./engine/IsometricEngine.js";
import { UIManager } from "./ui/UIManager.js";

document.addEventListener("DOMContentLoaded", () => {
  const eventBus = new EventBus();
  const logger = new Logger(true);
  const gameState = new GameState(eventBus);
  const validator = new StateValidator();
  const saveSystem = new SaveSystem(gameState, eventBus);
  const inventory = new InventorySystem(gameState, logger);
  const questSystem = new QuestSystem(gameState);
  const puzzleSystem = new PuzzleSystem(gameState, inventory, questSystem, logger);
  const audio = new AudioSystem();

  const interaction = new InteractionSystem({
    gameState,
    eventBus,
    validator,
    inventory,
    questSystem,
    puzzleSystem,
    saveSystem,
    logger
  });

  // 若有既有存檔，自動嘗試還原
  if (saveSystem.hasSave()) {
    saveSystem.load();
    questSystem.syncQuests();
  }

  let ui = null;
  const viewport = document.getElementById("sceneViewport");
  const engine = new IsometricEngine({
    container: viewport,
    gameState,
    eventBus,
    onObjectClick: (objectId) => ui?.handleSceneObjectClick(objectId),
    onHoverChange: (hoverInfo) => ui?.updateHoverTooltip(hoverInfo)
  });

  ui = new UIManager({
    gameState,
    eventBus,
    validator,
    inventory,
    interaction,
    saveSystem,
    audio,
    logger,
    engine
  });

  window.__GHOST_TRAIN__ = {
    eventBus,
    gameState,
    validator,
    saveSystem,
    inventory,
    questSystem,
    puzzleSystem,
    interaction,
    audio,
    engine,
    ui
  };
});
