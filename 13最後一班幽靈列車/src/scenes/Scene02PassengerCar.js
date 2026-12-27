/**
 * 場景 2：第一節車廂－空蕩的乘客車廂（Isometric 3D Cutaway Diorama）
 * 升級明亮胡桃木拼接地板、金邊酒紅地毯、三段式護牆板＋墨綠金紋壁紙與剖面矮牆
 */

import * as THREE from "three";
import { BaseScene } from "./BaseScene.js";
import { TextureFactory } from "../utils/TextureFactory.js";
import { CharacterFactory } from "../entities/CharacterFactory.js";
import { PropFactory, makeInteractable, attachHighlightRing } from "../entities/PropFactory.js";
import { ArchitectureFactory } from "../entities/ArchitectureFactory.js";

export class Scene02PassengerCar extends BaseScene {
  constructor() {
    super("scene_02_passenger");
    this.fogPoints = null;
    this.curtains = [];
    this._buildCarriageShell();
    this._buildInteractables();
    this._buildOutsideFog();
  }

  _buildCarriageShell() {
    // 1. 提亮暖胡桃木拼接地板（附凹凸貼圖）
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(12.6, 0.36, 5.8),
      new THREE.MeshStandardMaterial({
        map: TextureFactory.getWoodTexture("floor"),
        bumpMap: TextureFactory.getWoodBumpTexture(),
        bumpScale: 0.04,
        roughness: 0.58
      })
    );
    floor.position.set(0, -0.18, 0);
    floor.receiveShadow = true;
    this.root.add(floor);

    // 華麗酒紅金邊走道地毯＋兩側黃銅壓條
    const carpet = new THREE.Mesh(
      new THREE.BoxGeometry(11.6, 0.035, 1.75),
      new THREE.MeshStandardMaterial({
        map: TextureFactory.getCarpetTexture("royal"),
        roughness: 0.82
      })
    );
    carpet.position.set(0, 0.018, 0);
    carpet.receiveShadow = true;
    this.root.add(carpet);

