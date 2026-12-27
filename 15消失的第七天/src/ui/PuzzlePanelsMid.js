/**
 * 場景 4～7 共 12 種互動謎題面板渲染與操作路由器（委派給 PuzzleUI 呼叫）
 */

import { PUZZLES } from '../data/puzzles.js';

export function renderMidPuzzlePanel(ui, puzzleId) {
  const def = PUZZLES[puzzleId];
  if (!def) return false;

  if (puzzleId === 'p10_irrigation_pipes') {
    renderPipes(ui, def);
  } else if (puzzleId === 'p11_glowing_seeds') {
    renderSequencePuzzle(ui, def, {
      clueIds: ['clue_plant_cycle', 'clue_oasis_water_origin'],
      iconPath: 'assets/objects/inventory/glowing_seeds.png',
      slotLabel: '階段',
      submitLabel: '種下發光種子並凝結結晶',
      onSubmit: (seq) => ui.puzzleSystem.solveGlowingSeeds(seq)
    });
  } else if (puzzleId === 'p12_sluice_gate') {
    renderSluiceGate(ui);
  } else if (puzzleId === 'p13_ancient_scale') {
    renderAncientScale(ui, def);
  } else if (puzzleId === 'p14_trade_cipher') {
    renderTradeCipher(ui);
  } else if (puzzleId === 'p15_golden_statues') {
    renderSequencePuzzle(ui, def, {
      clueIds: ['clue_altar_order'],
      iconPath: 'assets/objects/interactive/golden_statue.png',
      slotLabel: '神座',
      submitLabel: '嵌入代幣並喚醒祭壇',
      onSubmit: (seq) => ui.puzzleSystem.solveGoldenStatues(seq)
    });
  } else if (puzzleId === 'p16_sun_disc_light') {
    renderSunDisc(ui);
  } else if (puzzleId === 'p17_rotating_pillars') {
    renderSequencePuzzle(ui, def, {
      clueIds: ['clue_pyramid_pillars'],
      iconPath: 'assets/objects/interactive/sun_disc.png',
      slotLabel: '石柱',
      submitLabel: '轉動並鎖定旋轉石柱',
      onSubmit: (seq) => ui.puzzleSystem.solveRotatingPillars(seq)
    });
  } else if (puzzleId === 'p18_animal_statues') {
    renderSequencePuzzle(ui, def, {
      clueIds: ['clue_four_statues'],
      iconPath: 'assets/objects/interactive/animal_statue.png',
      slotLabel: '方位',
      submitLabel: '插上聖甲蟲金鑰喚醒四像',
      onSubmit: (seq) => ui.puzzleSystem.solveAnimalStatues(seq)
    });
  } else if (puzzleId === 'p19_seven_diaries') {
    renderListOrderPuzzle(ui, def, {
      clueIds: ['clue_mira_diaries'],
      iconPath: 'assets/objects/interactive/seven_diaries.png',
      submitLabel: '依七日順序歸位日記',
      onSubmit: (seq) => ui.puzzleSystem.solveSevenDiaries(seq)
    });
  } else if (puzzleId === 'p20_star_map_coords') {
    renderStarMapCoords(ui, def);
  } else if (puzzleId === 'p21_history_scrolls') {
    renderListOrderPuzzle(ui, def, {
      clueIds: ['clue_history_order'],
      iconPath: 'assets/objects/inventory/library_seal.png',
      submitLabel: '蓋下印章重組歷史符文牆',
      onSubmit: (seq) => ui.puzzleSystem.solveHistoryScrolls(seq)
    });
  } else {
    return false;
  }
  return true;
}

