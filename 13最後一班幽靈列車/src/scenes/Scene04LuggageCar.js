/**
 * 場景 4：第三節車廂－遺失的行李室（Isometric 3D Cutaway Diorama）
 * L 型開放剖面、倉儲貨架、破損地板、編號皮箱群、八音盒與暖黃懸吊燈泡
 */

import * as THREE from "three";
import { BaseScene } from "./BaseScene.js";
import { TextureFactory } from "../utils/TextureFactory.js";
import { CharacterFactory } from "../entities/CharacterFactory.js";
import { PropFactory, makeInteractable, attachHighlightRing } from "../entities/PropFactory.js";
import { ArchitectureFactory } from "../entities/ArchitectureFactory.js";

export class Scene04LuggageCar extends BaseScene {
  constructor() {
    super("scene_04_luggage");
    this.musicBoxCylinder = null;
    this._buildShell();
    this._buildInteractables();
  }

  _buildShell() {
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(12.6, 0.36, 5.8),
      new THREE.MeshStandardMaterial({
        map: TextureFactory.getCargoFloorTexture(),
        bumpMap: TextureFactory.getWoodBumpTexture(),
        bumpScale: 0.045,
        roughness: 0.65
      })
    );
    floor.position.set(0, -0.18, 0);
    floor.receiveShadow = true;
    this.root.add(floor);

