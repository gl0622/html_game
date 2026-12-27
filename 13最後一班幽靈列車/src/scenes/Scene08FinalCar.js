/**
 * 場景 8：最後一節車廂－終點站的真相（Isometric 3D Cutaway Diorama）
 * 宏偉黑金儀式車廂、巨型時間機械、記憶碎片星環、身分文件、最後車票與終點站黎明大門
 */

import * as THREE from "three";
import { BaseScene } from "./BaseScene.js";
import { TextureFactory } from "../utils/TextureFactory.js";
import { CharacterFactory } from "../entities/CharacterFactory.js";
import { PropFactory, makeInteractable, attachHighlightRing } from "../entities/PropFactory.js";
import { ArchitectureFactory } from "../entities/ArchitectureFactory.js";

export class Scene08FinalCar extends BaseScene {
  constructor() {
    super("scene_08_final");
    this.machineRings = [];
    this.memoryParticles = null;
    this.dawnPortal = null;
    this._buildShell();
    this._buildInteractables();
    this._buildMemoryShards();
  }

  _buildShell() {
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(14.8, 0.38, 7.0),
      new THREE.MeshStandardMaterial({
        map: TextureFactory.getFinalFloorTexture(),
        bumpMap: TextureFactory.getTileBumpTexture(),
        bumpScale: 0.04,
        roughness: 0.36,
        metalness: 0.28
      })
    );
    floor.position.set(0, -0.19, 0);
    floor.receiveShadow = true;
    this.root.add(floor);

