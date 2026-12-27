/**
 * 場景 3：第二節車廂－幽靈乘客餐車（Isometric 3D Cutaway Diorama）
 * 升級復古雙色棋盤拼花地板、金邊酒紅地毯、三段式護牆板＋酒紅金紋大馬士革壁紙與壁畫細節
 */

import * as THREE from "three";
import { BaseScene } from "./BaseScene.js";
import { TextureFactory } from "../utils/TextureFactory.js";
import { CharacterFactory } from "../entities/CharacterFactory.js";
import { PropFactory, makeInteractable, attachHighlightRing } from "../entities/PropFactory.js";
import { ArchitectureFactory } from "../entities/ArchitectureFactory.js";

export class Scene03DiningCar extends BaseScene {
  constructor() {
    super("scene_03_dining");
    this.bellRingWave = 0;
    this._buildDiningShell();
    this._buildInteractables();
  }

  _buildDiningShell() {
    // 1. 復古高級餐車雙色棋盤拼花地板（附拼磚凹凸貼圖）
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(13.2, 0.36, 6.2),
      new THREE.MeshStandardMaterial({
        map: TextureFactory.getWoodTexture("checker_floor"),
        bumpMap: TextureFactory.getTileBumpTexture(),
        bumpScale: 0.04,
        roughness: 0.46
      })
    );
    floor.position.set(0, -0.18, 0);
    floor.receiveShadow = true;
    this.root.add(floor);

