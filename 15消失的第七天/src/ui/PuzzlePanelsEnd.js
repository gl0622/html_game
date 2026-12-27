/**
 * 場景 8～10（p22～p28）互動謎題面板與最終三重結局抉擇介面（委派給 PuzzleUI 呼叫）
 */

import { PUZZLES } from '../data/puzzles.js';
import { MEMORIES } from '../data/storyEvents.js';

export function renderEndPuzzlePanel(ui, puzzleId) {
  const def = PUZZLES[puzzleId];
  if (!def) return false;

  if (puzzleId === 'p22_seven_star_crystals') {
    renderStarAstrolabe(ui, def);
  } else if (puzzleId === 'p23_sundial_moon') {
    renderSundialMoon(ui, def);
  } else if (puzzleId === 'p24_seventh_day_star') {
    renderTelescope(ui, def);
  } else if (puzzleId === 'p25_seven_day_ring') {
    renderSevenDayRing(ui);
  } else if (puzzleId === 'p26_crystal_slots') {
    renderCrystalSlots(ui, def);
  } else if (puzzleId === 'p27_temple_gears') {
    renderTempleGears(ui);
  } else if (puzzleId === 'p28_final_memory_core') {
    renderFinalEndingChoice(ui);
  } else {
    return false;
  }
  return true;
}

function renderStarAstrolabe(ui, def) {
  const seq = ui.formState.starSeq || [];
  ui.formState.starSeq = seq;
  const optMap = Object.fromEntries(def.options.map((o) => [o.id, o]));

  const slotsHtml = [0, 1, 2, 3]
    .map((i) => {
      const id = seq[i];
      return id && optMap[id]
        ? `<div class="stele-slot is-filled"><span class="glyph">${optMap[id].glyph}</span><span class="label">${i + 1}. ${optMap[id].label}</span></div>`
        : `<div class="stele-slot"><span class="glyph">?</span><span class="label">星位 ${i + 1}</span></div>`;
    })
    .join('');

  const optsHtml = def.options
    .map((o) => {
      const used = seq.includes(o.id);
      return `<button type="button" class="symbol-btn ${used ? 'is-used' : ''}" data-st="${o.id}" ${used || seq.length >= 4 ? 'disabled' : ''}><span class="glyph">${o.glyph}</span><span>${o.label}</span></button>`;
    })
    .join('');

  ui.rootEl.innerHTML = `
    <div class="puzzle-layout">
      <div class="puzzle-left">
        <div class="compass-header">
          <img class="stele-thumb" src="assets/objects/interactive/star_astrolabe.png" alt="七星水晶星盤">
          <div>
            <strong>嵌入星盤黃銅指針排列星座</strong>
            <div class="readout">依「天極北星 → 太陽王冠 → 沙漏星心 → 第七黎明」排列</div>
          </div>
        </div>
        <div class="clue-panel"><div class="clue-box">${ui._renderCluesHtml(['clue_seventh_star_coords', 'clue_celestial_alignment'])}</div></div>
      </div>
      <div class="puzzle-right">
        <div class="stele-slots four-cols">${slotsHtml}</div>
        <div class="symbol-options">${optsHtml}</div>
        <div id="puzzle-feedback" class="puzzle-feedback"></div>
        <div class="puzzle-actions">
          <button id="btn-puz-reset" class="btn-stone" type="button">重設星盤</button>
          <button id="btn-puz-submit" class="btn-gold" type="button">轉動星盤對齊七星</button>
        </div>
      </div>
    </div>`;

  ui.rootEl.querySelectorAll('[data-st]').forEach((b) =>
    b.addEventListener('click', () => {
      if (ui.formState.starSeq.length < 4) {
        ui.formState.starSeq.push(b.dataset.st);
        ui.render();
      }
    })
  );
  document.getElementById('btn-puz-reset')?.addEventListener('click', () => {
    ui.formState.starSeq = [];
    ui.render();
  });
  document.getElementById('btn-puz-submit')?.addEventListener('click', () => {
    const res = ui.puzzleSystem.solveSevenStarCrystals([...ui.formState.starSeq]);
    if (!res.ok) return ui._showError(res.message);
    ui._finishSuccess(res);
  });
}

