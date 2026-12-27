/**
 * 場景 5：第四節車廂－列車長控制室（Isometric 3D Cutaway Diorama）
 * 鉚釘金屬地板、深藍儀表鋼板牆、大型黃銅控制台、紅色警示燈與機械控制桿
 */

import * as THREE from "three";
import { BaseScene } from "./BaseScene.js";
import { TextureFactory } from "../utils/TextureFactory.js";
import { CharacterFactory } from "../entities/CharacterFactory.js";
import { PropFactory, makeInteractable, attachHighlightRing } from "../entities/PropFactory.js";
import { ArchitectureFactory } from "../entities/ArchitectureFactory.js";

export class Scene05ControlRoom extends BaseScene {
  constructor() {
    super("scene_05_control");
    this.warningBeacon = null;
    this.warningLight = null;
    this._buildShell();
    this._buildInteractables();
  }

  _buildShell() {
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(12.6, 0.36, 5.8),
      new THREE.MeshStandardMaterial({
        map: TextureFactory.getEngineFloorTexture(),
        bumpMap: TextureFactory.getMetalBumpTexture(),
        bumpScale: 0.045,
        roughness: 0.42,
        metalness: 0.38
      })
    );
    floor.position.set(0, -0.18, 0);
    floor.receiveShadow = true;
    this.root.add(floor);

