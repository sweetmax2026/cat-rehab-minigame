/**
 * 手绘涂鸦「油画棒 / 马克笔」风格小猫美术模块（第 1~5 关共用）。
 *
 * - createCat(): 圆鼓鼓大头猫 SVG，奶牛猫 / 三花猫 / 橘猫三种变体，6 种可切换表情。
 * - createCatPawSvg(): 粉色肉垫猫爪。
 * - createBubbleEl(): 软萌「哈基米」对话气泡。
 * - createStampEl(): 红 / 蓝复古医疗公章。
 * - drawPaw() / HEART_PATH: 供 Canvas 粒子与分享图复用。
 *
 * 所有造型都使用 SVG 表现属性（fill/stroke）而不依赖外部 CSS，因此可直接序列化为独立 SVG 绘入分享图；
 * 动画（眨眼 / 摇尾 / 抖耳）由 style.css 中的 .cat-* 类提供，缺失时不影响静态观感。
 */

export type CatVariant = 'cow' | 'calico' | 'orange';
export type CatExpression = 'innocent' | 'smug' | 'begging' | 'bliss' | 'shocked' | 'sleepy';

export const INK = '#2A2320';
const PINK = '#F8A5B5';
const PINK_DEEP = '#F27B8B';

interface Coat {
  base: string;
  muzzle: string;
  ear: string;
  tail: string;
}
const COATS: Record<CatVariant, Coat> = {
  cow: { base: '#FFFDF6', muzzle: '#FFFFFF', ear: PINK, tail: '#FFFDF6' },
  calico: { base: '#FFFBF0', muzzle: '#FFFFFF', ear: PINK, tail: '#F2A65A' },
  orange: { base: '#F6A85C', muzzle: '#FFE9C8', ear: '#F9B9B0', tail: '#F6A85C' },
};

const HEAD =
  'M 22 112 C 20 70, 56 44, 100 44 C 144 44, 180 70, 178 112 C 176 150, 142 172, 100 172 C 58 172, 24 150, 22 112 Z';
const EAR_OUT = 'M 30 88 C 19 62, 21 36, 34 26 C 40 22, 47 24, 55 30 C 67 38, 77 46, 88 56 Z';
const EAR_IN = 'M 38 78 C 32 60, 33 45, 38 38 C 48 44, 58 50, 67 58 Z';
const BODY = 'M 50 158 C 34 192, 40 234, 100 236 C 160 234, 166 192, 150 158 Z';

export const HEART_PATH =
  'M12 21 C 4 14, 1 10, 1 6.5 C 1 3.5, 3.5 1.5, 6 1.5 C 8.5 1.5, 10.5 3, 12 5 C 13.5 3, 15.5 1.5, 18 1.5 C 20.5 1.5, 23 3.5, 23 6.5 C 23 10, 20 14, 12 21 Z';

const PAW_MAIN =
  'M 50 52 C 64 52, 78 66, 78 78 C 78 90, 66 92, 58 88 C 54 86, 46 86, 42 88 C 34 92, 22 90, 22 78 C 22 66, 36 52, 50 52 Z';
const PAW_TOES: ReadonlyArray<[number, number, number, number, number]> = [
  [22, 44, 9, 12, -22],
  [40, 27, 9.5, 13, -6],
  [60, 27, 9.5, 13, 6],
  [78, 44, 9, 12, 22],
];

let uidCounter = 0;

export interface CatOptions {
  variant?: CatVariant;
  expression?: CatExpression;
  /** 是否画身体 / 爪爪 / 尾巴（标题页、诊断书用；第 1 关特写不画） */
  body?: boolean;
  /** 腮红强度 0~1 */
  blush?: number;
  /** 渲染宽度 px（不传则由容器 CSS 决定） */
  width?: number;
  /** 是否带 CSS 动画类（眨眼 / 摇尾 / 抖耳 / 呼吸） */
  animated?: boolean;
}

export interface CatHandle {
  el: SVGSVGElement;
  setExpression(e: CatExpression): void;
  setBlush(v: number): void;
  readonly expression: CatExpression;
}

// ---------- 表情 ----------
const EX = [64, 136] as const; // 眼睛 x
const EY = 112;

function eyePair(fn: (cx: number, side: -1 | 1) => string): string {
  return fn(EX[0], -1) + fn(EX[1], 1);
}

