/**
 * 幾何碰撞與熱區命中檢測工具（邏輯座標 1600×900）
 */

export function pointInRect(px, py, rect) {
  if (!rect) return false;
  return (
    px >= rect.x &&
    px <= rect.x + rect.w &&
    py >= rect.y &&
    py <= rect.y + rect.h
  );
}

/**
 * 從多個候選物件中回傳滑鼠命中的最優先物件（面積較小的重疊前景物件優先）
 * @param {number} px
 * @param {number} py
 * @param {Array<object>} objects
 */
export function findTopHitObject(px, py, objects) {
  const hits = [];
  for (const obj of objects) {
    if (obj && obj.hotspot && pointInRect(px, py, obj.hotspot)) {
      hits.push(obj);
    }
  }
  if (hits.length === 0) return null;
  hits.sort((a, b) => a.hotspot.w * a.hotspot.h - b.hotspot.w * b.hotspot.h);
  return hits[0];
}