function renderSundialMoon(ui, def) {
  const tVal = ui.formState.dialTime || 'NOON';
  const mVal = ui.formState.dialMoon || 'FULL';
  ui.formState.dialTime = tVal;
  ui.formState.dialMoon = mVal;

  ui.rootEl.innerHTML = `
    <div class="puzzle-layout">
      <div class="puzzle-left">
        <div class="compass-header">
          <img class="stele-thumb" src="assets/objects/inventory/star_crystal.png" alt="日晷與月相">
          <div>
            <strong>日晷與月相天體同步</strong>
            <div class="readout">時刻：${tVal} ｜ 月相：${mVal}</div>
          </div>
        </div>
        <div class="clue-panel"><div class="clue-box">${ui._renderCluesHtml(['clue_celestial_alignment'])}</div></div>
      </div>
      <div class="puzzle-right">
        <div style="margin-bottom:10px;">
          <strong>1. 選擇日晷陰影時刻：</strong>
          <div class="dir-grid" style="grid-template-columns:repeat(2,1fr);margin-top:6px;">
            ${def.times.map((t) => `<button type="button" class="dir-btn ${tVal === t.id ? 'is-active' : ''}" data-dtime="${t.id}">${t.label}</button>`).join('')}
          </div>
        </div>
        <div style="margin-bottom:12px;">
          <strong>2. 調整月相輪盤狀態：</strong>
          <div class="dir-grid" style="grid-template-columns:repeat(2,1fr);margin-top:6px;">
            ${def.moons.map((m) => `<button type="button" class="dir-btn ${mVal === m.id ? 'is-active' : ''}" data-dmoon="${m.id}">${m.label}</button>`).join('')}
          </div>
        </div>
        <div id="puzzle-feedback" class="puzzle-feedback"></div>
        <div class="puzzle-actions">
          <button id="btn-puz-submit" class="btn-gold" type="button">鎖定日晷與月相</button>
        </div>
      </div>
    </div>`;

  ui.rootEl.querySelectorAll('[data-dtime]').forEach((b) =>
    b.addEventListener('click', () => {
      ui.formState.dialTime = b.dataset.dtime;
      ui.render();
    })
  );
  ui.rootEl.querySelectorAll('[data-dmoon]').forEach((b) =>
    b.addEventListener('click', () => {
      ui.formState.dialMoon = b.dataset.dmoon;
      ui.render();
    })
  );
  document.getElementById('btn-puz-submit')?.addEventListener('click', () => {
    const res = ui.puzzleSystem.solveSundialMoon(ui.formState.dialTime, ui.formState.dialMoon);
    if (!res.ok) return ui._showError(res.message);
    ui._finishSuccess(res);
  });
}