    const engineWallMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.getEngineWallTexture(),
      roughness: 0.55,
      metalness: 0.3
    });
    const woodMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.getWoodTexture("dark"),
      roughness: 0.65
    });
    const brassMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.getBrassTexture(),
      metalness: 0.72,
      roughness: 0.28
    });

    // L 型遠側三段式控制室牆面
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(12.6, 3.4, 0.25), engineWallMat);
    backWall.position.set(0, 1.7, -2.8);
    backWall.receiveShadow = true;
    const backWaist = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.1, 0.32), brassMat);
    backWaist.position.set(0, 1.15, -2.76);
    const backCrown = new THREE.Mesh(new THREE.BoxGeometry(12.7, 0.18, 0.34), brassMat);
    backCrown.position.set(0, 3.42, -2.75);
    this.root.add(backWall, backWaist, backCrown);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.4, 5.8), engineWallMat);
    leftWall.position.set(-6.2, 1.7, 0);
    const leftWaist = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 5.8), brassMat);
    leftWaist.position.set(-6.16, 1.15, 0);
    this.root.add(leftWall, leftWaist);

    const rightCut = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.58, 5.8), woodMat);
    rightCut.position.set(6.2, 0.29, 0);
    const rightBrass = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 5.8), brassMat);
    rightBrass.position.set(6.2, 0.6, 0);
    this.root.add(rightCut, rightBrass);

    // 巨大前方觀景窗（-Z 中央，含十字銅窗欞）＋蒸汽銅管＋基座收邊＋線板
    ArchitectureFactory.addDioramaBaseTrim(this.root, 12.6, 5.8, woodMat, brassMat);
    ArchitectureFactory.addWallMoldings(this.root, {
      width: 12.6,
      depth: 5.8,
      wallZ: -2.8,
      leftX: -6.2,
      height: 3.4,
      waistY: 1.15,
      woodMat: engineWallMat,
      brassMat
    });
    ArchitectureFactory.addSteamPipes(this.root, -2.8, 12.6, brassMat);

    const obsFrame = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.55, 0.14), brassMat);
    obsFrame.position.set(0.2, 2.2, -2.66);
    const obsGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(3.9, 1.3),
      new THREE.MeshStandardMaterial({
        color: 0x10243d,
        emissive: 0x1d3f66,
        emissiveIntensity: 0.9
      })
    );
    obsGlass.position.set(0.2, 2.2, -2.58);
    const obsMullionV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.38, 0.16), brassMat);
    obsMullionV.position.set(0.2, 2.2, -2.62);
    const obsMullionH = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.08, 0.16), brassMat);
    obsMullionH.position.set(0.2, 2.2, -2.62);
    this.root.add(obsFrame, obsGlass, obsMullionV, obsMullionH);

    // 警示燈號＋室內暖光補光
    this.warningBeacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xff4252, emissive: 0xe6192e, emissiveIntensity: 1.5 })
    );
    this.warningBeacon.position.set(0.2, 3.12, -2.52);
    this.warningLight = new THREE.PointLight(0xff4252, 1.8, 9);
    this.warningLight.position.set(0.2, 2.9, -1.6);
    const warmFill = new THREE.PointLight(0xffd78c, 2.1, 12);
    warmFill.position.set(-2.0, 3.0, 0.5);
    this.root.add(this.warningBeacon, this.warningLight, warmFill);

    // 無人駕駛座
    const seat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.35, 0.55, 12),
      new THREE.MeshStandardMaterial({ color: 0x5c261c, roughness: 0.7 })
    );
    seat.position.set(0.2, 0.28, 1.45);
    this.root.add(seat);

    const player = CharacterFactory.createPlayer();
    player.position.set(-4.1, 0, 1.2);
    player.rotation.y = Math.PI * 0.45;
    this.root.add(player);
  }

  _buildInteractables() {
    const brassMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.getBrassTexture(),
      metalness: 0.72,
      roughness: 0.3
    });

    // 1. 列車操作手冊（左側桌台）
    const manual = new THREE.Group();
    manual.position.set(-3.9, 0, -1.3);
    const desk = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.78, 0.85),
      new THREE.MeshStandardMaterial({ map: TextureFactory.getWoodTexture("dark") })
    );
    desk.position.y = 0.39;
    const book = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.08, 0.38),
      new THREE.MeshStandardMaterial({ color: 0x802a2a })
    );
    book.position.y = 0.82;
    manual.add(desk, book);
    attachHighlightRing(manual, 0.8);
    makeInteractable(manual, "ccar_manual", [1.2, 1.1, 1.0], [0, 0.5, 0]);
    this.registerInteractable("ccar_manual", "列車操作手冊", manual);

    // 2. 電路控制面板（左側牆面）
    const circuit = new THREE.Group();
    circuit.position.set(-5.9, 1.65, -0.9);
    circuit.rotation.y = Math.PI / 2;
    const panelBox = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 1.2, 0.18),
      new THREE.MeshStandardMaterial({ color: 0x263240, metalness: 0.5 })
    );
    const statusLed = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xff5252, emissive: 0xd92525, emissiveIntensity: 1.2 })
    );
    statusLed.position.set(0, 0.35, 0.12);
    circuit.add(panelBox, statusLed);
    attachHighlightRing(circuit, 0.8).position.set(0, -1.61, 0.35);
    makeInteractable(circuit, "ccar_circuit_panel", [1.3, 1.4, 0.8], [0, 0, 0.2]);
    this.registerInteractable("ccar_circuit_panel", "電路控制面板", circuit, (state) => {
      const rep = state.objects.ccar_circuit_panel.repaired;
      statusLed.material.color.setHex(rep ? 0x62d68d : 0xff5252);
      statusLed.material.emissive.setHex(rep ? 0x3ba866 : 0xd92525);
    });

    // 3. 燃料控制閥
    const valve = new THREE.Group();
    valve.position.set(-1.9, 0.85, -2.35);
    const pipe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 1.5, 10),
      new THREE.MeshStandardMaterial({ color: 0x566475, metalness: 0.65 })
    );
    const wheel = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.06, 8, 16),
      new THREE.MeshStandardMaterial({ color: 0xa82a38, roughness: 0.45 })
    );
    wheel.position.z = 0.2;
    valve.add(pipe, wheel);
    attachHighlightRing(valve, 0.7).position.y = -0.81;
    makeInteractable(valve, "ccar_fuel_valve", [0.9, 1.3, 0.9], [0, 0, 0]);
    this.registerInteractable("ccar_fuel_valve", "燃料控制閥", valve, (state) => {
      wheel.rotation.z = state.objects.ccar_fuel_valve.opened ? 1.2 : 0;
    });

    // 4. 蒸汽壓力表
    const gauge = new THREE.Group();
    gauge.position.set(-0.4, 0.85, -1.55);
    const consoleL = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.9, 0.85), brassMat);
    consoleL.position.y = -0.4;
    const dial = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.34, 0.12, 16),
      new THREE.MeshStandardMaterial({ color: 0xf4ecd6, emissive: 0x3b2c12, emissiveIntensity: 0.3 })
    );
    dial.rotation.x = Math.PI / 4;
    dial.position.y = 0.2;
    gauge.add(consoleL, dial);
    attachHighlightRing(gauge, 0.85).position.y = -0.81;
    makeInteractable(gauge, "ccar_pressure_gauge", [1.4, 1.3, 1.0], [0, -0.1, 0]);
    this.registerInteractable("ccar_pressure_gauge", "蒸汽壓力表", gauge, (state) => {
      const cal = state.objects.ccar_pressure_gauge.calibrated;
      dial.material.emissive.setHex(cal ? 0x45a86b : 0x3b2c12);
      dial.material.emissiveIntensity = cal ? 0.7 : 0.25;
    });

    // 5. 機械方向控制桿（紅／銅／綠＋球形握柄與槽軌）
    const levers = new THREE.Group();
    levers.position.set(1.5, 0, -1.55);
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.88, 0.85), brassMat);
    base.position.y = 0.44;
    const leverSticks = [0xb52b3b, 0xd4a84b, 0x2d8a68].map((col, idx) => {
      const stickPivot = new THREE.Group();
      stickPivot.position.set(-0.42 + idx * 0.42, 0.88, 0);
      const slot = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.05, 0.45),
        new THREE.MeshStandardMaterial({ color: 0x1a1d24 })
      );
      const stick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, 0.55, 8),
        new THREE.MeshStandardMaterial({ color: col, metalness: 0.45 })
      );
      stick.position.y = 0.28;
      const knob = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 10, 10),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.35 })
      );
      knob.position.y = 0.56;
      stickPivot.add(slot, stick, knob);
      levers.add(stickPivot);
      return stickPivot;
    });
    levers.add(base);
    attachHighlightRing(levers, 0.95);
    makeInteractable(levers, "ccar_direction_levers", [1.6, 1.4, 1.1], [0, 0.65, 0]);
    this.registerInteractable("ccar_direction_levers", "機械方向控制桿", levers, (state) => {
      const act = state.objects.ccar_direction_levers.activated;
      leverSticks.forEach((s) => {
        s.rotation.x = act ? 0.48 : -0.35;
      });
      if (this.warningBeacon && this.warningLight) {
        this.warningBeacon.material.color.setHex(act ? 0xf5c76b : 0xff4252);
        this.warningBeacon.material.emissive.setHex(act ? 0xd4a84b : 0xe6192e);
        this.warningLight.color.setHex(act ? 0xffd78c : 0xff4252);
      }
    });

    // 6. 列車長懷錶暗屜
    const watchDrawer = new THREE.Group();
    watchDrawer.position.set(3.4, 0, 1.1);
    const cabinet = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.92, 0.8),
      new THREE.MeshStandardMaterial({ map: TextureFactory.getWoodTexture("dark") })
    );
    cabinet.position.y = 0.46;
    const watchOrb = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.06, 14),
      brassMat
    );
    watchOrb.position.set(0, 0.95, 0);
    watchDrawer.add(cabinet, watchOrb);
    attachHighlightRing(watchDrawer, 0.85);
    makeInteractable(watchDrawer, "ccar_conductor_watch", [1.2, 1.2, 1.0], [0, 0.55, 0]);
    this.registerInteractable("ccar_conductor_watch", "列車長懷錶暗屜", watchDrawer, (state) => {
      const obj = state.objects.ccar_conductor_watch;
      watchOrb.material.emissive.setHex(obj.opened && !obj.emptied ? 0xd4a84b : 0x000000);
      watchOrb.material.emissiveIntensity = obj.opened && !obj.emptied ? 0.8 : 0;
    });

    // 7. 往第五節記憶車廂的門（右側）
    const memDoor = PropFactory.createDoorway(true);
    memDoor.position.set(5.98, 0, 0);
    memDoor.rotation.y = -Math.PI / 2;
    attachHighlightRing(memDoor, 1.0);
    makeInteractable(memDoor, "ccar_door_to_memory", [1.5, 2.5, 1.1], [0, 1.2, 0]);
    this.registerInteractable("ccar_door_to_memory", "往第五節記憶車廂的門", memDoor, (state, g) => {
      const opened = state.objects.ccar_door_to_memory.opened;
      g.userData.leafPivot.rotation.y = opened ? -1.15 : 0;
      g.userData.statusOrb.material.color.setHex(opened ? 0x62d68d : 0xb52b3b);
      g.userData.statusOrb.material.emissive.setHex(opened ? 0x3ba866 : 0x8f1a28);
    });

    // 8. 返回第三節行李室門（左側）
    const backDoor = PropFactory.createDoorway(false);
    backDoor.position.set(-5.98, 0, 0);
    backDoor.rotation.y = Math.PI / 2;
    attachHighlightRing(backDoor, 1.0);
    makeInteractable(backDoor, "ccar_door_to_luggage", [1.5, 2.5, 1.1], [0, 1.2, 0]);
    this.registerInteractable("ccar_door_to_luggage", "返回第三節行李室的門", backDoor);
  }

  update(_dt, elapsed) {
    if (this.warningBeacon) {
      const pulse = 0.75 + Math.sin(elapsed * 4.5) * 0.45;
      this.warningBeacon.material.emissiveIntensity = pulse;
    }
  }
}