function faceMarkup(e: CatExpression): string {
  const mouthStroke = `fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"`;
  switch (e) {
    case 'innocent':
      return (
        eyePair(
          (cx) =>
            `<g class="cat-eye"><ellipse cx="${cx}" cy="${EY}" rx="11.5" ry="14.5" fill="${INK}"/>` +
            `<circle cx="${cx - 3.6}" cy="${EY - 6}" r="4.8" fill="#fff"/><circle cx="${cx + 3.8}" cy="${EY + 5}" r="2.2" fill="#fff"/></g>`,
        ) +
        `<path d="M 100 126 Q 100 135 93 135 M 100 126 Q 100 135 107 135" ${mouthStroke}/>`
      );
    case 'smug':
      return (
        eyePair(
          (cx, s) =>
            `<g class="cat-eye"><path d="M ${cx - 13} ${EY - 4} L ${cx + 13} ${EY - 4} Q ${cx + 11} ${EY + 11} ${cx} ${EY + 11} Q ${cx - 11} ${EY + 11} ${cx - 13} ${EY - 4} Z" fill="${INK}"/>` +
            `<circle cx="${cx - s * 3}" cy="${EY + 3}" r="2.8" fill="#fff"/>` +
            `<path d="M ${cx - 16} ${EY - 4} L ${cx + 16} ${EY - 4}" stroke="${INK}" stroke-width="5.2" stroke-linecap="round"/></g>`,
        ) +
        `<path d="M 134 88 Q 146 80 158 86" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>` +
        `<path d="M 100 126 Q 100 134 93 135 M 100 126 Q 105 136 118 127" ${mouthStroke}/>` +
        `<path d="M 160 62 l 3 8 l 8 3 l -8 3 l -3 8 l -3 -8 l -8 -3 l 8 -3 z" fill="#FFD66B" stroke="${INK}" stroke-width="2"/>`
      );
    case 'begging':
      return (
        `<path d="M 50 90 Q 62 84 82 76 M 150 90 Q 138 84 118 76" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>` +
        eyePair(
          (cx, s) =>
            `<g class="cat-eye"><ellipse cx="${cx}" cy="${EY}" rx="15" ry="17.5" fill="${INK}"/>` +
            `<path d="M ${cx - 11} ${EY + 11} Q ${cx} ${EY + 19} ${cx + 11} ${EY + 11}" fill="none" stroke="#9ADBF7" stroke-width="2.6" stroke-linecap="round"/>` +
            `<path d="M ${cx - 5 * s} ${EY - 13} l 2.2 5.6 l 5.6 2.2 l -5.6 2.2 l -2.2 5.6 l -2.2 -5.6 l -5.6 -2.2 l 5.6 -2.2 z" fill="#fff"/>` +
            `<circle cx="${cx + 5 * s}" cy="${EY + 6}" r="2.8" fill="#fff"/><circle cx="${cx + 8.5 * s}" cy="${EY - 3}" r="1.5" fill="#fff"/></g>`,
        ) +
        `<path d="M 94 130 Q 100 125 106 130 Q 100 140 94 130 Z" fill="${PINK_DEEP}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>`
      );
    case 'bliss':
      return (
        eyePair(
          (cx) =>
            `<path d="M ${cx - 15} ${EY + 4} Q ${cx} ${EY - 18} ${cx + 15} ${EY + 4}" fill="none" stroke="${INK}" stroke-width="5.4" stroke-linecap="round"/>`,
        ) +
        `<path d="M 86 126 Q 100 150 114 126 Z" fill="#E96A7C" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>` +
        `<path d="M 93 138 Q 100 146 107 138 Q 100 133 93 138 Z" fill="#FFB0BC"/>` +
        `<path class="cat-float" d="M 164 60 q -6 -9 -12 -2 q -4 7 12 17 q 16 -10 12 -17 q -6 -7 -12 2 z" fill="#FF7E95" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
        `<path class="cat-float2" d="M 34 62 q -4 -6 -8 -1 q -3 5 8 12 q 11 -7 8 -12 q -4 -5 -8 1 z" fill="#FF9FB1" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`
      );
    case 'shocked':
      return (
        `<path d="M 50 84 Q 64 70 82 80 M 150 84 Q 136 70 118 80" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>` +
        eyePair(
          (cx) =>
            `<circle cx="${cx}" cy="${EY}" r="16" fill="#fff" stroke="${INK}" stroke-width="4"/>` +
            `<circle class="cat-pupil" cx="${cx}" cy="${EY}" r="3.4" fill="${INK}"/>`,
        ) +
        `<ellipse cx="100" cy="137" rx="8.5" ry="11" fill="#6B2433" stroke="${INK}" stroke-width="3.6"/>` +
        `<ellipse cx="100" cy="143" rx="5" ry="4" fill="#F27B8B"/>` +
        `<path d="M 168 60 Q 180 82 168 92 Q 156 82 168 60 Z" fill="#9ADBF7" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` +
        `<path d="M 26 62 L 14 52 M 22 80 L 8 76 M 34 48 L 28 34" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>`
      );
    case 'sleepy':
      return (
        eyePair(
          (cx) =>
            `<path d="M ${cx - 14} ${EY - 2} Q ${cx} ${EY + 14} ${cx + 14} ${EY - 2}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
        ) +
        `<path d="M 95 128 Q 100 133 105 128" ${mouthStroke}/>` +
        `<circle class="cat-bubble" cx="112" cy="130" r="9" fill="rgba(190,230,255,.6)" stroke="#6FB4D6" stroke-width="2.2"/>` +
        `<circle cx="109" cy="127" r="2" fill="#fff"/>` +
        `<text class="cat-float" x="150" y="52" font-size="26" font-weight="900" fill="${INK}" font-family="sans-serif">Z</text>` +
        `<text class="cat-float2" x="168" y="34" font-size="17" font-weight="900" fill="${INK}" font-family="sans-serif">z</text>`
      );
  }
}