    const brassMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.getBrassTexture(),
      metalness: 0.72,
      roughness: 0.3
    });

    // 華麗酒紅金邊寬地毯
    const carpet = new THREE.Mesh(
      new THREE.BoxGeometry(12.0, 0.035, 2.8),
      new THREE.MeshStandardMaterial({
        map: TextureFactory.getCarpetTexture("dining"),
        roughness: 0.8
      })
    );
    carpet.position.set(0, 0.018, 0);
    carpet.receiveShadow = true;
    this.root.add(carpet);

    [-1.42, 1.42].forEach((cz) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(12.0, 0.04, 0.06), brassMat);
      strip.position.set(0, 0.02, cz);
      this.root.add(strip);
    });

    // 2. 三段式餐車牆壁：胡桃木護牆板＋黃銅腰線＋酒紅金紋大馬士革壁紙
    const woodWallMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.getWoodTexture("dark"),
      roughness: 0.62
    });
    const crimsonWallpaperMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.getWallpaperTexture("crimson"),
      roughness: 0.7
    });

    // 後牆（-Z 遠側）
    const backLower = new THREE.Mesh(new THREE.BoxGeometry(13.2, 1.15, 0.25), woodWallMat);
    backLower.position.set(0, 0.575, -3.0);
    backLower.receiveShadow = true;
    const backUpper = new THREE.Mesh(new THREE.BoxGeometry(13.2, 2.4, 0.25), crimsonWallpaperMat);
    backUpper.position.set(0, 2.35, -3.0);
    backUpper.receiveShadow = true;
    const backBaseboard = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.18, 0.32), woodWallMat);
    backBaseboard.position.set(0, 0.09, -2.96);
    const backWaistBrass = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.09, 0.32), brassMat);
    backWaistBrass.position.set(0, 1.15, -2.96);
    const backCrown = new THREE.Mesh(new THREE.BoxGeometry(13.3, 0.2, 0.36), brassMat);
    backCrown.position.set(0, 3.52, -2.95);
    this.root.add(backLower, backUpper, backBaseboard, backWaistBrass, backCrown);

    // 左牆（-X 遠側）
    const leftLower = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.15, 6.2), woodWallMat);
    leftLower.position.set(-6.5, 0.575, 0);
    const leftUpper = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.4, 6.2), crimsonWallpaperMat);
    leftUpper.position.set(-6.5, 2.35, 0);
    const leftWaistBrass = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 6.2), brassMat);
    leftWaistBrass.position.set(-6.46, 1.15, 0);
    const leftCrown = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.2, 6.25), brassMat);
    leftCrown.position.set(-6.45, 3.52, 0);
    this.root.add(leftLower, leftUpper, leftWaistBrass, leftCrown);

    // 右側剖面矮牆（+X 近側開闊視野）
    const rightCutWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.58, 6.2), woodWallMat);
    rightCutWall.position.set(6.5, 0.29, 0);
    const rightCutBrass = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 6.2), brassMat);
    rightCutBrass.position.set(6.5, 0.6, 0);
    this.root.add(rightCutWall, rightCutBrass);

    // 3. 復古餐車立體窗框、成對絨布窗簾、壁畫與壁燈照明
    const velvetMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.getCrimsonVelvetTexture(),
      roughness: 0.78
    });

    [-4.0, -1.4, 1.4, 4.0].forEach((xPos, idx) => {
      // 護牆板凸起木框
      const panel = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.72, 0.06), woodWallMat);
      panel.position.set(xPos, 0.62, -2.85);
      this.root.add(panel);

      // 窗框＋玻璃＋窗台
      const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.68, 1.34, 0.1), brassMat);
      winFrame.position.set(xPos, 2.02, -2.86);
      const win = new THREE.Mesh(
        new THREE.PlaneGeometry(1.48, 1.16),
        new THREE.MeshStandardMaterial({
          color: 0x112540,
          emissive: 0x1c3a5e,
          emissiveIntensity: 0.85
        })
      );
      win.position.set(xPos, 2.02, -2.8);
      const sill = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.08, 0.2), woodWallMat);
      sill.position.set(xPos, 1.32, -2.82);
      this.root.add(winFrame, win, sill);

      // 左右雙側窗簾
      const curL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.3, 0.14), velvetMat);
      curL.position.set(xPos - 0.7, 2.02, -2.74);
      const curR = curL.clone();
      curR.position.x = xPos + 0.7;
      this.root.add(curL, curR);

      // 柱間壁燈與 3 盞均勻暖金燈光
      if (idx < 3) {
        const sconce = new THREE.Mesh(
          new THREE.SphereGeometry(0.14, 10, 10),
          new THREE.MeshStandardMaterial({
            color: 0xffdf8e,
            emissive: 0xf5b849,
            emissiveIntensity: 1.4
          })
        );
        sconce.position.set(xPos + 1.3, 2.38, -2.74);
        const light = new THREE.PointLight(0xffd78c, 2.15, 9.5);
        light.position.set(xPos + 1.3, 2.5, -1.4);
        this.root.add(sconce, light);
      }
    });

    // 餐車金框壁畫裝飾
    [-2.7, 2.7].forEach((px) => {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.85, 0.08), brassMat);
      frame.position.set(px, 2.25, -2.85);
      const art = new THREE.Mesh(
        new THREE.PlaneGeometry(0.54, 0.68),
        new THREE.MeshStandardMaterial({ color: 0x3b4e63, emissive: 0x1a2636, emissiveIntensity: 0.35 })
      );
      art.position.set(px, 2.25, -2.8);
      this.root.add(frame, art);
    });

    // 吧台櫃台（放置服務鈴）與微縮基座、壁柱橫肋、酒瓶壁架
    ArchitectureFactory.addDioramaBaseTrim(this.root, 13.2, 6.2, woodWallMat, brassMat);
    ArchitectureFactory.addWallPilastersAndRibs(
      this.root,
      [-5.3, -2.7, 0, 2.7, 5.3],
      -3.0,
      3.52,
      woodWallMat,
      brassMat
    );
    const wineShelf = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.1, 0.28), brassMat);
    wineShelf.position.set(-3.6, 1.55, -2.76);
    this.root.add(wineShelf);
    [-4.1, -3.7, -3.3, -2.9].forEach((bx) => {
      const btl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.065, 0.32, 8),
        new THREE.MeshStandardMaterial({ color: 0x265c42, roughness: 0.25 })
      );
      btl.position.set(bx, 1.76, -2.75);
      this.root.add(btl);
    });

    const barCounter = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.95, 1.1), woodWallMat);
    barCounter.position.set(-3.6, 0.48, -1.9);
    barCounter.castShadow = true;
    const barTop = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.08, 1.2), brassMat);
    barTop.position.set(-3.6, 0.96, -1.9);
    this.root.add(barCounter, barTop);

    // 玩家角色
    const player = CharacterFactory.createPlayer();
    player.position.set(-4.6, 0, 1.6);
    player.rotation.y = Math.PI * 0.35;
    this.root.add(player);
  }

  _buildInteractables() {
    const brassMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.getBrassTexture(),
      metalness: 0.72,
      roughness: 0.3
    });
    const silverMat = new THREE.MeshStandardMaterial({
      color: 0xd9e1eb,
      metalness: 0.8,
      roughness: 0.25
    });

    // 1. 破損酒瓶與桌邊小物（鈴錘 + 沾酒餐巾）
    const bottleGroup = new THREE.Group();
    bottleGroup.position.set(-4.1, 0, -0.7);
    const crate = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 0.45, 0.55),
      new THREE.MeshStandardMaterial({ map: TextureFactory.getWoodTexture("dark") })
    );
    crate.position.y = 0.22;
    const shard = new THREE.Mesh(
      new THREE.ConeGeometry(0.16, 0.38, 6),
      new THREE.MeshStandardMaterial({ color: 0x2c6b4e, transparent: true, opacity: 0.85 })
    );
    shard.position.set(0.1, 0.52, 0.05);
    shard.rotation.z = 0.6;
    const cloth = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.05, 0.28),
      new THREE.MeshStandardMaterial({ color: 0x8c2235 })
    );
    cloth.position.set(-0.18, 0.47, 0.12);
    bottleGroup.add(crate, shard, cloth);
    attachHighlightRing(bottleGroup, 0.8);
    makeInteractable(bottleGroup, "dcar_broken_bottle", [1.0, 1.0, 1.0], [0, 0.45, 0]);
    this.registerInteractable("dcar_broken_bottle", "破損酒瓶與桌邊小物", bottleGroup, (state) => {
      const obj = state.objects.dcar_broken_bottle;
      cloth.visible = !obj.clothCollected;
    });

    // 2. 空白菜單（位於長桌左端前緣，黃銅燙金底框＋微傾斜立牌便於辨識與點擊）
    const menu = new THREE.Group();
    menu.position.set(-1.52, 0.84, 0.22);
    const menuBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.04, 0.68),
      brassMat
    );
    menuBase.rotation.x = -0.18;
    const menuCard = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.045, 0.6),
      new THREE.MeshStandardMaterial({
        color: 0xfbf4e2,
        emissive: 0x3b2c14,
        emissiveIntensity: 0.28
      })
    );
    menuCard.position.y = 0.025;
    menuCard.rotation.x = -0.18;
    menu.add(menuBase, menuCard);
    attachHighlightRing(menu, 0.6).position.y = -0.8;
    makeInteractable(menu, "dcar_blank_menu", [0.8, 0.7, 0.95], [0, 0.15, 0]);
    this.registerInteractable("dcar_blank_menu", "空白菜單", menu, (state) => {
      const revealed = state.objects.dcar_blank_menu.revealed;
      menuCard.material.color.setHex(revealed ? 0xf6dfaa : 0xfbf4e2);
      menuCard.material.emissive.setHex(revealed ? 0x8f2035 : 0x3b2c14);
      menuCard.material.emissiveIntensity = revealed ? 0.45 : 0.28;
    });

    // 3. 乘客日記（右側座椅旁）
    const diary = new THREE.Group();
    diary.position.set(2.4, 0.46, 1.8);
    const book = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.1, 0.36),
      new THREE.MeshStandardMaterial({ color: 0x6b3524 })
    );
    diary.add(book);
    attachHighlightRing(diary, 0.65).position.y = -0.42;
    makeInteractable(diary, "dcar_passenger_diary", [0.85, 0.7, 0.85], [0, 0.15, 0]);
    this.registerInteractable("dcar_passenger_diary", "乘客日記", diary);

    // 4. 餐桌上的懷舊照片（長桌右端）
    const photo = new THREE.Group();
    photo.position.set(1.58, 0.92, -0.28);
    const photoFrame = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.4, 0.08), silverMat);
    photoFrame.rotation.x = -0.25;
    photo.add(photoFrame);
    attachHighlightRing(photo, 0.55).position.y = -0.88;
    makeInteractable(photo, "dcar_nostalgic_photo", [0.75, 0.75, 0.75], [0, 0.15, 0]);
    this.registerInteractable("dcar_nostalgic_photo", "餐桌上的懷舊照片", photo);

    // 5. 未完成的晚餐長桌（使用高細節雕花長桌＋三叉燭台＋紅酒杯）
    const table = PropFactory.createOrnateDiningTable();
    table.position.set(0.1, 0, -0.1);
    const plates = table.userData.plates;
    const candleFlames = table.userData.candleFlames;
    attachHighlightRing(table, 1.85);
    // 碰撞盒僅覆蓋中央餐盤與燭台區，避免遮擋長桌左端空白菜單與右端懷舊照片
    makeInteractable(table, "dcar_dining_table", [2.1, 0.95, 1.4], [0, 0.52, 0]);
    this.registerInteractable("dcar_dining_table", "未完成的晚餐長桌", table, (state) => {
      const arranged = state.objects.dcar_dining_table.arranged;
      candleFlames.forEach((f) => {
        f.visible = arranged;
      });
      plates[0].position.x = arranged ? -0.95 : -0.6;
      plates[2].position.x = arranged ? 0.95 : 0.45;
    });

    // 6. 古老餐車推車（密碼 248，雙層黃銅推車）
    const cart = PropFactory.createServingCart();
    cart.position.set(3.2, 0, -1.7);
    const cartDrawer = cart.userData.cartDrawer;
    const locketGlow = cart.userData.locketGlow;
    attachHighlightRing(cart, 0.9);
    makeInteractable(cart, "dcar_serving_cart", [1.3, 1.25, 1.0], [0, 0.6, 0]);
    this.registerInteractable("dcar_serving_cart", "古老餐車推車", cart, (state) => {
      const c = state.objects.dcar_serving_cart;
      cartDrawer.position.z = c.unlocked ? 0.58 : 0.38;
      locketGlow.visible = c.unlocked && !c.locketCollected;
    });

    // 7. 銀製服務鈴（位於吧台上，黃銅底座＋銀罩＋頂鈕）
    const bell = new THREE.Group();
    bell.position.set(-3.2, 1.0, -1.85);
    const bellBase = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.05, 14), brassMat);
    const bellDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
      silverMat
    );
    bellDome.position.y = 0.03;
    const bellPin = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.1, 8), brassMat);
    bellPin.position.y = 0.25;
    const bellTop = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 10), brassMat);
    bellTop.position.y = 0.3;
    bell.add(bellBase, bellDome, bellPin, bellTop);
    attachHighlightRing(bell, 0.58).position.y = -0.96;
    makeInteractable(bell, "dcar_service_bell", [0.8, 0.8, 0.8], [0, 0.15, 0]);
    this.registerInteractable("dcar_service_bell", "銀製服務鈴", bell, (state) => {
      const b = state.objects.dcar_service_bell;
      bellDome.material.emissive.setHex(b.rung ? 0xf5c76b : b.repaired ? 0x4b6a7a : 0x000000);
      bellDome.material.emissiveIntensity = b.rung ? 0.85 : b.repaired ? 0.35 : 0;
    });

    // 8. 尋找孩子的母親（老婦幽靈）
    const lady = CharacterFactory.createElderlyLady();
    lady.position.set(0.3, 0, 1.45);
    lady.rotation.y = Math.PI;
    attachHighlightRing(lady, 0.85);
    makeInteractable(lady, "dcar_elderly_lady", [1.2, 2.0, 1.2], [0, 0.95, 0]);
    this.registerInteractable("dcar_elderly_lady", "尋找孩子的母親（老婦）", lady, (state, g) => {
      CharacterFactory.applyMemoryVisual(g, Boolean(state.objects.dcar_elderly_lady.memoryRestored));
    });

    // 9. 退役軍人幽靈
    const soldier = CharacterFactory.createRetiredSoldier();
    soldier.position.set(4.1, 0, 1.4);
    soldier.rotation.y = -Math.PI * 0.65;
    attachHighlightRing(soldier, 0.85);
    makeInteractable(soldier, "dcar_retired_soldier", [1.2, 2.0, 1.2], [0, 0.95, 0]);
    this.registerInteractable("dcar_retired_soldier", "沉思的退役軍人", soldier, (state, g) => {
      CharacterFactory.applyMemoryVisual(g, Boolean(state.objects.dcar_retired_soldier.memoryHintGiven));
    });

    // 10. 往第三節行李室大門（右側牆）
    const luggageDoor = PropFactory.createDoorway(true);
    luggageDoor.position.set(6.28, 0, 0);
    luggageDoor.rotation.y = -Math.PI / 2;
    attachHighlightRing(luggageDoor, 1.0);
    makeInteractable(luggageDoor, "dcar_door_to_luggage", [1.5, 2.5, 1.1], [0, 1.2, 0]);
    this.registerInteractable("dcar_door_to_luggage", "往第三節行李室的門", luggageDoor, (state, g) => {
      const opened = state.objects.dcar_door_to_luggage.opened;
      g.userData.leafPivot.rotation.y = opened ? -1.15 : 0;
      g.userData.statusOrb.material.color.setHex(opened ? 0x62d68d : 0xb52b3b);
      g.userData.statusOrb.material.emissive.setHex(opened ? 0x3ba866 : 0x8f1a28);
    });

    // 11. 返回第一節車廂門（左側牆）
    const backDoor = PropFactory.createDoorway(false);
    backDoor.position.set(-6.28, 0, 0);
    backDoor.rotation.y = Math.PI / 2;
    attachHighlightRing(backDoor, 1.0);
    makeInteractable(backDoor, "dcar_door_to_passenger", [1.5, 2.5, 1.1], [0, 1.2, 0]);
    this.registerInteractable("dcar_door_to_passenger", "返回第一節車廂的門", backDoor);
  }

  update(_dt, elapsed) {
    const lady = this.interactables.get("dcar_elderly_lady")?.group;
    const soldier = this.interactables.get("dcar_retired_soldier")?.group;
    CharacterFactory.animateIdle(lady, elapsed, 0.4);
    CharacterFactory.animateIdle(soldier, elapsed, 1.7);
  }
}
