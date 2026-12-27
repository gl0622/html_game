/**
 * 場景 7：第六節車廂－不存在的車廂（Isometric 3D Cutaway Diorama）
 * 超現實延伸比例、透視格紋地板、星圖時鐘牆、不同年代城市窗景、時間齒輪陣
 */

import * as THREE from "three";
import { BaseScene } from "./BaseScene.js";
import { TextureFactory } from "../utils/TextureFactory.js";
import { CharacterFactory } from "../entities/CharacterFactory.js";
import { PropFactory, makeInteractable, attachHighlightRing } from "../entities/PropFactory.js";
import { ArchitectureFactory } from "../entities/ArchitectureFactory.js";

export class Scene07ImpossibleCar extends BaseScene {
  constructor() {
    super("scene_07_impossible");
    this.gearsList = [];
    this._buildShell();
    this._buildInteractables();
  }

  _buildShell() {
    // 延伸比例的透視格紋地板（附拼磚凹凸貼圖）
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(14.8, 0.36, 6.0),
      new THREE.MeshStandardMaterial({
        map: TextureFactory.getSurrealFloorTexture(),
        bumpMap: TextureFactory.getTileBumpTexture(),
        bumpScale: 0.04,
        roughness: 0.42,
        metalness: 0.22
      })
    );
    floor.position.set(0, -0.18, 0);
    floor.receiveShadow = true;
    this.root.add(floor);

    const wallMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.getSurrealWallTexture(),
      roughness: 0.6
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

