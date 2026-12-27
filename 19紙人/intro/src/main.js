/* ============================================================
   入口 main.js — 畫面狀態機與事件綁定
   狀態：title → intro（序章播放）→ end
   ============================================================ */

import { MusicEngine } from './music.js';
import { SCENES, EPILOGUE_LINES } from './script.js';
import { Director } from './director.js';

const $ = (id) => document.getElementById(id);

const music = new MusicEngine();

const director = new Director({
  sceneHost: $('scenes'),
  subtitle: $('subtitle'),
  ink: $('ink-transition'),
  dots: $('progress-dots'),
});

let muted = false;

/* ---------- 標題畫面：點擊開始 ---------- */
$('btn-start').addEventListener('click', async () => {
  await music.start(); // 使用者手勢解鎖 AudioContext
  $('title-screen').classList.remove('active');
  $('intro-screen').classList.add('active');
  director.onSting = (kind) => {
    if (kind === 'turn') music.stingTurn();
    if (kind === 'voice') music.stingVoice();
  };
  director.onComplete = () => {
    $('intro-screen').classList.remove('active');
    $('end-screen').classList.add('active');
    director.revealEnd();
  };
  director.play(SCENES, EPILOGUE_LINES);
});

/* ---------- 序章畫面：點擊快轉字幕 ---------- */
$('intro-screen').addEventListener('click', () => {
  if (director.playing) director.onClick();
});

/* ---------- 控制：跳過 / 靜音 ---------- */
$('btn-skip').addEventListener('click', (e) => {
  e.stopPropagation();
  director.skip();
  $('intro-screen').classList.remove('active');
  $('end-screen').classList.add('active');
  director.revealEnd();
});

$('btn-mute').addEventListener('click', (e) => {
  e.stopPropagation();
  muted = !muted;
  music.setMuted(muted);
  $('btn-mute').textContent = muted ? '音 閉' : '音 開';
});

/* ---------- 結束畫面：重新觀看 ---------- */
$('btn-restart').addEventListener('click', () => {
  $('end-screen').classList.remove('active');
  $('intro-screen').classList.add('active');
  director.play(SCENES, EPILOGUE_LINES);
});

/* ---------- 全域錯誤紀錄（除錯用） ---------- */
window.addEventListener('error', (e) => console.error('[SUQIU]', e.message));
// 除錯鉤子：供主控台檢查播放與音頻狀態
window.__suqiu = { music, director };
