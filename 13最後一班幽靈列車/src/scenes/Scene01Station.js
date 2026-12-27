/**
 * 場景 1：午夜廢棄車站（Isometric 3D Diorama）
 * 升級明亮歐式磚石車站牆、濕潤反光石磚月台、軌道枕木與壁燈照明細節
 */

import * as THREE from "three";
import { BaseScene } from "./BaseScene.js";
import { TextureFactory } from "../utils/TextureFactory.js";
import { CharacterFactory } from "../entities/CharacterFactory.js";
import { PropFactory, makeInteractable, attachHighlightRing } from "../entities/PropFactory.js";
import { ArchitectureFactory } from "../entities/ArchitectureFactory.js";

export class Scene01Station extends BaseScene {
  constructor() {
    super("scene_01_station");
    this.trainGroup = null;
    this.mistPoints = null;
    this._buildEnvironment();
    this._buildInteractables();
    this._buildMist();
  }

  _buildEnvironment() {
    // 1. 明亮潮濕石磚月台地板（含凹凸貼圖）
    const platform = new THREE.Mesh(
      new THREE.BoxGeometry(15, 0.5, 8.2),
      new THREE.MeshStandardMaterial({
        map: TextureFactory.getWetStoneTexture(),
        bumpMap: TextureFactory.getStoneBumpTexture(),
        bumpScale: 0.045,
        roughness: 0.36,
        metalness: 0.16
      })
    );
    platform.position.set(0, -0.25, 1.4);
    platform.receiveShadow = true;
    this.root.add(platform);

    // 月台邊緣切石護邊磚＋雙層立體黃銅安全線
    const curbStone = new THREE.Mesh(
      new THREE.BoxGeometry(15, 0.12, 0.42),
      new THREE.MeshStandardMaterial({ color: 0x7a8ca3, roughness: 0.55 })
    );
    curbStone.position.set(0, -0.02, -2.52);
    curbStone.receiveShadow = true;
    this.root.add(curbStone);

    const brassMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.getBrassTexture(),
      metalness: 0.65,
      roughness: 0.32
    });
    const edgeTrim = new THREE.Mesh(new THREE.BoxGeometry(15, 0.06, 0.14), brassMat);
    edgeTrim.position.set(0, 0.05, -2.38);
    this.root.add(edgeTrim);

    // 地面柔和反光水窪貼片（營造潮濕反光質感）
    const puddleMat = new THREE.MeshStandardMaterial({
      color: 0x5c7ea8,
      roughness: 0.08,
      metalness: 0.65,
      transparent: true,
      opacity: 0.38
    });
    [
      [-3.8, 0.8, 1.5, 0.9],
      [0.8, 2.2, 1.8, 1.0],
      [3.9, -0.4, 1.3, 0.8]
    ].forEach(([px, pz, sx, sz]) => {
      const puddle = new THREE.Mesh(new THREE.CircleGeometry(0.65, 16), puddleMat);
      puddle.rotation.x = -Math.PI / 2;
      puddle.scale.set(sx, sz, 1);
      puddle.position.set(px, 0.012, pz);
      this.root.add(puddle);
    });

    // 2. 軌道石礫、立體木質枕木與雙軌
    const trackBed = new THREE.Mesh(
      new THREE.BoxGeometry(16, 0.24, 4.4),
      new THREE.MeshStandardMaterial({ color: 0x222c3d, roughness: 0.92 })
    );
    trackBed.position.set(0, -0.45, -4.6);
    trackBed.receiveShadow = true;
    this.root.add(trackBed);

    const tieMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.getWoodTexture("dark"),
      roughness: 0.85
    });
    for (let tx = -7.2; tx <= 7.2; tx += 0.9) {
      const tie = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 2.2), tieMat);
      tie.position.set(tx, -0.34, -4.4);
      tie.receiveShadow = true;
      this.root.add(tie);
    }

    const railMat = new THREE.MeshStandardMaterial({
      color: 0x7b899c,
      metalness: 0.78,
      roughness: 0.3
    });
    [-3.7, -5.1].forEach((rz) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(16, 0.14, 0.14), railMat);
      rail.position.set(0, -0.25, rz);
      this.root.add(rail);
    });

    // 3. 左側歐式磚石主車站牆（位於 -X 遠側，面向 +X 正對等角攝影機，不遮擋視野）
    const brickMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.getStationBrickWallTexture(),
      bumpMap: TextureFactory.getStoneBumpTexture(),
      bumpScale: 0.05,
      roughness: 0.72
    });
    const stoneTrimMat = new THREE.MeshStandardMaterial({ color: 0x71859e, roughness: 0.6 });

    const leftMainWall = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.4, 8.2), brickMat);
    leftMainWall.position.set(-7.28, 2.2, 1.4);
    leftMainWall.receiveShadow = true;
    this.root.add(leftMainWall);

    // 基座踢腳石牆、中段黃銅線板與頂部古典簷口
    const basePlinth = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.65, 8.25), stoneTrimMat);
    basePlinth.position.set(-7.22, 0.32, 1.4);
    const midBrassBand = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.1, 8.25), brassMat);
    midBrassBand.position.set(-7.22, 1.45, 1.4);
    const topCornice = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.28, 8.35), stoneTrimMat);
    topCornice.position.set(-7.18, 4.35, 1.4);
    this.root.add(basePlinth, midBrassBand, topCornice);

    // 4 根帶柱礎與柱頭的立體歐式壁柱＋3 扇發光拱窗
    [-2.2, 0.4, 3.0, 5.1].forEach((pz) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.6, 4.3, 0.48), stoneTrimMat);
      pillar.position.set(-7.12, 2.15, pz);
      pillar.castShadow = true;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.22, 0.62), stoneTrimMat);
      cap.position.set(-7.1, 4.15, pz);
      this.root.add(pillar, cap);
    });

    [-0.9, 1.7, 4.05].forEach((wz, idx) => {
      const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.55, 1.15), brassMat);
      winFrame.position.set(-7.02, 2.55, wz);
      const winGlass = new THREE.Mesh(
        new THREE.PlaneGeometry(0.95, 1.35),
        new THREE.MeshStandardMaterial({
          color: 0xf7cf74,
          emissive: 0xe6a842,
          emissiveIntensity: 0.65
        })
      );
      winGlass.rotation.y = Math.PI / 2;
      winGlass.position.set(-6.94, 2.55, wz);
      this.root.add(winFrame, winGlass);

      if (idx !== 1) {
        const wallLight = new THREE.PointLight(0xffcf78, 2.1, 10);
        wallLight.position.set(-6.1, 2.8, wz);
        this.root.add(wallLight);
      }
    });

    // 4. 遠側鐵道後方背景矮拱牆（-Z 遠側襯托幽靈列車）
    const backTrackWall = new THREE.Mesh(new THREE.BoxGeometry(15.2, 2.3, 0.4), brickMat);
    backTrackWall.position.set(0, 0.7, -6.7);
    backTrackWall.receiveShadow = true;
    const backCornice = new THREE.Mesh(new THREE.BoxGeometry(15.4, 0.24, 0.56), stoneTrimMat);
    backCornice.position.set(0, 1.92, -6.7);
    this.root.add(backTrackWall, backCornice);

    for (let bx = -6; bx <= 6; bx += 3) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.48, 2.5, 0.54), stoneTrimMat);
      col.position.set(bx, 0.8, -6.65);
      const sconce = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 10, 10),
        new THREE.MeshStandardMaterial({ color: 0xf7cf74, emissive: 0xf5b342, emissiveIntensity: 1.4 })
      );
      sconce.position.set(bx, 1.55, -6.32);
      this.root.add(col, sconce);
    }

    // 月台中央柔和補光（照亮石磚紋理與角色）
    const centerFill = new THREE.PointLight(0xffdca0, 1.8, 13);
    centerFill.position.set(0, 3.8, 1.5);
    this.root.add(centerFill);

    // 兩座暖黃煤氣燈與木製長椅
    const lamp1 = PropFactory.createGasLamp();
    lamp1.position.set(-5.6, 0, -1.5);
    const lamp2 = PropFactory.createGasLamp();
    lamp2.position.set(4.8, 0, 2.2);
    const bench = PropFactory.createWoodenBench();
    bench.position.set(-2.5, 0, 3.6);
    this.root.add(lamp1, lamp2, bench);

    // 月台微縮基座包邊、3 組鑄鐵排水格柵與左側簷廊短樑支架
    ArchitectureFactory.addDioramaBaseTrim(
      this.root,
      15,
      8.2,
      new THREE.MeshStandardMaterial({ map: TextureFactory.getWoodTexture("dark"), roughness: 0.7 }),
      brassMat,
      1.4
    );
    const grateMat = new THREE.MeshStandardMaterial({ color: 0x263140, metalness: 0.72, roughness: 0.35 });
    [-4.5, 0.2, 4.4].forEach((gx) => {
      const grate = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.03, 0.42), grateMat);
      grate.position.set(gx, 0.015, -1.85);
      this.root.add(grate);
    });
    [-1.4, 1.4, 4.2].forEach((bz) => {
      const canopyRib = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.14, 0.18), stoneTrimMat);
      canopyRib.position.set(-6.6, 4.25, bz);
      this.root.add(canopyRib);
    });

    // 黑色蒸汽幽靈列車停靠月台
    this.trainGroup = PropFactory.createSteamLocomotive();
    this.trainGroup.position.set(1.2, -0.1, -4.4);
    this.root.add(this.trainGroup);

    // 玩家立體角色（保存參照以套用待機呼吸動畫）
    const player = CharacterFactory.createPlayer();
    player.position.set(-3.4, 0, 1.4);
    player.rotation.y = Math.PI * 0.35;
    this.playerGroup = player;
    this.root.add(player);

    // 月台邊裝飾舊木箱群
    const decoCrate = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 0.55, 0.65),
      new THREE.MeshStandardMaterial({ map: TextureFactory.getWoodTexture("dark") })
    );
    decoCrate.position.set(4.9, 0.275, 4.1);
    decoCrate.castShadow = true;
    this.root.add(decoCrate);
  }

  _buildInteractables() {
    // 1. 車站公告欄（掛於左側車站主牆，含頂部遮雨簷與黃銅角釘）
    const board = new THREE.Group();
    board.position.set(-6.96, 1.75, 2.8);
    board.rotation.y = Math.PI / 2;
    const boardFrame = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 1.5, 0.16),
      new THREE.MeshStandardMaterial({ map: TextureFactory.getWoodTexture("dark") })
    );
    const roofEave = new THREE.Mesh(
      new THREE.BoxGeometry(2.26, 0.1, 0.28),
      new THREE.MeshStandardMaterial({ map: TextureFactory.getBrassTexture(), metalness: 0.6 })
    );
    roofEave.position.set(0, 0.8, 0.06);
    const boardFace = new THREE.Mesh(
      new THREE.PlaneGeometry(1.85, 1.25),
      new THREE.MeshStandardMaterial({ map: TextureFactory.getNoticeBoardTexture() })
    );
    boardFace.position.z = 0.09;
    board.add(boardFrame, roofEave, boardFace);
    attachHighlightRing(board, 1.1).position.set(0, -1.71, 0.4);
    makeInteractable(board, "station_notice_board", [2.2, 1.8, 1.0], [0, -0.2, 0.25]);
    this.registerInteractable("station_notice_board", "車站公告欄", board, (state, g) => {
      const inspected = state.objects.station_notice_board.inspected;
      boardFace.material.emissive.setHex(inspected ? 0x3b2c12 : 0x000000);
      boardFace.material.emissiveIntensity = inspected ? 0.35 : 0;
      g.userData.inspected = inspected;
    });

    // 2. 遺失的行李箱
    const suitcase = PropFactory.createSuitcase(0x7a4429);
    suitcase.position.set(-1.1, 0, 3.4);
    suitcase.rotation.y = -0.3;
    attachHighlightRing(suitcase, 0.85);
    makeInteractable(suitcase, "station_lost_suitcase", [1.3, 1.1, 1.1], [0, 0.45, 0]);
    this.registerInteractable("station_lost_suitcase", "遺失的行李箱", suitcase, (state, g) => {
      const obj = state.objects.station_lost_suitcase;
      g.userData.lidPivot.rotation.x = obj.opened ? -1.15 : 0;
      g.userData.glowLoot.visible = obj.opened && !obj.emptied;
    });

    // 3. 巨型月台時鐘（雕花雙耳古董鐘）
    const clock = PropFactory.createVintageClock(0.95, "23:59", true);
    clock.position.set(-6.94, 3.2, -0.2);
    clock.rotation.y = Math.PI / 2;
    const clockFace = clock.userData.clockFace;
    attachHighlightRing(clock, 1.15).position.set(0, -3.16, 0.45);
    makeInteractable(clock, "station_clock", [2.1, 2.2, 1.0], [0, -0.2, 0.2]);
    this.registerInteractable("station_clock", "巨型月台時鐘", clock, (state) => {
      clockFace.material.emissiveIntensity = state.objects.station_clock.dateRevealed ? 0.78 : 0.4;
    });

    // 4. 月台廣播設備（含控制箱與雙向銅喇叭）
    const broadcast = new THREE.Group();
    broadcast.position.set(-6.1, 0, 1.05);
    broadcast.rotation.y = Math.PI / 2;
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.12, 2.5, 8),
      new THREE.MeshStandardMaterial({ color: 0x36404f, metalness: 0.6 })
    );
    pole.position.y = 1.25;
    const ctrlBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.42, 0.24),
      new THREE.MeshStandardMaterial({ color: 0x242c38, metalness: 0.5 })
    );
    ctrlBox.position.set(0, 1.3, 0.12);
    const horn = new THREE.Mesh(
      new THREE.ConeGeometry(0.32, 0.55, 12),
      new THREE.MeshStandardMaterial({ map: TextureFactory.getBrassTexture(), metalness: 0.65 })
    );
    horn.position.set(0.22, 2.35, 0.15);
    horn.rotation.z = -Math.PI / 3;
    const hornBack = horn.clone();
    hornBack.position.set(-0.22, 2.35, 0.15);
    hornBack.rotation.z = Math.PI / 3;
    const led = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0x50d494, emissive: 0x2ca86c, emissiveIntensity: 0.65 })
    );
    led.position.set(0, 1.95, 0.18);
    broadcast.add(pole, ctrlBox, horn, hornBack, led);
    attachHighlightRing(broadcast, 0.75);
    makeInteractable(broadcast, "station_broadcast", [1.1, 2.6, 1.1], [0, 1.3, 0]);
    this.registerInteractable("station_broadcast", "月台廣播設備", broadcast, (state) => {
      led.material.emissiveIntensity = state.objects.station_broadcast.played ? 1.5 : 0.5;
    });

    // 5. 廢棄售票機（高細節黃銅按鍵與出票口）
    const machine = PropFactory.createTicketMachine();
    machine.position.set(3.2, 0, 3.6);
    const screen = machine.userData.screen;
    attachHighlightRing(machine, 1.0);
    makeInteractable(machine, "station_ticket_machine", [1.45, 2.2, 1.2], [0, 1.1, 0]);
    this.registerInteractable("station_ticket_machine", "廢棄售票機", machine, (state) => {
      const m = state.objects.station_ticket_machine;
      if (m.validated) {
        screen.material.emissive.setHex(0x5ae08e);
        screen.material.emissiveIntensity = 1.15;
      } else if (m.repaired) {
        screen.material.emissive.setHex(0xf5c058);
        screen.material.emissiveIntensity = 1.0;
      } else {
        screen.material.emissive.setHex(0x000000);
        screen.material.emissiveIntensity = 0;
      }
    });

    // 6. 神秘列車長（立於列車車門前）
    const conductor = CharacterFactory.createConductor();
    conductor.position.set(0.45, 0, -2.0);
    conductor.rotation.y = Math.PI * 0.1;
    attachHighlightRing(conductor, 0.9);
    makeInteractable(conductor, "station_conductor", [1.25, 2.2, 1.25], [0, 1.05, 0]);
    this.registerInteractable("station_conductor", "神秘列車長", conductor, (state, g) => {
      const approved = state.objects.station_conductor.boardingApproved;
      if (this.trainGroup?.userData?.boardingDoor) {
        this.trainGroup.userData.boardingDoor.position.x = approved ? 0.15 : -0.75;
      }
      g.position.x = approved ? 1.55 : 0.45;
    });
  }

  _buildMist() {
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = 0.15 + Math.random() * 1.4;
      positions[i * 3 + 2] = -5 + Math.random() * 9;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xaec8e8,
      size: 0.22,
      transparent: true,
      opacity: 0.2,
      depthWrite: false
    });
    this.mistPoints = new THREE.Points(geo, mat);
    this.root.add(this.mistPoints);
  }

  update(dt, elapsed) {
    if (this.mistPoints) {
      const pos = this.mistPoints.geometry.attributes.position;
      for (let i = 0; i < pos.count; i += 1) {
        let x = pos.getX(i) + dt * 0.28;
        if (x > 7) x = -7;
        pos.setX(i, x);
      }
      pos.needsUpdate = true;
    }
    const conductor = this.interactables.get("station_conductor")?.group;
    CharacterFactory.animateIdle(conductor, elapsed, 0);
    CharacterFactory.animateIdle(this.playerGroup, elapsed, 1.5);
  }
}
