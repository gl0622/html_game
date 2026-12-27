/**
 * 《最後一班幽靈列車》（The Last Ghost Train）
 * 開場介紹劇本資料、粒子動畫與播放控制器
 */

const SCENES = [
  {
    id: 1,
    badge: "序幕｜SCENE 01",
    location: "午夜廢棄車站",
    title: "第一幕｜午夜 23:59・廢棄車站",
    en: "Midnight 23:59 · The Abandoned Platform",
    image: "assets/intro/intro_01.png",
    kenBurns: "kb-zoom-in",
    durationMs: 11000,
    clues: ["時鐘停在 23:59", "不存在時刻表的黑色蒸汽列車", "月台廣播"],
    narration:
      "午夜 23:59，一座早已廢棄多年的歐式火車站突然響起月台廣播。在潮濕霧氣與暖黃煤氣燈的微光中，一列沒有列入任何時刻表的黑色蒸汽列車，正緩緩駛進月台……"
  },
  {
    id: 2,
    badge: "登車｜SCENE 02",
    location: "幽靈列車車門",
    title: "第二幕｜無名車票・神秘列車長",
    en: "The Nameless Ticket · The Mysterious Conductor",
    image: "assets/intro/intro_02.png",
    kenBurns: "kb-pan-right",
    durationMs: 11500,
    clues: ["無寄件人車票通知", "古老制服與懷錶", "未知目的地"],
    narration:
      "一封沒有寄件人的車票通知將你引至此處。身穿古老黑制服、手持懷錶的列車長在車門前凝視著你：「請出示您的車票。一旦上車，這班列車便會立刻駛離現實。」"
  },
  {
    id: 3,
    badge: "第一、二車廂｜SCENE 03",
    location: "乘客車廂與餐車",
    title: "第三幕｜靜止的時間・失憶乘客",
    en: "Frozen Time · Passengers Who Forgot",
    image: "assets/intro/intro_03.png",
    kenBurns: "kb-pan-left",
    durationMs: 11500,
    clues: ["車廂壁鐘永遠 23:59", "老婦、小女孩與退役軍人", "遺忘的死亡真相"],
    narration:
      "窗外沒有城市，只有無盡流動的黑霧；車廂壁鐘永遠停在 23:59。抱著破舊玩偶的小女孩、尋找孩子的母親、遺忘來由的退役軍人——他們全都不記得自己早已離世。"
  },
  {
    id: 4,
    badge: "第四車廂｜SCENE 04",
    location: "列車長控制室",
    title: "第四幕｜無人駕駛・齒輪與迷霧",
    en: "Driverless Locomotive · Gears in the Mist",
    image: "assets/intro/intro_04.png",
    kenBurns: "kb-zoom-out",
    durationMs: 11500,
    clues: ["空無一人的駕駛室", "蒸汽壓力計與操作手冊", "失控的警示燈"],
    narration:
      "你推開龐大的黃銅控制室大門，卻發現駕駛座空無一人。蒸汽壓力錶劇烈跳動、紅色警示燈閃爍不息——這列沒有駕駛員的幽靈列車，正自行駛向地圖上不存在的座標。"
  },
  {
    id: 5,
    badge: "第五、六車廂｜SCENE 05",
    location: "被遺忘的記憶車廂",
    title: "第五幕｜記憶裂縫・不存在的車廂",
    en: "Rifts of Memory · The Impossible Carriage",
    image: "assets/intro/intro_05.png",
    kenBurns: "kb-zoom-in",
    durationMs: 12000,
    clues: ["時間裂縫與漂浮照片", "古老留聲機", "記憶水晶"],
    narration:
      "越往列車深處走，空間越顯扭曲。泛黃照片與記憶水晶在裂縫間漂浮，留聲機傳來遙遠年代的低語。每一扇房門背後，都封存著乘客與你共同遺忘的過去。"
  },
  {
    id: 6,
    badge: "終章｜SCENE 06",
    location: "最後一節車廂",
    title: "第六幕｜終點站的真相・最後抉擇",
    en: "The Final Carriage · Fate Before Dawn",
    image: "assets/intro/intro_06.png",
    kenBurns: "kb-pan-right",
    durationMs: 12500,
    clues: ["巨型時間機械", "列車長的真實身分", "三種命運結局"],
    narration:
      "巨型時間機械在最終車廂靜候重啟。找回所有失落的記憶碎片，揭開列車長與你的真正關聯——在列車抵達終點站之前，你將決定全員的解脫，或是成為永恆的掌舵者。"
  }
];

