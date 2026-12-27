/**
 * 手繪質感材質工廠（Hand-Painted Canvas Textures）
 * 512x512 高解析明亮手繪木材、歐式石磚、復古壁紙、地毯、黃銅、鐘面與凹凸貼圖
 */

import * as THREE from "three";

const textureCache = new Map();

function makeCanvasTexture(
  key,
  width,
  height,
  drawFn,
  repeatX = 1,
  repeatY = 1,
  isLinear = false
) {
  if (textureCache.has(key)) {
    return textureCache.get(key);
  }
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  drawFn(ctx, width, height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isLinear ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  if (repeatX > 1 || repeatY > 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

export const TextureFactory = {
  /**
   * 場景 1：明亮藍灰歐式潮濕石磚月台地坪
   */
  getWetStoneTexture() {
    return makeCanvasTexture(
      "wet_stone_v2",
      512,
      512,
      (ctx, w, h) => {
        ctx.fillStyle = "#3f526c";
        ctx.fillRect(0, 0, w, h);

        const cols = 4;
        const rows = 4;
        const cw = w / cols;
        const ch = h / rows;

        for (let r = 0; r < rows; r += 1) {
          for (let c = 0; c < cols; c += 1) {
            const offset = r % 2 === 0 ? 0 : cw * 0.5;
            const x = (c * cw + offset) % w;
            const y = r * ch;
            const delta = ((r * 11 + c * 17) % 24) - 10;
            const cr = 74 + delta;
            const cg = 95 + delta;
            const cb = 122 + delta;

            ctx.fillStyle = `rgb(${cr}, ${cg}, ${cb})`;
            ctx.fillRect(x + 3, y + 3, cw - 6, ch - 6);

            // 石磚左上斜角磨邊高光
            ctx.fillStyle = "rgba(210, 228, 248, 0.22)";
            ctx.fillRect(x + 4, y + 4, cw - 8, 5);
            ctx.fillRect(x + 4, y + 4, 5, ch - 8);

            // 右下微陰影
            ctx.fillStyle = "rgba(18, 26, 40, 0.25)";
            ctx.fillRect(x + 4, y + ch - 8, cw - 8, 4);

            // 潮濕反光水漬筆觸
            ctx.fillStyle = "rgba(185, 215, 245, 0.16)";
            ctx.beginPath();
            ctx.ellipse(x + cw * 0.45, y + ch * 0.52, cw * 0.26, ch * 0.12, 0.15, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // 磚縫深線
        ctx.strokeStyle = "#222e40";
        ctx.lineWidth = 4;
        for (let r = 0; r <= rows; r += 1) {
          ctx.beginPath();
          ctx.moveTo(0, r * ch);
          ctx.lineTo(w, r * ch);
          ctx.stroke();
        }
      },
      5,
      3
    );
  },

  /**
   * 場景 1：歐式古典暖灰藍石磚牆
   */
  getStationBrickWallTexture() {
    return makeCanvasTexture(
      "station_brick_wall_v2",
      512,
      512,
      (ctx, w, h) => {
        ctx.fillStyle = "#526682";
        ctx.fillRect(0, 0, w, h);

        const rows = 8;
        const cols = 4;
        const bh = h / rows;
        const bw = w / cols;

        for (let r = 0; r < rows; r += 1) {
          const offset = r % 2 === 0 ? 0 : bw * 0.5;
          for (let c = -1; c <= cols; c += 1) {
            const x = c * bw + offset;
            const y = r * bh;
            const v = ((r * 13 + c * 23) % 22) - 8;
            ctx.fillStyle = `rgb(${84 + v}, ${104 + v}, ${130 + v})`;
            ctx.fillRect(x + 3, y + 3, bw - 6, bh - 6);

            // 磚面手繪高光與暖意歲月感
            ctx.fillStyle = "rgba(235, 224, 198, 0.14)";
            ctx.fillRect(x + 5, y + 5, bw - 10, 4);
            ctx.fillStyle = "rgba(35, 45, 62, 0.24)";
            ctx.fillRect(x + 5, y + bh - 8, bw - 10, 4);
          }
        }

        // 中段石飾腰線
        ctx.fillStyle = "#6c7f99";
        ctx.fillRect(0, h * 0.62, w, 18);
        ctx.fillStyle = "#9fb1c7";
        ctx.fillRect(0, h * 0.62, w, 4);
      },
      4,
      1
    );
  },

  /**
   * 手繪木板與拼花地板紋理
   * variant: "floor" | "dark" | "checker_floor"
   */
  getWoodTexture(variant = "dark") {
    if (variant === "checker_floor") {
      return makeCanvasTexture(
        "wood_checker_floor_v2",
        512,
        512,
        (ctx, w, h) => {
          const cells = 4;
          const cw = w / cells;
          for (let r = 0; r < cells; r += 1) {
            for (let c = 0; c < cells; c += 1) {
              const isLight = (r + c) % 2 === 0;
              const x = c * cw;
              const y = r * cw;
              ctx.fillStyle = isLight ? "#c2b092" : "#674531";
              ctx.fillRect(x, y, cw, cw);

              // 手繪紋理與磨損光澤
              ctx.fillStyle = isLight ? "rgba(255,248,230,0.18)" : "rgba(255,210,165,0.08)";
              ctx.fillRect(x + 4, y + 4, cw - 8, 8);
              ctx.strokeStyle = isLight ? "rgba(130, 105, 78, 0.28)" : "rgba(34, 18, 10, 0.35)";
              ctx.lineWidth = 2;
              for (let k = 1; k <= 3; k += 1) {
                ctx.beginPath();
                ctx.moveTo(x + 6, y + (cw / 4) * k);
                ctx.bezierCurveTo(
                  x + cw * 0.35,
                  y + (cw / 4) * k - 3,
                  x + cw * 0.7,
                  y + (cw / 4) * k + 3,
                  x + cw - 6,
                  y + (cw / 4) * k
                );
                ctx.stroke();
              }

              // 格線邊框
              ctx.strokeStyle = "#3b261a";
              ctx.lineWidth = 4;
              ctx.strokeRect(x + 1, y + 1, cw - 2, cw - 2);
            }
          }
        },
        5,
        3
      );
    }

    const isFloor = variant === "floor";
    return makeCanvasTexture(
      `wood_${variant}_v2`,
      512,
      512,
      (ctx, w, h) => {
        ctx.fillStyle = isFloor ? "#7a5239" : "#704a33";
        ctx.fillRect(0, 0, w, h);

        const planks = 6;
        const ph = h / planks;
        for (let i = 0; i < planks; i += 1) {
          const y = i * ph;
          ctx.fillStyle = i % 2 === 0 ? "rgba(255, 224, 185, 0.1)" : "rgba(45, 22, 10, 0.12)";
          ctx.fillRect(0, y, w, ph);

          // 高光緣
          ctx.fillStyle = "rgba(255, 225, 185, 0.12)";
          ctx.fillRect(0, y + 2, w, 4);

          // 手繪木紋波浪
          ctx.strokeStyle = "rgba(42, 22, 11, 0.36)";
          ctx.lineWidth = 2.5;
          for (let k = 0; k < 4; k += 1) {
            ctx.beginPath();
            const ly = y + 14 + k * 17;
            ctx.moveTo(0, ly);
            ctx.bezierCurveTo(w * 0.33, ly - 5, w * 0.66, ly + 5, w, ly);
            ctx.stroke();
          }

          // 木板橫向接縫與黃銅/木釘點
          const jointX = ((i * 173 + 90) % (w - 80)) + 40;
          ctx.fillStyle = "#321c10";
          ctx.fillRect(0, y + ph - 3, w, 3);
          ctx.fillRect(jointX, y, 3, ph);
          ctx.fillStyle = "rgba(230, 195, 130, 0.35)";
          ctx.beginPath();
          ctx.arc(jointX - 10, y + 12, 2.5, 0, Math.PI * 2);
          ctx.arc(jointX + 10, y + ph - 14, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      },
      isFloor ? 4 : 2,
      isFloor ? 2 : 2
    );
  },

  /**
   * 復古壁紙材質（emerald / crimson）
   */
  getWallpaperTexture(style = "emerald") {
    const isCrimson = style === "crimson";
    return makeCanvasTexture(
      `wallpaper_${style}_v2`,
      512,
      512,
      (ctx, w, h) => {
        ctx.fillStyle = isCrimson ? "#752b3b" : "#2f5f58";
        ctx.fillRect(0, 0, w, h);

        // 垂直絲絨條紋
        const stripes = 8;
        const sw = w / stripes;
        for (let i = 0; i < stripes; i += 1) {
          ctx.fillStyle =
            i % 2 === 0 ? "rgba(255, 240, 210, 0.08)" : "rgba(12, 22, 24, 0.14)";
          ctx.fillRect(i * sw, 0, sw, h);

          // 金色細飾條紋
          ctx.fillStyle = "rgba(225, 185, 95, 0.25)";
          ctx.fillRect(i * sw, 0, 2, h);
        }

        // 古典菱形花紋點綴
        ctx.strokeStyle = "rgba(236, 198, 112, 0.32)";
        ctx.lineWidth = 2;
        for (let y = 32; y < h; y += 64) {
          for (let x = 32; x < w; x += 64) {
            ctx.beginPath();
            ctx.moveTo(x, y - 14);
            ctx.lineTo(x + 12, y);
            ctx.lineTo(x, y + 14);
            ctx.lineTo(x - 12, y);
            ctx.closePath();
            ctx.stroke();

            ctx.fillStyle = "rgba(245, 210, 130, 0.26)";
            ctx.beginPath();
            ctx.arc(x, y, 3.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      },
      5,
      1
    );
  },

  /**
   * 華麗酒紅金邊走道地毯紋理
   */
  getCarpetTexture(variant = "royal") {
    return makeCanvasTexture(
      `carpet_${variant}_v2`,
      512,
      256,
      (ctx, w, h) => {
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, "#751d2d");
        grad.addColorStop(0.5, "#9c2b3f");
        grad.addColorStop(1, "#751d2d");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // 雙層金邊
        ctx.strokeStyle = "#e0b354";
        ctx.lineWidth = 6;
        ctx.strokeRect(0, 12, w, h - 24);
        ctx.lineWidth = 2;
        ctx.strokeRect(0, 24, w, h - 48);

        // 幾何菱花圖騰
        ctx.strokeStyle = "rgba(245, 205, 115, 0.45)";
        ctx.lineWidth = 3;
        for (let x = 48; x < w; x += 96) {
          ctx.beginPath();
          ctx.moveTo(x, h / 2 - 36);
          ctx.lineTo(x + 36, h / 2);
          ctx.lineTo(x, h / 2 + 36);
          ctx.lineTo(x - 36, h / 2);
          ctx.closePath();
          ctx.stroke();
        }
      },
      4,
      1
    );
  },

  /**
   * 灰階凹凸貼圖（石磚）
   */
  getStoneBumpTexture() {
    return makeCanvasTexture(
      "stone_bump_v2",
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = "#b8b8b8";
        ctx.fillRect(0, 0, w, h);
        const rows = 4;
        const cols = 4;
        const cw = w / cols;
        const ch = h / rows;
        ctx.strokeStyle = "#303030";
        ctx.lineWidth = 5;
        for (let r = 0; r < rows; r += 1) {
          const offset = r % 2 === 0 ? 0 : cw * 0.5;
          ctx.beginPath();
          ctx.moveTo(0, r * ch);
          ctx.lineTo(w, r * ch);
          ctx.stroke();
          for (let c = 0; c <= cols; c += 1) {
            const x = (c * cw + offset) % w;
            ctx.beginPath();
            ctx.moveTo(x, r * ch);
            ctx.lineTo(x, (r + 1) * ch);
            ctx.stroke();
          }
        }
      },
      5,
      3,
      true
    );
  },

  /**
   * 灰階凹凸貼圖（木地板）
   */
  getWoodBumpTexture() {
    return makeCanvasTexture(
      "wood_bump_v2",
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = "#c0c0c0";
        ctx.fillRect(0, 0, w, h);
        const planks = 6;
        const ph = h / planks;
        ctx.fillStyle = "#404040";
        for (let i = 0; i < planks; i += 1) {
          ctx.fillRect(0, (i + 1) * ph - 3, w, 3);
        }
      },
      4,
      2,
      true
    );
  },

  /**
   * 暗紅絨布材質（座椅、窗簾）
   */
  getCrimsonVelvetTexture() {
    return makeCanvasTexture("crimson_velvet_v2", 128, 128, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, "#8f283a");
      grad.addColorStop(0.5, "#741e2e");
      grad.addColorStop(1, "#571421");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(255, 200, 200, 0.08)";
      for (let i = 0; i < 40; i += 1) {
        ctx.fillRect((i * 19) % w, (i * 31) % h, 10, 3);
      }
    });
  },

  /**
   * 古董黃銅金屬紋理
   */
  getBrassTexture() {
    return makeCanvasTexture("antique_brass_v2", 128, 128, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, "#f0c969");
      grad.addColorStop(0.5, "#c7963c");
      grad.addColorStop(1, "#8d6522");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(255, 245, 205, 0.24)";
      ctx.lineWidth = 2;
      for (let y = 10; y < h; y += 20) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y + 6);
        ctx.stroke();
      }
    });
  },

  /**
   * 鐘面紋理（支援 23:59 或 07:15）
   */
  getClockFaceTexture(timeStr = "23:59", glowing = false) {
    return makeCanvasTexture(`clock_${timeStr}_${glowing}`, 256, 256, (ctx, w, h) => {
      const cx = w / 2;
      const cy = h / 2;
      const r = 114;

      ctx.fillStyle = "#1c140e";
      ctx.fillRect(0, 0, w, h);

      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = glowing ? "#fff4cf" : "#eee3c7";
      ctx.fill();
      ctx.lineWidth = 10;
      ctx.strokeStyle = "#d4a446";
      ctx.stroke();

      ctx.strokeStyle = "#2b1d12";
      for (let i = 0; i < 12; i += 1) {
        const ang = (i / 12) * Math.PI * 2 - Math.PI / 2;
        ctx.lineWidth = i % 3 === 0 ? 5 : 2.5;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * (r - 22), cy + Math.sin(ang) * (r - 22));
        ctx.lineTo(cx + Math.cos(ang) * (r - 8), cy + Math.sin(ang) * (r - 8));
        ctx.stroke();
      }

      ctx.fillStyle = glowing ? "#8a4b0f" : "#6b1522";
      ctx.font = "bold 28px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(timeStr, cx, cy + 54);

      const is0715 = timeStr === "07:15";
      const hourAngle = is0715 ? ((7 + 15 / 60) / 12) * Math.PI * 2 - Math.PI / 2 : -Math.PI / 2 - 0.12;
      const minAngle = is0715 ? (15 / 60) * Math.PI * 2 - Math.PI / 2 : -Math.PI / 2 - 0.06;

      ctx.strokeStyle = "#1d140f";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(hourAngle) * 56, cy + Math.sin(hourAngle) * 56);
      ctx.stroke();

      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(minAngle) * 84, cy + Math.sin(minAngle) * 84);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fillStyle = "#b8842a";
      ctx.fill();
    });
  },

  /**
   * 公告欄海報紋理
   */
  getNoticeBoardTexture() {
    return makeCanvasTexture("notice_board_v2", 256, 192, (ctx, w, h) => {
      ctx.fillStyle = "#4f3626";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#e3d6b8";
      ctx.fillRect(18, 22, 100, 140);
      ctx.fillStyle = "#f4ead2";
      ctx.fillRect(134, 28, 102, 134);
      ctx.fillStyle = "#7d2232";
      ctx.fillRect(148, 42, 74, 16);
      ctx.fillStyle = "#2b211a";
      for (let y = 52; y < 145; y += 14) {
        ctx.fillRect(28, y, 76, 4);
      }
      ctx.font = "bold 24px monospace";
      ctx.fillStyle = "#5e1824";
      ctx.fillText("23:59", 150, 95);
      ctx.font = "bold 16px sans-serif";
      ctx.fillStyle = "#2b211a";
      ctx.fillText("11-13", 156, 126);
    });
  },

  // ====== 專用金屬與拼磚凹凸貼圖 ======
  getMetalBumpTexture() {
    return makeCanvasTexture(
      "metal_bump_v1",
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = "#888888";
        ctx.fillRect(0, 0, w, h);
        const cells = 4;
        const cw = w / cells;
        for (let r = 0; r < cells; r += 1) {
          for (let c = 0; c < cells; c += 1) {
            const x = c * cw;
            const y = r * cw;
            ctx.strokeStyle = "#2a2a2a";
            ctx.lineWidth = 4;
            ctx.strokeRect(x + 2, y + 2, cw - 4, cw - 4);
            // 防滑菱格凸起與鉚釘點
            ctx.fillStyle = "#e0e0e0";
            [[10, 10], [cw - 10, 10], [10, cw - 10], [cw - 10, cw - 10]].forEach(([rx, ry]) => {
              ctx.beginPath();
              ctx.arc(x + rx, y + ry, 4, 0, Math.PI * 2);
              ctx.fill();
            });
          }
        }
      },
      4,
      2,
      true
    );
  },

  getTileBumpTexture() {
    return makeCanvasTexture(
      "tile_bump_v1",
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = "#c4c4c4";
        ctx.fillRect(0, 0, w, h);
        const cells = 4;
        const cw = w / cells;
        ctx.strokeStyle = "#323232";
        ctx.lineWidth = 4;
        for (let r = 0; r <= cells; r += 1) {
          ctx.beginPath();
          ctx.moveTo(0, r * cw);
          ctx.lineTo(w, r * cw);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(r * cw, 0);
          ctx.lineTo(r * cw, h);
          ctx.stroke();
        }
      },
      5,
      3,
      true
    );
  },

  // ====== 場景 4：遺失的行李室 ======
  getCargoFloorTexture() {
    return makeCanvasTexture(
      "cargo_floor_v2",
      512,
      512,
      (ctx, w, h) => {
        ctx.fillStyle = "#7a583f";
        ctx.fillRect(0, 0, w, h);
        const rows = 8;
        const rh = h / rows;
        for (let r = 0; r < rows; r += 1) {
          const y = r * rh;
          ctx.fillStyle = r % 2 === 0 ? "rgba(255,225,180,0.1)" : "rgba(35,18,8,0.12)";
          ctx.fillRect(0, y, w, rh);
          ctx.fillStyle = "#3a2113";
          ctx.fillRect(0, y + rh - 3, w, 3);
          const jx = ((r * 139 + 64) % (w - 80)) + 40;
          ctx.fillRect(jx, y, 3, rh);
          // 鐵釘點
          ctx.fillStyle = "#d9c298";
          ctx.beginPath();
          ctx.arc(jx - 8, y + 14, 2.5, 0, Math.PI * 2);
          ctx.arc(jx + 8, y + rh - 14, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = "rgba(240, 210, 140, 0.35)";
        ctx.lineWidth = 4;
        ctx.strokeRect(20, 20, w - 40, h - 40);
      },
      4,
      2
    );
  },

  getCargoWallTexture() {
    return makeCanvasTexture(
      "cargo_wall_v1",
      512,
      512,
      (ctx, w, h) => {
        ctx.fillStyle = "#5a4636";
        ctx.fillRect(0, 0, w, h);
        for (let x = 0; x < w; x += 64) {
          ctx.fillStyle = "rgba(255, 230, 195, 0.08)";
          ctx.fillRect(x, 0, 4, h);
        }
        // 褪色貨物標籤粉筆字樣
        ctx.fillStyle = "#c9b38c";
        ctx.fillRect(48, 80, 120, 74);
        ctx.fillStyle = "#4b3022";
        ctx.font = "bold 28px monospace";
        ctx.fillText("B-07", 68, 128);
      },
      4,
      1
    );
  },

  // ====== 場景 5：列車長控制室 ======
  getEngineFloorTexture() {
    return makeCanvasTexture(
      "engine_floor_v1",
      512,
      512,
      (ctx, w, h) => {
        ctx.fillStyle = "#4d596b";
        ctx.fillRect(0, 0, w, h);
        const cells = 4;
        const cw = w / cells;
        for (let r = 0; r < cells; r += 1) {
          for (let c = 0; c < cells; c += 1) {
            const x = c * cw;
            const y = r * cw;
            ctx.fillStyle = (r + c) % 2 === 0 ? "#5c6b80" : "#4a586b";
            ctx.fillRect(x + 3, y + 3, cw - 6, cw - 6);
            // 四角黃銅鉚釘
            ctx.fillStyle = "#d4a84b";
            [[10, 10], [cw - 10, 10], [10, cw - 10], [cw - 10, cw - 10]].forEach(([rx, ry]) => {
              ctx.beginPath();
              ctx.arc(x + rx, y + ry, 3.5, 0, Math.PI * 2);
              ctx.fill();
            });
          }
        }
      },
      4,
      2
    );
  },

  getEngineWallTexture() {
    return makeCanvasTexture(
      "engine_wall_v1",
      512,
      512,
      (ctx, w, h) => {
        ctx.fillStyle = "#364b63";
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "#8599b2";
        ctx.lineWidth = 4;
        for (let x = 0; x < w; x += 128) {
          ctx.strokeRect(x + 6, 12, 116, h - 24);
        }
        ctx.fillStyle = "#d4a84b";
        ctx.fillRect(0, h * 0.65, w, 10);
      },
      4,
      1
    );
  },

  // ====== 場景 6：被遺忘的記憶車廂 ======
  getMemoryFloorTexture() {
    return makeCanvasTexture(
      "memory_floor_v1",
      512,
      512,
      (ctx, w, h) => {
        ctx.fillStyle = "#6b4c3b";
        ctx.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 64) {
          ctx.fillStyle = "rgba(255,220,185,0.08)";
          ctx.fillRect(0, y, w, 30);
          ctx.fillStyle = "#362016";
          ctx.fillRect(0, y + 61, w, 3);
        }
        // 金青時間裂縫紋路
        ctx.strokeStyle = "#6ce0d8";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(40, 90);
        ctx.lineTo(180, 145);
        ctx.lineTo(290, 110);
        ctx.lineTo(440, 190);
        ctx.stroke();
      },
      4,
      2
    );
  },

  getMemoryWallTexture() {
    return makeCanvasTexture(
      "memory_wall_v1",
      512,
      512,
      (ctx, w, h) => {
        ctx.fillStyle = "#2d5563";
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "rgba(245, 200, 110, 0.3)";
        ctx.lineWidth = 2;
        for (let x = 32; x < w; x += 64) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
        ctx.fillStyle = "rgba(140, 235, 225, 0.22)";
        for (let i = 0; i < 24; i += 1) {
          ctx.beginPath();
          ctx.arc((i * 83) % w, (i * 137) % h, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      },
      5,
      1
    );
  },

  // ====== 場景 7：不存在的車廂 ======
  getSurrealFloorTexture() {
    return makeCanvasTexture(
      "surreal_floor_v1",
      512,
      512,
      (ctx, w, h) => {
        const n = 4;
        const cw = w / n;
        for (let r = 0; r < n; r += 1) {
          for (let c = 0; c < n; c += 1) {
            ctx.fillStyle = (r + c) % 2 === 0 ? "#8a99b5" : "#425370";
            ctx.fillRect(c * cw, r * cw, cw, cw);
            ctx.strokeStyle = "#d4a84b";
            ctx.lineWidth = 2;
            ctx.strokeRect(c * cw + 4, r * cw + 4, cw - 8, cw - 8);
          }
        }
      },
      5,
      3
    );
  },

  getSurrealWallTexture() {
    return makeCanvasTexture(
      "surreal_wall_v1",
      512,
      512,
      (ctx, w, h) => {
        ctx.fillStyle = "#3a4566";
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "rgba(240, 200, 115, 0.45)";
        ctx.lineWidth = 3;
        [128, 256, 384].forEach((cx) => {
          ctx.beginPath();
          ctx.arc(cx, 200, 52, 0, Math.PI * 2);
          ctx.stroke();
        });
      },
      4,
      1
    );
  },

  // ====== 場景 8：最後一節車廂 ======
  getFinalFloorTexture() {
    return makeCanvasTexture(
      "final_floor_v2",
      512,
      512,
      (ctx, w, h) => {
        ctx.fillStyle = "#3f4b61";
        ctx.fillRect(0, 0, w, h);
        const cw = 128;
        for (let r = 0; r < 4; r += 1) {
          for (let c = 0; c < 4; c += 1) {
            const x = c * cw;
            const y = r * cw;
            ctx.fillStyle = (r + c) % 2 === 0 ? "#566680" : "#425066";
            ctx.fillRect(x + 2, y + 2, cw - 4, cw - 4);
            // 大理石金脈與高光緣
            ctx.strokeStyle = "rgba(236, 200, 120, 0.25)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(x + 12, y + 20);
            ctx.lineTo(x + cw - 18, y + cw - 24);
            ctx.stroke();
          }
        }
        ctx.strokeStyle = "#e8be60";
        ctx.lineWidth = 5;
        ctx.strokeRect(10, 10, w - 20, h - 20);
      },
      4,
      3
    );
  },

  getFinalWallTexture() {
    return makeCanvasTexture(
      "final_wall_v2",
      512,
      512,
      (ctx, w, h) => {
        ctx.fillStyle = "#303a52";
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "#e0b557";
        ctx.lineWidth = 4;
        for (let x = 28; x < w; x += 128) {
          ctx.strokeRect(x, 28, 100, h - 56);
          // 頂部拱形金紋
          ctx.beginPath();
          ctx.arc(x + 50, 90, 32, Math.PI, 0);
          ctx.stroke();
        }
      },
      4,
      1
    );
  }
};