function renderTelescope(ui, def) {
  const deg = ui.formState.scopeDeg ?? 45;
  const starId = ui.formState.scopeStar || 'ANCIENT_MOON';
  ui.formState.scopeDeg = deg;
  ui.formState.scopeStar = starId;

  ui.rootEl.innerHTML = `
    <div class="puzzle-layout">
      <div class="puzzle-left">
        <div class="compass-header">
          <img class="stele-thumb" src="assets/objects/inventory/astrolabe_needle.png" alt="巨型天文望遠鏡">
          <div>
            <strong>望遠鏡觀測座標設定</strong>
            <div class="readout">仰角：${deg}° ｜ 觀測星體：${starId}</div>
          </div>
        </div>
        <div class="clue-panel"><div class="clue-box">${ui._renderCluesHtml(['clue_telescope_target', 'clue_seventh_star_coords'])}</div></div>
      </div>
      <div class="puzzle-right">
        <div style="margin-bottom:10px;">
          <strong>1. 調整望遠鏡仰角刻度：</strong>
          <div class="dir-grid" style="grid-template-columns:repeat(5,1fr);margin-top:6px;">
            ${[33, 55, 77, 90, 120].map((d) => `<button type="button" class="dir-btn ${deg === d ? 'is-active' : ''}" data-scdeg="${d}">${d}°</button>`).join('')}
          </div>
        </div>
        <div style="margin-bottom:12px;">
          <strong>2. 選擇追蹤目標星象：</strong>
          <div style="display:flex;flex-direction:column;gap:6px;margin-top:6px;">
            ${def.stars.map((s) => `<button type="button" class="dir-btn ${starId === s.id ? 'is-active' : ''}" style="padding:8px;" data-scstar="${s.id}">${s.label}</button>`).join('')}
          </div>
        </div>
        <div id="puzzle-feedback" class="puzzle-feedback"></div>
        <div class="puzzle-actions">
          <button id="btn-puz-submit" class="btn-gold" type="button">透過鏡筒觀測第七日星象</button>
        </div>
      </div>
    </div>`;

  ui.rootEl.querySelectorAll('[data-scdeg]').forEach((b) =>
    b.addEventListener('click', () => {
      ui.formState.scopeDeg = Number(b.dataset.scdeg);
      ui.render();
    })
  );
  ui.rootEl.querySelectorAll('[data-scstar]').forEach((b) =>
    b.addEventListener('click', () => {
      ui.formState.scopeStar = b.dataset.scstar;
      ui.render();
    })
  );
  document.getElementById('btn-puz-submit')?.addEventListener('click', () => {
    const res = ui.puzzleSystem.solveSeventhDayStar(ui.formState.scopeDeg, ui.formState.scopeStar);
    if (!res.ok) return ui._showError(res.message);
    ui._finishSuccess(res);
  });
}

function renderSevenDayRing(ui) {
  const count = ui.formState.ringCount ?? 3;
  const dir = ui.formState.ringDir || 'REVERSE';
  ui.formState.ringCount = count;
  ui.formState.ringDir = dir;

  ui.rootEl.innerHTML = `
    <div class="puzzle-layout">
      <div class="puzzle-left">
        <div class="compass-header">
          <img class="stele-thumb" src="assets/objects/inventory/time_core_key.png" alt="時間核心鑰匙">
          <div>
            <strong>七日機械環啟動控制台</strong>
            <div class="readout">圓環數：${count} 重 ｜ 運轉方向：${dir === 'FORWARD' ? '正向恢復' : '逆向停滯'}</div>
          </div>
        </div>
        <div class="clue-panel"><div class="clue-box"><div class="clue-chip">嵌入「時間核心鑰匙」後須啟用全部 7 重時間環並設為「正向恢復 (FORWARD)」。</div></div></div>
      </div>
      <div class="puzzle-right">
        <div style="margin-bottom:10px;">
          <strong>1. 啟用機械圓環數：</strong>
          <div class="dir-grid seven-cols" style="margin-top:6px;">
            ${[1, 2, 3, 4, 5, 6, 7].map((n) => `<button type="button" class="dir-btn ${count === n ? 'is-active' : ''}" data-rc="${n}">${n}</button>`).join('')}
          </div>
        </div>
        <div style="margin-bottom:12px;">
          <strong>2. 設定時間流向：</strong>
          <div class="dir-grid" style="grid-template-columns:repeat(2,1fr);margin-top:6px;">
            <button type="button" class="dir-btn ${dir === 'REVERSE' ? 'is-active' : ''}" data-rdir="REVERSE">逆向停滯 (REVERSE)</button>
            <button type="button" class="dir-btn ${dir === 'FORWARD' ? 'is-active' : ''}" data-rdir="FORWARD">正向恢復 (FORWARD)</button>
          </div>
        </div>
        <div id="puzzle-feedback" class="puzzle-feedback"></div>
        <div class="puzzle-actions">
          <button id="btn-puz-submit" class="btn-gold" type="button">插入時間核心鑰匙並啟動</button>
        </div>
      </div>
    </div>`;

  ui.rootEl.querySelectorAll('[data-rc]').forEach((b) =>
    b.addEventListener('click', () => {
      ui.formState.ringCount = Number(b.dataset.rc);
      ui.render();
    })
  );
  ui.rootEl.querySelectorAll('[data-rdir]').forEach((b) =>
    b.addEventListener('click', () => {
      ui.formState.ringDir = b.dataset.rdir;
      ui.render();
    })
  );
  document.getElementById('btn-puz-submit')?.addEventListener('click', () => {
    const res = ui.puzzleSystem.solveSevenDayRing(ui.formState.ringCount, ui.formState.ringDir);
    if (!res.ok) return ui._showError(res.message);
    ui._finishSuccess(res);
  });
}

