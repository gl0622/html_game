/**
 * 場景 6：第五節車廂－被遺忘的記憶車廂（Isometric 3D Cutaway Diorama）
 * 發光時間裂縫地板、記憶光塵壁紙、漂浮照片、破鏡、留聲機、雙水晶基座與神秘男子
 */

import * as THREE from "three";
import { BaseScene } from "./BaseScene.js";
import { TextureFactory } from "../utils/TextureFactory.js";
import { CharacterFactory } from "../entities/CharacterFactory.js";
import { PropFactory, makeInteractable, attachHighlightRing } from "../entities/PropFactory.js";
import { ArchitectureFactory } from "../entities/ArchitectureFactory.js";

export class Scene06MemoryCar extends BaseScene {
  constructor() {
    super("scene_06_memory");
    this.floatingPhotosGroup = null;
    this.vinylDisk = null;
    this._buildShell();
    this._buildInteractables();
  }

  _buildShell() {
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(12.6, 0.36, 5.8),
      new THREE.MeshStandardMaterial({
        map: TextureFactory.getMemoryFloorTexture(),
        bumpMap: TextureFactory.getWoodBumpTexture(),
        bumpScale: 0.04,
        roughness: 0.55
      })
    );
    floor.position.set(0, -0.18, 0);
    floor.receiveShadow = true;
    this.root.add(floor);

