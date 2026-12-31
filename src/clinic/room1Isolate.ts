import type { CatPose, ClinicRoomContext, ClinicRoomModule } from './roomTypes';
import { getBreedPoseUrl } from './roomTypes';

type AttackKind = 'approach' | 'trap';
type Lane = 'left' | 'center' | 'right';
type Speed = 'slow' | 'mid' | 'brisk' | 'fast';
type Phase = 'boot' | 'approach' | 'trap' | 'resolve' | 'done';

interface Attack {
  wave: number;
  kind: AttackKind;
  lane: Lane;
  speed: Speed;
  tutorial?: boolean;
}

const ATTACKS: Attack[] = [
  { wave: 1, kind: 'approach', lane: 'center', speed: 'slow' },
  { wave: 1, kind: 'approach', lane: 'left', speed: 'slow' },
  { wave: 2, kind: 'trap', lane: 'center', speed: 'mid', tutorial: true },
  { wave: 2, kind: 'approach', lane: 'center', speed: 'mid' },
  { wave: 3, kind: 'approach', lane: 'right', speed: 'brisk' },
  { wave: 3, kind: 'trap', lane: 'center', speed: 'mid' },
  { wave: 3, kind: 'approach', lane: 'left', speed: 'brisk' },
  { wave: 4, kind: 'trap', lane: 'center', speed: 'mid' },
  { wave: 4, kind: 'approach', lane: 'center', speed: 'fast' },
  { wave: 4, kind: 'trap', lane: 'right', speed: 'mid' },
];

const TOTAL_ATTACKS = ATTACKS.length;
const MAX_HEARTS = 3;
const PUSH_PX = 45;
const TRAP_MS = 3200;
const CAT_SIZE = 195;
const APPROACH_MS: Record<Speed, number> = {
  slow: 4200,
  mid: 3400,
  brisk: 2800,
  fast: 2300,
};
const APPROACH_LINES = ['就贴一下嘛…', '我刚洗完澡香香的…', '线是画给别人的…', '再近一厘米就好…'];
const PRELOAD: CatPose[] = ['idle', 'paw', 'belly', 'squish'];

