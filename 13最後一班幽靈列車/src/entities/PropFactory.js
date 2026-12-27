/**
 * 風格化低面手繪 3D 微縮道具與建築工廠
 * 內含透明點擊碰撞盒、Hover 高亮外框與 12 種高精細微縮道具建構器
 */

import * as THREE from "three";
import { TextureFactory } from "../utils/TextureFactory.js";

export function makeInteractable(group, objectId, hitboxSize = null, hitboxOffset = [0, 0.5, 0]) {
  group.userData.objectId = objectId;
  group.traverse((child) => {
    child.userData.objectId = objectId;
  });

  if (hitboxSize) {
    const [w, h, d] = hitboxSize;
    const hitGeo = new THREE.BoxGeometry(w, h, d);
    const hitMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false
    });
    const hitMesh = new THREE.Mesh(hitGeo, hitMat);
    hitMesh.position.set(hitboxOffset[0], hitboxOffset[1], hitboxOffset[2]);
    hitMesh.userData.objectId = objectId;
    hitMesh.userData.isHitbox = true;
    group.add(hitMesh);
  }
  return group;
}

export function attachHighlightRing(group, radius = 0.85) {
  const ringGeo = new THREE.RingGeometry(radius * 0.82, radius, 28);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xf5c76b,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0,
    depthWrite: false
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.04;
  ring.userData.isHighlightRing = true;
  group.add(ring);
  group.userData.highlightRing = ring;
  return ring;
}

function getBrassMat() {
  return new THREE.MeshStandardMaterial({
    map: TextureFactory.getBrassTexture(),
    metalness: 0.72,
    roughness: 0.28
  });
}

function getWoodMat() {
  return new THREE.MeshStandardMaterial({
    map: TextureFactory.getWoodTexture("dark"),
    roughness: 0.68
  });
}

