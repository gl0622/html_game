/**
 * 《消失的第七天：沙漠中的失落文明》
 * 開場介紹播放器、6 幕資料驅動腳本與 Canvas 2D 環境粒子引擎
 */
(function () {
  'use strict';

  var INTRO_SLIDES = [
    {
      id: 0,
      image: 'assets/intro/intro_01.png',
      alt: '第 1 幕：沙漠沙丘上拿著神秘信件與指南針的亞歷克斯，面對遠方沙塵暴',
      badge: 'PROLOGUE · 神秘的來信',
      headline: '「在世界的盡頭，曾經存在一個被時間遺忘的文明。」',
      subtext:
        '你收到一封來自失蹤考古隊的信件，信中只寫著一句警告：「如果你收到這封信，請不要相信第七天。」',
      duration: 7500,
      kenBurns: 'kb-zoom-in',
      fx: 'sandstorm',
      tint: 'radial-gradient(circle at 65% 40%, rgba(232,168,56,0.12), rgba(18,10,5,0.48))'
    },
    {
      id: 1,
      image: 'assets/intro/intro_02.png',
      alt: '第 2 幕：沙塵散開後露出的繁華卻空無一人的失落沙漠古城',
      badge: 'SCENE II · 失落的沙漠城市',
      headline: '「這座城市曾經繁榮，卻在某一天突然消失。」',
      subtext:
        '順著座標深入大漠，眼前的古城完好如初——市集仍擺著新鮮食物，水井依舊有水，卻不見任何一名居民。',
      duration: 7500,
      kenBurns: 'kb-pan-right',
      fx: 'desert_dust',
      tint: 'radial-gradient(circle at 50% 45%, rgba(42,157,143,0.08), rgba(12,10,14,0.38))'
    },
    {
      id: 2,
      image: 'assets/intro/intro_03.png',
      alt: '第 3 幕：七日旅館大廳桌面上的古代日記、幽藍油燈與牆上掛鐘',
      badge: 'SCENE III · 七日旅館的殘留日記',
      headline: '「今天是第一天……第七天到了，所有人都不見了。我又回到了第一天。」',
      subtext:
        '你在古老旅館的桌上翻開那本日記，牆上的掛鐘靜止在第七日的邊緣，整座城市彷彿困在無盡循環裡。',
      duration: 7500,
      kenBurns: 'kb-zoom-out',
      fx: 'inn_embers',
      tint: 'radial-gradient(circle at 40% 55%, rgba(233,196,106,0.1), rgba(18,11,8,0.46))'
    },
    {
      id: 3,
      image: 'assets/intro/intro_04.png',
      alt: '第 4 幕：時間核心神殿中開始轉動的巨型青銅七日沙漏與齒輪',
      badge: 'SCENE IV · 時間核心與七日沙漏',
      headline: '「他們相信，七天就是一個永恆。」',
      subtext:
        '地底深處的古代神殿裡，巨大青銅齒輪開始咬合運轉，七日時間沙漏主宰著整個失落文明的命運。',
      duration: 7500,
      kenBurns: 'kb-pan-up',
      fx: 'temple_gears',
      tint: 'radial-gradient(circle at 50% 50%, rgba(6,182,212,0.12), rgba(12,10,32,0.45))'
    },
    {
      id: 4,
      image: 'assets/intro/intro_05.png',
      alt: '第 5 幕：沙漏金沙逆重力向上倒流，青紫色時空裂縫閃電迸發',
      badge: 'SCENE V · 第七天的時間異常',
      headline: '「但第七天，並不是結束。」',
      subtext:
        '沙漏中的金沙突然逆著重力倒流，時空裂縫撕開天際——更詭異的是，這座城市的每個人，似乎都曾見過你。',
      duration: 7500,
      kenBurns: 'kb-reverse-zoom',
      fx: 'reverse_sand',
      tint: 'radial-gradient(circle at 50% 48%, rgba(168,85,247,0.18), rgba(7,9,22,0.48))'
    },
    {
      id: 5,
      image: 'assets/intro/intro_06.png',
      alt: '第 6 幕：璀璨暮藍星空與金色失落古城全景，亞歷克斯手持發光指南針凝望前方',
      badge: 'FINALE · THE LOST SEVENTH DAY',
      headline: '《消失的第七天》',
      subtext: '「你只有七天，可以找回真相。」',
      duration: null,
      kenBurns: 'kb-epic-rise',
      fx: 'golden_horizon',
      tint: 'radial-gradient(circle at 50% 30%, rgba(6,182,212,0.08), rgba(6,8,18,0.42))'
    }
  ];

  var KB_CLASSES = [
    'kb-zoom-in',
    'kb-pan-right',
    'kb-zoom-out',
    'kb-pan-up',
    'kb-reverse-zoom',
    'kb-epic-rise'
  ];

  var audio = new window.IntroAudioEngine();

  var state = {
    started: false,
    currentIndex: 0,
    isPlaying: false,
    activeLayer: 0,
    slideStartTime: 0,
    pausedElapsed: 0,
    preloadDone: 0
  };

  // DOM 參照
  var els = {};

  function cacheDom() {
    els.startOverlay = document.getElementById('start-overlay');
    els.btnStartExperience = document.getElementById('btn-start-experience');
    els.btnStartMuted = document.getElementById('btn-start-muted');
    els.preloadStatus = document.getElementById('preload-status');

    els.layers = [
      document.getElementById('layer-a'),
      document.getElementById('layer-b')
    ];
    els.atmosphereTint = document.getElementById('atmosphere-tint');
    els.fxCanvas = document.getElementById('fx-canvas');
    els.sceneBadgeText = document.getElementById('scene-badge-text');
    els.sceneCounter = document.getElementById('scene-counter');

    els.captionOverlay = document.getElementById('caption-overlay');
    els.captionKicker = document.getElementById('caption-kicker');
    els.captionHeadline = document.getElementById('caption-headline');
    els.captionSubtext = document.getElementById('caption-subtext');

    els.finaleOverlay = document.getElementById('finale-overlay');
    els.btnBeginInvestigation = document.getElementById('btn-begin-investigation');
    els.btnReplayFinale = document.getElementById('btn-replay-finale');
    els.btnGalleryFinale = document.getElementById('btn-gallery-finale');

    els.segmentButtons = Array.prototype.slice.call(
      document.querySelectorAll('#segment-bar .segment-btn')
    );
    els.btnPrev = document.getElementById('btn-prev');
    els.btnPlayPause = document.getElementById('btn-play-pause');
    els.btnNext = document.getElementById('btn-next');
    els.btnSkipFinale = document.getElementById('btn-skip-finale');
    els.btnAudioToggle = document.getElementById('btn-audio-toggle');
    els.audioLabel = document.getElementById('audio-label');
    els.eqBars = Array.prototype.slice.call(document.querySelectorAll('#eq-bars .eq-bar'));
    els.volumeSlider = document.getElementById('volume-slider');
    els.btnOpenGallery = document.getElementById('btn-open-gallery');
    els.btnReplay = document.getElementById('btn-replay');

    els.galleryModal = document.getElementById('gallery-modal');
    els.galleryGrid = document.getElementById('gallery-grid');
    els.btnCloseGallery = document.getElementById('btn-close-gallery');

    els.dossierModal = document.getElementById('dossier-modal');
    els.btnCloseDossier = document.getElementById('btn-close-dossier');
    els.btnDossierGallery = document.getElementById('btn-dossier-gallery');
    els.btnDossierReplay = document.getElementById('btn-dossier-replay');
  }

  /* ==================== 預載 6 張原畫 ==================== */
  function preloadImages() {
    var total = INTRO_SLIDES.length;
    var done = 0;

    function markLoaded() {
      done++;
      state.preloadDone = done;
      if (els.preloadStatus) {
        els.preloadStatus.textContent =
          done >= total
            ? '6 張開場原畫已就緒，建議開啟聲音以獲得最佳體驗'
            : '正在準備開場原畫（' + done + ' / ' + total + '）⋯⋯';
      }
    }

    INTRO_SLIDES.forEach(function (slide) {
      var img = new Image();
      img.onload = markLoaded;
      img.onerror = markLoaded;
      img.src = slide.image;
    });
  }

  /* ==================== Canvas 2D 環境粒子系統 ==================== */
  var fxCtx = null;
  var particles = [];
  var lightningTimer = 0;
  var currentFxMode = 'sandstorm';

  function initParticles(mode) {
    currentFxMode = mode;
    particles = [];
    var w = els.fxCanvas.width;
    var h = els.fxCanvas.height;
    var count = mode === 'sandstorm' ? 76 : mode === 'reverse_sand' ? 68 : 48;

    for (var i = 0; i < count; i++) {
      particles.push(createParticle(mode, w, h, true));
    }
  }

  function createParticle(mode, w, h, randomPos) {
    var p = {
      x: Math.random() * w,
      y: randomPos ? Math.random() * h : h + 10,
      size: 1.5 + Math.random() * 2.8,
      alpha: 0.25 + Math.random() * 0.65,
      vx: 0,
      vy: 0,
      color: 'rgba(253, 230, 138, 0.7)'
    };

    if (mode === 'sandstorm') {
      p.x = randomPos ? Math.random() * w : -20;
      p.y = Math.random() * h;
      p.vx = 4.5 + Math.random() * 5.2;
      p.vy = -0.6 + Math.random() * 1.2;
      p.size = 1.4 + Math.random() * 2.4;
      p.color = 'rgba(246, 196, 108, ' + (0.28 + Math.random() * 0.4) + ')';
    } else if (mode === 'desert_dust') {
      p.vx = 0.55 + Math.random() * 0.85;
      p.vy = -0.25 + Math.random() * 0.5;
      p.color = 'rgba(253, 230, 138, ' + (0.25 + Math.random() * 0.45) + ')';
    } else if (mode === 'inn_embers') {
      p.vx = (Math.random() - 0.5) * 0.45;
      p.vy = -(0.25 + Math.random() * 0.55);
      p.y = randomPos ? Math.random() * h : h + 10;
      p.color =
        Math.random() > 0.25
          ? 'rgba(244, 162, 97, ' + (0.35 + Math.random() * 0.45) + ')'
          : 'rgba(103, 232, 249, ' + (0.3 + Math.random() * 0.35) + ')';
    } else if (mode === 'temple_gears') {
      p.vx = (Math.random() - 0.5) * 0.75;
      p.vy = -(0.35 + Math.random() * 0.7);
      p.color =
        Math.random() > 0.45
          ? 'rgba(6, 182, 212, ' + (0.35 + Math.random() * 0.5) + ')'
          : 'rgba(251, 191, 36, ' + (0.35 + Math.random() * 0.45) + ')';
    } else if (mode === 'reverse_sand') {
      // 逆重力快速飛升的時空金沙與紫色電光微粒
      p.x = w * 0.2 + Math.random() * w * 0.6;
      p.y = randomPos ? Math.random() * h : h + 12;
      p.vx = (Math.random() - 0.5) * 1.1;
      p.vy = -(2.4 + Math.random() * 3.8);
      p.size = 1.6 + Math.random() * 3.1;
      p.color =
        Math.random() > 0.28
          ? 'rgba(253, 230, 138, ' + (0.45 + Math.random() * 0.5) + ')'
          : 'rgba(168, 85, 247, ' + (0.45 + Math.random() * 0.45) + ')';
    } else {
      // golden_horizon
      p.vx = (Math.random() - 0.5) * 0.4;
      p.vy = -(0.35 + Math.random() * 0.75);
      p.y = randomPos ? Math.random() * h : h + 10;
      p.color =
        Math.random() > 0.3
          ? 'rgba(253, 230, 138, ' + (0.32 + Math.random() * 0.5) + ')'
          : 'rgba(103, 232, 249, ' + (0.32 + Math.random() * 0.45) + ')';
    }
    return p;
  }

  function renderParticles(dtRatio) {
    if (!fxCtx) {
      return;
    }
    var w = els.fxCanvas.width;
    var h = els.fxCanvas.height;
    fxCtx.clearRect(0, 0, w, h);

    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.x += p.vx * dtRatio;
      p.y += p.vy * dtRatio;

      if (p.x > w + 25 || p.x < -25 || p.y < -25 || p.y > h + 25) {
        particles[i] = createParticle(currentFxMode, w, h, false);
        continue;
      }

      fxCtx.fillStyle = p.color;
      if (currentFxMode === 'sandstorm') {
        fxCtx.fillRect(p.x, p.y, p.size * 3.4, Math.max(1.2, p.size * 0.65));
      } else if (currentFxMode === 'reverse_sand') {
        fxCtx.fillRect(p.x, p.y, Math.max(1.5, p.size * 0.75), p.size * 3.0);
      } else {
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        fxCtx.fill();
      }
    }

    // 幕 5（reverse_sand）間歇閃現青紫色時空裂縫電弧
    if (currentFxMode === 'reverse_sand') {
      lightningTimer -= dtRatio;
      if (lightningTimer <= 0) {
        lightningTimer = 42 + Math.random() * 75;
      }
      if (lightningTimer < 7) {
        drawTimeRiftBolt(w, h);
      }
    }
  }

  function drawTimeRiftBolt(w, h) {
    var startX = w * (0.28 + Math.random() * 0.44);
    var startY = h * (0.1 + Math.random() * 0.25);
    fxCtx.save();
    fxCtx.strokeStyle = Math.random() > 0.5 ? 'rgba(6, 182, 212, 0.72)' : 'rgba(192, 132, 252, 0.72)';
    fxCtx.lineWidth = 2.2;
    fxCtx.shadowBlur = 14;
    fxCtx.shadowColor = '#22d3ee';
    fxCtx.beginPath();
    fxCtx.moveTo(startX, startY);
    var x = startX;
    var y = startY;
    for (var seg = 0; seg < 6; seg++) {
      x += (Math.random() - 0.5) * 90;
      y += 45 + Math.random() * 55;
      fxCtx.lineTo(x, y);
    }
    fxCtx.stroke();
    fxCtx.restore();
  }

  /* ==================== 幕次切換與播放控制 ==================== */
  function showSlide(index, resetProgress) {
    var clamped = Math.max(0, Math.min(INTRO_SLIDES.length - 1, index));
    var slide = INTRO_SLIDES[clamped];
    state.currentIndex = clamped;

    if (resetProgress !== false) {
      state.slideStartTime = performance.now();
      state.pausedElapsed = 0;
    }

    // 雙層影像交叉淡入淡出並重啟 Ken Burns 運鏡
    var nextLayerIdx = state.activeLayer === 0 ? 1 : 0;
    var incoming = els.layers[nextLayerIdx];
    var outgoing = els.layers[state.activeLayer];

    for (var k = 0; k < KB_CLASSES.length; k++) {
      incoming.classList.remove(KB_CLASSES[k]);
    }
    incoming.src = slide.image;
    incoming.alt = slide.alt;
    void incoming.offsetWidth;
    incoming.classList.add(slide.kenBurns);
    incoming.classList.add('is-active');
    outgoing.classList.remove('is-active');
    state.activeLayer = nextLayerIdx;

    // 氣氛濾鏡與粒子切換
    els.atmosphereTint.style.background = slide.tint;
    initParticles(slide.fx);

    // 頂部標籤與編號
    els.sceneBadgeText.textContent = slide.badge;
    els.sceneCounter.textContent = '0' + (clamped + 1) + ' / 0' + INTRO_SLIDES.length;

    // 字幕區或終幕主視覺
    var isFinale = clamped === INTRO_SLIDES.length - 1;
    if (isFinale) {
      els.captionOverlay.classList.add('is-hidden');
      els.finaleOverlay.classList.add('is-visible');
      els.finaleOverlay.setAttribute('aria-hidden', 'false');
    } else {
      els.finaleOverlay.classList.remove('is-visible');
      els.finaleOverlay.setAttribute('aria-hidden', 'true');
      els.captionKicker.textContent = slide.badge;
      els.captionHeadline.textContent = slide.headline;
      els.captionSubtext.textContent = slide.subtext;
      els.captionOverlay.classList.remove('is-hidden');
    }

    // 同步音樂幕次情緒
    if (state.started) {
      audio.setScene(clamped);
    }

    updateControlsUI();
    updateSegmentProgress(0);
  }

  function updateControlsUI() {
    var idx = state.currentIndex;
    els.btnPrev.disabled = idx === 0;
    els.btnNext.disabled = idx === INTRO_SLIDES.length - 1;

    if (idx === INTRO_SLIDES.length - 1) {
      els.btnPlayPause.textContent = '✓ 已達終幕';
      els.btnPlayPause.disabled = true;
    } else {
      els.btnPlayPause.disabled = false;
      els.btnPlayPause.textContent = state.isPlaying ? '⏸ 暫停' : '▶ 繼續';
    }

    if (audio.isMuted) {
      els.audioLabel.textContent = '配樂已靜音';
      els.btnAudioToggle.classList.remove('is-highlight');
    } else if (!state.started || !audio.isPlaying) {
      els.audioLabel.textContent = '配樂待機';
      els.btnAudioToggle.classList.remove('is-highlight');
    } else {
      els.audioLabel.textContent = '配樂播放中';
      els.btnAudioToggle.classList.add('is-highlight');
    }
  }

  function updateSegmentProgress(currentRatio) {
    for (var i = 0; i < els.segmentButtons.length; i++) {
      var btn = els.segmentButtons[i];
      var fill = btn.querySelector('.segment-fill');
      btn.classList.remove('is-done');
      if (i < state.currentIndex) {
        btn.classList.add('is-done');
        fill.style.width = '100%';
      } else if (i === state.currentIndex) {
        var pct = state.currentIndex === INTRO_SLIDES.length - 1 ? 100 : Math.min(100, currentRatio * 100);
        fill.style.width = pct.toFixed(2) + '%';
      } else {
        fill.style.width = '0%';
      }
    }
  }

  function togglePlayPause() {
    if (!state.started || state.currentIndex === INTRO_SLIDES.length - 1) {
      return;
    }
    if (state.isPlaying) {
      state.isPlaying = false;
      state.pausedElapsed = performance.now() - state.slideStartTime;
      audio.pause();
    } else {
      state.isPlaying = true;
      state.slideStartTime = performance.now() - state.pausedElapsed;
      audio.resume();
    }
    updateControlsUI();
  }

  function replayIntro(withAudio) {
    closeModals();
    state.started = true;
    state.isPlaying = true;
    if (typeof withAudio === 'boolean') {
      audio.setMuted(!withAudio);
    }
    audio.play(0).then(function () {
      updateControlsUI();
    });
    showSlide(0, true);
  }

  function startExperience(muted) {
    state.started = true;
    state.isPlaying = true;
    audio.setMuted(Boolean(muted));
    audio.setVolume(Number(els.volumeSlider.value) / 100);
    els.startOverlay.classList.add('is-dismissed');

    audio.play(0).then(function () {
      updateControlsUI();
    });
    showSlide(0, true);
  }

  /* ==================== 畫廊與任務簡報彈窗 ==================== */
  function buildGallery() {
    els.galleryGrid.innerHTML = '';
    INTRO_SLIDES.forEach(function (slide, idx) {
      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'gallery-card';
      card.innerHTML =
        '<img src="' + slide.image + '" alt="' + slide.alt + '">' +
        '<div class="gallery-card-body">' +
        '<div class="gallery-card-tag">0' + (idx + 1) + ' · ' + slide.badge + '</div>' +
        '<div class="gallery-card-text">' + slide.headline + '</div>' +
        '</div>';
      card.addEventListener('click', function () {
        closeModals();
        if (!state.started) {
          els.startOverlay.classList.add('is-dismissed');
          state.started = true;
          audio.play(idx);
        }
        state.isPlaying = idx < INTRO_SLIDES.length - 1;
        showSlide(idx, true);
      });
      els.galleryGrid.appendChild(card);
    });
  }

  function openModal(modalEl) {
    closeModals();
    modalEl.classList.add('is-open');
  }

  function closeModals() {
    els.galleryModal.classList.remove('is-open');
    els.dossierModal.classList.remove('is-open');
  }

  /* ==================== 主動畫迴圈 ==================== */
  var lastFrameTime = performance.now();

  function mainLoop(now) {
    var dtMs = Math.min(50, Math.max(8, now - lastFrameTime));
    lastFrameTime = now;
    renderParticles(dtMs / 16.666);

    // 更新底部音樂音波條
    var levels = audio.getFrequencyLevel(els.eqBars.length);
    for (var b = 0; b < els.eqBars.length; b++) {
      var h = Math.round(3 + levels[b] * 12);
      els.eqBars[b].style.height = h + 'px';
    }

    // 自動推進進度
    var currentSlide = INTRO_SLIDES[state.currentIndex];
    if (state.started && state.isPlaying && currentSlide && currentSlide.duration) {
      var elapsed = now - state.slideStartTime;
      var ratio = Math.max(0, Math.min(1, elapsed / currentSlide.duration));
      updateSegmentProgress(ratio);

      if (elapsed >= currentSlide.duration) {
        var nextIdx = state.currentIndex + 1;
        if (nextIdx >= INTRO_SLIDES.length - 1) {
          state.isPlaying = false;
          showSlide(INTRO_SLIDES.length - 1, true);
        } else {
          showSlide(nextIdx, true);
        }
      }
    }

    window.requestAnimationFrame(mainLoop);
  }

  /* ==================== 事件綁定 ==================== */
  function bindEvents() {
    els.btnStartExperience.addEventListener('click', function () {
      startExperience(false);
    });

    els.btnStartMuted.addEventListener('click', function () {
      startExperience(true);
    });

    els.btnPrev.addEventListener('click', function () {
      if (state.currentIndex > 0) {
        state.isPlaying = true;
        showSlide(state.currentIndex - 1, true);
      }
    });

    els.btnNext.addEventListener('click', function () {
      if (state.currentIndex < INTRO_SLIDES.length - 1) {
        var nextIdx = state.currentIndex + 1;
        state.isPlaying = nextIdx < INTRO_SLIDES.length - 1;
        showSlide(nextIdx, true);
      }
    });

    els.btnPlayPause.addEventListener('click', togglePlayPause);

    els.btnSkipFinale.addEventListener('click', function () {
      if (!state.started) {
        startExperience(false);
      }
      state.isPlaying = false;
      showSlide(INTRO_SLIDES.length - 1, true);
    });

    els.btnReplay.addEventListener('click', function () {
      replayIntro();
    });

    els.btnReplayFinale.addEventListener('click', function () {
      replayIntro();
    });

    els.btnAudioToggle.addEventListener('click', function () {
      if (!state.started) {
        startExperience(false);
        return;
      }
      audio.setMuted(!audio.isMuted);
      if (!audio.isMuted && !audio.isPlaying) {
        audio.resume().then(updateControlsUI);
      }
      updateControlsUI();
    });

    els.volumeSlider.addEventListener('input', function () {
      var val = Number(els.volumeSlider.value) / 100;
      audio.setVolume(val);
      if (val > 0 && audio.isMuted) {
        audio.setMuted(false);
        updateControlsUI();
      }
    });

    els.segmentButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = Number(btn.getAttribute('data-index'));
        if (!state.started) {
          els.startOverlay.classList.add('is-dismissed');
          state.started = true;
          audio.play(target);
        }
        state.isPlaying = target < INTRO_SLIDES.length - 1;
        showSlide(target, true);
      });
    });

    els.btnOpenGallery.addEventListener('click', function () {
      openModal(els.galleryModal);
    });

    els.btnGalleryFinale.addEventListener('click', function () {
      openModal(els.galleryModal);
    });

    els.btnCloseGallery.addEventListener('click', closeModals);

    els.btnBeginInvestigation.addEventListener('click', function () {
      openModal(els.dossierModal);
    });

    els.btnCloseDossier.addEventListener('click', closeModals);

    els.btnDossierGallery.addEventListener('click', function () {
      openModal(els.galleryModal);
    });

    els.btnDossierReplay.addEventListener('click', function () {
      replayIntro();
    });

    [els.galleryModal, els.dossierModal].forEach(function (backdrop) {
      backdrop.addEventListener('click', function (ev) {
        if (ev.target === backdrop) {
          closeModals();
        }
      });
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') {
        closeModals();
        return;
      }
      if (!state.started) {
        return;
      }
      if (ev.key === 'ArrowRight') {
        els.btnNext.click();
      } else if (ev.key === 'ArrowLeft') {
        els.btnPrev.click();
      } else if (ev.key === ' ') {
        ev.preventDefault();
        togglePlayPause();
      } else if (ev.key === 'm' || ev.key === 'M') {
        els.btnAudioToggle.click();
      } else if (ev.key === 'g' || ev.key === 'G') {
        if (els.galleryModal.classList.contains('is-open')) {
          closeModals();
        } else {
          openModal(els.galleryModal);
        }
      } else if (ev.key === 'r' || ev.key === 'R') {
        replayIntro();
      }
    });
  }

  function init() {
    cacheDom();
    fxCtx = els.fxCanvas.getContext('2d');
    buildGallery();
    preloadImages();
    bindEvents();
    showSlide(0, true);
    window.requestAnimationFrame(mainLoop);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