function renderCrystalSlots(ui, def) {
  const seq = ui.formState.slotPhases || [];
  ui.formState.slotPhases = seq;
  const optMap = Object.fromEntries(def.options.map((o) => [o.id, o]));

  const slotsHtml = [0, 1, 2, 3]
    .map((i) => {
      const id = seq[i];
      return id && optMap[id]
        ? `<div class="stele-slot is-filled"><span class="glyph">${optMap[id].glyph}</span><span class="label">${i + 1}. ${optMap[id].label}</span></div>`
        : `<div class="stele-slot"><span class="glyph">?</span><span class="label">共振階段 ${i + 1}</span></div>`;
    })
    .join('');

  const optsHtml = def.options
    .map((o) => {
      const used = seq.includes(o.id);
      return `<button type="button" class="symbol-btn ${used ? 'is-used' : ''}" data-cph="${o.id}" ${used || seq.length >= 4 ? 'disabled' : ''}><span class="glyph">${o.glyph}</span><span>${o.label}</span></button>`;
    })
    .join('');

  ui.rootEl.innerHTML = `
    <div class="puzzle-layout">
      <div class="puzzle-left">
        <div class="compass-header">
          <img class="stele-thumb" src="assets/objects/inventory/memory_crystal_7.png" alt="記憶水晶底座">
          <div>
            <strong>喚醒最後的記憶水晶槽</strong>
            <div class="readout">依文明演化序「初起 → 輪迴 → 記憶 → 真相」點亮</div>
          </div>
        </div>
      </div>
      <div class="puzzle-right">
        <div class="stele-slots four-cols">${slotsHtml}</div>
        <div class="symbol-options">${optsHtml}</div>
        <div id="puzzle-feedback" class="puzzle-feedback"></div>
        <div class="puzzle-actions">
          <button id="btn-puz-reset" class="btn-stone" type="button">重設共振</button>
          <button id="btn-puz-submit" class="btn-gold" type="button">共鳴喚醒記憶水晶 VII</button>
        </div>
      </div>
    </div>`;

  ui.rootEl.querySelectorAll('[data-cph]').forEach((b) =>
    b.addEventListener('click', () => {
      if (ui.formState.slotPhases.length < 4) {
        ui.formState.slotPhases.push(b.dataset.cph);
        ui.render();
      }
    })
  );
  document.getElementById('btn-puz-reset')?.addEventListener('click', () => {
    ui.formState.slotPhases = [];
    ui.render();
  });
  document.getElementById('btn-puz-submit')?.addEventListener('click', () => {
    const res = ui.puzzleSystem.solveCrystalSlots([...ui.formState.slotPhases]);
    if (!res.ok) return ui._showError(res.message);
    ui._finishSuccess(res);
  });
}