export const PropFactory = {
  /**
   * 歐式雕花煤氣路燈
   */
  createGasLamp() {
    const g = new THREE.Group();
    const iron = new THREE.MeshStandardMaterial({ color: 0x202833, metalness: 0.55, roughness: 0.42 });
    const brass = getBrassMat();

    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.35, 8), iron);
    plinth.position.y = 0.175;
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 6, 12), brass);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.38;

    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.12, 2.75, 8), iron);
    post.position.y = 1.72;
    post.castShadow = true;

    const crossBar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.06, 0.06), brass);
    crossBar.position.y = 2.88;

    const head = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.17, 0.44, 6),
      new THREE.MeshStandardMaterial({
        color: 0xffe08a,
        emissive: 0xf5b342,
        emissiveIntensity: 1.45
      })
    );
    head.position.y = 3.22;

    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.28, 6), iron);
    cap.position.y = 3.56;
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), brass);
    finial.position.y = 3.72;

    const light = new THREE.PointLight(0xffcf78, 2.35, 10.5, 1.45);
    light.position.y = 3.15;
    g.add(plinth, collar, post, crossBar, head, cap, finial, light);
    return g;
  },

  /**
   * 細緻多板條歐式長椅
   */
  createWoodenBench() {
    const g = new THREE.Group();
    const woodMat = getWoodMat();
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e242e, metalness: 0.48 });
    const brass = getBrassMat();

    // 3 條坐墊木條＋3 條靠背木條
    [-0.2, 0, 0.2].forEach((sz) => {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.07, 0.16), woodMat);
      slat.position.set(0, 0.48, sz);
      slat.castShadow = true;
      g.add(slat);
    });
    [0.68, 0.84, 1.0].forEach((by) => {
      const back = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.11, 0.07), woodMat);
      back.position.set(0, by, -0.3);
      back.castShadow = true;
      g.add(back);
    });

    [-0.88, 0.88].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.5, 0.62), ironMat);
      leg.position.set(lx, 0.25, 0);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.58), brass);
      arm.position.set(lx, 0.68, -0.02);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.22, 8), ironMat);
      post.position.set(lx, 0.56, 0.22);
      g.add(leg, arm, post);
    });
    return g;
  },

  /**
   * 復古黃銅護角行李箱（維持 lidPivot / glowLoot）
   */
  createSuitcase(color = 0x6b3c22) {
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color, roughness: 0.72 });
    const strapMat = new THREE.MeshStandardMaterial({ color: 0x381e11, roughness: 0.65 });
    const brassMat = getBrassMat();

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.36, 0.65), bodyMat);
    base.position.y = 0.18;
    base.castShadow = true;

    // 皮革束帶與黃銅護角
    [-0.28, 0.28].forEach((sx) => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.38, 0.67), strapMat);
      strap.position.set(sx, 0.19, 0);
      g.add(strap);
    });
    [
      [-0.45, -0.3],
      [0.45, -0.3],
      [-0.45, 0.3],
      [0.45, 0.3]
    ].forEach(([cx, cz]) => {
      const corner = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.38, 0.1), brassMat);
      corner.position.set(cx, 0.19, cz);
      g.add(corner);
    });

    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.36, -0.32);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.14, 0.66), bodyMat);
    lid.position.set(0, 0.07, 0.32);
    lid.castShadow = true;
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 6, 12, Math.PI), strapMat);
    handle.position.set(0, 0.12, 0.64);
    handle.rotation.x = Math.PI / 2;
    [-0.24, 0.24].forEach((clx) => {
      const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.07), brassMat);
      clasp.position.set(clx, 0.02, 0.65);
      lidPivot.add(clasp);
    });
    lidPivot.add(lid, handle);

    const glowLoot = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.13),
      new THREE.MeshStandardMaterial({ color: 0xf5c76b, emissive: 0xd4a84b, emissiveIntensity: 1.0 })
    );
    glowLoot.position.set(0, 0.38, 0);

    g.add(base, lidPivot, glowLoot);
    g.userData.lidPivot = lidPivot;
    g.userData.glowLoot = glowLoot;
    return g;
  },

  /**
   * 細緻黑色蒸汽幽靈列車（輪輻車輪、黃銅箍環、蒸汽圓頂與氣笛、維持 boardingDoor）
   */
  createSteamLocomotive() {
    const g = new THREE.Group();
    const blackMetal = new THREE.MeshStandardMaterial({ color: 0x181d29, metalness: 0.58, roughness: 0.4 });
    const crimsonMetal = new THREE.MeshStandardMaterial({ color: 0x6b1a28, metalness: 0.45, roughness: 0.45 });
    const brass = getBrassMat();
    const glowWin = new THREE.MeshStandardMaterial({
      color: 0xffe08a,
      emissive: 0xf5b342,
      emissiveIntensity: 1.15
    });

    // 鍋爐主體與黃銅箍環
    const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 4.2, 18), blackMetal);
    boiler.rotation.z = Math.PI / 2;
    boiler.position.set(-3.2, 1.5, 0);
    boiler.castShadow = true;
    [-4.6, -3.5, -2.4, -1.3].forEach((bx) => {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.97, 0.04, 8, 22), brass);
      band.rotation.y = Math.PI / 2;
      band.position.set(bx, 1.5, 0);
      g.add(band);
    });

    // 排障器與緩衝器
    const cowcatcher = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.75, 4), crimsonMetal);
    cowcatcher.rotation.z = Math.PI / 2;
    cowcatcher.rotation.x = Math.PI / 4;
    cowcatcher.position.set(-5.45, 0.65, 0);

    // 煙囪、蒸汽圓頂與銅氣笛
    const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 1.2, 12), blackMetal);
    chimney.position.set(-4.6, 2.75, 0);
    const chimneyRing = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.055, 8, 16), brass);
    chimneyRing.rotation.x = Math.PI / 2;
    chimneyRing.position.set(-4.6, 3.3, 0);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), brass);
    dome.position.set(-2.9, 2.45, 0);

    const headlight = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.2, 12), glowWin);
    headlight.rotation.z = Math.PI / 2;
    headlight.position.set(-5.35, 1.75, 0);

    // 紅金火車車輪與連桿
    [-4.5, -3.3, -2.1, 0.2, 2.4, 4.6].forEach((wx) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.14, 14), crimsonMetal);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, 0.45, 1.15);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.18, 10), brass);
      hub.rotation.x = Math.PI / 2;
      hub.position.set(wx, 0.45, 1.15);
      g.add(wheel, hub);
    });
    const rod = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.08, 0.06), brass);
    rod.position.set(-3.3, 0.45, 1.24);

    // 主客車廂與立體窗框
    const carriage = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.6, 2.3), blackMetal);
    carriage.position.set(2.4, 1.7, 0);
    carriage.castShadow = true;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.3, 2.5), brass);
    roof.position.set(2.4, 3.1, 0);

    for (let i = 0; i < 4; i += 1) {
      const wx = 0.4 + i * 1.55;
      const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.82, 0.12), brass);
      winFrame.position.set(wx, 1.95, 1.16);
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.68, 0.14), glowWin);
      win.position.set(wx, 1.95, 1.17);
      g.add(winFrame, win);
    }

    // 登車滑門＋登車階梯
    const door = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 1.85, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x5c2b1e, roughness: 0.6 })
    );
    door.position.set(-0.75, 1.35, 1.16);
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 0.35), brass);
    step.position.set(-0.75, 0.32, 1.25);

    g.add(boiler, cowcatcher, chimney, chimneyRing, dome, headlight, rod, carriage, roof, door, step);
    g.userData.boardingDoor = door;
    return g;
  },

  /**
   * 拱頂黃銅車廂門（維持 leafPivot / statusOrb）
   */
  createDoorway(locked = true) {
    const g = new THREE.Group();
    const frameMat = getBrassMat();
    const doorMat = getWoodMat();

    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.4, 0.24), frameMat);
    frame.position.y = 1.2;
    const archTop = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.24, 14, 1, false, 0, Math.PI), frameMat);
    archTop.rotation.z = Math.PI / 2;
    archTop.rotation.y = Math.PI / 2;
    archTop.position.y = 2.4;

    const leafPivot = new THREE.Group();
    leafPivot.position.set(-0.56, 1.15, 0.04);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.12, 2.12, 0.12), doorMat);
    leaf.position.x = 0.56;
    const panelInset = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.9, 0.15), frameMat);
    panelInset.position.set(0.56, -0.35, 0);
    const windowGlass = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.65, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x99c4e0, emissive: 0x264b6b, emissiveIntensity: 0.5 })
    );
    windowGlass.position.set(0.56, 0.5, 0);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), frameMat);
    knob.position.set(0.98, -0.05, 0.1);
    leafPivot.add(leaf, panelInset, windowGlass, knob);

    const statusOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 10, 10),
      new THREE.MeshStandardMaterial({
        color: locked ? 0xb52b3b : 0x62d68d,
        emissive: locked ? 0x8f1a28 : 0x3ba866,
        emissiveIntensity: 1.25
      })
    );
    statusOrb.position.set(0, 2.65, 0.14);

    g.add(frame, archTop, leafPivot, statusOrb);
    g.userData.leafPivot = leafPivot;
    g.userData.statusOrb = statusOrb;
    return g;
  },

  /**
   * 雕花古董時鐘（供場景 1, 2, 7 共用）
   */
  createVintageClock(radius = 0.6, timeStr = "23:59", glowing = false) {
    const g = new THREE.Group();
    const brass = getBrassMat();
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.18, 24), brass);
    rim.rotation.x = Math.PI / 2;
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.03, radius * 0.07, 8, 24), brass);
    outerRing.position.z = 0.06;

    const face = new THREE.Mesh(
      new THREE.CircleGeometry(radius * 0.87, 24),
      new THREE.MeshStandardMaterial({
        map: TextureFactory.getClockFaceTexture(timeStr, glowing),
        emissive: glowing ? 0xf5b342 : 0x000000,
        emissiveIntensity: glowing ? 0.38 : 0
      })
    );
    face.position.z = 0.1;

    // 頂部雙鈴耳飾
    [-radius * 0.65, radius * 0.65].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.15, 8, 8), brass);
      ear.position.set(ex, radius * 0.98, 0);
      g.add(ear);
    });
    const finial = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.14, radius * 0.3, 8), brass);
    finial.position.set(0, radius * 1.15, 0);

    g.add(rim, outerRing, face, finial);
    g.userData.clockFace = face;
    return g;
  },

  /**
   * 復古黃銅售票機（含立體按鍵、出票口、齒輪裝飾）
   */
  createTicketMachine() {
    const g = new THREE.Group();
    const emeraldMetal = new THREE.MeshStandardMaterial({ color: 0x1d4a44, roughness: 0.45, metalness: 0.38 });
    const brass = getBrassMat();

    const base = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.25, 1.0), brass);
    base.position.y = 0.125;
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.75, 0.88), emeraldMetal);
    body.position.y = 1.12;
    body.castShadow = true;
    const domeTop = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.88, 12, 1, false, 0, Math.PI), brass);
    domeTop.rotation.z = Math.PI / 2;
    domeTop.rotation.y = Math.PI / 2;
    domeTop.position.y = 1.98;

    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.72, 0.42),
      new THREE.MeshStandardMaterial({ color: 0x111820, emissive: 0x000000, emissiveIntensity: 0 })
    );
    screen.position.set(0, 1.56, 0.45);

    // 3x3 黃銅數字按鍵與出票口
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        const key = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, 0.06), brass);
        key.position.set(-0.18 + c * 0.18, 1.18 - r * 0.14, 0.46);
        g.add(key);
      }
    }
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.1, 0.08), brass);
    slot.position.set(0, 0.65, 0.45);
    const sideGear = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 10), brass);
    sideGear.rotation.z = Math.PI / 2;
    sideGear.position.set(0.6, 1.2, 0);

    g.add(base, body, domeTop, screen, slot, sideGear);
    g.userData.screen = screen;
    return g;
  },

  /**
   * 復古豪華餐車長桌（含餐巾跑道、銀盤酒杯刀叉、三叉燭台）
   */
  createOrnateDiningTable() {
    const g = new THREE.Group();
    const wood = getWoodMat();
    const brass = getBrassMat();
    const silverMat = new THREE.MeshStandardMaterial({ color: 0xe3eaf2, metalness: 0.82, roughness: 0.22 });

    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 1.4), wood);
    tableTop.position.y = 0.75;
    tableTop.castShadow = true;
    const runner = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.02, 0.65),
      new THREE.MeshStandardMaterial({ color: 0xf4ead2, roughness: 0.85 })
    );
    runner.position.y = 0.83;

    [-1.1, 1.1].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.72, 10), brass);
      leg.position.set(lx, 0.36, 0);
      g.add(leg);
    });

    const plates = [-0.95, 0, 0.95].map((px) => {
      const set = new THREE.Group();
      set.position.set(px, 0.84, 0.2);
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.045, 14), silverMat);
      const goblet = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.03, 0.18, 8),
        new THREE.MeshStandardMaterial({ color: 0x99283c, transparent: true, opacity: 0.85 })
      );
      goblet.position.set(0.22, 0.09, -0.14);
      set.add(plate, goblet);
      g.add(set);
      return set;
    });

    // 三叉黃銅燭台
    const candelabrum = new THREE.Group();
    candelabrum.position.set(0, 0.84, -0.22);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, 0.25, 10), brass);
    stem.position.y = 0.125;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.04, 0.04), brass);
    arm.position.y = 0.22;
    candelabrum.add(stem, arm);

    const flames = [-0.18, 0, 0.18].map((cx) => {
      const candle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.04, 0.18, 8),
        new THREE.MeshStandardMaterial({ color: 0xfbf2da })
      );
      candle.position.set(cx, 0.31, 0);
      const flame = new THREE.Mesh(
        new THREE.SphereGeometry(0.05, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0xffd269, emissive: 0xffa629, emissiveIntensity: 1.55 })
      );
      flame.position.set(cx, 0.44, 0);
      candelabrum.add(candle, flame);
      return flame;
    });
    g.add(tableTop, runner, candelabrum);
    g.userData.plates = plates;
    g.userData.candleFlames = flames;
    return g;
  },

  /**
   * 雙層黃銅餐車推車（維持 cartDrawer / locketGlow）
   */
  createServingCart() {
    const g = new THREE.Group();
    const wood = getWoodMat();
    const brass = getBrassMat();

    [
      [-0.48, -0.3],
      [0.48, -0.3],
      [-0.48, 0.3],
      [0.48, 0.3]
    ].forEach(([wx, wz]) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 10), brass);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, 0.09, wz);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.8, 8), brass);
      leg.position.set(wx, 0.5, wz);
      g.add(wheel, leg);
    });

    const trayLow = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.75), wood);
    trayLow.position.y = 0.28;
    const trayMid = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.34, 0.75), wood);
    trayMid.position.y = 0.68;
    const pushBar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.75, 8), brass);
    pushBar.rotation.x = Math.PI / 2;
    pushBar.position.set(-0.62, 0.96, 0);

    const cartDrawer = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.22, 0.12), brass);
    cartDrawer.position.set(0, 0.66, 0.38);
    const locketGlow = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.12),
      new THREE.MeshStandardMaterial({ color: 0xffe082, emissive: 0xd4a84b, emissiveIntensity: 1.2 })
    );
    locketGlow.position.set(0, 1.0, 0);

    g.add(trayLow, trayMid, pushBar, cartDrawer, locketGlow);
    g.userData.cartDrawer = cartDrawer;
    g.userData.locketGlow = locketGlow;
    return g;
  },

  /**
   * 雕花神秘八音盒（維持 cylinder）
   */
  createMusicBox() {
    const g = new THREE.Group();
    const wood = getWoodMat();
    const brass = getBrassMat();

    const stand = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.75, 0.9), wood);
    stand.position.y = 0.375;
    const boxBody = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.26, 0.48), wood);
    boxBody.position.y = 0.88;
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.05, 0.48), brass);
    lid.position.set(0, 1.18, -0.22);
    lid.rotation.x = -1.1;
    const crank = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.04), brass);
    crank.position.set(0.38, 0.88, 0);

    const cylinder = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.085, 0.38, 12),
      new THREE.MeshStandardMaterial({ color: 0xffe082, emissive: 0xd4a84b, emissiveIntensity: 0.7 })
    );
    cylinder.rotation.z = Math.PI / 2;
    cylinder.position.y = 1.03;

    g.add(stand, boxBody, lid, crank, cylinder);
    g.userData.cylinder = cylinder;
    return g;
  },

  /**
   * 黃銅大喇叭留聲機（維持 vinylDisk / horn）
   */
  createGramophone() {
    const g = new THREE.Group();
    const wood = getWoodMat();
    const brass = getBrassMat();

    const gBase = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 0.65, 8), wood);
    gBase.position.y = 0.325;
    const trim = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.08, 8), brass);
    trim.position.y = 0.64;

    const vinylDisk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.03, 18),
      new THREE.MeshStandardMaterial({ color: 0x1c222b, roughness: 0.35 })
    );
    vinylDisk.position.y = 0.7;

    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.04), brass);
    arm.position.set(0.22, 0.75, 0);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.35, 8), brass);
    neck.position.set(-0.22, 0.85, -0.1);
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.52, 12), brass);
    horn.position.set(-0.08, 1.12, -0.05);
    horn.rotation.z = -0.72;

    g.add(gBase, trim, vinylDisk, arm, neck, horn);
    g.userData.vinylDisk = vinylDisk;
    g.userData.horn = horn;
    return g;
  },

  /**
   * 巨型星環時間機械（維持 rings / coreSun）
   */
  createTimeMachine() {
    const g = new THREE.Group();
    const brass = getBrassMat();

    const basePedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.4, 0.65, 8), brass);
    basePedestal.position.y = 0.325;

    for (let i = 0; i < 4; i += 1) {
      const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.65, 8), brass);
      strut.position.set(Math.cos(ang) * 0.92, 1.35, Math.sin(ang) * 0.92);
      g.add(strut);
    }

    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.09, 10, 28), brass);
    outerRing.position.y = 1.92;
    const midRing = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.075, 10, 24), brass);
    midRing.position.y = 1.92;
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.06, 10, 20), brass);
    innerRing.position.y = 1.92;

    const coreSun = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.32),
      new THREE.MeshStandardMaterial({ color: 0xffe49e, emissive: 0xd4a84b, emissiveIntensity: 0.7 })
    );
    coreSun.position.y = 1.92;

    g.add(basePedestal, outerRing, midRing, innerRing, coreSun);
    g.userData.rings = [outerRing, midRing, innerRing];
    g.userData.coreSun = coreSun;
    return g;
  }
};