    // L 型遠牆
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(14.8, 3.6, 0.25), wallMat);
    backWall.position.set(0, 1.8, -2.9);
    const backWaist = new THREE.Mesh(new THREE.BoxGeometry(14.8, 0.1, 0.32), brassMat);
    backWaist.position.set(0, 1.15, -2.86);
    const backCrown = new THREE.Mesh(new THREE.BoxGeometry(14.9, 0.2, 0.36), brassMat);
    backCrown.position.set(0, 3.6, -2.85);
    this.root.add(backWall, backWaist, backCrown);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.6, 6.0), wallMat);
    leftWall.position.set(-7.3, 1.8, 0);
    this.root.add(leftWall);

    const rightCut = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.58, 6.0), woodMat);
    rightCut.position.set(7.3, 0.29, 0);
    const rightBrass = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 6.0), brassMat);
    rightBrass.position.set(7.3, 0.6, 0);
    this.root.add(rightCut, rightBrass);

    // 基座收邊、三段式線板、壁柱橫肋與不同年代立體城市天際線窗景
    ArchitectureFactory.addDioramaBaseTrim(this.root, 14.8, 6.0, woodMat, brassMat);
    ArchitectureFactory.addWallMoldings(this.root, {
      width: 14.8,
      depth: 6.0,
      wallZ: -2.9,
      leftX: -7.3,
      height: 3.6,
      waistY: 1.15,
      woodMat,
      brassMat
    });
    ArchitectureFactory.addWallPilastersAndRibs(
      this.root,
      [-6.2, -2.3, 2.3, 6.2],
      -2.9,
      3.6,
      woodMat,
      brassMat
    );

    // 窗外不同年代的城市天際線剪影窗景（1920 / 1994 / 未來）
    [
      [-4.6, 0x3b5882, "1920"],
      [0, 0x5d4578, "1994"],
      [4.6, 0x2c6e69, "future"]
    ].forEach(([wx, col, era]) => {
      ArchitectureFactory.addSkylineWindow(this.root, wx, 2.25, -2.74, col, era, brassMat);
      const light = new THREE.PointLight(0xd4e2ff, 1.6, 9.5);
      light.position.set(wx, 2.8, -1.2);
      this.root.add(light);
    });

    const warmFill = new THREE.PointLight(0xffd78c, 1.85, 13);
    warmFill.position.set(0, 3.3, 1.2);
    this.root.add(warmFill);

    const player = CharacterFactory.createPlayer();
    player.position.set(-5.2, 0, 1.2);
    player.rotation.y = Math.PI * 0.45;
    this.root.add(player);
  }

  _buildInteractables() {
    const brassMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.getBrassTexture(),
      metalness: 0.72,
      roughness: 0.28
    });

    // 1. 1924 年古老車票
    const ticketStand = new THREE.Group();
    ticketStand.position.set(-4.3, 0, 1.5);
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.42, 0.75, 10), brassMat);
    plinth.position.y = 0.375;
    const ticketCard = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.04, 0.26),
      new THREE.MeshStandardMaterial({ color: 0xf7e6be, emissive: 0x453214, emissiveIntensity: 0.35 })
    );
    ticketCard.position.y = 0.78;
    ticketStand.add(plinth, ticketCard);
    attachHighlightRing(ticketStand, 0.7);
    makeInteractable(ticketStand, "icar_old_ticket", [0.95, 1.1, 0.95], [0, 0.5, 0]);
    this.registerInteractable("icar_old_ticket", "1924 年古老車票", ticketStand, (state) => {
      ticketCard.visible = !state.objects.icar_old_ticket.collected;
    });

    // 2. 扭曲的列車路線圖
    const routeMap = new THREE.Group();
    routeMap.position.set(-2.3, 0, -1.5);
    const easel = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 1.35, 0.14),
      new THREE.MeshStandardMaterial({ map: TextureFactory.getWoodTexture("dark") })
    );
    easel.position.y = 1.05;
    const mapFace = new THREE.Mesh(
      new THREE.PlaneGeometry(1.2, 1.1),
      new THREE.MeshStandardMaterial({ color: 0xe8d9b5, emissive: 0x263b52, emissiveIntensity: 0.25 })
    );
    mapFace.position.set(0, 1.05, 0.08);
    routeMap.add(easel, mapFace);
    attachHighlightRing(routeMap, 0.9);
    makeInteractable(routeMap, "icar_route_map", [1.5, 1.9, 0.9], [0, 0.95, 0]);
    this.registerInteractable("icar_route_map", "扭曲的列車路線圖", routeMap, (state) => {
      const found = state.objects.icar_route_map.stationFound;
      mapFace.material.emissive.setHex(found ? 0xd4a84b : 0x263b52);
      mapFace.material.emissiveIntensity = found ? 0.55 : 0.25;
    });

    // 3. 破碎時鐘（雕花雙耳古董鐘）
    const clock = PropFactory.createVintageClock(0.65, "23:59", false);
    clock.position.set(0.3, 1.55, -1.2);
    const face = clock.userData.clockFace;
    attachHighlightRing(clock, 0.9).position.y = -1.51;
    makeInteractable(clock, "icar_broken_clock", [1.4, 1.5, 0.8], [0, 0, 0]);
    this.registerInteractable("icar_broken_clock", "破碎時鐘", clock, (state) => {
      const aligned = state.objects.icar_broken_clock.aligned;
      const tex = TextureFactory.getClockFaceTexture(aligned ? "00:00" : "23:59", aligned);
      if (face.material.map !== tex) {
        face.material.map = tex;
        face.material.needsUpdate = true;
      }
      clock.rotation.z = aligned ? 0 : 0.22;
    });

    // 4. 巨型時間齒輪陣（含凸起齒牙與中心軸承）
    const gears = new THREE.Group();
    gears.position.set(3.1, 1.35, -1.3);
    [0.52, 0.36, 0.66].forEach((radius, idx) => {
      const gearWheel = new THREE.Group();
      const gBody = new THREE.Mesh(
        new THREE.CylinderGeometry(radius, radius, 0.14, 16),
        brassMat
      );
      gBody.rotation.x = Math.PI / 2;
      gearWheel.add(gBody);
      const teethCount = 8 + idx * 2;
      for (let t = 0; t < teethCount; t += 1) {
        const ang = (t / teethCount) * Math.PI * 2;
        const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.14), brassMat);
        tooth.position.set(Math.cos(ang) * (radius + 0.05), Math.sin(ang) * (radius + 0.05), 0);
        tooth.rotation.z = ang;
        gearWheel.add(tooth);
      }
      gearWheel.position.set((idx - 1) * 0.78, (idx % 2) * 0.34, 0);
      this.gearsList.push(gearWheel);
      gears.add(gearWheel);
    });
    attachHighlightRing(gears, 1.15).position.y = -1.31;
    makeInteractable(gears, "icar_time_gears", [2.2, 1.6, 0.9], [0, 0.1, 0]);
    this.registerInteractable("icar_time_gears", "巨型時間齒輪陣", gears, (state) => {
      gears.userData.solved = Boolean(state.objects.icar_time_gears.solved);
    });

    // 5. 往最後一節車廂的大門（右側）
    const finalDoor = PropFactory.createDoorway(true);
    finalDoor.position.set(7.08, 0, 0);
    finalDoor.rotation.y = -Math.PI / 2;
    attachHighlightRing(finalDoor, 1.0);
    makeInteractable(finalDoor, "icar_door_to_final", [1.5, 2.5, 1.1], [0, 1.2, 0]);
    this.registerInteractable("icar_door_to_final", "往最後一節車廂的大門", finalDoor, (state, g) => {
      const opened = state.objects.icar_door_to_final.opened;
      g.userData.leafPivot.rotation.y = opened ? -1.15 : 0;
      g.userData.statusOrb.material.color.setHex(opened ? 0xf5c76b : 0xb52b3b);
      g.userData.statusOrb.material.emissive.setHex(opened ? 0xd4a84b : 0x8f1a28);
    });

    // 6. 返回第五節記憶車廂門（左側）
    const backDoor = PropFactory.createDoorway(false);
    backDoor.position.set(-7.08, 0, 0);
    backDoor.rotation.y = Math.PI / 2;
    attachHighlightRing(backDoor, 1.0);
    makeInteractable(backDoor, "icar_door_to_memory", [1.5, 2.5, 1.1], [0, 1.2, 0]);
    this.registerInteractable("icar_door_to_memory", "返回第五節記憶車廂的門", backDoor);
  }

  update(dt) {
    const gearsGroup = this.interactables.get("icar_time_gears")?.group;
    if (gearsGroup?.userData?.solved) {
      this.gearsList.forEach((g, idx) => {
        g.rotation.y += dt * (idx % 2 === 0 ? 1.5 : -1.8);
      });
    }
  }
}