function renderTempleGears(ui) {
  const dirs = ui.formState.gearDirs || ['CW', 'CW', 'CW'];
  ui.formState.gearDirs = dirs;

  const cardsHtml = dirs
    .map(
      (d, idx) => `
      <button type="button" class="symbol-btn" data-gidx="${idx}">
        <span class="glyph">${d === 'CW' ? '↻' : '↺'}</span>
        <span>齒輪 ${idx + 1}: ${d === 'CW' ? '順時針 (CW)' : '逆時針 (CCW)'}</span>
      </button>`
    )
    .join('');

  ui.rootEl.innerHTML = `
    <div class="puzzle-layout">
      <div class="puzzle-left">
        <div class="compass-header">
          <img class="stele-thumb" src="assets/objects/interactive/giant_gear.png" alt="神殿巨型齒輪組">
          <div>
            <strong>咬合巨型齒輪旋向控制</strong>
            <div class="readout">相鄰齒輪必須反向咬合（點擊各齒輪切換順／逆時針）</div>
          </div>
        </div>
      </div>
      <div class="puzzle-right">
        <div class="stele-slots">${cardsHtml}</div>
        <div id="puzzle-feedback" class="puzzle-feedback"></div>
        <div class="puzzle-actions">
          <button id="btn-puz-submit" class="btn-gold" type="button">推動齒輪組開啟第七天之門</button>
        </div>
      </div>
    </div>`;

  ui.rootEl.querySelectorAll('[data-gidx]').forEach((b) =>
    b.addEventListener('click', () => {
      const i = Number(b.dataset.gidx);
      ui.formState.gearDirs[i] = ui.formState.gearDirs[i] === 'CW' ? 'CCW' : 'CW';
      ui.render();
    })
  );
  document.getElementById('btn-puz-submit')?.addEventListener('click', () => {
    const res = ui.puzzleSystem.solveTempleGears([...ui.formState.gearDirs]);
    if (!res.ok) return ui._showError(res.message);
    ui._finishSuccess(res);
  });
}

function renderFinalEndingChoice(ui) {
  const raw = ui.gameState.getRaw();
  const trueCheck = ui.puzzleSystem.canUnlockTrueEnding();
  const memBadges = [1, 2, 3, 4, 5, 6, 7]
    .map((n) => {
      const id = `memory_${n}`;
      const has = Boolean(raw.memories?.[id]);
      return `<span class="badge-tag" style="margin:2px;background:${has ? 'rgba(42,157,143,0.28)' : 'rgba(148,163,184,0.22)'};color:${has ? '#0f766e' : '#64748b'};">${has ? '✦' : '○'} ${MEMORIES[id]?.title || id}</span>`;
    })
    .join('');

  const missingTip = !trueCheck.ok
    ? `尚缺條件：${[
        ...trueCheck.missingMemories.map((m) => MEMORIES[m]?.title || m),
        ...(trueCheck.hasDiary ? [] : ['亞歷克斯的考古日記'])
      ].join('、')}`
    : '已滿足全部條件（7 塊記憶碎片 + 考古日記）！';

  ui.rootEl.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div class="compass-header">
        <img class="stele-thumb" src="assets/objects/interactive/time_hourglass.png" alt="時間核心裝置">
        <div>
          <strong>面對七日時間核心，寫下這個文明與你的最終命運</strong>
          <div class="readout">${missingTip}</div>
        </div>
      </div>
      <div>${memBadges}</div>

      <div class="ending-choice-grid">
        <button type="button" class="journal-card ending-choice-btn" data-end="ending_a">
          <strong>⚔ 結局 A：時間終結（摧毀時間核心）</strong>
          <p>文明恢復正常時間流動，所有失蹤者生還，但你的存在將從歷史中被抹去。</p>
        </button>

        <button type="button" class="journal-card ending-choice-btn" data-end="ending_b">
          <strong>⏳ 結局 B：永恆循環（保留時間核心）</strong>
          <p>古城恢復繁榮表象，但第七天依然重複循環，你接替成為新的時間守護者。</p>
        </button>

        <button type="button" class="journal-card ending-choice-btn ${trueCheck.ok ? 'memory-card' : 'is-locked-ending'}" data-end="ending_c">
          <strong>👑 結局 C：真正的第七天（完整真結局）${trueCheck.ok ? '✦ 已解鎖' : '🔒 條件未齊'}</strong>
          <p>以全部七日記憶改變歷史！解除時間循環、居民保留記憶，亞歷克斯成功回到現代世界。</p>
        </button>
      </div>

      <div id="puzzle-feedback" class="puzzle-feedback"></div>
    </div>`;

  ui.rootEl.querySelectorAll('[data-end]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const endingId = btn.dataset.end;
      const res = ui.puzzleSystem.chooseFinalEnding(endingId);
      if (!res.ok) {
        ui._showError(res.message);
        return;
      }
      ui.close();
    })
  );
}
