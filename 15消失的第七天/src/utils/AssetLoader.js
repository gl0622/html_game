/**
 * 正式美術資產預載器（對應 assets/ASSETS_CATALOG.md 與 assets_manifest.json 鍵名）
 */

export const SCENE1_ASSET_MANIFEST = {
  // 場景背景（場景 1–7）
  bg_desert_entrance: 'assets/backgrounds/desert_entrance.png',
  bg_lost_city: 'assets/backgrounds/lost_city.png',
  bg_seven_day_inn: 'assets/backgrounds/seven_day_inn.png',
  bg_oasis: 'assets/backgrounds/oasis.png',
  bg_underground_market: 'assets/backgrounds/underground_market.png',
  bg_pyramid: 'assets/backgrounds/pyramid.png',
  bg_ancient_library: 'assets/backgrounds/ancient_library.png',
  bg_observatory: 'assets/backgrounds/observatory.png',
  bg_time_temple: 'assets/backgrounds/time_temple.png',
  bg_final_day: 'assets/backgrounds/final_day.png',

  // 主角亞歷克斯 6 張表情立繪
  char_alex_idle: 'assets/characters/alex/idle.png',
  char_alex_talking: 'assets/characters/alex/talking.png',
  char_alex_surprised: 'assets/characters/alex/surprised.png',
  char_alex_angry: 'assets/characters/alex/angry.png',
  char_alex_sad: 'assets/characters/alex/sad.png',
  char_alex_happy: 'assets/characters/alex/happy.png',

  // 神秘商人哈桑 6 張表情立繪
  char_hassan_idle: 'assets/characters/hassan/idle.png',
  char_hassan_talking: 'assets/characters/hassan/talking.png',
  char_hassan_surprised: 'assets/characters/hassan/surprised.png',
  char_hassan_angry: 'assets/characters/hassan/angry.png',
  char_hassan_sad: 'assets/characters/hassan/sad.png',
  char_hassan_happy: 'assets/characters/hassan/happy.png',

  // 古代領袖阿蒙 6 張表情立繪
  char_amon_idle: 'assets/characters/amon/idle.png',
  char_amon_talking: 'assets/characters/amon/talking.png',
  char_amon_surprised: 'assets/characters/amon/surprised.png',
  char_amon_angry: 'assets/characters/amon/angry.png',
  char_amon_sad: 'assets/characters/amon/sad.png',
  char_amon_happy: 'assets/characters/amon/happy.png',

  // 圖書館管理員米拉 6 張表情立繪
  char_mira_idle: 'assets/characters/mira/idle.png',
  char_mira_talking: 'assets/characters/mira/talking.png',
  char_mira_surprised: 'assets/characters/mira/surprised.png',
  char_mira_angry: 'assets/characters/mira/angry.png',
  char_mira_sad: 'assets/characters/mira/sad.png',
  char_mira_happy: 'assets/characters/mira/happy.png',

  // 背包道具（場景 1–7 相關 28 件）
  item_broken_compass: 'assets/objects/inventory/broken_compass.png',
  item_magnetic_needle: 'assets/objects/inventory/magnetic_needle.png',
  item_brass_pivot: 'assets/objects/inventory/brass_pivot.png',
  item_repaired_compass: 'assets/objects/inventory/repaired_compass.png',
  item_caravan_rope: 'assets/objects/inventory/caravan_rope.png',
  item_fountain_gear: 'assets/objects/inventory/fountain_gear.png',
  item_memory_crystal_1: 'assets/objects/inventory/memory_crystal_1.png',
  item_ancient_coin: 'assets/objects/inventory/ancient_coin.png',
  item_inn_master_key: 'assets/objects/inventory/inn_master_key.png',
  item_sluice_wrench: 'assets/objects/inventory/sluice_wrench.png',
  item_city_emblem: 'assets/objects/inventory/city_emblem.png',
  item_memory_crystal_2: 'assets/objects/inventory/memory_crystal_2.png',
  item_room4_key: 'assets/objects/inventory/room4_key.png',
  item_ancient_lamp: 'assets/objects/inventory/ancient_lamp.png',
  item_market_token: 'assets/objects/inventory/market_token.png',
  item_memory_crystal_3: 'assets/objects/inventory/memory_crystal_3.png',
  item_glowing_seeds: 'assets/objects/inventory/glowing_seeds.png',
  item_aqua_crystal: 'assets/objects/inventory/aqua_crystal.png',
  item_sun_lens: 'assets/objects/inventory/sun_lens.png',
  item_time_crystal_shard: 'assets/objects/inventory/time_crystal_shard.png',
  item_torn_map: 'assets/objects/inventory/torn_map.png',
  item_memory_crystal_5: 'assets/objects/inventory/memory_crystal_5.png',
  item_library_seal: 'assets/objects/inventory/library_seal.png',
  item_scarab_key: 'assets/objects/inventory/scarab_key.png',
  item_memory_crystal_6: 'assets/objects/inventory/memory_crystal_6.png',
  item_astrolabe_needle: 'assets/objects/inventory/astrolabe_needle.png',
  item_ancient_time_key: 'assets/objects/inventory/ancient_time_key.png',
  item_time_core_key: 'assets/objects/inventory/time_core_key.png',
  item_star_crystal: 'assets/objects/inventory/star_crystal.png',
  item_memory_crystal_4: 'assets/objects/inventory/memory_crystal_4.png',
  item_memory_crystal_7: 'assets/objects/inventory/memory_crystal_7.png',
  item_archeologist_diary: 'assets/objects/inventory/archeologist_diary.png',

  // 場景互動物件（全部 16 件）
  obj_caravan_luggage: 'assets/objects/interactive/caravan_chest.png',
  obj_ancient_stele: 'assets/objects/interactive/ancient_stele.png',
  obj_merchant_stall: 'assets/objects/interactive/merchant_stall.png',
  obj_stone_calendar: 'assets/objects/interactive/stone_calendar.png',
  obj_inn_register: 'assets/objects/interactive/inn_register.png',
  obj_wall_clock: 'assets/objects/interactive/wall_clock.png',
  obj_water_wheel: 'assets/objects/interactive/water_wheel.png',
  obj_sluice_gate: 'assets/objects/interactive/sluice_gate.png',
  obj_ancient_scale: 'assets/objects/interactive/ancient_scale.png',
  obj_golden_altar: 'assets/objects/interactive/golden_statue.png',
  obj_sun_disc_altar: 'assets/objects/interactive/sun_disc.png',
  obj_animal_statues: 'assets/objects/interactive/animal_statue.png',
  obj_seven_diaries_shelf: 'assets/objects/interactive/seven_diaries.png',
  obj_star_astrolabe: 'assets/objects/interactive/star_astrolabe.png',
  obj_giant_gears: 'assets/objects/interactive/giant_gear.png',
  obj_time_core_device: 'assets/objects/interactive/time_hourglass.png',

  // UI 面板素材
  ui_parchment: 'assets/ui/panels/parchment_panel.png',
  ui_slot: 'assets/ui/panels/inventory_slot.png'
};

export const SCENE_ASSET_MANIFEST = SCENE1_ASSET_MANIFEST;

export class AssetLoader {
  constructor() {
    this.images = new Map();
    this.paths = { ...SCENE1_ASSET_MANIFEST };
    this.failed = [];
  }

  /**
   * 預載入所有已註冊 PNG 素材
   * @param {(loaded:number, total:number)=>void} onProgress
   */
  async preloadAll(onProgress) {
    const entries = Object.entries(this.paths);
    const total = entries.length;
    let loaded = 0;

    await Promise.all(
      entries.map(
        ([key, path]) =>
          new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
              this.images.set(key, img);
              loaded += 1;
              if (onProgress) onProgress(loaded, total);
              resolve();
            };
            img.onerror = () => {
              this.failed.push({ key, path });
              loaded += 1;
              if (onProgress) onProgress(loaded, total);
              resolve();
            };
            img.src = path;
          })
      )
    );

    return {
      total,
      loaded: this.images.size,
      failed: [...this.failed]
    };
  }

  get(key) {
    return this.images.get(key) || null;
  }

  getPath(key) {
    return this.paths[key] || '';
  }
}
