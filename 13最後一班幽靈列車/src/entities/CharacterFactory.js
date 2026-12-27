/**
 * Isometric Stylized 3D 人物工廠
 * 頭部比例略大、清晰服裝、立體五官、專屬飾品與幽靈／記憶光澤切換
 */

import * as THREE from "three";

function createToonMaterial(color, options = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: options.roughness ?? 0.62,
    metalness: options.metalness ?? 0.08,
    transparent: Boolean(options.transparent),
    opacity: options.opacity ?? 1,
    emissive: options.emissive ?? 0x000000,
    emissiveIntensity: options.emissiveIntensity ?? 0
  });
}

function buildStylizedHuman({
  coatColor,
  vestColor = 0x262936,
  hairColor = 0x3b2618,
  headColor = 0xf2d3b3,
  accentColor = 0xd4a84b,
  hat = false,
  hatFlat = false,
  ghost = false,
  scale = 1
}) {
  const group = new THREE.Group();

  const bodyMat = createToonMaterial(coatColor, {
    transparent: ghost,
    opacity: ghost ? 0.78 : 1,
    emissive: ghost ? 0x2f7f8c : 0x000000,
    emissiveIntensity: ghost ? 0.35 : 0
  });
  const vestMat = createToonMaterial(vestColor, {
    transparent: ghost,
    opacity: ghost ? 0.8 : 1,
    emissive: ghost ? 0x245e68 : 0x000000,
    emissiveIntensity: ghost ? 0.28 : 0
  });
  const headMat = createToonMaterial(ghost ? 0xd9f2f7 : headColor, {
    transparent: ghost,
    opacity: ghost ? 0.85 : 1,
    emissive: ghost ? 0x2d6b78 : 0x000000,
    emissiveIntensity: ghost ? 0.28 : 0
  });
  const hairMat = createToonMaterial(ghost ? 0x98bac4 : hairColor, {
    transparent: ghost,
    opacity: ghost ? 0.85 : 1,
    emissive: ghost ? 0x235561 : 0x000000,
    emissiveIntensity: ghost ? 0.2 : 0
  });
  const accentMat = createToonMaterial(accentColor, { metalness: 0.55, roughness: 0.32 });
  const darkMat = createToonMaterial(0x1b1920, { roughness: 0.7 });

  // 1. 雙腿與皮鞋底座
  [-0.11, 0.11].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.48, 10), vestMat);
    leg.position.set(lx, 0.28, 0);
    leg.castShadow = true;
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.24), darkMat);
    shoe.position.set(lx, 0.05, 0.04);
    shoe.castShadow = true;
    group.add(leg, shoe);
  });

  // 2. 大衣下擺、收腰身軀、腰帶與扣環
  const coatSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.42, 12), bodyMat);
  coatSkirt.position.y = 0.6;
  coatSkirt.castShadow = true;

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.25, 0.44, 12), bodyMat);
  torso.position.y = 1.0;
  torso.castShadow = true;

  const vest = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.08), vestMat);
  vest.position.set(0, 0.99, 0.21);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.255, 0.07, 14), darkMat);
  belt.position.y = 0.78;
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.09, 0.05), accentMat);
  buckle.position.set(0, 0.78, 0.255);

  // 開襟翻領與雙排鈕扣
  [-0.09, 0.09].forEach((cx) => {
    const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.05), accentMat);
    lapel.position.set(cx, 1.06, 0.23);
    lapel.rotation.z = cx < 0 ? 0.22 : -0.22;
    group.add(lapel);
  });
  for (let i = 0; i < 3; i += 1) {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), accentMat);
    btn.position.set(0, 0.88 + i * 0.1, 0.26);
    group.add(btn);
  }

  group.add(coatSkirt, torso, vest, belt, buckle);

  // 3. 頭部、頭髮、雙耳與卡通五官（含高光白點大眼、眉毛、小鼻與嘴角）
  const headPivot = new THREE.Group();
  headPivot.position.y = 1.5;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.295, 16, 14), headMat);
  head.castShadow = true;
  headPivot.add(head);

  // 頭髮後蓋與瀏海
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.31, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hairCap.rotation.x = -0.24;
  hairCap.position.y = 0.03;
  headPivot.add(hairCap);

  // 雙耳
  [-0.29, 0.29].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), headMat);
    ear.position.set(ex, -0.02, 0);
    headPivot.add(ear);
  });

  // 雙眼＋白色高光＋眉毛
  const eyeWhiteMat = createToonMaterial(0xffffff);
  [-0.105, 0.105].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), darkMat);
    eye.position.set(ex, 0.01, 0.26);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 6), eyeWhiteMat);
    glint.position.set(ex + 0.014, 0.025, 0.295);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.02), hairMat);
    brow.position.set(ex, 0.08, 0.27);
    headPivot.add(eye, glint, brow);
  });

  // 小鼻頭與嘴巴
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), headMat);
  nose.position.set(0, -0.03, 0.29);
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.018, 0.02), darkMat);
  mouth.position.set(0, -0.1, 0.275);
  headPivot.add(nose, mouth);

  if (hat) {
    const brim = new THREE.Mesh(
      new THREE.CylinderGeometry(hatFlat ? 0.34 : 0.37, hatFlat ? 0.34 : 0.37, 0.045, 16),
      bodyMat
    );
    brim.position.y = 0.24;
    const crown = new THREE.Mesh(
      new THREE.CylinderGeometry(hatFlat ? 0.25 : 0.27, 0.29, hatFlat ? 0.16 : 0.22, 16),
      bodyMat
    );
    crown.position.y = 0.34;
    const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.285, 0.05, 16), accentMat);
    hatBand.position.y = 0.27;
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.04), accentMat);
    badge.position.set(0, 0.34, 0.28);
    headPivot.add(brim, crown, hatBand, badge);
  }
  group.add(headPivot);

  // 4. 手臂、袖口翻摺與手掌
  const armPivotL = new THREE.Group();
  armPivotL.position.set(-0.29, 1.12, 0);
  const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.46, 8), bodyMat);
  armL.position.y = -0.22;
  const cuffL = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.07, 8), accentMat);
  cuffL.position.y = -0.42;
  const handL = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), headMat);
  handL.position.y = -0.49;
  armPivotL.add(armL, cuffL, handL);
  armPivotL.rotation.z = 0.18;

  const armPivotR = new THREE.Group();
  armPivotR.position.set(0.29, 1.12, 0);
  const armR = armL.clone();
  const cuffR = cuffL.clone();
  const handR = handL.clone();
  armPivotR.add(armR, cuffR, handR);
  armPivotR.rotation.z = -0.18;
  group.add(armPivotL, armPivotR);

  group.scale.setScalar(scale);
  group.userData.bodyMat = bodyMat;
  group.userData.headMat = headMat;
  group.userData.ghostBodyMats = [bodyMat, vestMat];
  group.userData.ghostHeadMats = [headMat, hairMat];
  group.userData.headPivot = headPivot;
  group.userData.armPivotL = armPivotL;
  group.userData.armPivotR = armPivotR;
  return group;
}