// ---------- 整体 SVG ----------
function patches(variant: CatVariant, uid: string): string {
  if (variant === 'cow') {
    return (
      `<path d="M 10 30 L 96 30 C 92 62, 88 80, 64 88 C 36 92, 14 80, 10 56 Z" fill="${INK}"/>` +
      `<path d="M 130 34 C 156 36, 184 56, 186 90 C 164 92, 140 80, 124 58 Z" fill="${INK}"/>`
    );
  }
  if (variant === 'calico') {
    return (
      `<path d="M 10 30 L 98 30 C 96 62, 90 82, 66 88 C 38 92, 14 78, 10 54 Z" fill="#F2A65A"/>` +
      `<path d="M 128 34 C 156 36, 186 56, 188 92 C 164 96, 138 82, 122 58 Z" fill="${INK}"/>` +
      `<path d="M 150 120 C 170 118, 184 130, 186 150 C 168 160, 150 150, 144 136 Z" fill="#F2A65A"/>`
    );
  }
  void uid;
  return (
    `<path d="M 100 46 L 100 66 M 83 49 L 86 64 M 117 49 L 114 64" stroke="#D9822B" stroke-width="5" stroke-linecap="round" fill="none"/>` +
    `<path d="M 24 106 L 38 108 M 22 120 L 36 120 M 176 106 L 162 108 M 178 120 L 164 120" stroke="#D9822B" stroke-width="4.5" stroke-linecap="round" fill="none"/>`
  );
}

