/* ============================================================
   序章腳本資料（Data-Driven）
   每一幕：背景圖、Ken Burns 運鏡、燭光層、字幕序列
   line.sting：該字幕出現時觸發的音樂事件
   ============================================================ */

export const SCENES = [
  {
    id: 'rain-door',
    img: 'assets/images/scene01.png',
    kb: 'kb-a',
    candle: false,
    lines: [
      { text: '雨，下了整整一夜。', hold: 4200 },
      { text: '泥濘古巷的盡頭，宛真在一間荒廢多年的紙紮鋪前，停下了腳步。', hold: 6400 },
    ],
  },
  {
    id: 'shop-interior',
    img: 'assets/images/scene02.png',
    kb: 'kb-b',
    candle: true,
    lines: [
      { text: '推門而入——滿屋的紙人、紙馬、紙轎，在燭影中無聲佇立。', hold: 6200 },
      { text: '奇怪的是……每一張紙臉，都畫得栩栩如生。', hold: 5800 },
    ],
  },
  {
    id: 'ancient-painting',
    img: 'assets/images/scene03.png',
    kb: 'kb-c',
    candle: true,
    lines: [
      { text: '一幅古畫，靜靜躺在塵埃深處。', hold: 4400 },
      { text: '畫中的女子，竟與她長得一模一樣。', hold: 5400 },
      { text: '畫像下方，以朱砂寫著一行小字——', hold: 3800 },
      { text: '「紙可塑形，筆可畫魂。若魂不歸位，畫中人終究不是人。」', hold: 7600, style: 'quote' },
    ],
  },
  {
    id: 'turning-heads',
    img: 'assets/images/scene04.png',
    kb: 'kb-d',
    candle: true,
    lines: [
      { text: '她的指尖，觸上了冰涼的宣紙。', hold: 4400 },
      { text: '剎那間——滿屋紙人，同時轉過頭來。', hold: 5800, sting: 'turn' },
    ],
  },
  {
    id: 'darkness-bride',
    img: 'assets/images/scene05.png',
    kb: 'kb-e',
    candle: false,
    lines: [
      { text: '燈火，熄滅了。', hold: 4000 },
      { text: '黑暗深處，一個女人的聲音緩緩響起——', hold: 5400, sting: 'voice' },
      { text: '「你，終於回來了。」', hold: 6600, style: 'voice' },
    ],
  },
];

/* 黑幕旁白（終幕） */
export const EPILOGUE_LINES = [
  { text: '再度醒來時，她的記憶，已殘缺不全。', hold: 5800 },
  { text: '她不知道自己是誰——', hold: 3600 },
  { text: '也不知道，為什麼所有的紙人，都認識她。', hold: 6400 },
];