    const woodMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.getWoodTexture("dark"),
      roughness: 0.65
    });
    const memWallMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.getMemoryWallTexture(),
      roughness: 0.68
    });
    const brassMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.getBrassTexture(),
      metalness: 0.72,
      roughness: 0.28
    });

    // L 型三段式遠牆
    const backLower = new THREE.Mesh(new THREE.BoxGeometry(12.6, 1.1, 0.25), woodMat);
    backLower.position.set(0, 0.55, -2.8);
    const backUpper = new THREE.Mesh(new THREE.BoxGeometry(12.6, 2.35, 0.25), memWallMat);
    backUpper.position.set(0, 2.275, -2.8);
    const backWaist = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.08, 0.3), brassMat);
    backWaist.position.set(0, 1.1, -2.76);
    this.root.add(backLower, backUpper, backWaist);

    const leftLower = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.1, 5.8), woodMat);
    leftLower.position.set(-6.2, 0.55, 0);
    const leftUpper = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.35, 5.8), memWallMat);
    leftUpper.position.set(-6.2, 2.275, 0);
    this.root.add(leftLower, leftUpper);

    const rightCut = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.58, 5.8), woodMat);
    rightCut.position.set(6.2, 0.29, 0);
    const rightBrass = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 5.8), brassMat);
    rightBrass.position.set(6.2, 0.6, 0);
    this.root.add(rightCut, rightBrass);

    // 基座收邊、三段式線板、壁柱橫肋與地板立體發光金青時間裂縫
    ArchitectureFactory.addDioramaBaseTrim(this.root, 12.6, 5.8, woodMat, brassMat);
    ArchitectureFactory.addWallMoldings(this.root, {
      width: 12.6,
      depth: 5.8,
      wallZ: -2.8,
      leftX: -6.2,
      height: 3.45,
      waistY: 1.1,
      woodMat,
      brassMat
    });
    ArchitectureFactory.addWallPilastersAndRibs(
      this.root,
      [-5.2, -2.0, 2.0, 5.2],
      -2.8,
      3.45,
      woodMat,
      brassMat
    );
    ArchitectureFactory.addGlowingFloorRifts(this.root);

    // 牆面通往不同記憶的裝飾門框與暖金青照明
    [-4.0, 0, 4.0].forEach((mx) => {
      const mFrame = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.85, 0.12), brassMat);
      mFrame.position.set(mx, 2.0, -2.64);
      const mDoor = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.68, 0.08), woodMat);
      mDoor.position.set(mx, 1.98, -2.6);
      this.root.add(mFrame, mDoor);

      const light = new THREE.PointLight(0x9be7e0, 1.4, 8.5);
      light.position.set(mx, 2.7, -1.2);
      this.root.add(light);
    });

    const warmCenter = new THREE.PointLight(0xffd78c, 1.9, 11);
    warmCenter.position.set(0, 3.2, 1.0);
    this.root.add(warmCenter);

    const player = CharacterFactory.createPlayer();
    player.position.set(-4.3, 0, 1.3);
    player.rotation.y = Math.PI * 0.4;
    this.root.add(player);
  }

  _buildInteractables() {
    const brassMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.getBrassTexture(),
      metalness: 0.72,
      roughness: 0.3
    });

    // 1. 神秘男子 NPC
    const man = CharacterFactory.createMysteryMan();
    man.position.set(3.5, 0, 1.35);
    man.rotation.y = -Math.PI * 0.55;
    attachHighlightRing(man, 0.85);
    makeInteractable(man, "mcar_mystery_man", [1.2, 2.0, 1.2], [0, 0.95, 0]);
    this.registerInteractable("mcar_mystery_man", "神秘男子", man, (state, g) => {
      CharacterFactory.applyMemoryVisual(g, Boolean(state.objects.mcar_mystery_man.memoryRestored));
    });

    // 2. 乘客的童年木馬玩具（立體弧形搖座＋馬身＋馬頭）
    const toy = new THREE.Group();
    toy.position.set(-3.2, 0, 1.5);
    const horseMat = new THREE.MeshStandardMaterial({ color: 0xc9935f, roughness: 0.62 });
    const rocker = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.07, 0.14), horseMat);
    rocker.position.y = 0.06;
    const horseBody = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.24, 0.22), horseMat);
    horseBody.position.y = 0.35;
    const horseHead = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.18), horseMat);
    horseHead.position.set(0.24, 0.52, 0);
    horseHead.rotation.z = -0.35;
    const saddle = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.08, 0.24),
      new THREE.MeshStandardMaterial({ color: 0x8f2234 })
    );
    saddle.position.y = 0.48;
    const blueCrystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.14),
      new THREE.MeshStandardMaterial({ color: 0x58c4ff, emissive: 0x2a94d6, emissiveIntensity: 1.2 })
    );
    blueCrystal.position.set(0.35, 0.3, 0.24);
    toy.add(rocker, horseBody, horseHead, saddle, blueCrystal);
    attachHighlightRing(toy, 0.75);
    makeInteractable(toy, "mcar_childhood_toy", [1.0, 0.95, 0.9], [0, 0.45, 0]);
    this.registerInteractable("mcar_childhood_toy", "乘客的童年木馬玩具", toy, (state) => {
      blueCrystal.visible = !state.objects.mcar_childhood_toy.blueCrystalCollected;
    });

    // 3. 漂浮的記憶照片（牆壁前）
    const photos = new THREE.Group();
    photos.position.set(-2.0, 1.8, -2.0);
    [-0.55, 0, 0.55].forEach((px, idx) => {
      const card = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.52, 0.05),
        new THREE.MeshStandardMaterial({
          color: 0xf4e4c4,
          emissive: 0x6b5222,
          emissiveIntensity: 0.35
        })
      );
      card.position.set(px, (idx - 1) * 0.14, 0);
      photos.add(card);
    });
    this.floatingPhotosGroup = photos;
    attachHighlightRing(photos, 0.95).position.y = -1.76;
    makeInteractable(photos, "mcar_floating_photos", [1.7, 1.2, 0.8], [0, 0, 0]);
    this.registerInteractable("mcar_floating_photos", "漂浮的記憶照片", photos, (state) => {
      const solved = state.objects.mcar_floating_photos.solved;
      photos.children.forEach((c, idx) => {
        if (c.userData?.isHighlightRing || c.userData?.isHitbox) return;
        c.position.y = solved ? 0 : (idx - 1) * 0.14;
      });
    });

    // 4. 破碎的銀框鏡子
    const mirror = new THREE.Group();
    mirror.position.set(2.0, 1.55, -2.45);
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 1.55, 0.12),
      new THREE.MeshStandardMaterial({ color: 0xc5d0db, metalness: 0.75, roughness: 0.25 })
    );
    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(0.86, 1.32),
      new THREE.MeshStandardMaterial({
        color: 0x7cb8d4,
        emissive: 0x25536b,
        emissiveIntensity: 0.7
      })
    );
    glass.position.z = 0.07;
    mirror.add(frame, glass);
    attachHighlightRing(mirror, 0.85).position.y = -1.51;
    makeInteractable(mirror, "mcar_broken_mirror", [1.3, 1.7, 0.8], [0, 0, 0.1]);
    this.registerInteractable("mcar_broken_mirror", "破碎的銀框鏡子", mirror, (state) => {
      const rep = state.objects.mcar_broken_mirror.repaired;
      glass.material.emissive.setHex(rep ? 0x62d6c4 : 0x25536b);
      glass.material.emissiveIntensity = rep ? 1.05 : 0.65;
    });

    // 5. 古老留聲機（使用八角木箱＋花瓣銅喇叭工廠）
    const gram = PropFactory.createGramophone();
    gram.position.set(-2.2, 0, -0.2);
    const horn = gram.userData.horn;
    this.vinylDisk = gram.userData.vinylDisk;
    attachHighlightRing(gram, 0.75);
    makeInteractable(gram, "mcar_gramophone", [1.0, 1.35, 1.0], [0, 0.65, 0]);
    this.registerInteractable("mcar_gramophone", "古老留聲機", gram, (state) => {
      const played = state.objects.mcar_gramophone.played;
      horn.material.emissive.setHex(played ? 0xd4a84b : 0x000000);
      horn.material.emissiveIntensity = played ? 0.55 : 0;
    });

    // 6. 中央記憶水晶基座
    const pedestal = new THREE.Group();
    pedestal.position.set(0.3, 0, 0.1);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.48, 0.95, 12), brassMat);
    col.position.y = 0.475;
    const orbL = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.16),
      new THREE.MeshStandardMaterial({ color: 0x58c4ff, emissive: 0x2a94d6, emissiveIntensity: 1.3 })
    );
    orbL.position.set(-0.2, 1.12, 0);
    const orbR = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.16),
      new THREE.MeshStandardMaterial({ color: 0xffd266, emissive: 0xd49b2a, emissiveIntensity: 1.3 })
    );
    orbR.position.set(0.2, 1.12, 0);
    pedestal.add(col, orbL, orbR);
    attachHighlightRing(pedestal, 0.85);
    makeInteractable(pedestal, "mcar_crystal_pedestal", [1.15, 1.45, 1.15], [0, 0.7, 0]);
    this.registerInteractable("mcar_crystal_pedestal", "記憶水晶基座", pedestal, (state) => {
      const p = state.objects.mcar_crystal_pedestal;
      orbL.visible = p.bluePlaced;
      orbR.visible = p.goldPlaced;
    });

    // 7. 往第六節車廂的門（右側）
    const nextDoor = PropFactory.createDoorway(true);
    nextDoor.position.set(5.98, 0, 0);
    nextDoor.rotation.y = -Math.PI / 2;
    attachHighlightRing(nextDoor, 1.0);
    makeInteractable(nextDoor, "mcar_door_to_impossible", [1.5, 2.5, 1.1], [0, 1.2, 0]);
    this.registerInteractable("mcar_door_to_impossible", "往第六節車廂的門", nextDoor, (state, g) => {
      const opened = state.objects.mcar_door_to_impossible.opened;
      g.userData.leafPivot.rotation.y = opened ? -1.15 : 0;
      g.userData.statusOrb.material.color.setHex(opened ? 0x62d68d : 0xb52b3b);
      g.userData.statusOrb.material.emissive.setHex(opened ? 0x3ba866 : 0x8f1a28);
    });

    // 8. 返回控制室門（左側）
    const backDoor = PropFactory.createDoorway(false);
    backDoor.position.set(-5.98, 0, 0);
    backDoor.rotation.y = Math.PI / 2;
    attachHighlightRing(backDoor, 1.0);
    makeInteractable(backDoor, "mcar_door_to_control", [1.5, 2.5, 1.1], [0, 1.2, 0]);
    this.registerInteractable("mcar_door_to_control", "返回第四節控制室的門", backDoor);
  }

  update(dt, elapsed) {
    if (this.vinylDisk) {
      this.vinylDisk.rotation.y += dt * 1.4;
    }
    const man = this.interactables.get("mcar_mystery_man")?.group;
    CharacterFactory.animateIdle(man, elapsed, 0.8);
  }
}