function bodyMarkup(variant: CatVariant, coat: Coat, uid: string): { back: string; front: string } {
  const bodyPatch =
    variant === 'cow'
      ? `<path d="M 104 160 C 140 164, 168 196, 160 240 L 120 240 Z" fill="${INK}"/>`
      : variant === 'calico'
        ? `<path d="M 40 170 C 60 168, 70 190, 66 214 C 50 220, 36 206, 36 190 Z" fill="#F2A65A"/><path d="M 118 190 C 144 188, 164 204, 160 238 L 124 238 Z" fill="${INK}"/>`
        : `<path d="M 60 190 L 78 194 M 124 190 L 142 194 M 66 208 L 82 210" stroke="#D9822B" stroke-width="4.5" stroke-linecap="round" fill="none"/>`;
  const tailTip = variant === 'cow' ? INK : coat.tail;
  const back =
    `<g class="cat-tail"><path d="M 144 214 C 190 222, 200 178, 176 152" fill="none" stroke="${INK}" stroke-width="19" stroke-linecap="round"/>` +
    `<path d="M 144 214 C 190 222, 200 178, 176 152" fill="none" stroke="${coat.tail === coat.base ? coat.base : coat.tail}" stroke-width="10" stroke-linecap="round"/>` +
    `<path d="M 188 176 C 190 168, 184 158, 176 152" fill="none" stroke="${tailTip}" stroke-width="10" stroke-linecap="round"/></g>` +
    `<clipPath id="${uid}-body"><path d="${BODY}"/></clipPath>` +
    `<path d="${BODY}" fill="${coat.base}"/><g clip-path="url(#${uid}-body)">${bodyPatch}</g>` +
    `<path d="${BODY}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
  const paw = (cx: number) =>
    `<g class="cat-paw"><ellipse cx="${cx}" cy="230" rx="19" ry="11.5" fill="${coat.base === '#F6A85C' ? coat.base : '#FFFDF6'}" stroke="${INK}" stroke-width="4.6"/>` +
    `<path d="M ${cx - 6} 224 v 6 M ${cx + 6} 224 v 6" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/></g>`;
  return { back, front: paw(76) + paw(124) };
}

function buildCatSvg(opts: Required<Omit<CatOptions, 'width'>> & { width?: number }): string {
  const uid = `cat${++uidCounter}`;
  const coat = COATS[opts.variant];
  const { back, front } = opts.body ? bodyMarkup(opts.variant, coat, uid) : { back: '', front: '' };
  const viewBox = opts.body ? '0 14 200 232' : '0 16 200 162';
  const aspect = opts.body ? 232 / 200 : 162 / 200;
  const sizeAttr = opts.width ? ` width="${opts.width}" height="${Math.round(opts.width * aspect)}"` : '';
  const blush = clamp01(opts.blush);
  const cls = ['cat', `cat-${opts.variant}`, opts.animated ? 'cat-animated' : ''].filter(Boolean).join(' ');
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" class="${cls}" viewBox="${viewBox}"${sizeAttr} role="img" aria-label="手绘涂鸦猫" style="overflow:visible">` +
    `<defs><clipPath id="${uid}-head"><path d="${HEAD}"/></clipPath></defs>` +
    back +
    `<g class="cat-ear-wrap"><g class="cat-ear cat-ear-l"><path d="${EAR_OUT}" fill="${coat.base}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` +
    `<path d="${EAR_IN}" fill="${coat.ear}"/>${opts.variant === 'cow' ? `<path d="${EAR_OUT}" fill="${INK}" opacity="0.92"/><path d="${EAR_IN}" fill="${coat.ear}"/>` : ''}` +
    `<path d="${EAR_OUT}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></g>` +
    `<g transform="translate(200 0) scale(-1 1)"><g class="cat-ear cat-ear-r"><path d="${EAR_OUT}" fill="${coat.base}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` +
    `<path d="${EAR_IN}" fill="${coat.ear}"/><path d="${EAR_OUT}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></g></g></g>` +
    `<g class="cat-head">` +
    `<path d="${HEAD}" fill="${coat.base}"/>` +
    `<g clip-path="url(#${uid}-head)">${patches(opts.variant, uid)}` +
    `<path d="M 40 152 l 16 -9 M 49 160 l 20 -11 M 62 166 l 20 -9 M 150 156 l -14 8" stroke="${INK}" stroke-opacity=".13" stroke-width="3.2" stroke-linecap="round" fill="none"/></g>` +
    `<path d="M 52 64 Q 72 51 98 49" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="4.5" stroke-linecap="round"/>` +
    `<ellipse cx="100" cy="134" rx="25" ry="16" fill="${coat.muzzle}"/>` +
    `<path d="M 91 120 C 95 116, 105 116, 109 120 C 107 127, 103 129, 100 130 C 97 129, 93 127, 91 120 Z" fill="${PINK_DEEP}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` +
    `<g class="cat-blush" opacity="${blush}"><ellipse cx="42" cy="134" rx="14" ry="8.5" fill="#FF7E95"/><ellipse cx="158" cy="134" rx="14" ry="8.5" fill="#FF7E95"/>` +
    `<path d="M 35 131 l 4 6 M 42 130 l 4 6 M 150 131 l 4 6 M 157 130 l 4 6" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/></g>` +
    `<g class="cat-face" data-face="1">${faceMarkup(opts.expression)}</g>` +
    `<path d="M 24 126 L 2 118 M 24 136 L 0 138 M 176 126 L 198 118 M 176 136 L 200 138" stroke="${INK}" stroke-opacity=".75" stroke-width="2.8" stroke-linecap="round"/>` +
    `<path d="${HEAD}" fill="none" stroke="${INK}" stroke-width="5.2" stroke-linejoin="round"/>` +
    `</g>` +
    front +
    `</svg>`
  );
}

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function normalize(opts: CatOptions) {
  return {
    variant: opts.variant ?? 'cow',
    expression: opts.expression ?? 'innocent',
    body: opts.body ?? false,
    blush: opts.blush ?? 0.5,
    width: opts.width,
    animated: opts.animated ?? true,
  };
}

/** 独立 SVG 字符串（带 xmlns 与 width/height），可直接转 Image 绘入 Canvas。 */
export function catToSvgString(opts: CatOptions & { width: number }): string {
  return buildCatSvg({ ...normalize(opts), animated: false });
}