const STYLE = `
.r1-root {
  --r1-paper: #F6EFE0;
  --r1-ink: #5a4b3d;
  --r1-ink-soft: #8a6a48;
  --r1-pink: #e7849a;
  --r1-red: #c93b2b;
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-rows: calc(var(--safe-t, 0px) + 46px) 36px minmax(0, 1fr) minmax(118px, 18%);
  background: var(--r1-paper);
  color: var(--r1-ink);
  font-family: var(--font-ui, "PingFang SC", sans-serif);
  overflow: hidden;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
}
.r1-root * { box-sizing: border-box; }
.r1-top {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  padding: var(--safe-t, 0px) 10px 0 16px;
  min-height: 46px;
  z-index: 4;
}
.r1-progress {
  display: flex;
  align-items: center;
  gap: 7px;
  color: #b49a78;
  font: 600 13px/1 var(--font-hand, "Kaiti SC", serif);
  letter-spacing: 0.06em;
}
.r1-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  border: 1.5px solid #b49a78;
  background: transparent;
}
.r1-dot.is-now {
  border-color: var(--r1-pink);
  background: var(--r1-pink);
}
.r1-step { margin-left: 4px; }
.r1-hearts {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  min-width: 72px;
}
.r1-heart {
  color: rgba(201, 59, 43, 0.22);
  font-size: 16px;
  line-height: 1;
  transition: color 0.2s, transform 0.2s;
}
.r1-heart.is-on { color: var(--r1-red); }
.r1-heart.is-lost { transform: scale(0.86); }
.r1-mute {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  min-width: 36px;
}
.r1-mute .cl-mute.in-room {
  position: relative;
  top: auto;
  right: auto;
}
.r1-wavebar {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 18px;
  color: var(--r1-ink-soft);
  font: 600 13px/1.2 var(--font-hand, "Kaiti SC", serif);
  letter-spacing: 0.04em;
  text-align: center;
}
.r1-stage {
  position: relative;
  min-height: 0;
  overflow: hidden;
}
.r1-zone {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(180deg, rgba(246, 232, 206, 0.18), rgba(236, 214, 180, 0.42));
  pointer-events: none;
}
.r1-line {
  position: absolute;
  left: 18px;
  right: 18px;
  height: 0;
  border-top: 1.5px dashed rgba(201, 59, 43, 0.55);
  pointer-events: none;
  z-index: 2;
}
.r1-line-label {
  position: absolute;
  left: 50%;
  top: -11px;
  transform: translateX(-50%);
  padding: 0 8px;
  background: var(--r1-paper);
  color: #b06a58;
  font: 600 11px/1 var(--font-hand, "Kaiti SC", serif);
  letter-spacing: 0.12em;
  white-space: nowrap;
}
.r1-cat {
  position: absolute;
  width: 195px;
  height: 195px;
  z-index: 5;
  cursor: grab;
  touch-action: none;
  will-change: left, top, transform;
}
.r1-cat img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
  -webkit-user-drag: none;
  filter: drop-shadow(0 8px 10px rgba(120, 80, 40, 0.12));
}
.r1-cat.is-idle img { animation: r1Breathe 2.6s ease-in-out infinite; }
.r1-cat.is-drag { cursor: grabbing; z-index: 8; }
.r1-cat.is-trap { cursor: pointer; }
.r1-cat.is-bounce img { animation: r1Bounce 0.42s cubic-bezier(.3,1.6,.5,1); }
.r1-halo {
  position: absolute;
  inset: 18px 22px 28px;
  border-radius: 50%;
  border: 2px solid rgba(231, 132, 154, 0);
  box-shadow: 0 0 0 0 rgba(231, 132, 154, 0);
  pointer-events: none;
  opacity: 0;
}
.r1-cat.is-trap .r1-halo {
  opacity: 1;
  border-color: rgba(231, 132, 154, 0.7);
  animation: r1Halo 1.1s ease-in-out infinite;
}
.r1-ring {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 168px;
  height: 168px;
  margin: -84px 0 0 -84px;
  pointer-events: none;
  opacity: 0;
}
.r1-cat.is-trap .r1-ring { opacity: 1; }
.r1-ring circle {
  fill: none;
  stroke: rgba(231, 132, 154, 0.85);
  stroke-width: 3;
  stroke-linecap: round;
  transform: rotate(-90deg);
  transform-origin: 84px 84px;
}
.r1-bubble {
  position: absolute;
  left: 50%;
  top: 8px;
  transform: translate(-50%, -100%) scale(0.9);
  max-width: 78%;
  padding: 6px 12px;
  border-radius: 16px;
  background: #fffdf6;
  border: 1px solid rgba(170, 140, 100, 0.32);
  color: var(--r1-ink);
  font: 700 13px/1.3 var(--font-hand, "Kaiti SC", serif);
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  z-index: 9;
  transition: opacity 0.18s, transform 0.18s;
}
.r1-bubble.is-show {
  opacity: 1;
  transform: translate(-50%, -100%) scale(1);
}
.r1-guide {
  position: absolute;
  width: 28px;
  height: 54px;
  pointer-events: none;
  z-index: 7;
  opacity: 0;
}
.r1-guide.is-show { opacity: 1; }
.r1-guide i {
  display: block;
  width: 0;
  height: 42px;
  margin: 0 auto;
  border-left: 2px dashed rgba(231, 132, 154, 0.85);
}
.r1-guide b {
  display: block;
  width: 18px;
  height: 18px;
  margin: -2px auto 0;
  border-radius: 50% 50% 50% 4px;
  background: rgba(231, 132, 154, 0.55);
  transform: rotate(-20deg);
  animation: r1Hand 1.2s ease-in-out infinite;
}
.r1-fx {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 10;
  overflow: hidden;
}
.r1-heartfly, .r1-float {
  position: absolute;
  pointer-events: none;
  animation: r1Fly 1.1s ease-out forwards;
}
.r1-heartfly { color: var(--r1-pink); font-size: 18px; }
.r1-float {
  color: var(--r1-ink-soft);
  font: 700 14px/1.2 var(--font-hand, "Kaiti SC", serif);
  white-space: nowrap;
}
.r1-stamp {
  position: absolute;
  left: 18px;
  bottom: 18px;
  padding: 8px 10px 7px;
  border: 2.5px solid var(--r1-red);
  color: var(--r1-red);
  font: 800 18px/1.05 var(--font-hand, "Kaiti SC", serif);
  letter-spacing: 0.12em;
  transform: rotate(-12deg) scale(1.4);
  opacity: 0;
  z-index: 11;
}
.r1-stamp.is-show {
  opacity: 0.92;
  transform: rotate(-12deg) scale(1);
  transition: opacity 0.18s, transform 0.22s cubic-bezier(.3,1.5,.5,1);
}
.r1-bottom {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 8px 20px calc(var(--safe-b, 0px) + 12px);
  min-height: 0;
}
.r1-play {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.r1-hint {
  margin: 0 0 10px;
  color: var(--r1-ink-soft);
  font: 600 13px/1.35 var(--font-hand, "Kaiti SC", serif);
  text-align: center;
}
.r1-bar {
  width: min(220px, 72%);
  height: 3px;
  border-radius: 99px;
  background: rgba(231, 132, 154, 0.18);
  overflow: hidden;
}
.r1-bar i {
  display: block;
  height: 100%;
  width: 0;
  background: var(--r1-pink);
  transition: width 0.25s ease;
}
.r1-mantra {
  display: none;
  width: min(280px, 88%);
  height: 46px;
  margin-top: 8px;
  border: 0;
  border-radius: 24px;
  background: #f7d5de;
  color: var(--r1-ink);
  font: 700 15px/1 var(--font-hand, "Kaiti SC", serif);
  letter-spacing: 0.04em;
  white-space: nowrap;
  box-shadow: 0 3px 0 rgba(201, 59, 43, 0.12);
}
.r1-mantra.is-show { display: block; }
.r1-mantra.is-glow {
  background: #f4c2d0;
  box-shadow: 0 0 0 4px rgba(231, 132, 154, 0.28), 0 3px 0 rgba(201, 59, 43, 0.12);
  animation: r1Glow 1.1s ease-in-out infinite;
}
.r1-mantra:active { transform: translateY(1px); }
.r1-end {
  display: none;
  width: 100%;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}
.r1-root.is-done .r1-play { display: none; }
.r1-root.is-done .r1-end { display: flex; }
.r1-note {
  margin: 0;
  color: var(--r1-ink);
  font: 700 14px/1.4 var(--font-hand, "Kaiti SC", serif);
  text-align: center;
}
.r1-next {
  width: min(280px, 86%);
  height: 48px;
  border: 0;
  border-radius: 24px;
  background: var(--r1-red);
  color: #fff8f2;
  font: 700 16px/1 var(--font-hand, "Kaiti SC", serif);
  letter-spacing: 0.04em;
  box-shadow: 0 3px 0 #9a2c20;
}
.r1-next:active { transform: translateY(1px); }
.r1-root.is-shake { animation: r1Shake 0.32s ease; }
@keyframes r1Breathe {
  0%, 100% { transform: translateY(0) scale(1, 1); }
  50% { transform: translateY(-3px) scale(1.015, 0.985); }
}
@keyframes r1Bounce {
  0% { transform: translateY(0) scale(1, 1); }
  35% { transform: translateY(-16px) scale(1.08, 0.9); }
  100% { transform: translateY(0) scale(1, 1); }
}
@keyframes r1Halo {
  0%, 100% { box-shadow: 0 0 0 0 rgba(231, 132, 154, 0.0); }
  50% { box-shadow: 0 0 18px 8px rgba(231, 132, 154, 0.28); }
}
@keyframes r1Hand {
  0%, 100% { transform: rotate(-20deg) translateY(0); }
  50% { transform: rotate(-20deg) translateY(-8px); }
}
@keyframes r1Fly {
  0% { opacity: 0; transform: translateY(8px) scale(0.8); }
  20% { opacity: 1; }
  100% { opacity: 0; transform: translateY(-42px) scale(1.05); }
}
@keyframes r1Glow {
  0%, 100% { filter: brightness(1); }
  50% { filter: brightness(1.06); }
}
@keyframes r1Shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-4px); }
  50% { transform: translateX(4px); }
  75% { transform: translateX(-2px); }
}
@media (prefers-reduced-motion: reduce) {
  .r1-cat.is-idle img,
  .r1-cat.is-trap .r1-halo,
  .r1-guide b,
  .r1-mantra.is-glow { animation: none; }
}
`;