    const woodMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.getWoodTexture("dark"),
      roughness: 0.68
    });
    const cargoWallMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.getCargoWallTexture(),
      roughness: 0.72
    });
    const brassMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.getBrassTexture(),
      metalness: 0.7,
      roughness: 0.3
    });

    // L 型遠側三段式牆面（-Z 與 -X 高牆，+X 剖面矮牆）
    const backLower = new THREE.Mesh(new THREE.BoxGeometry(12.6, 1.1, 0.25), woodMat);
    backLower.position.set(0, 0.55, -2.8);
    const backUpper = new THREE.Mesh(new THREE.BoxGeometry(12.6, 2.3, 0.25), cargoWallMat);
    backUpper.position.set(0, 2.25, -2.8);
    const backWaist = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.08, 0.3), brassMat);
    backWaist.position.set(0, 1.1, -2.76);
    const backCrown = new THREE.Mesh(new THREE.BoxGeometry(12.7, 0.16, 0.34), woodMat);
    backCrown.position.set(0, 3.4, -2.76);
    this.root.add(backLower, backUpper, backWaist, backCrown);

    const leftLower = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.1, 5.8), woodMat);
    leftLower.position.set(-6.2, 0.55, 0);
    const leftUpper = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.3, 5.8), cargoWallMat);
    leftUpper.position.set(-6.2, 2.25, 0);
    const leftWaist = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 5.8), brassMat);
    leftWaist.position.set(-6.16, 1.1, 0);
    this.root.add(leftLower, leftUpper, leftWaist);

    const rightCut = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.58, 5.8), woodMat);
    rightCut.position.set(6.2, 0.29, 0);
    const rightBrass = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 5.8), brassMat);
    rightBrass.position.set(6.2, 0.6, 0);
    this.root.add(rightCut, rightBrass);

    // 倉儲木架與堆疊貨箱裝飾
    const rack = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, 0.8), woodMat);
    rack.position.set(-3.4, 1.1, -2.2);
    rack.castShadow = true;
    const crate1 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 0.9), woodMat);
    crate1.position.set(3.8, 0.45, -1.9);
    crate1.castShadow = true;
    this.root.add(rack, crate1);

    // 補齊基座收邊、牆壁三段線板、立體壁柱與地板金屬貨運滑軌
    ArchitectureFactory.addDioramaBaseTrim(this.root, 12.6, 5.8, woodMat, brassMat);
    ArchitectureFactory.addWallMoldings(this.root, {
      width: 12.6,
      depth: 5.8,
      wallZ: -2.8,
      leftX: -6.2,
      height: 3.4,
      waistY: 1.1,
      woodMat,
      brassMat
    });
    ArchitectureFactory.addWallPilastersAndRibs(
      this.root,
      [-4.6, -1.6, 1.6, 4.6],
      -2.8,
      3.4,
      woodMat,
      brassMat
    );
    [-0.55, 0.55].forEach((rz) => {
      const skid = new THREE.Mesh(new THREE.BoxGeometry(11.2, 0.03, 0.08), brassMat);
      skid.position.set(0, 0.015, rz);
      this.root.add(skid);
    });

    // 3 盞復古工業懸吊燈具（電線＋搪瓷燈罩＋暖黃燈泡）
    [-3.2, 0, 3.2].forEach((lx) => {
      ArchitectureFactory.addHangingIndustrialLamp(this.root, lx, 2.85, -0.4, brassMat);
    });

    // 玩家立體角色
    const player = CharacterFactory.createPlayer();
    player.position.set(-4.3, 0, 1.4);
    player.rotation.y = Math.PI * 0.4;
    this.root.add(player);
  }

  _buildInteractables() {
    const brassMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.getBrassTexture(),
      metalness: 0.72,
      roughness: 0.3
    });

    // 1. 褪色貨物清單（貨架前方木箱上）
    const manifest = new THREE.Group();
    manifest.position.set(-3.4, 0, 0.4);
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.65, 0.75),
      new THREE.MeshStandardMaterial({ map: TextureFactory.getWoodTexture("dark") })
    );
    box.position.y = 0.325;
    const sheet = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.03, 0.36),
      new THREE.MeshStandardMaterial({ color: 0xf5ebd1 })
    );
    sheet.position.set(0, 0.67, 0);
    manifest.add(box, sheet);
    attachHighlightRing(manifest, 0.75);
    makeInteractable(manifest, "lcar_cargo_manifest", [1.0, 0.9, 0.9], [0, 0.45, 0]);
    this.registerInteractable("lcar_cargo_manifest", "褪色貨物清單", manifest, (state) => {
      sheet.material.emissive.setHex(state.objects.lcar_cargo_manifest.read ? 0x3b2c12 : 0x000000);
      sheet.material.emissiveIntensity = state.objects.lcar_cargo_manifest.read ? 0.3 : 0;
    });

    // 2. 貨架黃銅鑰匙串
    const keyring = new THREE.Group();
    keyring.position.set(-2.3, 1.35, -1.75);
    const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.2, 8), brassMat);
    peg.rotation.x = Math.PI / 2;
    const ringMesh = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.035, 8, 16), brassMat);
    ringMesh.position.set(0, -0.15, 0.08);
    keyring.add(peg, ringMesh);
    attachHighlightRing(keyring, 0.6).position.y = -1.31;
    makeInteractable(keyring, "lcar_keyring", [0.8, 0.9, 0.8], [0, -0.1, 0]);
    this.registerInteractable("lcar_keyring", "貨架黃銅鑰匙串", keyring, (state) => {
      ringMesh.visible = !state.objects.lcar_keyring.collected;
    });

    // 3. 編號行李箱群（A-03 / B-07 / C-12）
    const trunks = new THREE.Group();
    trunks.position.set(0.1, 0, -1.4);
    const trunkA = PropFactory.createSuitcase(0x4c372a);
    trunkA.position.set(-1.1, 0, 0);
    trunkA.scale.setScalar(0.82);
    const trunkB = PropFactory.createSuitcase(0x7c4526);
    trunkB.position.set(0, 0, 0.15);
    const trunkC = PropFactory.createSuitcase(0x36434d);
    trunkC.position.set(1.1, 0, 0);
    trunkC.scale.setScalar(0.84);
    trunks.add(trunkA, trunkB, trunkC);
    attachHighlightRing(trunks, 1.45);
    makeInteractable(trunks, "lcar_tagged_trunks", [2.8, 1.1, 1.3], [0, 0.5, 0]);
    this.registerInteractable("lcar_tagged_trunks", "編號行李箱群", trunks, (state) => {
      const obj = state.objects.lcar_tagged_trunks;
      trunkB.userData.lidPivot.rotation.x = obj.unlocked ? -1.15 : 0;
      trunkB.userData.glowLoot.visible = obj.unlocked && !obj.emptied;
    });

    // 4. 破損地板下的地圖殘片
    const tornMap = new THREE.Group();
    tornMap.position.set(0.2, 0.02, 1.6);
    const plank = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.06, 0.65),
      new THREE.MeshStandardMaterial({ color: 0x3b2416 })
    );
    const mapPaper = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.03, 0.35),
      new THREE.MeshStandardMaterial({ color: 0xf4e3b8, emissive: 0x453214, emissiveIntensity: 0.25 })
    );
    mapPaper.position.y = 0.05;
    tornMap.add(plank, mapPaper);
    attachHighlightRing(tornMap, 0.7);
    makeInteractable(tornMap, "lcar_torn_map", [1.0, 0.7, 0.9], [0, 0.25, 0]);
    this.registerInteractable("lcar_torn_map", "破損地板下的地圖殘片", tornMap, (state) => {
      mapPaper.visible = !state.objects.lcar_torn_map.mapACollected;
    });

    // 5. 神秘八音盒（使用雕花八音盒工廠）
    const musicBox = PropFactory.createMusicBox();
    musicBox.position.set(3.4, 0, 0.9);
    const cyl = musicBox.userData.cylinder;
    this.musicBoxCylinder = cyl;
    attachHighlightRing(musicBox, 0.85);
    makeInteractable(musicBox, "lcar_music_box", [1.2, 1.35, 1.1], [0, 0.65, 0]);
    this.registerInteractable("lcar_music_box", "神秘八音盒", musicBox, (state) => {
      const mb = state.objects.lcar_music_box;
      cyl.visible = mb.cylinderInserted;
      cyl.material.emissiveIntensity = mb.solved ? 1.4 : 0.45;
    });

    // 6. 往第四節控制室的門（右側牆）
    const controlDoor = PropFactory.createDoorway(true);
    controlDoor.position.set(5.98, 0, 0);
    controlDoor.rotation.y = -Math.PI / 2;
    attachHighlightRing(controlDoor, 1.0);
    makeInteractable(controlDoor, "lcar_door_to_control", [1.5, 2.5, 1.1], [0, 1.2, 0]);
    this.registerInteractable("lcar_door_to_control", "往第四節控制室的門", controlDoor, (state, g) => {
      const opened = state.objects.lcar_door_to_control.opened;
      g.userData.leafPivot.rotation.y = opened ? -1.15 : 0;
      g.userData.statusOrb.material.color.setHex(opened ? 0x62d68d : 0xb52b3b);
      g.userData.statusOrb.material.emissive.setHex(opened ? 0x3ba866 : 0x8f1a28);
    });

    // 7. 返回第二節餐車門（左側牆）
    const backDoor = PropFactory.createDoorway(false);
    backDoor.position.set(-5.98, 0, 0);
    backDoor.rotation.y = Math.PI / 2;
    attachHighlightRing(backDoor, 1.0);
    makeInteractable(backDoor, "lcar_door_to_dining", [1.5, 2.5, 1.1], [0, 1.2, 0]);
    this.registerInteractable("lcar_door_to_dining", "返回第二節餐車的門", backDoor);
  }

  update(dt) {
    if (this.musicBoxCylinder && this.musicBoxCylinder.visible) {
      this.musicBoxCylinder.rotation.x += dt * 1.8;
    }
  }
}