export const CharacterFactory = {
  createPlayer() {
    const player = buildStylizedHuman({
      coatColor: 0x1f4959,
      vestColor: 0x2b3642,
      hairColor: 0x3b2516,
      accentColor: 0xd4a84b,
      scale: 0.96
    });
    // 旅人圍巾與斜背皮革郵差包
    const scarfMat = createToonMaterial(0xc99c5b);
    const scarfNeck = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.06, 8, 16), scarfMat);
    scarfNeck.rotation.x = Math.PI / 2;
    scarfNeck.position.y = 1.24;
    const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.3, 0.06), scarfMat);
    scarfTail.position.set(0.12, 1.08, 0.21);
    const bag = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.26, 0.28),
      createToonMaterial(0x6e3d21)
    );
    bag.position.set(-0.3, 0.76, -0.02);
    player.add(scarfNeck, scarfTail, bag);
    return player;
  },

  createConductor() {
    const conductor = buildStylizedHuman({
      coatColor: 0x171a26,
      vestColor: 0x262938,
      hairColor: 0x5c5d66,
      accentColor: 0xf0c254,
      hat: true,
      scale: 1.08
    });
    // 金色雙肩章與胸前懷錶鍊
    const goldMat = createToonMaterial(0xf0c254, { metalness: 0.75, roughness: 0.25 });
    [-0.26, 0.26].forEach((sx) => {
      const ep = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.14), goldMat);
      ep.position.set(sx, 1.22, 0);
      conductor.add(ep);
    });
    const chain = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.015, 6, 12, Math.PI),
      goldMat
    );
    chain.rotation.z = Math.PI;
    chain.position.set(0.08, 0.88, 0.24);
    conductor.add(chain);

    // 鏤空銅框提燈
    const lanternGroup = new THREE.Group();
    lanternGroup.position.set(0.38, 0.56, 0.18);
    const glass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.11, 0.22, 8),
      new THREE.MeshStandardMaterial({
        color: 0xffdf80,
        emissive: 0xf5b342,
        emissiveIntensity: 1.45
      })
    );
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.1, 8), goldMat);
    cap.position.y = 0.14;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 8), goldMat);
    base.position.y = -0.12;
    lanternGroup.add(glass, cap, base);
    conductor.add(lanternGroup);
    return conductor;
  },

  createLittleGirl() {
    const girl = buildStylizedHuman({
      coatColor: 0x82283c,
      vestColor: 0xf4ead2,
      hairColor: 0x4d311e,
      accentColor: 0xf5d487,
      ghost: true,
      scale: 0.78
    });
    // 雙馬尾與蝴蝶結
    const hairMat = girl.userData.ghostHeadMats[1];
    [-0.28, 0.28].forEach((px) => {
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.28, 8), hairMat);
      tail.position.set(px, 1.42, -0.08);
      tail.rotation.z = px < 0 ? 0.35 : -0.35;
      girl.add(tail);
    });
    // 立體泰迪熊玩偶
    const bear = new THREE.Group();
    bear.position.set(-0.2, 0.86, 0.3);
    const bearMat = createToonMaterial(0xb8895c);
    const bBody = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), bearMat);
    const bHead = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), bearMat);
    bHead.position.y = 0.14;
    const earL = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), bearMat);
    earL.position.set(-0.06, 0.21, 0);
    const earR = earL.clone();
    earR.position.x = 0.06;
    bear.add(bBody, bHead, earL, earR);
    girl.add(bear);
    return girl;
  },

  createElderlyLady() {
    const lady = buildStylizedHuman({
      coatColor: 0x5c293c,
      vestColor: 0x7d4c5c,
      hairColor: 0xd0d4dc,
      accentColor: 0xe6b84c,
      ghost: true,
      scale: 0.95
    });
    // 銀灰盤髮髻與暖杏披肩
    const bun = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 10, 10),
      lady.userData.ghostHeadMats[1]
    );
    bun.position.set(0, 1.68, -0.22);
    const shawl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.27, 0.34, 0.22, 12),
      createToonMaterial(0xd9c29c, { transparent: true, opacity: 0.85 })
    );
    shawl.position.y = 1.15;
    lady.add(bun, shawl);
    return lady;
  },

  createRetiredSoldier() {
    const soldier = buildStylizedHuman({
      coatColor: 0x2f4a3c,
      vestColor: 0x223329,
      hairColor: 0xc8ccd4,
      accentColor: 0xd4a84b,
      hat: true,
      hatFlat: true,
      ghost: true,
      scale: 1.0
    });
    // 胸前 3 枚紅金勳章與灰白鬍鬚
    const medalColors = [0xd4a84b, 0xb8303e, 0xd4a84b];
    medalColors.forEach((col, idx) => {
      const medal = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.08, 0.03),
        createToonMaterial(col, { metalness: 0.6 })
      );
      medal.position.set(-0.1 + idx * 0.06, 1.08, 0.26);
      soldier.add(medal);
    });
    const mustache = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.04, 0.05),
      soldier.userData.ghostHeadMats[1]
    );
    mustache.position.set(0, 1.43, 0.29);
    soldier.add(mustache);
    return soldier;
  },

  createMysteryMan() {
    const man = buildStylizedHuman({
      coatColor: 0x223b59,
      vestColor: 0x162436,
      hairColor: 0xaab2bf,
      accentColor: 0xf0c254,
      ghost: true,
      scale: 1.02
    });
    // 單片金框眼鏡與立領披風
    const monocle = new THREE.Mesh(
      new THREE.TorusGeometry(0.055, 0.01, 6, 12),
      createToonMaterial(0xf0c254, { metalness: 0.8 })
    );
    monocle.position.set(0.105, 1.51, 0.29);
    const cape = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.36, 0.55, 12, 1, true, Math.PI * 0.5, Math.PI),
      man.userData.bodyMat
    );
    cape.position.y = 0.96;
    man.add(monocle, cape);
    return man;
  },

  /**
   * 依記憶是否恢復切換幽靈角色的整身發光質感
   */
  applyMemoryVisual(characterGroup, restored) {
    const bodyMats = characterGroup?.userData?.ghostBodyMats || [];
    const headMats = characterGroup?.userData?.ghostHeadMats || [];
    bodyMats.forEach((mat) => {
      if (restored) {
        mat.opacity = 0.96;
        mat.emissive.setHex(0xd49b35);
        mat.emissiveIntensity = 0.28;
      } else {
        mat.opacity = 0.76;
        mat.emissive.setHex(0x2f7f8c);
        mat.emissiveIntensity = 0.34;
      }
    });
    headMats.forEach((mat) => {
      if (restored) {
        mat.opacity = 0.98;
        mat.emissive.setHex(0xf5c76b);
        mat.emissiveIntensity = 0.22;
      } else {
        mat.opacity = 0.84;
        mat.emissive.setHex(0x2d6b78);
        mat.emissiveIntensity = 0.25;
      }
    });
  },

  /**
   * 角色待機柔和呼吸與微動動畫
   */
  animateIdle(characterGroup, elapsed, phase = 0) {
    if (!characterGroup) return;
    characterGroup.position.y = Math.sin(elapsed * 1.9 + phase) * 0.025;
    if (characterGroup.userData.headPivot) {
      characterGroup.userData.headPivot.rotation.y = Math.sin(elapsed * 0.9 + phase) * 0.08;
    }
    if (characterGroup.userData.armPivotL && characterGroup.userData.armPivotR) {
      const sway = Math.sin(elapsed * 1.6 + phase) * 0.05;
      characterGroup.userData.armPivotL.rotation.x = sway;
      characterGroup.userData.armPivotR.rotation.x = -sway;
    }
  }
};