function renderPipes(ui) {
  const angles = ui.formState.pipeAngles || [90, 0, 90, 180];
  ui.formState.pipeAngles = angles;

  const btnsHtml = angles
    .map(
      (deg, idx) => `
      <button type="button" class="symbol-btn" data-pipe-idx="${idx}">
        <span class="glyph" style="display:inline-block;transform:rotate(${deg}deg);">↱</span>
        <span>第 ${idx + 1} 段 (${deg}°)</span>
      </button>`
    )
    .join('');

  ui.rootEl.innerHTML = `
    <div class="puzzle-layout">
      <div class="puzzle-left">
        <div class="compass-header">
          <img class="stele-thumb" src="assets/objects/interactive/water_wheel.png" alt="古代水車">
          <div>
            <strong>旋轉 4 段導水閥門連通水車</strong>
            <div class="readout">點擊閥門每次順時針旋轉 90°（正解提示：0° → 90° → 180° → 90°）</div>
          </div>
        </div>
        <div class="clue-panel"><div class="clue-box">${ui._renderCluesHtml(['clue_oasis_water_origin'])}</div></div>
      </div>
      <div class="puzzle-right">
        <div class="stele-slots four-cols">${btnsHtml}</div>
        <div id="puzzle-feedback" class="puzzle-feedback"></div>
        <div class="puzzle-actions">
          <button id="btn-puz-submit" class="btn-gold" type="button">開閘引水轉動水車</button>
        </div>
      </div>
    </div>`;

  ui.rootEl.querySelectorAll('[data-pipe-idx]').forEach((b) =>
    b.addEventListener('click', () => {
      const i = Number(b.dataset.pipeIdx);
      ui.formState.pipeAngles[i] = (ui.formState.pipeAngles[i] + 90) % 360;
      ui.render();
    })
  );
  document.getElementById('btn-puz-submit')?.addEventListener('click', () => {
    const res = ui.puzzleSystem.solveIrrigationPipes([...ui.formState.pipeAngles]);
    if (!res.ok) return ui._showError(res.message);
    ui._finishSuccess(res);
  });
}

function renderSluiceGate(ui) {
  const levels = ui.formState.sluiceLevels || { left: 1, center: 1, right: 1 };
  ui.formState.sluiceLevels = levels;

  const colHtml = (key, title) => `
    <div class="stele-slot is-filled">
      <strong>${title}</strong>
      <div class="readout">水位格：${levels[key]}</div>
      <div style="display:flex;gap:4px;justify-content:center;margin-top:6px;">
        ${[1, 2, 3]
          .map(
            (v) =>
              `<button type="button" class="dir-btn ${levels[key] === v ? 'is-active' : ''}" data-sl-key="${key}" data-sl-val="${v}">${v}</button>`
          )
          .join('')}
      </div>
    </div>`;

  ui.rootEl.innerHTML = `
    <div class="puzzle-layout">
      <div class="puzzle-left">
        <div class="compass-header">
          <img class="stele-thumb" src="assets/objects/interactive/sluice_gate.png" alt="石製水閘">
          <div>
            <strong>調整三道石閘平衡水位</strong>
            <div class="readout">目前水位：左 ${levels.left} · 中 ${levels.center} · 右 ${levels.right}</div>
          </div>
        </div>
        <div class="clue-panel">
          <div class="clue-panel-title">📜 石拱橋刻文線索</div>
          <div class="clue-box">${ui._renderCluesHtml(['clue_bridge_levels'])}</div>
        </div>
      </div>
      <div class="puzzle-right">
        <div class="stele-slots">${colHtml('left', '左水閘')}${colHtml('center', '中水閘')}${colHtml('right', '右水閘')}</div>
        <div id="puzzle-feedback" class="puzzle-feedback"></div>
        <div class="puzzle-actions">
          <button id="btn-puz-submit" class="btn-gold" type="button">以水閘扳手鎖定水位</button>
        </div>
      </div>
    </div>`;

  ui.rootEl.querySelectorAll('[data-sl-key]').forEach((b) =>
    b.addEventListener('click', () => {
      ui.formState.sluiceLevels[b.dataset.slKey] = Number(b.dataset.slVal);
      ui.render();
    })
  );
  document.getElementById('btn-puz-submit')?.addEventListener('click', () => {
    const res = ui.puzzleSystem.solveSluiceGate({ ...ui.formState.sluiceLevels });
    if (!res.ok) return ui._showError(res.message);
    ui._finishSuccess(res);
  });
}

