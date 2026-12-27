/**
 * 等角微縮建築與牆壁／地板細節工廠（ArchitectureFactory）
 * 所有建立的 Mesh 皆為純環境裝飾，絕不附加 userData.objectId 以免干擾 Raycasting
 */

import * as THREE from "three";

export const ArchitectureFactory = {
  /**
   * 微縮模型外框基座滾邊與四角黃銅護角包邊
   */
  addDioramaBaseTrim(root, width, depth, woodMat, brassMat, centerZ = 0) {
    const hw = width / 2;
    const hd = depth / 2;
    const frameH = 0.42;
    const frameY = -0.18;

    const frontTrim = new THREE.Mesh(new THREE.BoxGeometry(width + 0.14, frameH, 0.1), woodMat);
    frontTrim.position.set(0, frameY, centerZ + hd + 0.04);
    const frontBrass = new THREE.Mesh(new THREE.BoxGeometry(width + 0.16, 0.055, 0.12), brassMat);
    frontBrass.position.set(0, 0.02, centerZ + hd + 0.04);

    const rightTrim = new THREE.Mesh(new THREE.BoxGeometry(0.1, frameH, depth + 0.14), woodMat);
    rightTrim.position.set(hw + 0.04, frameY, centerZ);
    const rightBrass = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.055, depth + 0.16), brassMat);
    rightBrass.position.set(hw + 0.04, 0.02, centerZ);

    root.add(frontTrim, frontBrass, rightTrim, rightBrass);

    // 四角黃銅保護角鐵
    [
      [-hw - 0.03, centerZ - hd - 0.03],
      [hw + 0.03, centerZ - hd - 0.03],
      [-hw - 0.03, centerZ + hd + 0.03],
      [hw + 0.03, centerZ + hd + 0.03]
    ].forEach(([cx, cz]) => {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.22, frameH + 0.05, 0.22), brassMat);
      cap.position.set(cx, frameY + 0.02, cz);
      root.add(cap);
    });
  },

  /**
   * 幫 L 型遠側兩面高牆（-Z 與 -X）補齊完整立體踢腳板、護牆線框、黃銅腰線、頂部簷口與轉角立柱
   */
  addWallMoldings(root, { width, depth, wallZ, leftX, height, waistY = 1.12, woodMat, brassMat }) {
    // -Z 後牆踢腳板、雙層腰線與頂部雙層簷口
    const backBase = new THREE.Mesh(new THREE.BoxGeometry(width, 0.2, 0.34), woodMat);
    backBase.position.set(0, 0.1, wallZ + 0.06);
    const backWaistTop = new THREE.Mesh(new THREE.BoxGeometry(width, 0.07, 0.34), brassMat);
    backWaistTop.position.set(0, waistY + 0.05, wallZ + 0.06);
    const backCrownBrass = new THREE.Mesh(new THREE.BoxGeometry(width + 0.1, 0.08, 0.38), brassMat);
    backCrownBrass.position.set(0, height - 0.02, wallZ + 0.07);
    root.add(backBase, backWaistTop, backCrownBrass);

    // -X 左牆踢腳板、腰線與頂部簷口
    const leftBase = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.2, depth), woodMat);
    leftBase.position.set(leftX + 0.06, 0.1, 0);
    const leftWaistTop = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, depth), brassMat);
    leftWaistTop.position.set(leftX + 0.06, waistY + 0.05, 0);
    const leftCrown = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, depth + 0.1), woodMat);
    leftCrown.position.set(leftX + 0.07, height, 0);
    const leftCrownBrass = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.06, depth + 0.12), brassMat);
    leftCrownBrass.position.set(leftX + 0.07, height - 0.08, 0);
    root.add(leftBase, leftWaistTop, leftCrown, leftCrownBrass);

    // 左牆護牆方格凸板
    [-1.6, 1.6].forEach((lz) => {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.68, 1.35), woodMat);
      panel.position.set(leftX + 0.16, 0.62, lz);
      root.add(panel);
    });

    // 內轉角立體柱（-X, -Z 交角處）
    const cornerCol = new THREE.Mesh(new THREE.BoxGeometry(0.42, height + 0.12, 0.42), brassMat);
    cornerCol.position.set(leftX + 0.08, height / 2, wallZ + 0.08);
    root.add(cornerCol);
  },

  /**
   * 沿後牆建立帶柱礎、柱身與柱頭的立體歐式壁柱，並於牆頂延伸短段車廂天花橫肋
   */
  addWallPilastersAndRibs(root, xPositions, wallZ, height, woodMat, brassMat) {
    xPositions.forEach((px) => {
      // 柱礎
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, 0.28), brassMat);
      plinth.position.set(px, 0.14, wallZ + 0.16);
      // 柱身
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.24, height - 0.5, 0.22), woodMat);
      shaft.position.set(px, height / 2, wallZ + 0.15);
      // 柱頭
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 0.3), brassMat);
      cap.position.set(px, height - 0.15, wallZ + 0.16);
      // 短段天花橫肋（僅伸出 0.85 單位，不遮俯視）
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.9), woodMat);
      rib.position.set(px, height - 0.04, wallZ + 0.52);
      const ribTrim = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.92), brassMat);
      ribTrim.position.set(px, height - 0.12, wallZ + 0.52);

      root.add(plinth, shaft, cap, rib, ribTrim);
    });
  },

  /**
   * 復古工業懸吊燈具（電線＋搪瓷燈罩＋暖黃燈泡＋點光源）
   */
  addHangingIndustrialLamp(root, x, y, z, brassMat) {
    const cord = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.65, 6),
      new THREE.MeshStandardMaterial({ color: 0x1d2026 })
    );
    cord.position.set(x, y + 0.42, z);
    const shade = new THREE.Mesh(
      new THREE.ConeGeometry(0.32, 0.2, 12, 1, true),
      new THREE.MeshStandardMaterial({ color: 0x1e4a44, roughness: 0.4, metalness: 0.5, side: THREE.DoubleSide })
    );
    shade.position.set(x, y + 0.12, z);
    const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 8), brassMat);
    socket.position.set(x, y + 0.22, z);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xffe49e, emissive: 0xf5b849, emissiveIntensity: 1.55 })
    );
    bulb.position.set(x, y + 0.02, z);
    const light = new THREE.PointLight(0xffd78c, 2.1, 9.5);
    light.position.set(x, y - 0.08, z);
    root.add(cord, shade, socket, bulb, light);
  },

  /**
   * 場景 5 控制室專用：牆面雙道立體黃銅蒸汽管與法蘭接環
   */
  addSteamPipes(root, wallZ, length, brassMat) {
    [2.78, 3.04].forEach((py, idx) => {
      const pipe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, length - 0.6, 10),
        idx === 0 ? brassMat : new THREE.MeshStandardMaterial({ color: 0x6b7b8f, metalness: 0.65, roughness: 0.35 })
      );
      pipe.rotation.z = Math.PI / 2;
      pipe.position.set(0, py, wallZ + 0.22);
      root.add(pipe);

      for (let fx = -4.5; fx <= 4.5; fx += 2.25) {
        const flange = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.025, 6, 12), brassMat);
        flange.rotation.y = Math.PI / 2;
        flange.position.set(fx, py, wallZ + 0.22);
        root.add(flange);
      }
    });
  },

  /**
   * 場景 6 記憶車廂專用：地板立體發光金青時間裂縫光帶
   */
  addGlowingFloorRifts(root) {
    const riftMat = new THREE.MeshStandardMaterial({
      color: 0x8ef2ea,
      emissive: 0x45d4c8,
      emissiveIntensity: 1.5,
      roughness: 0.2
    });
    const borderMat = new THREE.MeshStandardMaterial({ color: 0x2a1a12, roughness: 0.85 });

    [
      [-3.5, 0.2, 2.2, 0.14, 0.25],
      [-1.0, 0.6, 2.8, 0.16, -0.18],
      [1.8, -0.3, 2.5, 0.14, 0.32],
      [3.8, 0.7, 1.8, 0.12, -0.24]
    ].forEach(([rx, rz, len, w, rotY]) => {
      const outer = new THREE.Mesh(new THREE.BoxGeometry(len + 0.16, 0.025, w + 0.12), borderMat);
      outer.position.set(rx, 0.012, rz);
      outer.rotation.y = rotY;
      const glow = new THREE.Mesh(new THREE.BoxGeometry(len, 0.032, w), riftMat);
      glow.position.set(rx, 0.018, rz);
      glow.rotation.y = rotY;
      root.add(outer, glow);
    });
  },

  /**
   * 場景 7 不存在車廂專用：不同年代城市天際線立體窗景
   */
  addSkylineWindow(root, x, y, z, accentColor, skylineType, brassMat) {
    const g = new THREE.Group();
    g.position.set(x, y, z);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.05, 1.48, 0.12), brassMat);
    const bg = new THREE.Mesh(
      new THREE.PlaneGeometry(1.82, 1.26),
      new THREE.MeshStandardMaterial({ color: accentColor, emissive: accentColor, emissiveIntensity: 0.72 })
    );
    bg.position.z = 0.07;

    // 十字窗欞
    const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.32, 0.14), brassMat);
    mullionV.position.z = 0.05;
    const mullionH = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.06, 0.14), brassMat);
    mullionH.position.z = 0.05;

    // 剪影天際線建築（不同年代高度組合）
    const silMat = new THREE.MeshStandardMaterial({ color: 0x0d1524, roughness: 0.85 });
    const heights =
      skylineType === "1920"
        ? [0.42, 0.65, 0.35, 0.58, 0.38]
        : skylineType === "1994"
        ? [0.55, 0.45, 0.78, 0.48, 0.62]
        : [0.35, 0.88, 0.68, 0.92, 0.5];

    heights.forEach((h, idx) => {
      const bld = new THREE.Mesh(new THREE.BoxGeometry(0.26, h, 0.03), silMat);
      bld.position.set(-0.66 + idx * 0.33, -0.62 + h / 2, 0.085);
      g.add(bld);
    });

    g.add(frame, bg, mullionV, mullionH);
    root.add(g);
  },

  /**
   * 場景 8 終點站專用：中央同心金色星盤圓環與通往黎明大門的紅金大道地毯
   */
  addCeremonialFloorPattern(root, centerX, centerZ, brassMat, carpetMat) {
    // 紅金大道地毯
    const runner = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.03, 2.3), carpetMat);
    runner.position.set(0.6, 0.015, 0);
    runner.receiveShadow = true;
    root.add(runner);

    [-1.18, 1.18].forEach((rz) => {
      const edge = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.04, 0.07), brassMat);
      edge.position.set(0.6, 0.02, rz);
      root.add(edge);
    });

    // 同心金色星盤圓環
    [1.65, 2.25, 2.8].forEach((rad) => {
      const ring = new THREE.Mesh(new THREE.RingGeometry(rad - 0.06, rad, 36), brassMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(centerX, 0.036, centerZ);
      root.add(ring);
    });

    // 8 道放射金線
    for (let i = 0; i < 8; i += 1) {
      const ang = (i / 8) * Math.PI * 2;
      const ray = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.025, 0.045), brassMat);
      ray.position.set(centerX + Math.cos(ang) * 1.4, 0.035, centerZ + Math.sin(ang) * 1.4);
      ray.rotation.y = -ang;
      root.add(ray);
    }
  }
};