    const wallMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.getFinalWallTexture(),
      roughness: 0.55
    });
    const brassMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.getBrassTexture(),
      metalness: 0.78,
      roughness: 0.25
    });

    // L 型遠牆
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(14.8, 4.0, 0.28), wallMat);
    backWall.position.set(0, 2.0, -3.4);
    const backCrown = new THREE.Mesh(new THREE.BoxGeometry(15.0, 0.22, 0.4), brassMat);
    backCrown.position.set(0, 4.0, -3.35);
    this.root.add(backWall, backCrown);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.0, 7.0), wallMat);
    leftWall.position.set(-7.3, 2.0, 0);
    this.root.add(leftWall);

    const rightCut = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.62, 7.0), wallMat);
    rightCut.position.set(7.3, 0.31, 0);
    const rightBrass = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 7.0), brassMat);
    rightBrass.position.set(7.3, 0.64, 0);
    this.root.add(rightCut, rightBrass);

    // 微縮基座收邊、儀式三段線板、宏偉黑金壁柱、同心星盤地板與紅金大道地毯
    ArchitectureFactory.addDioramaBaseTrim(this.root, 14.8, 7.0, wallMat, brassMat);
    ArchitectureFactory.addWallMoldings(this.root, {
      width: 14.8,
      depth: 7.0,
      wallZ: -3.4,
      leftX: -7.3,
      height: 4.0,
      waistY: 1.2,
      woodMat: wallMat,
      brassMat
    });
    ArchitectureFactory.addWallPilastersAndRibs(
      this.root,
      [-5.6, -2.0, 2.0, 5.6],
      -3.4,
      4.0,
      wallMat,
      brassMat
    );
    ArchitectureFactory.addCeremonialFloorPattern(
      this.root,
      1.2,
      -0.2,
      brassMat,
      new THREE.MeshStandardMaterial({ map: TextureFactory.getCarpetTexture("royal"), roughness: 0.78 })
    );

    // 終點站黎明大門（遠處 +X 端飾門光幕與歐式拱頂）
    const gateFrame = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.2, 2.6), brassMat);
    gateFrame.position.set(7.1, 1.6, 0);
    this.dawnPortal = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 2.8),
      new THREE.MeshStandardMaterial({
        color: 0xffe29a,
        emissive: 0xf5b849,
        emissiveIntensity: 0.35,
        side: THREE.DoubleSide
      })
    );
    this.dawnPortal.rotation.y = -Math.PI / 2;
    this.dawnPortal.position.set(6.9, 1.5, 0);
    this.root.add(gateFrame, this.dawnPortal);

    // 莊嚴暖金主燈與雙側燈光
    [-4.2, 0, 4.2].forEach((lx) => {
      const light = new THREE.PointLight(0xffdca0, 2.2, 12);
      light.position.set(lx, 3.6, 0);
      this.root.add(light);
    });

    // 列車長立於終點站門前守望（純氛圍角色，與最終台座搭配）
    const conductor = CharacterFactory.createConductor();
    conductor.position.set(4.5, 0, -1.6);
    conductor.rotation.y = -Math.PI * 0.35;
    this.root.add(conductor);

    const player = CharacterFactory.createPlayer();
    player.position.set(-4.8, 0, 1.4);
    player.rotation.y = Math.PI * 0.42;
    this.root.add(player);
  }

  _buildInteractables() {
    const brassMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.getBrassTexture(),
      metalness: 0.78,
      roughness: 0.25
    });

    // 1. 列車長的真實身分文件（左講台）
    const fileGroup = new THREE.Group();
    fileGroup.position.set(-3.6, 0, -1.5);
    const lectern = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.05, 0.7), brassMat);
    lectern.position.y = 0.525;
    const doc = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.05, 0.38),
      new THREE.MeshStandardMaterial({ color: 0xf6ebd2 })
    );
    doc.position.y = 1.08;
    fileGroup.add(lectern, doc);
    attachHighlightRing(fileGroup, 0.75);
    makeInteractable(fileGroup, "fcar_identity_file", [1.0, 1.35, 1.0], [0, 0.65, 0]);
    this.registerInteractable("fcar_identity_file", "列車長的真實身分文件", fileGroup, (state) => {
      doc.material.emissive.setHex(state.objects.fcar_identity_file.read ? 0x523c15 : 0x000000);
      doc.material.emissiveIntensity = state.objects.fcar_identity_file.read ? 0.35 : 0;
    });

    // 2. 最後一張車票（左前黃銅託盤）
    const ticketTray = new THREE.Group();
    ticketTray.position.set(-2.5, 0, 1.7);
    const trayStand = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 0.8, 12), brassMat);
    trayStand.position.y = 0.4;
    const ticketMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.04, 0.25),
      new THREE.MeshStandardMaterial({ color: 0xffe49e, emissive: 0xd4a84b, emissiveIntensity: 0.6 })
    );
    ticketMesh.position.y = 0.83;
    ticketTray.add(trayStand, ticketMesh);
    attachHighlightRing(ticketTray, 0.7);
    makeInteractable(ticketTray, "fcar_last_ticket", [0.95, 1.15, 0.95], [0, 0.5, 0]);
    this.registerInteractable("fcar_last_ticket", "最後一張車票", ticketTray, (state) => {
      ticketMesh.visible = !state.objects.fcar_last_ticket.collected;
    });

    // 3. 乘客記憶核心（中央偏左水晶陣）
    const core = new THREE.Group();
    core.position.set(-1.3, 0, 0);
    const coreBase = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.68, 0.55, 12), brassMat);
    coreBase.position.y = 0.275;
    const coreCrystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.42),
      new THREE.MeshStandardMaterial({ color: 0x62d6e8, emissive: 0x2ca3c4, emissiveIntensity: 0.9 })
    );
    coreCrystal.position.y = 1.05;
    core.add(coreBase, coreCrystal);
    attachHighlightRing(core, 0.85);
    makeInteractable(core, "fcar_memory_core", [1.2, 1.7, 1.2], [0, 0.8, 0]);
    this.registerInteractable("fcar_memory_core", "乘客記憶核心", core, (state) => {
      const act = state.objects.fcar_memory_core.activated;
      coreCrystal.material.color.setHex(act ? 0xffe082 : 0x62d6e8);
      coreCrystal.material.emissive.setHex(act ? 0xf5b849 : 0x2ca3c4);
      coreCrystal.material.emissiveIntensity = act ? 1.55 : 0.7;
    });

    // 4. 巨型時間機械（使用三層正交旋轉星環工廠）
    const machine = PropFactory.createTimeMachine();
    machine.position.set(1.2, 0, -0.2);
    const coreSun = machine.userData.coreSun;
    this.machineRings.push(...machine.userData.rings);
    attachHighlightRing(machine, 1.45);
    makeInteractable(machine, "fcar_time_machine", [2.4, 3.0, 2.4], [0, 1.5, 0]);
    this.registerInteractable("fcar_time_machine", "巨型時間機械", machine, (state) => {
      const rep = state.objects.fcar_time_machine.repaired;
      machine.userData.repaired = rep;
      coreSun.material.emissiveIntensity = rep ? 1.7 : 0.5;
      if (this.dawnPortal) {
        this.dawnPortal.material.emissiveIntensity = rep ? 1.45 : 0.35;
      }
    });

    // 5. 終點站控制裝置（大門前操控台）
    const consoleGroup = new THREE.Group();
    consoleGroup.position.set(4.8, 0, 0.9);
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.05, 0.8), brassMat);
    body.position.y = 0.525;
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xf7cf74, emissive: 0xd4a84b, emissiveIntensity: 0.8 })
    );
    orb.position.y = 1.25;
    consoleGroup.add(body, orb);
    attachHighlightRing(consoleGroup, 0.85);
    makeInteractable(consoleGroup, "fcar_terminal_console", [1.3, 1.6, 1.1], [0, 0.8, 0]);
    this.registerInteractable("fcar_terminal_console", "終點站控制裝置", consoleGroup, (state) => {
      const chosen = state.objects.fcar_terminal_console.endingChosen;
      orb.material.emissiveIntensity = chosen ? 1.8 : state.objects.fcar_time_machine.repaired ? 1.2 : 0.45;
    });

    // 6. 返回第六節車廂門（左側牆）
    const backDoor = PropFactory.createDoorway(false);
    backDoor.position.set(-7.0, 0, 0);
    backDoor.rotation.y = Math.PI / 2;
    attachHighlightRing(backDoor, 1.0);
    makeInteractable(backDoor, "fcar_door_to_impossible", [1.5, 2.5, 1.1], [0, 1.2, 0]);
    this.registerInteractable("fcar_door_to_impossible", "返回第六節車廂的門", backDoor);
  }

  _buildMemoryShards() {
    const count = 80;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const ang = (i / count) * Math.PI * 2;
      const rad = 2.6 + Math.random() * 3.2;
      pos[i * 3] = Math.cos(ang) * rad;
      pos[i * 3 + 1] = 0.6 + Math.random() * 2.5;
      pos[i * 3 + 2] = Math.sin(ang) * rad * 0.65;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffdf8c,
      size: 0.16,
      transparent: true,
      opacity: 0.72
    });
    this.memoryParticles = new THREE.Points(geo, mat);
    this.root.add(this.memoryParticles);
  }

  update(dt) {
    const machine = this.interactables.get("fcar_time_machine")?.group;
    const speed = machine?.userData?.repaired ? 1.45 : 0.25;
    if (this.machineRings[0]) this.machineRings[0].rotation.y += dt * speed;
    if (this.machineRings[1]) this.machineRings[1].rotation.x += dt * speed * 1.3;
    if (this.machineRings[2]) this.machineRings[2].rotation.z += dt * speed * 1.6;
    if (this.memoryParticles) {
      this.memoryParticles.rotation.y += dt * 0.12;
    }
  }
}