function renderAncientScale(ui, def) {
  const weights = ui.formState.scaleWeights || [];
  ui.formState.scaleWeights = weights;
  const total = weights.reduce((a, b) => a + b, 0);

  const btns = def.weightsPool
    .map((w) => {
      const lit = weights.includes(w);
      return `<button type="button" class="symbol-btn ${lit ? 'is-room-lit' : ''}" data-weight="${w}"><span class="glyph">⚖</span><span>${w} 兩</span></button>`;
    })
    .join('');

  ui.rootEl.innerHTML = `
    <div class="puzzle-layout">
      <div class="puzzle-left">
        <div class="compass-header">
          <img class="stele-thumb" src="assets/objects/interactive/ancient_scale.png" alt="古代天秤">
          <div>
            <strong>左盤重石：13 兩（須在右盤選 3 枚砝碼配平）</strong>
            <div class="readout">目前右盤：${weights.length} 枚，總計 ${total} 兩</div>
          </div>
        </div>
        <div class="clue-panel"><div class="clue-box">${ui._renderCluesHtml(['clue_scale_weight'])}</div></div>
      </div>
      <div class="puzzle-right">
        <div class="symbol-options">${btns}</div>
        <div id="puzzle-feedback" class="puzzle-feedback"></div>
        <div class="puzzle-actions">
          <button id="btn-puz-reset" class="btn-stone" type="button">清空砝碼</button>
          <button id="btn-puz-submit" class="btn-gold" type="button">放下天秤檢驗平衡</button>
        </div>
      </div>
    </div>`;

  ui.rootEl.querySelectorAll('[data-weight]').forEach((b) =>
    b.addEventListener('click', () => {
      const w = Number(b.dataset.weight);
      const idx = ui.formState.scaleWeights.indexOf(w);
      if (idx >= 0) ui.formState.scaleWeights.splice(idx, 1);
      else if (ui.formState.scaleWeights.length < 3) ui.formState.scaleWeights.push(w);
      ui.render();
    })
  );
  document.getElementById('btn-puz-reset')?.addEventListener('click', () => {
    ui.formState.scaleWeights = [];
    ui.render();
  });
  document.getElementById('btn-puz-submit')?.addEventListener('click', () => {
    const res = ui.puzzleSystem.solveAncientScale([...ui.formState.scaleWeights]);
    if (!res.ok) return ui._showError(res.message);
    ui._finishSuccess(res);
  });
}

function renderTradeCipher(ui) {
  const code = ui.formState.tradeCode || '';
  ui.rootEl.innerHTML = `
    <div class="puzzle-layout">
      <div class="puzzle-left">
        <div class="compass-header">
          <img class="stele-thumb" src="assets/objects/inventory/memory_crystal_5.png" alt="交易密碼櫃">
          <div>
            <strong>記憶交易保險櫃四位密碼</strong>
            <div class="readout">輸入帳冊記錄的 4 位循環交易序號</div>
          </div>
        </div>
        <div class="clue-panel"><div class="clue-box">${ui._renderCluesHtml(['clue_market_cipher'])}</div></div>
      </div>
      <div class="puzzle-right">
        <input id="trade-code-input" class="register-select" type="text" maxlength="4" placeholder="請輸入 4 位數字密碼" value="${code}" style="width:100%;font-size:20px;text-align:center;letter-spacing:0.35em;margin-bottom:14px;">
        <div id="puzzle-feedback" class="puzzle-feedback"></div>
        <div class="puzzle-actions">
          <button id="btn-puz-submit" class="btn-gold" type="button">解鎖密碼保險櫃</button>
        </div>
      </div>
    </div>`;

  const input = document.getElementById('trade-code-input');
  input?.addEventListener('input', () => {
    ui.formState.tradeCode = input.value;
  });
  document.getElementById('btn-puz-submit')?.addEventListener('click', () => {
    const res = ui.puzzleSystem.solveTradeCipher(input?.value || '');
    if (!res.ok) return ui._showError(res.message);
    ui._finishSuccess(res);
  });
}

function renderSunDisc(ui) {
  const left = ui.formState.sunLeft ?? 90;
  const right = ui.formState.sunRight ?? 90;
  ui.formState.sunLeft = left;
  ui.formState.sunRight = right;
  const choices = [0, 45, 90, 135, 180];

  ui.rootEl.innerHTML = `
    <div class="puzzle-layout">
      <div class="puzzle-left">
        <div class="compass-header">
          <img class="stele-thumb" src="assets/objects/interactive/sun_disc.png" alt="石製太陽盤">
          <div>
            <strong>聚光透鏡與雙側折射鏡調整</strong>
            <div class="readout">左鏡：${left}° ｜ 右鏡：${right}°</div>
          </div>
        </div>
        <div class="clue-panel"><div class="clue-box">${ui._renderCluesHtml(['clue_sun_angles'])}</div></div>
      </div>
      <div class="puzzle-right">
        <div style="margin-bottom:10px;">
          <strong>左反射鏡角度：</strong>
          <div class="dir-grid" style="margin-top:6px;">
            ${choices.map((a) => `<button type="button" class="dir-btn ${left === a ? 'is-active' : ''}" data-sun-side="sunLeft" data-ang="${a}">${a}°</button>`).join('')}
          </div>
        </div>
        <div style="margin-bottom:12px;">
          <strong>右反射鏡角度：</strong>
          <div class="dir-grid" style="margin-top:6px;">
            ${choices.map((a) => `<button type="button" class="dir-btn ${right === a ? 'is-active' : ''}" data-sun-side="sunRight" data-ang="${a}">${a}°</button>`).join('')}
          </div>
        </div>
        <div id="puzzle-feedback" class="puzzle-feedback"></div>
        <div class="puzzle-actions">
          <button id="btn-puz-submit" class="btn-gold" type="button">嵌裝透鏡照射太陽盤</button>
        </div>
      </div>
    </div>`;

  ui.rootEl.querySelectorAll('[data-sun-side]').forEach((b) =>
    b.addEventListener('click', () => {
      ui.formState[b.dataset.sunSide] = Number(b.dataset.ang);
      ui.render();
    })
  );
  document.getElementById('btn-puz-submit')?.addEventListener('click', () => {
    const res = ui.puzzleSystem.solveSunDiscLight(ui.formState.sunLeft, ui.formState.sunRight);
    if (!res.ok) return ui._showError(res.message);
    ui._finishSuccess(res);
  });
}