    const brassMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.getBrassTexture(),
      metalness: 0.7,
      roughness: 0.3
    });
    [-0.9, 0.9].forEach((cz) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.04, 0.06), brassMat);
      strip.position.set(0, 0.02, cz);
      this.root.add(strip);
    });

    // 2. 牆壁材質：下半部胡桃木護牆板＋上半部明亮墨綠金紋壁紙
    const woodWallMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.getWoodTexture("dark"),
      roughness: 0.65
    });
    const emeraldWallpaperMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.getWallpaperTexture("emerald"),
      roughness: 0.72
    });

    // 後牆（-Z 遠側完整高牆）
    const backLower = new THREE.Mesh(new THREE.BoxGeometry(12.6, 1.15, 0.25), woodWallMat);
    backLower.position.set(0, 0.575, -2.8);
    backLower.receiveShadow = true;
    const backUpper = new THREE.Mesh(new THREE.BoxGeometry(12.6, 2.35, 0.25), emeraldWallpaperMat);
    backUpper.position.set(0, 2.325, -2.8);
    backUpper.receiveShadow = true;
    const backBaseboard = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.18, 0.32), woodWallMat);
    backBaseboard.position.set(0, 0.09, -2.76);
    const backWaistBrass = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.09, 0.32), brassMat);
    backWaistBrass.position.set(0, 1.15, -2.76);
    const backCrown = new THREE.Mesh(new THREE.BoxGeometry(12.7, 0.18, 0.36), woodWallMat);
    backCrown.position.set(0, 3.45, -2.75);
    this.root.add(backLower, backUpper, backBaseboard, backWaistBrass, backCrown);

    // 左牆（-X 遠側完整高牆）
    const leftLower = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.15, 5.8), woodWallMat);
    leftLower.position.set(-6.2, 0.575, 0);
    const leftUpper = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.35, 5.8), emeraldWallpaperMat);
    leftUpper.position.set(-6.2, 2.325, 0);
    const leftWaistBrass = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 5.8), brassMat);
    leftWaistBrass.position.set(-6.16, 1.15, 0);
    const leftCrown = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 5.85), woodWallMat);
    leftCrown.position.set(-6.15, 3.45, 0);
    this.root.add(leftLower, leftUpper, leftWaistBrass, leftCrown);

    // 右側剖面矮牆（+X 近側只留 0.58 高矮牆與黃銅扶手，開闊不遮視線）
    const rightCutWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.58, 5.8), woodWallMat);
    rightCutWall.position.set(6.2, 0.29, 0);
    const rightCutBrass = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 5.8), brassMat);
    rightCutBrass.position.set(6.2, 0.6, 0);
    this.root.add(rightCutWall, rightCutBrass);

    // 3. 車窗立體框、窗簾、黃銅壁燈與紅絨布座椅
    const velvetMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.getCrimsonVelvetTexture(),
      roughness: 0.78
    });

    [-3.6, -1.2, 1.2, 3.6].forEach((xPos, idx) => {
      // 護牆板凸起方格裝飾柱
      const wainscotPanel = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.72, 0.06), woodWallMat);
      wainscotPanel.position.set(xPos, 0.62, -2.65);
      this.root.add(wainscotPanel);

      // 立體木窗框＋發光夜幕玻璃＋窗台板
      const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.64, 1.32, 0.1), brassMat);
      winFrame.position.set(xPos, 1.92, -2.66);
      const win = new THREE.Mesh(
        new THREE.PlaneGeometry(1.42, 1.12),
        new THREE.MeshStandardMaterial({
          color: 0x112540,
          emissive: 0x1c3a5e,
          emissiveIntensity: 0.85
        })
      );
      win.position.set(xPos, 1.92, -2.6);
      const sill = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.08, 0.2), woodWallMat);
      sill.position.set(xPos, 1.24, -2.62);
      this.root.add(winFrame, win, sill);

      // 左右成對搖晃窗簾
      const curtainL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.28, 0.14), velvetMat);
      curtainL.position.set(xPos - 0.68, 1.92, -2.54);
      const curtainR = curtainL.clone();
      curtainR.position.x = xPos + 0.68;
      this.curtains.push(curtainL, curtainR);
      this.root.add(curtainL, curtainR);

      // 黃銅壁燈與柔和暖光（均勻照亮牆面與木地板）
      if (idx < 3) {
        const sconceBase = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, 0.1), brassMat);
        sconceBase.position.set(xPos + 1.2, 2.22, -2.64);
        const sconce = new THREE.Mesh(
          new THREE.SphereGeometry(0.14, 10, 10),
          new THREE.MeshStandardMaterial({
            color: 0xffdf8e,
            emissive: 0xf5b849,
            emissiveIntensity: 1.4
          })
        );
        sconce.position.set(xPos + 1.2, 2.34, -2.54);
        const light = new THREE.PointLight(0xffd78c, 2.0, 8.5);
        light.position.set(xPos + 1.2, 2.45, -1.6);
        this.root.add(sconceBase, sconce, light);
      }

      // 雙向紅色絨布座椅
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.45, 1.1), velvetMat);
      seat.position.set(xPos, 0.25, -1.75);
      seat.castShadow = true;
      const backrest = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.8, 0.2), velvetMat);
      backrest.position.set(xPos, 0.78, -2.2);
      this.root.add(seat, backrest);

      const frontSeat = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.4, 1.0), velvetMat);
      frontSeat.position.set(xPos, 0.22, 1.85);
      this.root.add(frontSeat);
    });

    // 老式黃銅行李架＋架上裝飾皮箱＋微縮基座包邊與立體壁柱天花橫肋
    ArchitectureFactory.addDioramaBaseTrim(this.root, 12.6, 5.8, woodWallMat, brassMat);
    ArchitectureFactory.addWallPilastersAndRibs(
      this.root,
      [-4.8, -2.4, 0, 2.4, 4.8],
      -2.8,
      3.48,
      woodWallMat,
      brassMat
    );
    const rack = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.08, 0.65), brassMat);
    rack.position.set(0, 2.82, -2.35);
    const decoCase1 = PropFactory.createSuitcase(0x4b2a1b);
    decoCase1.scale.setScalar(0.62);
    decoCase1.position.set(-2.4, 2.86, -2.35);
    const decoCase2 = PropFactory.createSuitcase(0x633c26);
    decoCase2.scale.setScalar(0.55);
    decoCase2.position.set(1.3, 2.86, -2.35);
    this.root.add(rack, decoCase1, decoCase2);

    // 玩家人物
    const player = CharacterFactory.createPlayer();
    player.position.set(-4.3, 0, 0.1);
    player.rotation.y = Math.PI * 0.45;
    this.playerGroup = player;
    this.root.add(player);
  }

  _buildInteractables() {
    // 1. 乘客留下的信件（附暗紅蠟封印記）
    const letter = new THREE.Group();
    letter.position.set(-3.6, 0.5, -1.7);
    const paper = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.04, 0.34),
      new THREE.MeshStandardMaterial({ color: 0xf4e8c8, roughness: 0.65 })
    );
    const waxSeal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.02, 10),
      new THREE.MeshStandardMaterial({ color: 0x9c2030 })
    );
    waxSeal.position.set(0.08, 0.028, 0.05);
    letter.add(paper, waxSeal);
    attachHighlightRing(letter, 0.6).position.y = -0.46;
    makeInteractable(letter, "pcar_passenger_letter", [0.8, 0.6, 0.8], [0, 0.15, 0]);
    this.registerInteractable("pcar_passenger_letter", "乘客留下的信件", letter, (state) => {
      paper.material.emissive.setHex(state.objects.pcar_passenger_letter.read ? 0x3b2c12 : 0x000000);
      paper.material.emissiveIntensity = state.objects.pcar_passenger_letter.read ? 0.35 : 0;
    });

    // 2. 座位上的舊照片
    const photo = new THREE.Group();
    photo.position.set(-1.2, 0.5, -1.7);
    const photoCard = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.04, 0.36),
      new THREE.MeshStandardMaterial({ color: 0xe6d6bc, roughness: 0.6 })
    );
    photo.add(photoCard);
    attachHighlightRing(photo, 0.6).position.y = -0.46;
    makeInteractable(photo, "pcar_old_photo", [0.8, 0.6, 0.8], [0, 0.15, 0]);
    this.registerInteractable("pcar_old_photo", "座位上的舊照片", photo, (state) => {
      const obj = state.objects.pcar_old_photo;
      photoCard.visible = !obj.collected;
    });

    // 3. 破損行李箱（密碼鎖 314）
    const suitcase = PropFactory.createSuitcase(0x693b23);
    suitcase.position.set(-1.1, 0, 1.15);
    suitcase.rotation.y = 0.25;
    attachHighlightRing(suitcase, 0.85);
    makeInteractable(suitcase, "pcar_broken_suitcase", [1.2, 1.0, 1.0], [0, 0.45, 0]);
    this.registerInteractable("pcar_broken_suitcase", "破損行李箱", suitcase, (state, g) => {
      const obj = state.objects.pcar_broken_suitcase;
      g.userData.lidPivot.rotation.x = obj.unlocked ? -1.15 : 0;
      g.userData.glowLoot.visible = obj.unlocked && !obj.emptied;
    });

    // 4. 車廂壁鐘（雕花黃銅雙耳古董鐘）
    const wallClock = PropFactory.createVintageClock(0.56, "23:59", false);
    wallClock.position.set(2.4, 2.25, -2.58);
    const face = wallClock.userData.clockFace;
    attachHighlightRing(wallClock, 0.85).position.y = -2.21;
    makeInteractable(wallClock, "pcar_wall_clock", [1.3, 1.3, 0.8], [0, 0, 0.2]);
    this.registerInteractable("pcar_wall_clock", "車廂壁鐘", wallClock, (state) => {
      const wc = state.objects.pcar_wall_clock;
      const targetTex = TextureFactory.getClockFaceTexture(
        wc.repaired ? "07:15" : "23:59",
        Boolean(wc.repaired)
      );
      if (face.material.map !== targetTex) {
        face.material.map = targetTex;
        face.material.needsUpdate = true;
      }
      face.material.emissive.setHex(wc.repaired ? 0xf5c76b : 0x000000);
      face.material.emissiveIntensity = wc.repaired ? 0.58 : 0;
    });

    // 5. 抱著玩偶的小女孩幽靈
    const girl = CharacterFactory.createLittleGirl();
    girl.position.set(3.4, 0, 1.2);
    girl.rotation.y = -Math.PI * 0.4;
    attachHighlightRing(girl, 0.85);
    makeInteractable(girl, "pcar_girl_ghost", [1.2, 1.9, 1.2], [0, 0.9, 0]);
    this.registerInteractable("pcar_girl_ghost", "抱著玩偶的小女孩", girl, (state, g) => {
      CharacterFactory.applyMemoryVisual(g, Boolean(state.objects.pcar_girl_ghost.memoryRestored));
    });

    // 6. 往第二節餐車的門（右側牆）
    const diningDoor = PropFactory.createDoorway(true);
    diningDoor.position.set(5.98, 0, 0);
    diningDoor.rotation.y = -Math.PI / 2;
    attachHighlightRing(diningDoor, 1.0);
    makeInteractable(diningDoor, "pcar_door_to_dining", [1.5, 2.5, 1.1], [0, 1.2, 0]);
    this.registerInteractable("pcar_door_to_dining", "往第二節餐車的門", diningDoor, (state, g) => {
      const opened = state.objects.pcar_door_to_dining.opened;
      g.userData.leafPivot.rotation.y = opened ? -1.15 : 0;
      g.userData.statusOrb.material.color.setHex(opened ? 0x62d68d : 0xb52b3b);
      g.userData.statusOrb.material.emissive.setHex(opened ? 0x3ba866 : 0x8f1a28);
    });

    // 7. 返回月台門（左側牆）
    const backDoor = PropFactory.createDoorway(false);
    backDoor.position.set(-5.98, 0, 0);
    backDoor.rotation.y = Math.PI / 2;
    attachHighlightRing(backDoor, 1.0);
    makeInteractable(backDoor, "pcar_door_to_station", [1.5, 2.5, 1.1], [0, 1.2, 0]);
    this.registerInteractable("pcar_door_to_station", "返回午夜月台車門", backDoor);
  }

  _buildOutsideFog() {
    const count = 70;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      pos[i * 3] = (Math.random() - 0.5) * 14;
      pos[i * 3 + 1] = 0.8 + Math.random() * 2.2;
      pos[i * 3 + 2] = -3.6 - Math.random() * 1.4;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0x8fb5d6,
      size: 0.24,
      transparent: true,
      opacity: 0.28
    });
    this.fogPoints = new THREE.Points(geo, mat);
    this.root.add(this.fogPoints);
  }

  update(dt, elapsed) {
    if (this.fogPoints) {
      const pos = this.fogPoints.geometry.attributes.position;
      for (let i = 0; i < pos.count; i += 1) {
        let x = pos.getX(i) - dt * 2.4;
        if (x < -7) x = 7;
        pos.setX(i, x);
      }
      pos.needsUpdate = true;
    }
    this.curtains.forEach((c, idx) => {
      c.rotation.z = Math.sin(elapsed * 1.7 + idx) * 0.04;
    });
    const girl = this.interactables.get("pcar_girl_ghost")?.group;
    CharacterFactory.animateIdle(girl, elapsed, 0.6);
    CharacterFactory.animateIdle(this.playerGroup, elapsed, 2.1);
  }
}
