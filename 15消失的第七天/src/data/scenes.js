/**
 * 10 個完整世界場景定義表（場景 1 為完整可玩場景，其餘供世界地圖與後續擴充對齊）
 */

export const SCENES = {
  desert_entrance: {
    sceneId: 'desert_entrance',
    order: 1,
    name: '沙漠入口 — 被遺忘的旅人',
    subtitle: '第 1 場景 · 未知沙漠邊緣',
    backgroundKey: 'bg_desert_entrance',
    backgroundPath: 'assets/backgrounds/desert_entrance.png',
    palette: ['#E8A838', '#D96B27', '#A63A1E'],
    implemented: true,
    mapPos: { x: 165, y: 690 },
    connections: ['lost_city'],
    objectIds: [
      'ancient_stele',
      'dry_well',
      'mysterious_footprints',
      'buried_wagon',
      'caravan_luggage',
      'city_gate_exit'
    ],
    initialState: {
      visited: true,
      unlocked: true,
      completed: false
    }
  },
  lost_city: {
    sceneId: 'lost_city',
    order: 2,
    name: '失落的沙漠城市',
    subtitle: '第 2 場景 · 市集與中央廣場',
    backgroundKey: 'bg_lost_city',
    backgroundPath: 'assets/backgrounds/lost_city.png',
    palette: ['#D4B483', '#C18C5D', '#2A9D8F'],
    implemented: true,
    mapPos: { x: 375, y: 545 },
    connections: ['desert_entrance', 'seven_day_inn', 'oasis', 'underground_market'],
    objectIds: [
      'merchant_stall',
      'broken_pots',
      'plaza_fountain',
      'stone_calendar',
      'npc_hassan',
      'exit_city_to_desert',
      'exit_city_to_inn',
      'exit_city_to_oasis'
    ],
    initialState: { visited: false, unlocked: false, completed: false }
  },
  seven_day_inn: {
    sceneId: 'seven_day_inn',
    order: 3,
    name: '七日旅館',
    subtitle: '第 3 場景 · 時間停駐的旅店',
    backgroundKey: 'bg_seven_day_inn',
    backgroundPath: 'assets/backgrounds/seven_day_inn.png',
    palette: ['#C89B62', '#8D5B34', '#E9C46A'],
    implemented: true,
    mapPos: { x: 255, y: 370 },
    connections: ['lost_city', 'underground_market'],
    objectIds: [
      'inn_dining_diary',
      'inn_register',
      'wall_clock',
      'basement_secret_wall',
      'npc_amon_echo',
      'exit_inn_to_city',
      'exit_inn_to_underground'
    ],
    initialState: { visited: false, unlocked: false, completed: false }
  },
  oasis: {
    sceneId: 'oasis',
    order: 4,
    name: '沙漠綠洲',
    subtitle: '第 4 場景 · 倒流之泉',
    backgroundKey: 'bg_oasis',
    backgroundPath: 'assets/backgrounds/oasis.png',
    palette: ['#2A9D8F', '#38B6A8', '#4EA8DE'],
    implemented: true,
    mapPos: { x: 605, y: 615 },
    connections: ['lost_city', 'pyramid'],
    objectIds: [
      'water_wheel',
      'glowing_plants',
      'sluice_gate',
      'oasis_bridge_clue',
      'exit_oasis_to_city',
      'exit_oasis_to_pyramid'
    ],
    initialState: { visited: false, unlocked: false, completed: false }
  },
  underground_market: {
    sceneId: 'underground_market',
    order: 5,
    name: '被埋藏的地下市場',
    subtitle: '第 5 場景 · 記憶交易所',
    backgroundKey: 'bg_underground_market',
    backgroundPath: 'assets/backgrounds/underground_market.png',
    palette: ['#1D2D50', '#4A2C6D', '#F4A261'],
    implemented: true,
    mapPos: { x: 525, y: 400 },
    connections: ['lost_city', 'seven_day_inn', 'ancient_library'],
    objectIds: [
      'ancient_scale',
      'trade_ledger_stall',
      'golden_altar',
      'npc_hassan_underground',
      'exit_market_to_inn',
      'exit_market_to_library'
    ],
    initialState: { visited: false, unlocked: false, completed: false }
  },
  pyramid: {
    sceneId: 'pyramid',
    order: 6,
    name: '沙漠金字塔',
    subtitle: '第 6 場景 · 太陽反射秘室',
    backgroundKey: 'bg_pyramid',
    backgroundPath: 'assets/backgrounds/pyramid.png',
    palette: ['#D4A373', '#9B2226', '#E9C46A'],
    implemented: true,
    mapPos: { x: 850, y: 645 },
    connections: ['oasis', 'observatory'],
    objectIds: [
      'sun_disc_altar',
      'rotating_pillars',
      'animal_statues',
      'pyramid_mural_wall',
      'exit_pyramid_to_oasis',
      'exit_pyramid_to_observatory'
    ],
    initialState: { visited: false, unlocked: false, completed: false }
  },
  ancient_library: {
    sceneId: 'ancient_library',
    order: 7,
    name: '失落的地下圖書館',
    subtitle: '第 7 場景 · 七日藏書室',
    backgroundKey: 'bg_ancient_library',
    backgroundPath: 'assets/backgrounds/ancient_library.png',
    palette: ['#1B264F', '#5A3D8A', '#4CC9F0'],
    implemented: true,
    mapPos: { x: 685, y: 245 },
    connections: ['underground_market', 'observatory', 'time_temple'],
    objectIds: [
      'npc_mira',
      'seven_diaries_shelf',
      'secret_archive_desk',
      'glowing_rune_wall',
      'exit_library_to_market',
      'exit_library_to_observatory'
    ],
    initialState: { visited: false, unlocked: false, completed: false }
  },
  observatory: {
    sceneId: 'observatory',
    order: 8,
    name: '沙漠中的失落天文台',
    subtitle: '第 8 場景 · 七星穹頂',
    backgroundKey: 'bg_observatory',
    backgroundPath: 'assets/backgrounds/observatory.png',
    palette: ['#0F172A', '#38BDF8', '#D97706'],
    implemented: true,
    mapPos: { x: 960, y: 365 },
    connections: ['pyramid', 'ancient_library', 'time_temple'],
    objectIds: [
      'star_astrolabe',
      'sundial_moon_dial',
      'giant_telescope',
      'exit_observatory_to_library',
      'exit_observatory_to_pyramid',
      'exit_observatory_to_temple'
    ],
    initialState: { visited: false, unlocked: false, completed: false }
  },
  time_temple: {
    sceneId: 'time_temple',
    order: 9,
    name: '時間核心神殿',
    subtitle: '第 9 場景 · 青銅齒輪中樞',
    backgroundKey: 'bg_time_temple',
    backgroundPath: 'assets/backgrounds/time_temple.png',
    palette: ['#312E81', '#06B6D4', '#F59E0B'],
    implemented: true,
    mapPos: { x: 1185, y: 265 },
    connections: ['ancient_library', 'observatory', 'final_day'],
    objectIds: [
      'seven_day_ring',
      'memory_crystal_slots',
      'giant_gears',
      'exit_temple_to_observatory',
      'exit_temple_to_final'
    ],
    initialState: { visited: false, unlocked: false, completed: false }
  },
  final_day: {
    sceneId: 'final_day',
    order: 10,
    name: '第七天 — 消失的真相',
    subtitle: '第 10 場景 · 七日沙漏核心',
    backgroundKey: 'bg_final_day',
    backgroundPath: 'assets/backgrounds/final_day.png',
    palette: ['#F59E0B', '#FDE68A', '#06B6D4'],
    implemented: true,
    mapPos: { x: 1365, y: 155 },
    connections: ['time_temple'],
    objectIds: [
      'npc_amon_final',
      'final_diary_pedestal',
      'time_core_device',
      'exit_final_to_temple'
    ],
    initialState: { visited: false, unlocked: false, completed: false }
  }
};

export function getSceneDefinition(sceneId) {
  return SCENES[sceneId] || null;
}

export function getAllScenes() {
  return Object.values(SCENES).sort((a, b) => a.order - b.order);
}