function renderStarMapCoords(ui, def) {
  const con = ui.formState.starCon || 'SCARAB';
  const deg = ui.formState.starDeg ?? 45;
  ui.formState.starCon = con;
  ui.formState.starDeg = deg;
  const degChoices = [33, 55, 77, 99, 120];

  ui.rootEl.innerHTML = `
    <div class="puzzle-layout">
      <div class="puzzle-left">
        <div class="compass-header">
          <img class="stele-thumb" src="assets/objects/inventory/torn_map.png" alt="破損星象地圖">
          <div>
            <strong>幽藍油燈顯影：校準星象與方位刻度</strong>
            <div class="readout">目標星象：${con} ｜ 刻度：${deg}°</div>
          </div>
        </div>
        <div class="clue-panel"><div class="clue-box">${ui._renderCluesHtml(['clue_seventh_star_coords', 'clue_mira_diaries'])}</div></div>
      </div>
      <div class="puzzle-right">
        <strong>1. 選擇對應第七天的隱形星象：</strong>
        <div class="dir-grid" style="grid-template-columns:repeat(2,1fr);margin:6px 0 12px;">
          ${def.constellations.map((c) => `<button type="button" class="dir-btn ${con === c.id ? 'is-active' : ''}" data-con="${c.id}">${c.label}</button>`).join('')}
        </div>
        <strong>2. 設定星象經緯刻度：</strong>
        <div class="dir-grid" style="grid-template-columns:repeat(5,1fr);margin:6px 0 14px;">
          ${degChoices.map((d) => `<button type="button" class="dir-btn ${deg === d ? 'is-active' : ''}" data-deg="${d}">${d}°</button>`).join('')}
        </div>
        <div id="puzzle-feedback" class="puzzle-feedback"></div>
        <div class="puzzle-actions">
          <button id="btn-puz-submit" class="btn-gold" type="button">登錄星象座標</button>
        </div>
      </div>
    </div>`;

  ui.rootEl.querySelectorAll('[data-con]').forEach((b) =>
    b.addEventListener('click', () => {
      ui.formState.starCon = b.dataset.con;
      ui.render();
    })
  );
  ui.rootEl.querySelectorAll('[data-deg]').forEach((b) =>
    b.addEventListener('click', () => {
      ui.formState.starDeg = Number(b.dataset.deg);
      ui.render();
    })
  );
  document.getElementById('btn-puz-submit')?.addEventListener('click', () => {
    const res = ui.puzzleSystem.solveStarMapCoords(ui.formState.starCon, ui.formState.starDeg);
    if (!res.ok) return ui._showError(res.message);
    ui._finishSuccess(res);
  });
}