export function createCat(opts: CatOptions = {}): CatHandle {
  const n = normalize(opts);
  const wrap = document.createElement('div');
  wrap.innerHTML = buildCatSvg(n);
  const svg = wrap.firstElementChild as SVGSVGElement;
  const face = svg.querySelector('[data-face]') as SVGGElement;
  const blushG = svg.querySelector('.cat-blush') as SVGGElement;
  let current: CatExpression = n.expression;
  return {
    el: svg,
    get expression() {
      return current;
    },
    setExpression(e: CatExpression) {
      if (e === current) return;
      current = e;
      face.innerHTML = faceMarkup(e);
      svg.dataset.expression = e;
    },
    setBlush(v: number) {
      blushG.setAttribute('opacity', String(clamp01(v)));
    },
  };
}

// ---------- 猫爪 ----------
export function createCatPawSvg(opts: { size?: number; color?: 'pink' | 'ink' | 'orange' } = {}): SVGSVGElement {
  const size = opts.size ?? 48;
  const fill = opts.color === 'ink' ? '#4a3f39' : opts.color === 'orange' ? '#F6A85C' : PINK;
  const toes = PAW_TOES.map(
    ([x, y, rx, ry, rot]) =>
      `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${x} ${y})" fill="${fill}" stroke="${INK}" stroke-width="3.4"/>`,
  ).join('');
  const wrap = document.createElement('div');
  wrap.innerHTML =
    `<svg xmlns="http://www.w3.org/2000/svg" class="cat-paw-svg" viewBox="8 8 84 90" width="${size}" height="${Math.round(size * 1.07)}" aria-hidden="true">` +
    `<path d="${PAW_MAIN}" fill="${fill}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>${toes}</svg>`;
  return wrap.firstElementChild as SVGSVGElement;
}

/** Canvas 版猫爪（以 (x,y) 为中心，size 为宽度） */
export function drawPaw(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  fill = PINK,
  stroke = INK,
): void {
  const k = size / 84;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.translate(-50, -56);
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 3.6;
  ctx.lineJoin = 'round';
  const p = new Path2D(PAW_MAIN);
  ctx.fill(p);
  ctx.stroke(p);
  for (const [tx, ty, rx, ry, rot] of PAW_TOES) {
    ctx.beginPath();
    ctx.ellipse(tx, ty, rx, ry, (rot * Math.PI) / 180, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

// ---------- 哈基米气泡 ----------
export function createBubbleEl(text: string, opts: { tail?: 'left' | 'right' | 'bottom'; tilt?: number } = {}): HTMLElement {
  const el = document.createElement('div');
  el.className = `hakimi-bubble tail-${opts.tail ?? 'bottom'}`;
  el.style.setProperty('--tilt', `${opts.tilt ?? 0}deg`);
  const paw = createCatPawSvg({ size: 16 });
  paw.classList.add('bubble-paw');
  const span = document.createElement('span');
  span.textContent = text;
  el.append(paw, span);
  return el;
}

// ---------- 公章 ----------
export interface StampOptions {
  text: string;
  sub?: string;
  color?: 'red' | 'blue';
  shape?: 'rect' | 'round' | 'oval';
  /** 旋转角度（度），默认随机 -8~-3 */
  rotate?: number;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export function createStampEl(opts: StampOptions): HTMLElement {
  const el = document.createElement('div');
  const rot = opts.rotate ?? -(3 + Math.random() * 5);
  el.className = `stamp stamp-${opts.color ?? 'red'} stamp-${opts.shape ?? 'rect'} stamp-${opts.size ?? 'md'}`;
  el.style.setProperty('--rot', `${rot}deg`);
  const main = document.createElement('div');
  main.className = 'stamp-text';
  main.textContent = opts.text;
  el.append(main);
  if (opts.sub) {
    const sub = document.createElement('div');
    sub.className = 'stamp-sub';
    sub.textContent = opts.sub;
    el.append(sub);
  }
  return el;
}

/**
 * 真实蜡笔小猫 PNG（透明底）。加载失败时就地降级为手绘 SVG 猫（保持向后兼容，不影响既有导出）。
 */
export function createCatImage(opts: {
  src: string;
  alt?: string;
  className?: string;
  fallback?: CatOptions;
}): HTMLImageElement {
  const img = document.createElement('img');
  img.className = opts.className ?? '';
  img.alt = opts.alt ?? '';
  img.draggable = false;
  img.decoding = 'async';
  img.addEventListener(
    'error',
    () => {
      if (!img.parentElement) return;
      const svg = createCat({ variant: 'cow', expression: 'innocent', body: false, width: 220, ...opts.fallback }).el;
      svg.classList.add('cat-img-fallback');
      img.replaceWith(svg);
    },
    { once: true },
  );
  img.src = opts.src;
  return img;
}