document.addEventListener("DOMContentLoaded", () => {
  const audio = new window.GhostTrainAudio();

  // DOM 參照
  const ticketGate = document.getElementById("ticketGate");
  const boardTrainBtn = document.getElementById("boardTrainBtn");
  const finaleOverlay = document.getElementById("finaleOverlay");

  const layerA = document.getElementById("stageLayerA");
  const layerB = document.getElementById("stageLayerB");
  const stageBadge = document.getElementById("stageBadge");
  const hudLocation = document.getElementById("hudLocation");

  const narrativeBox = document.getElementById("narrativeBox");
  const sceneHeading = document.getElementById("sceneHeading");
  const sceneEn = document.getElementById("sceneEn");
  const narrationText = document.getElementById("narrationText");
  const cluesRow = document.getElementById("cluesRow");

  const progressFill = document.getElementById("progressFill");
  const carriageDots = document.getElementById("carriageDots");
  const prevBtn = document.getElementById("prevBtn");
  const playPauseBtn = document.getElementById("playPauseBtn");
  const nextBtn = document.getElementById("nextBtn");
  const muteBtn = document.getElementById("muteBtn");
  const volumeSlider = document.getElementById("volumeSlider");
  const skipBtn = document.getElementById("skipBtn");

  const replayBtn = document.getElementById("replayBtn");
  const galleryGrid = document.getElementById("galleryGrid");
  const canvas = document.getElementById("atmosphereCanvas");

  // 播放狀態
  let currentIndex = 0;
  let activeLayer = "A";
  let isPlaying = false;
  let hasStarted = false;
  let sceneElapsedMs = 0;
  let lastFrameTime = performance.now();
  let typewriterTimer = null;
  let isTyping = false;

  // 預載所有開場圖
  SCENES.forEach((s) => {
    const img = new Image();
    img.src = s.image;
  });

  // 建立 6 節車廂按鈕
  SCENES.forEach((scene, idx) => {
    const btn = document.createElement("button");
    btn.className = "carriage-btn";
    btn.type = "button";
    btn.textContent = String(idx + 1);
    btn.title = scene.title;
    btn.addEventListener("click", () => goToScene(idx, true));
    carriageDots.appendChild(btn);
  });

  // 建立結尾畫廊縮圖
  SCENES.forEach((scene, idx) => {
    const card = document.createElement("div");
    card.className = "gallery-item";
    card.innerHTML = `
      <img src="${scene.image}" alt="${scene.title}" />
      <div class="gallery-caption">${scene.title}</div>
    `;
    card.addEventListener("click", () => {
      finaleOverlay.classList.add("hidden");
      goToScene(idx, true);
      if (!isPlaying) {
        togglePlayPause(true);
      }
    });
    galleryGrid.appendChild(card);
  });

  function renderScene(idx, withTransitionSound = false) {
    const scene = SCENES[idx];
    currentIndex = idx;
    sceneElapsedMs = 0;
    progressFill.style.width = "0%";

    // 雙層交叉淡入淡出
    const incoming = activeLayer === "A" ? layerB : layerA;
    const outgoing = activeLayer === "A" ? layerA : layerB;

    incoming.className = "stage-layer";
    incoming.src = scene.image;
    incoming.alt = scene.title;
    // 強制重排以重啟 Ken Burns 動畫
    void incoming.offsetWidth;
    incoming.classList.add("is-active", scene.kenBurns);
    outgoing.classList.remove("is-active");
    activeLayer = activeLayer === "A" ? "B" : "A";

    // 更新 HUD 與文字
    stageBadge.textContent = scene.badge;
    hudLocation.textContent = `目前車廂：${scene.location}`;
    sceneHeading.textContent = scene.title;
    sceneEn.textContent = scene.en;

    cluesRow.innerHTML = "";
    scene.clues.forEach((clue) => {
      const span = document.createElement("span");
      span.className = "clue-tag";
      span.textContent = `◆ ${clue}`;
      cluesRow.appendChild(span);
    });
    const hint = document.createElement("span");
    hint.className = "skip-hint";
    hint.textContent = "點擊字幕可立即顯示全文";
    cluesRow.appendChild(hint);

    // 更新車廂進度按鈕
    const dotBtns = carriageDots.querySelectorAll(".carriage-btn");
    dotBtns.forEach((b, i) => {
      b.classList.toggle("is-current", i === idx);
    });

    // 打字機旁白
    startTypewriter(scene.narration);

    // 音訊同步
    audio.setScene(idx);
    if (withTransitionSound) {
      audio.playTransition();
    }
    if (idx === SCENES.length - 1 && hasStarted) {
      audio.playWhistle();
    }
  }

  function startTypewriter(fullText) {
    if (typewriterTimer) {
      clearInterval(typewriterTimer);
      typewriterTimer = null;
    }
    narrationText.textContent = "";
    let charPos = 0;
    isTyping = true;

    typewriterTimer = window.setInterval(() => {
      charPos += 1;
      narrationText.textContent = fullText.slice(0, charPos);
      if (charPos >= fullText.length) {
        clearInterval(typewriterTimer);
        typewriterTimer = null;
        isTyping = false;
      }
    }, 34);
  }

  function finishTypewriterImmediately() {
    if (!isTyping) return;
    if (typewriterTimer) {
      clearInterval(typewriterTimer);
      typewriterTimer = null;
    }
    narrationText.textContent = SCENES[currentIndex].narration;
    isTyping = false;
  }

  function goToScene(idx, playSound = true) {
    if (idx < 0) idx = 0;
    if (idx >= SCENES.length) {
      showFinale();
      return;
    }
    finaleOverlay.classList.add("hidden");
    renderScene(idx, playSound);
  }

  function showFinale() {
    isPlaying = false;
    playPauseBtn.textContent = "▶ 繼續";
    audio.setScene(6);
    finaleOverlay.classList.remove("hidden");
  }

  function togglePlayPause(forcePlay = null) {
    const nextState = forcePlay !== null ? forcePlay : !isPlaying;
    isPlaying = nextState;
    playPauseBtn.textContent = isPlaying ? "⏸ 暫停" : "▶ 繼續";
    if (isPlaying) {
      lastFrameTime = performance.now();
      audio.resume();
    } else {
      audio.pause();
    }
  }

  // 事件綁定
  boardTrainBtn.addEventListener("click", () => {
    hasStarted = true;
    ticketGate.style.opacity = "0";
    window.setTimeout(() => ticketGate.classList.add("hidden"), 550);

    audio.start();
    audio.playWhistle();
    isPlaying = true;
    playPauseBtn.textContent = "⏸ 暫停";
    lastFrameTime = performance.now();
    renderScene(0, false);
  });

  narrativeBox.addEventListener("click", finishTypewriterImmediately);
  prevBtn.addEventListener("click", () => goToScene(currentIndex - 1, true));
  nextBtn.addEventListener("click", () => goToScene(currentIndex + 1, true));
  playPauseBtn.addEventListener("click", () => togglePlayPause());
  skipBtn.addEventListener("click", showFinale);

  muteBtn.addEventListener("click", () => {
    const muted = audio.toggleMute();
    muteBtn.textContent = muted ? "🔇 靜音中" : "🔊 音效";
  });

  volumeSlider.addEventListener("input", (e) => {
    audio.setVolume(e.target.value);
  });

  replayBtn.addEventListener("click", () => {
    finaleOverlay.classList.add("hidden");
    isPlaying = true;
    playPauseBtn.textContent = "⏸ 暫停";
    lastFrameTime = performance.now();
    audio.resume();
    audio.playWhistle();
    renderScene(0, false);
  });

  // 鍵盤快捷鍵
  window.addEventListener("keydown", (e) => {
    if (!hasStarted) return;
    if (e.key === "ArrowRight") goToScene(currentIndex + 1, true);
    else if (e.key === "ArrowLeft") goToScene(currentIndex - 1, true);
    else if (e.key === " ") {
      e.preventDefault();
      togglePlayPause();
    } else if (e.key.toLowerCase() === "m") {
      const muted = audio.toggleMute();
      muteBtn.textContent = muted ? "🔇 靜音中" : "🔊 音效";
    } else if (e.key === "Escape") {
      showFinale();
    }
  });

  // ====== Canvas 霧氣與記憶微塵粒子系統 ======
  const ctx2d = canvas.getContext("2d");
  const particles = Array.from({ length: 42 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.8 + Math.random() * 2.2,
    vx: 0.00018 + Math.random() * 0.00035,
    vy: -0.00012 + Math.random() * 0.00024,
    alpha: 0.15 + Math.random() * 0.45,
    warm: Math.random() > 0.35
  }));

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      canvas.width = rect.width;
      canvas.height = rect.height;
    }
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  function tickLoop(now) {
    const dt = Math.min(100, now - lastFrameTime);
    lastFrameTime = now;

    // 自動播放倒數計時
    if (hasStarted && isPlaying && finaleOverlay.classList.contains("hidden")) {
      sceneElapsedMs += dt;
      const dur = SCENES[currentIndex].durationMs;
      const pct = Math.min(100, (sceneElapsedMs / dur) * 100);
      progressFill.style.width = `${pct}%`;

      if (sceneElapsedMs >= dur) {
        if (currentIndex < SCENES.length - 1) {
          goToScene(currentIndex + 1, true);
        } else {
          showFinale();
        }
      }
    }

    // 繪製微塵與霧氣粒子
    if (ctx2d && canvas.width > 0) {
      ctx2d.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x > 1.05) p.x = -0.05;
        if (p.y < -0.05) p.y = 1.05;
        if (p.y > 1.05) p.y = -0.05;

        ctx2d.beginPath();
        ctx2d.arc(p.x * canvas.width, p.y * canvas.height, p.r, 0, Math.PI * 2);
        ctx2d.fillStyle = p.warm
          ? `rgba(245, 199, 107, ${p.alpha})`
          : `rgba(130, 210, 235, ${p.alpha * 0.8})`;
        ctx2d.fill();
      }
    }

    requestAnimationFrame(tickLoop);
  }

  // 預先渲染第一幕靜態畫面（遮罩背後）
  renderScene(0, false);
  requestAnimationFrame(tickLoop);
});