function renderSequencePuzzle(ui, def, cfg) {
  const seq = ui.formState.genericSeq || [];
  ui.formState.genericSeq = seq;
  const need = def.solution.length;
  const optMap = Object.fromEntries(def.options.map((o) => [o.id, o]));

  const slotsHtml = Array.from({ length: need })
    .map((_, i) => {
      const id = seq[i];
      return id && optMap[id]
        ? `<div class="stele-slot is-filled"><span class="glyph">${optMap[id].glyph}</span><span class="label">${i + 1}. ${optMap[id].label}</span></div>`
        : `<div class="stele-slot"><span class="glyph">?</span><span class="label">${cfg.slotLabel} ${i + 1}</span></div>`;
    })
    .join('');

  const optsHtml = def.options
    .map((opt) => {
      const used = seq.includes(opt.id);
      return `<button type="button" class="symbol-btn ${used ? 'is-used' : ''}" data-gseq="${opt.id}" ${used || seq.length >= need ? 'disabled' : ''}><span class="glyph">${opt.glyph}</span><span>${opt.label}</span></button>`;
    })
    .join('');

  ui.rootEl.innerHTML = `
    <div class="puzzle-layout">
      <div class="puzzle-left">
        <div class="compass-header">
          <img class="stele-thumb" src="${cfg.iconPath}" alt="${def.name}">
          <div>
            <strong>${def.name}</strong>
            <div class="readout">請依序點選 ${need} 個正確項目</div>
          </div>
        </div>
        <div class="clue-panel"><div class="clue-box">${ui._renderCluesHtml(cfg.clueIds)}</div></div>
      </div>
      <div class="puzzle-right">
        <div class="stele-slots ${need === 4 ? 'four-cols' : ''}">${slotsHtml}</div>
        <div class="symbol-options">${optsHtml}</div>
        <div id="puzzle-feedback" class="puzzle-feedback"></div>
        <div class="puzzle-actions">
          <button id="btn-puz-reset" class="btn-stone" type="button">重設序列</button>
          <button id="btn-puz-submit" class="btn-gold" type="button">${cfg.submitLabel}</button>
        </div>
      </div>
    </div>`;

  ui.rootEl.querySelectorAll('[data-gseq]').forEach((b) =>
    b.addEventListener('click', () => {
      if (ui.formState.genericSeq.length < need) {
        ui.formState.genericSeq.push(b.dataset.gseq);
        ui.render();
      }
    })
  );
  document.getElementById('btn-puz-reset')?.addEventListener('click', () => {
    ui.formState.genericSeq = [];
    ui.render();
  });
  document.getElementById('btn-puz-submit')?.addEventListener('click', () => {
    const res = cfg.onSubmit([...ui.formState.genericSeq]);
    if (!res.ok) return ui._showError(res.message);
    ui._finishSuccess(res);
  });
}

function renderListOrderPuzzle(ui, def, cfg) {
  const seq = ui.formState.listSeq || [];
  ui.formState.listSeq = seq;
  const need = def.solution.length;
  const optMap = Object.fromEntries(def.options.map((o) => [o.id, o]));

  const slotsHtml = Array.from({ length: need })
    .map((_, i) => {
      const id = seq[i];
      return `<div class="register-row"><div class="stele-slot ${id ? 'is-filled' : ''}" style="text-align:left;padding:8px 12px;"><span class="label">${i + 1}. ${id && optMap[id] ? optMap[id].label : '（尚未填入）'}</span></div></div>`;
    })
    .join('');

  const optsHtml = def.options
    .map((opt) => {
      const used = seq.includes(opt.id);
      return `<button type="button" class="dir-btn ${used ? 'is-used' : ''}" style="padding:8px 10px;text-align:left;" data-lseq="${opt.id}" ${used || seq.length >= need ? 'disabled' : ''}>${opt.label}</button>`;
    })
    .join('');

  ui.rootEl.innerHTML = `
    <div class="puzzle-layout">
      <div class="puzzle-left">
        <div class="compass-header">
          <img class="stele-thumb" src="${cfg.iconPath}" alt="${def.name}">
          <div>
            <strong>${def.name}</strong>
            <div class="readout">依從早到晚的歷史脈絡點選正確順序</div>
          </div>
        </div>
        <div class="clue-panel"><div class="clue-box">${ui._renderCluesHtml(cfg.clueIds)}</div></div>
      </div>
      <div class="puzzle-right">
        <div style="margin-bottom:10px;">${slotsHtml}</div>
        <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:12px;">${optsHtml}</div>
        <div id="puzzle-feedback" class="puzzle-feedback"></div>
        <div class="puzzle-actions">
          <button id="btn-puz-reset" class="btn-stone" type="button">重新排序</button>
          <button id="btn-puz-submit" class="btn-gold" type="button">${cfg.submitLabel}</button>
        </div>
      </div>
    </div>`;

  ui.rootEl.querySelectorAll('[data-lseq]').forEach((b) =>
    b.addEventListener('click', () => {
      if (ui.formState.listSeq.length < need) {
        ui.formState.listSeq.push(b.dataset.lseq);
        ui.render();
      }
    })
  );
  document.getElementById('btn-puz-reset')?.addEventListener('click', () => {
    ui.formState.listSeq = [];
    ui.render();
  });
  document.getElementById('btn-puz-submit')?.addEventListener('click', () => {
    const res = cfg.onSubmit([...ui.formState.listSeq]);
    if (!res.ok) return ui._showError(res.message);
    ui._finishSuccess(res);
  });
}