function clamp(n: number, a: number, b: number): number {
  return Math.min(b, Math.max(a, n));
}

function mountRoom1(ctx: ClinicRoomContext): () => void {
  const poseUrl = (p: CatPose): string => (ctx.poseUrl ? ctx.poseUrl(p) : getBreedPoseUrl(ctx.catBreed ?? 'white', p));
  const catName = ctx.catName ?? '糯米';

  PRELOAD.forEach((pose) => {
    const img = new Image();
    img.src = poseUrl(pose);
    void img.decode?.().catch(() => undefined);
  });

  const timers = new Set<number>();
  const later = (fn: () => void, ms: number): number => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      if (alive) fn();
    }, ms);
    timers.add(id);
    return id;
  };
  const clearTimers = (): void => {
    timers.forEach((id) => window.clearTimeout(id));
    timers.clear();
  };

  let alive = true;
  let phase: Phase = 'boot';
  let wave = 1;
  let attackIndex = 0;
  let attackKind: AttackKind | null = null;
  let hearts = MAX_HEARTS;
  let repelled = 0;
  let mantras = 0;
  let wavesCleared = 0;
  let done = false;
  let hintGone = false;
  let dragging = false;
  let pointerId: number | null = null;
  let dragStartY = 0;
  let dragStartTop = 0;
  let catX = 0;
  let catY = 0;
  let approachFrom = 0;
  let approachTo = 0;
  let approachDur = 1;
  let approachStarted = 0;
  let trapStarted = 0;
  let raf = 0;
  let lastTs = 0;
  let wobble = 0;
  let current: Attack | null = null;

  const style = document.createElement('style');
  style.className = 'r1-style';
  style.textContent = STYLE;

  const root = document.createElement('div');
  root.className = 'r1-root';
  root.innerHTML = `
    <header class="r1-top">
      <div class="r1-progress" aria-label="进度 1/3 隔离课">
        <span class="r1-dot is-now"></span>
        <span class="r1-dot"></span>
        <span class="r1-dot"></span>
        <span class="r1-step">1/3 隔离课</span>
      </div>
      <div class="r1-hearts" data-testid="r1-hearts" aria-label="理智防线">
        <span class="r1-heart is-on">♥</span>
        <span class="r1-heart is-on">♥</span>
        <span class="r1-heart is-on">♥</span>
      </div>
      <div class="r1-mute"></div>
    </header>
    <div class="r1-wavebar"></div>
    <section class="r1-stage">
      <div class="r1-zone"></div>
      <div class="r1-line"><span class="r1-line-label">── 1 米安全隔离线 ──</span></div>
      <div class="r1-cat is-idle" data-testid="r1-cat">
        <span class="r1-halo"></span>
        <svg class="r1-ring" viewBox="0 0 168 168" aria-hidden="true">
          <circle cx="84" cy="84" r="78"></circle>
        </svg>
        <img alt="${catName}" draggable="false" />
      </div>
      <div class="r1-bubble"></div>
      <div class="r1-guide" aria-hidden="true"><i></i><b></b></div>
      <div class="r1-fx"></div>
      <div class="r1-stamp"></div>
    </section>
    <footer class="r1-bottom">
      <div class="r1-play">
        <p class="r1-hint">按住小猫向上推，守住隔离线</p>
        <div class="r1-bar"><i></i></div>
        <button type="button" class="r1-mantra" data-testid="r1-mantra-btn">默念清心咒 · 别碰猫</button>
      </div>
      <div class="r1-end">
        <p class="r1-note"></p>
        <button type="button" class="r1-next" data-testid="r1-next-btn">前往 2 号检讨室 →</button>
      </div>
    </footer>
  `;

  const prevRootPos = ctx.root.style.position;
  const prevRootW = ctx.root.style.width;
  const prevRootH = ctx.root.style.height;
  const prevRootFlex = ctx.root.style.flex;
  ctx.root.style.position = 'relative';
  ctx.root.style.width = '100%';
  ctx.root.style.height = '100%';
  ctx.root.style.flex = '1';
  ctx.root.append(style, root);

  const muteHost = root.querySelector('.r1-mute') as HTMLElement;
  const muteCleanup = ctx.mountMuteBtn(muteHost);
  const wavebar = root.querySelector('.r1-wavebar') as HTMLElement;
  const stage = root.querySelector('.r1-stage') as HTMLElement;
  const zone = root.querySelector('.r1-zone') as HTMLElement;
  const line = root.querySelector('.r1-line') as HTMLElement;
  const cat = root.querySelector('.r1-cat') as HTMLElement;
  const catImg = cat.querySelector('img') as HTMLImageElement;
  const ring = cat.querySelector('.r1-ring circle') as SVGCircleElement;
  const bubble = root.querySelector('.r1-bubble') as HTMLElement;
  const guide = root.querySelector('.r1-guide') as HTMLElement;
  const fx = root.querySelector('.r1-fx') as HTMLElement;
  const stamp = root.querySelector('.r1-stamp') as HTMLElement;
  const hint = root.querySelector('.r1-hint') as HTMLElement;
  const barFill = root.querySelector('.r1-bar i') as HTMLElement;
  const mantraBtn = root.querySelector('.r1-mantra') as HTMLButtonElement;
  const note = root.querySelector('.r1-note') as HTMLElement;
  const nextBtn = root.querySelector('.r1-next') as HTMLButtonElement;
  const heartEls = Array.from(root.querySelectorAll('.r1-heart')) as HTMLElement[];

  const RING_LEN = 2 * Math.PI * 78;
  ring.style.strokeDasharray = `${RING_LEN}`;
  ring.style.strokeDashoffset = '0';

  const report = (): void => {
    ctx.setRoomState({
      room: 'room1',
      wave,
      attackIndex,
      totalAttacks: TOTAL_ATTACKS,
      attackKind,
      hearts,
      repelled,
      mantras,
      done,
    });
  };

  const setPose = (pose: CatPose): void => {
    catImg.src = poseUrl(pose);
    catImg.alt = catName;
  };

  const renderHearts = (): void => {
    heartEls.forEach((el, i) => {
      const on = i < hearts;
      el.classList.toggle('is-on', on);
      el.classList.toggle('is-lost', !on);
    });
  };

  const layoutLine = (): number => {
    const h = stage.clientHeight || 520;
    const y = Math.round(h * 0.62);
    line.style.top = `${y}px`;
    zone.style.top = `${y}px`;
    return y;
  };

  const catSize = (): number => Math.min(CAT_SIZE, Math.round((stage.clientWidth || 390) * 0.52));

  const placeCat = (x: number, y: number): void => {
    catX = x;
    catY = y;
    const size = catSize();
    cat.style.width = `${size}px`;
    cat.style.height = `${size}px`;
    cat.style.left = `${x}px`;
    cat.style.top = `${y}px`;
    cat.style.transform = 'translate(-50%, 0)';
  };

  const laneX = (lane: Lane): number => {
    const w = stage.clientWidth || 390;
    if (lane === 'left') return w * 0.32;
    if (lane === 'right') return w * 0.68;
    return w * 0.5;
  };

  const restY = (): number => Math.max(8, layoutLine() - catSize() - 78);
  const failY = (): number => layoutLine() - catSize() + 10;
  const trapY = (): number => layoutLine() - catSize() + 18;

  const placeBubble = (): void => {
    const sr = stage.getBoundingClientRect();
    const cr = cat.getBoundingClientRect();
    bubble.style.left = `${cr.left - sr.left + cr.width / 2}px`;
    bubble.style.top = `${Math.max(18, cr.top - sr.top - 6)}px`;
  };

  const showBubble = (text: string, hold = false): void => {
    bubble.textContent = text;
    placeBubble();
    bubble.classList.add('is-show');
    if (!hold) later(() => bubble.classList.remove('is-show'), 1400);
  };

  const hideBubble = (): void => {
    bubble.classList.remove('is-show');
  };

  const hideGuide = (): void => {
    guide.classList.remove('is-show');
  };

  const showGuide = (): void => {
    if (hintGone) return;
    const sr = stage.getBoundingClientRect();
    const cr = cat.getBoundingClientRect();
    guide.style.left = `${cr.left - sr.left + cr.width / 2 - 14}px`;
    guide.style.top = `${cr.top - sr.top - 58}px`;
    guide.classList.add('is-show');
  };

  const spawnHearts = (n: number): void => {
    const sr = stage.getBoundingClientRect();
    const cr = cat.getBoundingClientRect();
    const cx = cr.left - sr.left + cr.width / 2;
    const cy = cr.top - sr.top + 24;
    for (let i = 0; i < n; i++) {
      const el = document.createElement('span');
      el.className = 'r1-heartfly';
      el.textContent = '♥';
      el.style.left = `${cx + (i - (n - 1) / 2) * 22}px`;
      el.style.top = `${cy}px`;
      fx.append(el);
      later(() => el.remove(), 1100);
    }
  };

  const floatLine = (text: string): void => {
    const el = document.createElement('span');
    el.className = 'r1-float';
    el.textContent = text;
    el.style.left = '50%';
    el.style.top = '28%';
    el.style.transform = 'translateX(-50%)';
    fx.append(el);
    later(() => el.remove(), 1200);
  };

  const shake = (): void => {
    ctx.juice.addTrauma(0.28);
    root.classList.remove('is-shake');
    void root.offsetWidth;
    root.classList.add('is-shake');
    later(() => root.classList.remove('is-shake'), 340);
  };

  const setHint = (text: string): void => {
    hint.textContent = text;
  };

  const setWaveCopy = (): void => {
    wavebar.textContent = `第 ${wave} / 4 波 · 别让${catName}越过隔离线`;
    barFill.style.width = `${Math.round((attackIndex / TOTAL_ATTACKS) * 100)}%`;
  };

  const hideMantra = (): void => {
    mantraBtn.classList.remove('is-show', 'is-glow');
  };

  const showMantra = (glow: boolean): void => {
    mantraBtn.classList.add('is-show');
    mantraBtn.classList.toggle('is-glow', glow);
  };

  const loseHeart = (): void => {
    hearts = Math.max(0, hearts - 1);
    renderHearts();
  };

  const finish = (ok: boolean): void => {
    if (done) return;
    done = true;
    phase = 'done';
    attackKind = null;
    dragging = false;
    hideGuide();
    hideMantra();
    hideBubble();
    cat.classList.remove('is-trap', 'is-drag', 'is-idle');
    setPose('belly');
    ctx.audio.purr();
    if (ok) {
      placeCat(laneX('center'), Math.max(12, layoutLine() - catSize() + 36));
      stamp.textContent = '隔离失效';
      note.textContent = '扛住了四波撒娇，最后一秒还是被它钻进了怀里。';
      ctx.onComplete({
        summary: '守住4波 · 仍被钻怀里',
        verdict: '扛住了四波撒娇，最后一秒还是被它钻进了怀里。转送 2 号检讨室！',
        metrics: { heartsLeft: hearts, wavesCleared, repelled, mantras },
      });
    } else {
      placeCat(laneX('center'), trapY());
      stamp.textContent = '当场破防';
      note.textContent = '不到三分钟理智清零，教官已连夜押你去写悔过书。';
      ctx.onComplete({
        summary: '理智清零 · 当场破防',
        verdict: '不到三分钟理智清零，教官已连夜把你押往 2 号检讨室写悔过书！',
        metrics: { heartsLeft: hearts, wavesCleared, repelled, mantras },
      });
    }
    stamp.classList.add('is-show');
    ctx.audio.stamp();
    root.classList.add('is-done');
    report();
  };

  const afterResolve = (): void => {
    if (!alive || done) return;
    if (hearts <= 0) {
      finish(false);
      return;
    }
    if (attackIndex >= TOTAL_ATTACKS) {
      wavesCleared = 4;
      finish(true);
      return;
    }
    startAttack();
  };

  const succeedAttack = (kind: AttackKind): void => {
    if (phase === 'resolve' || done) return;
    phase = 'resolve';
    dragging = false;
    hideGuide();
    hideMantra();
    cat.classList.remove('is-trap', 'is-drag');
    if (kind === 'approach') {
      repelled += 1;
      setPose('squish');
      ctx.audio.softMeow();
      cat.classList.add('is-bounce');
      placeCat(catX, restY());
      showBubble('哼，才没有想贴贴…');
    } else {
      mantras += 1;
      ctx.audio.pop();
      floatLine('色即是空，猫即是毛…');
      setPose('idle');
      placeCat(catX, restY());
      showBubble('……你居然不摸。');
    }
    const finishedWave = current?.wave ?? wave;
    const next = ATTACKS[attackIndex];
    if (!next || next.wave !== finishedWave) wavesCleared = finishedWave;
    attackIndex += 1;
    setWaveCopy();
    report();
    later(() => {
      cat.classList.remove('is-bounce');
      hideBubble();
      afterResolve();
    }, 720);
  };

  const failAttack = (reason: 'cross' | 'touch' | 'timeout'): void => {
    if (phase === 'resolve' || done) return;
    phase = 'resolve';
    dragging = false;
    hideGuide();
    hideMantra();
    cat.classList.remove('is-trap', 'is-drag');
    setPose('belly');
    ctx.audio.purr();
    loseHeart();
    shake();
    if (reason === 'cross') {
      placeCat(catX, trapY());
      showBubble('防线失守！被蹭了一脸毛！', true);
    } else if (reason === 'touch') {
      spawnHearts(8);
      showBubble('手怎么自己伸过去了？！', true);
    } else {
      spawnHearts(6);
      showBubble('视线没移开，还是看了肚皮！', true);
    }
    attackIndex += 1;
    setWaveCopy();
    report();
    later(() => {
      hideBubble();
      afterResolve();
    }, 980);
  };

  const startApproach = (atk: Attack): void => {
    phase = 'approach';
    attackKind = 'approach';
    current = atk;
    wave = atk.wave;
    cat.classList.remove('is-trap', 'is-idle');
    setPose('paw');
    const x = laneX(atk.lane);
    approachFrom = restY();
    approachTo = failY();
    approachDur = APPROACH_MS[atk.speed];
    approachStarted = performance.now();
    wobble = Math.random() * Math.PI * 2;
    placeCat(x, approachFrom);
    showBubble(APPROACH_LINES[attackIndex % APPROACH_LINES.length] ?? '就贴一下嘛…', true);
    setHint('按住小猫向上推回隔离线');
    setWaveCopy();
    if (attackIndex === 0) later(() => showGuide(), 280);
    report();
  };

  const startTrap = (atk: Attack): void => {
    phase = 'trap';
    attackKind = 'trap';
    current = atk;
    wave = atk.wave;
    cat.classList.remove('is-idle', 'is-drag');
    cat.classList.add('is-trap');
    setPose('belly');
    placeCat(laneX(atk.lane), trapY());
    trapStarted = performance.now();
    ring.style.strokeDashoffset = '0';
    showBubble('摸一下肚皮不会死', true);
    setHint('千万别碰猫，默念清心咒');
    showMantra(!!atk.tutorial);
    setWaveCopy();
    ctx.audio.softMeow(0.5);
    report();
  };

  const startAttack = (): void => {
    const atk = ATTACKS[attackIndex];
    if (!atk) {
      wavesCleared = 4;
      finish(true);
      return;
    }
    wave = atk.wave;
    if (atk.kind === 'trap') startTrap(atk);
    else startApproach(atk);
  };

  const tick = (ts: number): void => {
    if (!alive) return;
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0;
    lastTs = ts;
    layoutLine();

    if (phase === 'approach' && current && !dragging) {
      const t = clamp((ts - approachStarted) / approachDur, 0, 1);
      const y = approachFrom + (approachTo - approachFrom) * t;
      wobble += dt * 5.2;
      const x = laneX(current.lane) + Math.sin(wobble) * 7;
      placeCat(x, y);
      if (bubble.classList.contains('is-show')) placeBubble();
      if (guide.classList.contains('is-show')) showGuide();
      if (t >= 1 || catY + catSize() >= layoutLine()) failAttack('cross');
    } else if (phase === 'trap') {
      const left = clamp(1 - (ts - trapStarted) / TRAP_MS, 0, 1);
      ring.style.strokeDashoffset = `${RING_LEN * (1 - left)}`;
      if (left <= 0) failAttack('timeout');
    }

    raf = requestAnimationFrame(tick);
  };

  const onCatDown = (ev: PointerEvent): void => {
    if (!alive || done) return;
    ev.preventDefault();
    ctx.audio.unlock();
    if (phase === 'trap') {
      failAttack('touch');
      return;
    }
    if (phase !== 'approach') return;
    dragging = true;
    pointerId = ev.pointerId;
    dragStartY = ev.clientY;
    dragStartTop = catY;
    cat.classList.add('is-drag');
    cat.classList.remove('is-idle');
    setPose('squish');
    try {
      cat.setPointerCapture(ev.pointerId);
    } catch {
      /* ignore */
    }
    if (!hintGone) {
      hintGone = true;
      hideGuide();
    }
  };

  const onCatMove = (ev: PointerEvent): void => {
    if (!dragging || phase !== 'approach') return;
    if (pointerId !== null && ev.pointerId !== pointerId) return;
    const dy = ev.clientY - dragStartY;
    const nextY = clamp(dragStartTop + dy, 4, failY() + 8);
    placeCat(catX, nextY);
    if (bubble.classList.contains('is-show')) placeBubble();
    if (dragStartY - ev.clientY >= PUSH_PX || catY + catSize() <= layoutLine() - 8) {
      dragging = false;
      pointerId = null;
      cat.classList.remove('is-drag');
      succeedAttack('approach');
    }
  };

  const onCatUp = (ev: PointerEvent): void => {
    if (pointerId !== null && ev.pointerId !== pointerId) return;
    try {
      cat.releasePointerCapture(ev.pointerId);
    } catch {
      /* ignore */
    }
    pointerId = null;
    if (!dragging || phase !== 'approach') {
      dragging = false;
      return;
    }
    dragging = false;
    cat.classList.remove('is-drag');
    if (catY + catSize() <= layoutLine() - 4 || dragStartY - ev.clientY >= PUSH_PX) {
      succeedAttack('approach');
      return;
    }
    setPose('paw');
    cat.classList.add('is-idle');
    approachFrom = catY;
    const remain = Math.max(0.18, (failY() - catY) / Math.max(1, failY() - restY()));
    approachDur = Math.max(700, APPROACH_MS[current?.speed ?? 'mid'] * remain);
    approachStarted = performance.now();
    approachTo = failY();
  };

  const onMantra = (ev: Event): void => {
    ev.preventDefault();
    if (!alive || done || phase !== 'trap') return;
    ctx.audio.unlock();
    succeedAttack('trap');
  };

  const onNext = (): void => {
    ctx.audio.click();
    ctx.onNext();
  };

  const onContext = (ev: Event): void => {
    ev.preventDefault();
  };

  cat.addEventListener('pointerdown', onCatDown);
  cat.addEventListener('pointermove', onCatMove);
  cat.addEventListener('pointerup', onCatUp);
  cat.addEventListener('pointercancel', onCatUp);
  cat.addEventListener('contextmenu', onContext);
  mantraBtn.addEventListener('click', onMantra);
  nextBtn.addEventListener('click', onNext);

  setPose('idle');
  renderHearts();
  layoutLine();
  placeCat(laneX('center'), restY());
  setWaveCopy();
  wavebar.textContent = `第 1 / 4 波 · 别让${catName}越过隔离线`;
  report();
  later(() => startAttack(), 520);
  raf = requestAnimationFrame(tick);

  return () => {
    alive = false;
    dragging = false;
    phase = 'done';
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    clearTimers();
    cat.removeEventListener('pointerdown', onCatDown);
    cat.removeEventListener('pointermove', onCatMove);
    cat.removeEventListener('pointerup', onCatUp);
    cat.removeEventListener('pointercancel', onCatUp);
    cat.removeEventListener('contextmenu', onContext);
    mantraBtn.removeEventListener('click', onMantra);
    nextBtn.removeEventListener('click', onNext);
    muteCleanup();
    ctx.audio.stopPurrLoop();
    root.remove();
    style.remove();
    ctx.root.style.position = prevRootPos;
    ctx.root.style.width = prevRootW;
    ctx.root.style.height = prevRootH;
    ctx.root.style.flex = prevRootFlex;
  };
}

export const room1Isolate: ClinicRoomModule = {
  id: 'room1',
  title: '09:00 物理隔离课：守住 1 米线！',
  mount(ctx) {
    return mountRoom1(ctx);
  },
};

export default room1Isolate;
