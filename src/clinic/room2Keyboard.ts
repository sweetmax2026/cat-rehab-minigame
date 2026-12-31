import type { CatPose, ClinicRoomContext, ClinicRoomModule } from './roomTypes';
import { getBreedPoseUrl } from './roomTypes';

type Pose = 'keyboard' | 'dangle' | 'peek' | 'belly';

const LINES = [
  '人一旦染上猫，这辈子就彻底完了。',
  '本人痛定思痛，从此路过猫咖绝不回头。',
  '从今往后彻底戒断，绝不再吸一口——',
] as const;
const FULL = LINES.join('');
const TARGET_CHARS = FULL.length;
const STAGE1_END = LINES[0].length;
const STAGE2_END = LINES[0].length + LINES[1].length;
const GIBBERISH = ['哈基米', '喵喵喵'];
const LIFT_LINES = ['键盘热乎乎的嘛…', '别拎我呀…', '我就踩一下…'];
const PEEK_MS = 2200;
const WARN_MS = 800;
const ERASE_MS = 1300;
const LID_WAIT_MS = 1500;
const SOOTHE_MS = 3600;
const CLIMAX_MS = 450;

const STYLE = `
.r2-root {
  --r2-paper: #F6EFE0;
  --r2-ink: #5a4b3d;
  --r2-ink-soft: #8a6a48;
  --r2-pink: #e7849a;
  --r2-red: #c93b2b;
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-rows: calc(var(--safe-t, 0px) + 46px) 18% minmax(0, 1fr) minmax(132px, 22%);
  background: var(--r2-paper);
  color: var(--r2-ink);
  font-family: var(--font-ui, 'PingFang SC', sans-serif);
  overflow: hidden;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
}
.r2-root * { box-sizing: border-box; }
.r2-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--safe-t, 0px) 10px 0 16px;
  min-height: 46px;
}
.r2-progress {
  display: flex;
  align-items: center;
  gap: 7px;
  color: var(--r2-ink-soft);
  font: 600 13px/1 var(--font-hand, 'Kaiti SC', serif);
  letter-spacing: 0.06em;
}
.r2-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  border: 1.5px solid #b49a78;
  background: transparent;
}
.r2-dot.is-on {
  border-color: var(--r2-pink);
  background: var(--r2-pink);
}
.r2-step { margin-left: 6px; }
.r2-stage-label {
  margin-left: 8px;
  color: #b49a78;
  font: 600 12px/1 var(--font-hand, 'Kaiti SC', serif);
}
.r2-mute-slot {
  position: relative;
  width: 36px;
  height: 36px;
  flex: none;
}
.r2-mute-slot .cl-mute.in-room {
  position: relative;
  top: auto;
  right: auto;
}
.r2-paper {
  margin: 4px 22px 0;
  padding: 8px 14px 10px;
  background: rgba(255, 251, 240, 0.55);
  border-radius: 14px;
  min-height: 0;
}
.r2-paper-title {
  margin: 0 0 6px;
  font: 600 12px/1 var(--font-hand, 'Kaiti SC', serif);
  letter-spacing: 0.18em;
  color: #b49a78;
}
.r2-line {
  margin: 0;
  min-height: 1.35em;
  font: 600 13.5px/1.45 var(--font-hand, 'Kaiti SC', serif);
  color: var(--r2-ink);
}
.r2-line.is-void {
  color: var(--r2-red);
  font-weight: 700;
}
.r2-gib {
  min-height: 1.2em;
  margin-top: 2px;
  font: 600 12px/1.3 var(--font-hand, 'Kaiti SC', serif);
  color: #d48aa0;
  letter-spacing: 0.04em;
}
.r2-stage {
  position: relative;
  min-height: 0;
  overflow: hidden;
}
.r2-keyboard {
  position: absolute;
  left: 50%;
  top: 16%;
  width: min(342px, 90%);
  height: 138px;
  transform: translateX(-50%);
  padding: 12px 10px 14px;
  border: 0;
  border-radius: 16px 16px 12px 12px;
  background: linear-gradient(180deg, #f3ead6 0%, #e7d8bc 100%);
  box-shadow: 0 8px 0 rgba(176, 146, 104, 0.18);
  z-index: 1;
  cursor: pointer;
  touch-action: none;
}
.r2-kb-row {
  display: flex;
  justify-content: center;
  gap: 5px;
  margin-bottom: 6px;
  pointer-events: none;
}
.r2-kb-row:last-child { margin-bottom: 0; }
.r2-key {
  flex: 1;
  max-width: 30px;
  height: 30px;
  border-radius: 6px;
  background: #f7f0e2;
  border: 1px solid rgba(138, 106, 72, 0.28);
  box-shadow: 0 2px 0 rgba(138, 106, 72, 0.16);
  pointer-events: auto;
  transition: transform 0.12s ease, background 0.12s ease, box-shadow 0.12s ease;
}
.r2-key.is-space { max-width: 96px; flex: 2.4; }
.r2-key.is-hot {
  background: #f6c3d0;
  border-color: rgba(231, 132, 154, 0.7);
  animation: r2Hot 0.72s ease-in-out infinite;
}
.r2-key.is-down {
  transform: translateY(2px) scale(0.96);
  background: #f3b3c4;
  box-shadow: 0 0 0 rgba(138, 106, 72, 0.16);
  animation: none;
}
@keyframes r2Hot {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-2px); }
}
.r2-cat {
  position: absolute;
  width: 215px;
  height: 215px;
  left: 50%;
  top: 8%;
  transform: translate(-50%, 0);
  z-index: 4;
  cursor: grab;
  touch-action: none;
  will-change: transform, left, top;
}
.r2-cat img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
  -webkit-user-drag: none;
  filter: drop-shadow(0 8px 10px rgba(120, 80, 40, 0.12));
}
.r2-cat.is-home img { animation: r2Breathe 2.6s ease-in-out infinite; }
.r2-cat.is-drag {
  cursor: grabbing;
  z-index: 9;
  transform: translate(-50%, -58%);
}
.r2-cat.is-drag img { animation: none; }
.r2-cat.is-peek {
  width: 128px;
  height: 128px;
  left: 50%;
  top: -58px;
  z-index: 3;
  cursor: default;
  transform: translate(-50%, 0);
  pointer-events: none;
}
.r2-cat.is-peek img { animation: r2Breathe 2.6s ease-in-out infinite; }
.r2-cat.is-belly {
  width: 248px;
  height: 188px;
  z-index: 6;
  cursor: pointer;
  transform: translate(-50%, 0);
}
.r2-cat.is-belly img { animation: none; }
.r2-cat.is-hop img { animation: r2Hop 0.42s ease; }
@keyframes r2Breathe {
  0%, 100% { transform: translateY(0) scale(1, 1); }
  50% { transform: translateY(-3px) scale(1.015, 0.985); }
}
@keyframes r2Hop {
  0% { transform: translateY(0); }
  40% { transform: translateY(-18px); }
  100% { transform: translateY(0); }
}
.r2-bubble {
  position: absolute;
  left: 50%;
  top: 2%;
  transform: translate(-50%, -100%) scale(0.86);
  padding: 6px 14px;
  border-radius: 16px;
  background: #fffdf6;
  border: 1px solid rgba(170, 140, 100, 0.38);
  color: #5a4b3d;
  font: 700 13px/1.3 var(--font-hand, 'Kaiti SC', serif);
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  z-index: 10;
  box-shadow: 0 4px 12px rgba(150, 110, 60, 0.1);
  transition: opacity 0.2s, transform 0.2s;
}
.r2-bubble.is-show {
  opacity: 1;
  transform: translate(-50%, -100%) scale(1);
}
.r2-box {
  position: absolute;
  right: 16px;
  bottom: 10px;
  width: 126px;
  height: 96px;
  z-index: 2;
  overflow: visible;
  transform-origin: 50% 80%;
  transition: transform 0.22s cubic-bezier(.3,1.5,.5,1), filter 0.2s;
}
.r2-box-back,
.r2-box-front {
  position: absolute;
  left: 0;
  right: 0;
  border-radius: 4px 4px 8px 8px;
}
.r2-box-back {
  top: 18px;
  bottom: 0;
  background: linear-gradient(180deg, #d8b888 0%, #c9a36e 100%);
  border: 1.5px solid rgba(138, 106, 72, 0.35);
  box-shadow: inset 0 8px 10px rgba(90, 60, 20, 0.12);
  z-index: 1;
}
.r2-box-front {
  left: -2px;
  right: -2px;
  bottom: 0;
  height: 46px;
  background: linear-gradient(180deg, #e2c496 0%, #cda56e 70%, #c1965c 100%);
  border: 1.5px solid rgba(138, 106, 72, 0.38);
  border-top-color: rgba(255, 244, 220, 0.45);
  z-index: 5;
  box-shadow: 0 4px 0 rgba(150, 110, 60, 0.12);
}
.r2-box-flap {
  position: absolute;
  top: 8px;
  width: 28px;
  height: 18px;
  background: #d4b07a;
  border: 1.5px solid rgba(138, 106, 72, 0.3);
  z-index: 0;
}
.r2-box-flap.left { left: 4px; transform: rotate(-18deg); border-radius: 3px; }
.r2-box-flap.right { right: 4px; transform: rotate(18deg); border-radius: 3px; }
.r2-box.is-lid .r2-box-flap.left { transform: rotate(-32deg) translateY(-6px); }
.r2-box.is-lid .r2-box-flap.right { transform: rotate(32deg) translateY(-6px); }
.r2-box.is-near { transform: scale(1.08); }
.r2-box.is-near::after {
  content: '';
  position: absolute;
  inset: -8px;
  border: 1.5px dashed rgba(231, 132, 154, 0.85);
  border-radius: 12px;
  pointer-events: none;
}
.r2-box.is-shake { animation: r2Shake 0.8s ease; }
.r2-box.is-pop { animation: r2BoxPop 0.38s cubic-bezier(.3,1.6,.5,1); }
@keyframes r2Shake {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-3px) rotate(-2deg); }
  40% { transform: translateX(3px) rotate(2deg); }
  60% { transform: translateX(-2px); }
  80% { transform: translateX(2px); }
}
@keyframes r2BoxPop {
  0% { transform: scale(1); }
  40% { transform: scale(1.12, 0.92); }
  100% { transform: scale(1); }
}
.r2-box.is-slide {
  right: auto;
  left: 50%;
  top: 34%;
  bottom: auto;
  transform: translateX(-50%);
  transition: left 0.5s ease, right 0.5s ease, top 0.5s ease, bottom 0.5s ease, transform 0.5s ease;
  z-index: 5;
}
.r2-lid-tip {
  position: absolute;
  right: 8px;
  bottom: 112px;
  padding: 4px 8px;
  border-radius: 10px;
  background: rgba(255, 252, 243, 0.94);
  color: #8a6a48;
  font: 700 11px/1.3 var(--font-hand, 'Kaiti SC', serif);
  opacity: 0;
  pointer-events: none;
  z-index: 8;
  white-space: nowrap;
}
.r2-lid-tip.is-show { opacity: 1; }
.r2-guide {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 7;
  opacity: 0;
  transition: opacity 0.28s ease;
}
.r2-guide.is-show { opacity: 1; }
.r2-guide path {
  fill: none;
  stroke: #e7849a;
  stroke-width: 2;
  stroke-dasharray: 6 7;
  stroke-linecap: round;
  opacity: 0.75;
}
.r2-hand {
  position: absolute;
  width: 34px;
  height: 40px;
  pointer-events: none;
  z-index: 8;
  opacity: 0;
  visibility: hidden;
  animation: r2Hand 1.4s ease-in-out infinite;
}
.r2-hand.is-show { opacity: 1; visibility: visible; }
.r2-hand-tip {
  position: absolute;
  left: 50%;
  bottom: 18%;
  transform: translateX(-50%);
  padding: 4px 10px;
  border-radius: 12px;
  background: rgba(255, 252, 243, 0.92);
  color: #8a6a48;
  font: 700 12px/1.3 var(--font-hand, 'Kaiti SC', serif);
  opacity: 0;
  pointer-events: none;
  z-index: 8;
  white-space: nowrap;
}
.r2-hand-tip.is-show { opacity: 1; }
@keyframes r2Hand {
  0%, 100% { transform: translate(0, 0); }
  50% { transform: translate(6px, 8px); }
}
.r2-fx {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 8;
  overflow: hidden;
}
.r2-star, .r2-heart {
  position: absolute;
  opacity: 0;
  animation: r2Float 1.15s ease-out forwards;
}
.r2-star { color: #f0a0b4; font-size: 16px; }
.r2-heart { color: #f3a0b4; font-size: 15px; }
@keyframes r2Float {
  0% { opacity: 0; transform: translate(-50%, 0) scale(0.4); }
  20% { opacity: 0.95; transform: translate(-50%, -8px) scale(1.05); }
  100% { opacity: 0; transform: translate(calc(-50% + var(--dx, 0px)), -54px) scale(1); }
}
.r2-stamp {
  position: absolute;
  left: 16px;
  bottom: 18px;
  width: 78px;
  height: 78px;
  display: grid;
  place-items: center;
  border: 2.5px solid var(--r2-red);
  border-radius: 8px;
  color: var(--r2-red);
  font: 800 15px/1.15 var(--font-hand, 'Kaiti SC', serif);
  letter-spacing: 0.12em;
  text-align: center;
  transform: rotate(-14deg) scale(0.6);
  opacity: 0;
  z-index: 7;
  background: rgba(201, 59, 43, 0.04);
  box-shadow: inset 0 0 0 1px rgba(201, 59, 43, 0.25);
}
.r2-stamp.is-show { animation: r2Stamp 0.42s cubic-bezier(.2,1.4,.4,1) forwards; }
@keyframes r2Stamp {
  to { opacity: 0.92; transform: rotate(-14deg) scale(1); }
}
.r2-bottom {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 4px 24px calc(var(--safe-b, 0px) + 12px);
}
.r2-hint {
  margin: 0;
  color: var(--r2-ink-soft);
  font: 600 14px/1.4 var(--font-hand, 'Kaiti SC', serif);
  text-align: center;
}
.r2-bar {
  width: min(220px, 70%);
  height: 5px;
  border-radius: 99px;
  background: rgba(231, 132, 154, 0.18);
  overflow: hidden;
}
.r2-bar > i {
  display: block;
  height: 100%;
  width: 0%;
  background: #e7849a;
  border-radius: 99px;
  transition: width 0.28s ease;
}
.r2-bar.is-gone { opacity: 0; }
.r2-note {
  margin: 0;
  color: var(--r2-ink);
  font: 600 14px/1.45 var(--font-hand, 'Kaiti SC', serif);
  text-align: center;
}
.r2-next {
  min-width: 188px;
  height: 44px;
  padding: 0 22px;
  border: 0;
  border-radius: 22px;
  background: var(--r2-red);
  color: #fff8f2;
  font: 700 16px/1 var(--font-ui, sans-serif);
  letter-spacing: 0.04em;
  box-shadow: 0 3px 0 #8e2218;
}
.r2-next:active { transform: translateY(1px); box-shadow: 0 2px 0 #8e2218; }
.r2-done { display: none; flex-direction: column; align-items: center; gap: 12px; }
.r2-root.is-done .r2-work { display: none; }
.r2-root.is-done .r2-done { display: flex; }
.r2-work { display: flex; flex-direction: column; align-items: center; gap: 10px; width: 100%; }
`;

const HAND_SVG =
  '<svg viewBox="0 0 48 58" width="34" height="40" aria-hidden="true"><path d="M21 4c-3 0-5.2 2.2-5.2 5.2V32l-4.6-4.2c-2.2-2-5.2-1.2-6.2 1.2-.8 1.8-.2 3.4 1 4.8L18 50c2.4 3.2 5.6 5 9.6 5h6c7.6 0 12-5 12-12.4V27c0-3-2.2-4.6-4.6-4.6-1.2 0-2.2.6-3 1.2-.4-2.2-2.2-3.4-4.2-3.4-1.2 0-2.4.5-3.2 1.3-.6-2-2.4-3.2-4.4-3.2-1 0-2 .3-2.8 1V9.2C26.2 6.2 24 4 21 4z" fill="#fffdf6" stroke="#c9a48a" stroke-width="2.2" stroke-linejoin="round"/></svg>';

function clamp(v: number, a: number, b: number): number {
  return Math.min(b, Math.max(a, v));
}

function mountRoom2(ctx: ClinicRoomContext): () => void {
  const poseUrl = (p: CatPose): string => (ctx.poseUrl ? ctx.poseUrl(p) : getBreedPoseUrl(ctx.catBreed ?? 'white', p));
  const catName = ctx.catName ?? '糯米';
  const LINE_VOID = `综上，${catName}实在太软，悔过书当场作废。`;
  (['keyboard', 'dangle', 'peek', 'belly'] as Pose[]).forEach((p) => {
    const img = new Image();
    img.src = poseUrl(p);
    void img.decode?.().catch(() => undefined);
  });

  const timers = new Set<number>();
  const intervals = new Set<number>();
  const later = (fn: () => void, ms: number): number => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
    return id;
  };
  const every = (fn: () => void, ms: number): number => {
    const id = window.setInterval(fn, ms);
    intervals.add(id);
    return id;
  };
  const stopInterval = (id: number): void => {
    if (!id) return;
    window.clearInterval(id);
    intervals.delete(id);
  };
  const clearAllTimers = (): void => {
    timers.forEach((id) => window.clearTimeout(id));
    timers.clear();
    intervals.forEach((id) => window.clearInterval(id));
    intervals.clear();
  };

  let pose: Pose = 'peek';
  let stage: 1 | 2 | 3 = 1;
  let boxCount = 0;
  let typedChars = 0;
  let combo = 0;
  let dragging = false;
  let done = false;
  let finishing = false;
  let catOnKeyboard = false;
  let boxLidOpen = false;
  let alive = true;
  let raidToken = 0;
  let eraseId = 0;
  let bubbleId = 0;
  let keyResetId = 0;
  let raf = 0;
  let grabDX = 0;
  let grabDY = 0;
  let lastX = 0;
  let pointerId: number | null = null;
  let guideShown = false;
  let occupySide: 'center' | 'left' | 'right' = 'center';
  let hotIdx: number[] = [];

  const report = (): void => {
    ctx.setRoomState({
      room: 'room2',
      stage,
      pose,
      catOnKeyboard,
      boxLidOpen,
      boxCount,
      typedChars,
      targetChars: TARGET_CHARS,
      done,
    });
  };

  const style = document.createElement('style');
  style.className = 'r2-style';
  style.textContent = STYLE;
  const root = document.createElement('div');
  root.className = 'r2-root';
  root.innerHTML = `
    <header class="r2-top">
      <div class="r2-progress" aria-label="进度 2/3 悔过室">
        <span class="r2-dot is-on"></span>
        <span class="r2-dot is-on"></span>
        <span class="r2-dot"></span>
        <span class="r2-step">2/3 悔过室</span>
        <span class="r2-stage-label">第 1/3 段</span>
      </div>
      <div class="r2-mute-slot"></div>
    </header>
    <section class="r2-paper">
      <p class="r2-paper-title">悔过书</p>
      <p class="r2-line" data-line="0"></p>
      <p class="r2-line" data-line="1"></p>
      <p class="r2-line" data-line="2"></p>
      <p class="r2-gib"></p>
    </section>
    <section class="r2-stage">
      <button type="button" class="r2-keyboard" data-testid="r2-keyboard" aria-label="敲键盘写悔过书"></button>
      <div class="r2-cat is-peek" data-testid="r2-cat">
        <img alt="${catName}躲在纸箱里探头" draggable="false" src="${poseUrl('peek')}" />
      </div>
      <div class="r2-bubble"></div>
      <div class="r2-box" data-testid="r2-box">
        <i class="r2-box-flap left"></i>
        <i class="r2-box-flap right"></i>
        <div class="r2-box-back"></div>
        <div class="r2-box-front"></div>
      </div>
      <div class="r2-lid-tip">点一下纸箱盖安抚</div>
      <svg class="r2-guide" viewBox="0 0 390 470" preserveAspectRatio="none" aria-hidden="true">
        <path d="M318 352 C 292 268, 250 210, 198 168" />
      </svg>
      <div class="r2-hand">${HAND_SVG}</div>
      <div class="r2-hand-tip">快把猫拎回纸箱！</div>
      <div class="r2-fx"></div>
      <div class="r2-stamp">猫饼<br/>压境</div>
    </section>
    <footer class="r2-bottom">
      <div class="r2-work">
        <p class="r2-hint">点亮粉键写悔过（0/${TARGET_CHARS}）</p>
        <div class="r2-bar"><i></i></div>
      </div>
      <div class="r2-done">
        <p class="r2-note">刚敲完三行悔过书，它连箱带猫滚回键盘——悔过书当场报废。</p>
        <button type="button" class="r2-next" data-testid="r2-next-btn">去 3 号晚自习 →</button>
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

  const muteCleanup = ctx.mountMuteBtn(root.querySelector('.r2-mute-slot') as HTMLElement);
  const stageEl = root.querySelector('.r2-stage') as HTMLElement;
  const keyboard = root.querySelector('.r2-keyboard') as HTMLButtonElement;
  const cat = root.querySelector('.r2-cat') as HTMLElement;
  const catImg = cat.querySelector('img') as HTMLImageElement;
  const box = root.querySelector('.r2-box') as HTMLElement;
  const bubble = root.querySelector('.r2-bubble') as HTMLElement;
  const guide = root.querySelector('.r2-guide') as SVGElement;
  const hand = root.querySelector('.r2-hand') as HTMLElement;
  const handTip = root.querySelector('.r2-hand-tip') as HTMLElement;
  const lidTip = root.querySelector('.r2-lid-tip') as HTMLElement;
  const fx = root.querySelector('.r2-fx') as HTMLElement;
  const stamp = root.querySelector('.r2-stamp') as HTMLElement;
  const hint = root.querySelector('.r2-hint') as HTMLElement;
  const bar = root.querySelector('.r2-bar') as HTMLElement;
  const barFill = bar.querySelector('i') as HTMLElement;
  const gib = root.querySelector('.r2-gib') as HTMLElement;
  const stageLabel = root.querySelector('.r2-stage-label') as HTMLElement;
  const lines = [0, 1, 2].map((i) => root.querySelector(`[data-line="${i}"]`) as HTMLElement);
  const nextBtn = root.querySelector('.r2-next') as HTMLButtonElement;

  catImg.addEventListener('error', () => {
    const fallback = `./cats/poses/white-${pose}.png`;
    if (catImg.src.indexOf(fallback) === -1) catImg.src = fallback;
  });

  const keys: HTMLElement[] = [];
  const rowStarts: number[] = [];
  [10, 9, 7].forEach((n, ri) => {
    rowStarts.push(keys.length);
    const row = document.createElement('div');
    row.className = 'r2-kb-row';
    for (let i = 0; i < n; i++) {
      const key = document.createElement('i');
      key.className = 'r2-key' + (ri === 2 && i === 3 ? ' is-space' : '');
      row.append(key);
      keys.push(key);
    }
    keyboard.append(row);
  });
  rowStarts.push(keys.length);

  const refreshStage = (): void => {
    stage = typedChars < STAGE1_END ? 1 : typedChars < STAGE2_END ? 2 : 3;
    stageLabel.textContent = `第 ${stage}/3 段`;
  };

  const setPose = (next: Pose): void => {
    pose = next;
    catImg.src = poseUrl(next);
    cat.classList.toggle('is-home', next === 'keyboard' && !dragging);
    cat.classList.toggle('is-drag', next === 'dangle');
    cat.classList.toggle('is-peek', next === 'peek');
    cat.classList.toggle('is-belly', next === 'belly');
    catOnKeyboard = next === 'keyboard' && !done;
    report();
  };

  const parkCatOnStage = (): void => {
    if (cat.parentElement !== stageEl) stageEl.insertBefore(cat, box);
  };
  const parkCatInBox = (): void => {
    const front = box.querySelector('.r2-box-front');
    if (front) box.insertBefore(cat, front);
    else box.append(cat);
  };
  const placeHome = (): void => {
    parkCatOnStage();
    cat.style.left = occupySide === 'left' ? '32%' : occupySide === 'right' ? '68%' : '50%';
    cat.style.top = '8%';
    cat.style.transform = '';
  };
  const placePeek = (): void => {
    parkCatInBox();
    cat.style.left = '50%';
    cat.style.top = '-58px';
    cat.style.transform = 'translate(-50%, 0)';
  };
  const placeBelly = (): void => {
    parkCatOnStage();
    cat.style.left = '50%';
    cat.style.top = '16%';
    cat.style.transform = 'translate(-50%, 0)';
  };
  const placeBubble = (): void => {
    const sr = stageEl.getBoundingClientRect();
    const cr = cat.getBoundingClientRect();
    bubble.style.left = `${cr.left - sr.left + cr.width / 2}px`;
    bubble.style.top = `${Math.max(4, cr.top - sr.top - 10)}px`;
    bubble.style.transform = '';
  };
  const hideBubble = (): void => {
    bubble.classList.remove('is-show');
  };
  const showBubble = (text: string, hold = false): void => {
    bubble.textContent = text;
    placeBubble();
    bubble.classList.add('is-show');
    window.clearTimeout(bubbleId);
    timers.delete(bubbleId);
    if (!hold) bubbleId = later(() => bubble.classList.remove('is-show'), 1400);
  };
  const hideGuide = (): void => {
    guide.classList.remove('is-show');
    hand.classList.remove('is-show');
    handTip.classList.remove('is-show');
  };
  const setLid = (open: boolean): void => {
    boxLidOpen = open;
    box.classList.toggle('is-lid', open);
    lidTip.classList.toggle('is-show', open);
    report();
  };
  const layoutGuide = (fromBox: boolean): void => {
    const sr = stageEl.getBoundingClientRect();
    const cr = cat.getBoundingClientRect();
    const br = box.getBoundingClientRect();
    const kr = keyboard.getBoundingClientRect();
    const x1 = fromBox ? (br.left + br.right) / 2 : (cr.left + cr.right) / 2;
    const y1 = fromBox ? (br.top + br.bottom) / 2 : (cr.top + cr.bottom) / 2;
    const x2 = fromBox ? (kr.left + kr.right) / 2 : (br.left + br.right) / 2;
    const y2 = fromBox ? (kr.top + kr.bottom) / 2 : (br.top + br.bottom) / 2;
    const path = guide.querySelector('path');
    if (path && sr.width && sr.height) {
      const nx1 = ((x1 - sr.left) / sr.width) * 390;
      const ny1 = ((y1 - sr.top) / sr.height) * 470;
      const nx2 = ((x2 - sr.left) / sr.width) * 390;
      const ny2 = ((y2 - sr.top) / sr.height) * 470;
      path.setAttribute('d', `M ${nx1} ${ny1} C ${(nx1 + nx2) / 2} ${ny1 - 24}, ${(nx1 + nx2) / 2} ${ny2 + 18}, ${nx2} ${ny2}`);
    }
    hand.style.left = `${(x1 + x2) / 2 - sr.left - 8}px`;
    hand.style.top = `${(y1 + y2) / 2 - sr.top - 8}px`;
  };
  const showWarnGuide = (): void => {
    layoutGuide(true);
    guide.classList.add('is-show');
  };
  const showCatchGuide = (): void => {
    if (guideShown) return;
    guideShown = true;
    layoutGuide(false);
    guide.classList.add('is-show');
    hand.classList.add('is-show');
    handTip.classList.add('is-show');
  };
  const spawnFx = (kind: 'star' | 'heart', x: number, y: number, n: number): void => {
    for (let i = 0; i < n; i++) {
      const el = document.createElement('span');
      el.className = kind === 'star' ? 'r2-star' : 'r2-heart';
      el.textContent = kind === 'star' ? '✦' : '♥';
      el.style.left = `${x + (i - (n - 1) / 2) * 18}px`;
      el.style.top = `${y}px`;
      el.style.setProperty('--dx', `${(i - (n - 1) / 2) * 16}px`);
      fx.append(el);
      later(() => el.remove(), 1200);
    }
  };

  const pickHotKeys = (): void => {
    keys.forEach((k) => {
      k.classList.remove('is-hot');
      k.removeAttribute('data-testid');
    });
    const row = Math.floor(Math.random() * 3);
    const start = rowStarts[row] ?? 0;
    const end = rowStarts[row + 1] ?? keys.length;
    const span = Math.max(1, end - start - 1);
    const a = start + Math.floor(Math.random() * span);
    hotIdx = [a, Math.min(end - 1, a + 1)];
    hotIdx.forEach((i) => {
      keys[i]?.classList.add('is-hot');
      keys[i]?.setAttribute('data-testid', 'r2-hot-key');
    });
  };

  const renderPaper = (): void => {
    refreshStage();
    let remain = typedChars;
    LINES.forEach((line, i) => {
      const take = Math.min(remain, line.length);
      lines[i].textContent = line.slice(0, take);
      remain -= take;
    });
    barFill.style.width = `${Math.min(100, (typedChars / TARGET_CHARS) * 100)}%`;
    if (catOnKeyboard) hint.textContent = `快把${catName}拎回纸箱！（${typedChars}/${TARGET_CHARS}）`;
    else if (boxLidOpen) hint.textContent = `点纸箱盖安抚，再继续敲（${typedChars}/${TARGET_CHARS}）`;
    else hint.textContent = `点亮粉键写悔过（${typedChars}/${TARGET_CHARS}）${combo > 1 ? ` · 连击 ${combo}` : ''}`;
  };

  const flashKey = (key: HTMLElement | null): void => {
    const target = key ?? keys[Math.floor(Math.random() * keys.length)] ?? null;
    if (!target) return;
    target.classList.add('is-down');
    ctx.audio.click();
    window.clearTimeout(keyResetId);
    timers.delete(keyResetId);
    keyResetId = later(() => keys.forEach((k) => k.classList.remove('is-down')), 140);
  };

  const stopErase = (): void => {
    stopInterval(eraseId);
    eraseId = 0;
  };
  const startErase = (): void => {
    stopErase();
    eraseId = every(() => {
      if (!alive || done || dragging || !catOnKeyboard) return;
      if (typedChars > 0) {
        typedChars -= 1;
        combo = 0;
        renderPaper();
        report();
      }
    }, ERASE_MS);
  };

  const maybeFinish = (): void => {
    if (done || finishing || typedChars < TARGET_CHARS) return;
    finishing = true;
    raidToken += 1;
    stopErase();
    setLid(false);
    hideGuide();
    hideBubble();
    later(() => finishClimax(), CLIMAX_MS);
  };

  const typeHit = (keyEl: HTMLElement | null): void => {
    if (!alive || done || finishing) return;
    flashKey(keyEl);
    if (catOnKeyboard && !dragging) {
      combo = 0;
      const word = GIBBERISH[Math.floor(Math.random() * GIBBERISH.length)] ?? '喵喵喵';
      const prev = gib.textContent?.trim() ?? '';
      gib.textContent = prev ? `${prev} ${word}` : word;
      if ((gib.textContent ?? '').length > 24) gib.textContent = word;
      return;
    }
    gib.textContent = '';
    const idx = keyEl ? keys.indexOf(keyEl) : -1;
    const hot = idx >= 0 && hotIdx.includes(idx);
    typedChars = Math.min(TARGET_CHARS, typedChars + (hot ? 2 : 1));
    combo = hot ? combo + 1 : 0;
    pickHotKeys();
    renderPaper();
    report();
    maybeFinish();
  };

  const catCenter = (): { x: number; y: number } => {
    const r = cat.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };
  const boxCenter = (): { x: number; y: number } => {
    const r = box.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };
  const overlapsBox = (): boolean => {
    const a = cat.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  };
  const nearBox = (limit: number): boolean => {
    const c = catCenter();
    const b = boxCenter();
    return Math.hypot(c.x - b.x, c.y - b.y) < limit || overlapsBox();
  };

  const occupyKeyboard = (token: number): void => {
    if (!alive || done || finishing || token !== raidToken) return;
    hideBubble();
    hideGuide();
    setLid(false);
    box.classList.remove('is-shake');
    occupySide = stage === 1 ? 'center' : Math.random() < 0.5 ? 'left' : 'right';
    cat.classList.add('is-hop');
    setPose('keyboard');
    placeHome();
    ctx.audio.meow();
    later(() => cat.classList.remove('is-hop'), 430);
    startErase();
    showCatchGuide();
    renderPaper();
    report();
  };

  const startWarning = (token: number): void => {
    if (!alive || done || finishing || token !== raidToken) return;
    box.classList.remove('is-shake');
    void box.offsetWidth;
    box.classList.add('is-shake');
    showBubble('键盘好热乎…我要上来咯！', true);
    showWarnGuide();
    later(() => occupyKeyboard(token), WARN_MS);
  };

  const startPeekWindow = (ms: number): void => {
    const token = ++raidToken;
    stopErase();
    hideGuide();
    setLid(false);
    setPose('peek');
    placePeek();
    renderPaper();
    later(() => startWarning(token), ms);
  };

  const startLidWindow = (): void => {
    const token = ++raidToken;
    stopErase();
    hideGuide();
    setPose('peek');
    placePeek();
    setLid(true);
    renderPaper();
    later(() => {
      if (!alive || done || finishing || token !== raidToken || !boxLidOpen) return;
      setLid(false);
      occupyKeyboard(token);
    }, LID_WAIT_MS);
  };

  const sootheLid = (): void => {
    if (!boxLidOpen || done || finishing) return;
    const token = ++raidToken;
    setLid(false);
    ctx.audio.pop();
    box.classList.remove('is-pop');
    void box.offsetWidth;
    box.classList.add('is-pop');
    showBubble('乖乖待着别出来');
    later(() => startWarning(token), SOOTHE_MS);
  };

  const finishClimax = (): void => {
    if (!alive) return;
    hideBubble();
    hideGuide();
    stopErase();
    setLid(false);
    box.classList.remove('is-shake', 'is-near');
    box.classList.add('is-slide');
    setPose('belly');
    placeBelly();
    catOnKeyboard = false;
    ctx.audio.purr();
    const sr = stageEl.getBoundingClientRect();
    const cr = cat.getBoundingClientRect();
    spawnFx('heart', cr.left - sr.left + 36, cr.top - sr.top + 28, 2);
    spawnFx('heart', cr.left - sr.left + cr.width - 36, cr.top - sr.top + 28, 2);
    stamp.classList.add('is-show');
    ctx.audio.stamp();
    lines[0].textContent = LINES[0];
    lines[1].textContent = LINES[1];
    lines[2].textContent = LINE_VOID;
    lines[2].classList.add('is-void');
    gib.textContent = '';
    typedChars = TARGET_CHARS;
    done = true;
    finishing = false;
    root.classList.add('is-done');
    bar.classList.add('is-gone');
    report();
    ctx.onComplete({
      summary: `押进箱子 ${boxCount} 次 · 猫饼压境`,
      verdict: `刚敲完三行悔过书，${catName}连箱带猫滚回键盘，悔过书当场报废。`,
      metrics: { boxCount, typedChars },
    });
  };

  const dropInBox = (): void => {
    dragging = false;
    hideBubble();
    hideGuide();
    boxCount += 1;
    box.classList.remove('is-near', 'is-pop');
    void box.offsetWidth;
    box.classList.add('is-pop');
    ctx.audio.pop();
    const sr = stageEl.getBoundingClientRect();
    const br = box.getBoundingClientRect();
    spawnFx('star', br.left - sr.left + br.width / 2, br.top - sr.top - 8, 2);
    refreshStage();
    if (stage >= 2) startLidWindow();
    else startPeekWindow(PEEK_MS);
  };

  const returnToKeyboard = (): void => {
    dragging = false;
    hideBubble();
    box.classList.remove('is-near');
    setPose('keyboard');
    placeHome();
    startErase();
    renderPaper();
    report();
  };

  const onPointerDown = (e: PointerEvent): void => {
    if (!alive) return;
    if (done && pose === 'belly') {
      ctx.audio.purr();
      cat.animate?.(
        [
          { transform: 'translate(-50%, 0) scale(1,1)' },
          { transform: 'translate(-50%, 0) scale(1.06, 0.94)' },
          { transform: 'translate(-50%, 0) scale(1,1)' },
        ],
        { duration: 280, easing: 'cubic-bezier(.3,1.5,.5,1)' },
      );
      return;
    }
    if (done || finishing || pose !== 'keyboard') return;
    e.preventDefault();
    e.stopPropagation();
    parkCatOnStage();
    dragging = true;
    catOnKeyboard = false;
    stopErase();
    pointerId = e.pointerId;
    cat.setPointerCapture(e.pointerId);
    hideGuide();
    const cr = cat.getBoundingClientRect();
    grabDX = e.clientX - (cr.left + cr.width / 2);
    grabDY = e.clientY - (cr.top + cr.height * 0.42);
    lastX = e.clientX;
    setPose('dangle');
    ctx.audio.softMeow();
    showBubble(LIFT_LINES[Math.floor(Math.random() * LIFT_LINES.length)] ?? LIFT_LINES[0]);
    renderPaper();
    onPointerMove(e);
  };

  const onPointerMove = (e: PointerEvent): void => {
    if (!dragging || !alive) return;
    const sr = stageEl.getBoundingClientRect();
    cat.style.left = `${e.clientX - sr.left - grabDX}px`;
    cat.style.top = `${e.clientY - sr.top - grabDY}px`;
    const rot = clamp((e.clientX - lastX) * 0.5, -14, 14);
    lastX = e.clientX;
    cat.style.transform = `translate(-50%, -58%) rotate(${rot}deg)`;
    if (bubble.classList.contains('is-show')) placeBubble();
    box.classList.toggle('is-near', nearBox(120));
  };

  const onPointerUp = (e: PointerEvent): void => {
    if (!dragging || !alive) return;
    if (pointerId !== null && e.pointerId !== pointerId) return;
    try {
      cat.releasePointerCapture(e.pointerId);
    } catch {
      /* already released */
    }
    pointerId = null;
    cat.style.transform = '';
    if (nearBox(95)) dropInBox();
    else returnToKeyboard();
  };

  const onKbDown = (e: PointerEvent): void => {
    if (!alive || done || finishing) return;
    e.preventDefault();
    const keyEl = (e.target as HTMLElement | null)?.closest?.('.r2-key') as HTMLElement | null;
    typeHit(keyEl);
  };

  const onBoxDown = (e: PointerEvent): void => {
    if (!alive || done || finishing || !boxLidOpen) return;
    e.preventDefault();
    e.stopPropagation();
    sootheLid();
  };

  const onNext = (): void => {
    ctx.audio.click();
    ctx.onNext();
  };

  cat.addEventListener('pointerdown', onPointerDown);
  cat.addEventListener('pointermove', onPointerMove);
  cat.addEventListener('pointerup', onPointerUp);
  cat.addEventListener('pointercancel', onPointerUp);
  keyboard.addEventListener('pointerdown', onKbDown);
  box.addEventListener('pointerdown', onBoxDown);
  nextBtn.addEventListener('click', onNext);

  pickHotKeys();
  placePeek();
  setPose('peek');
  renderPaper();
  startPeekWindow(PEEK_MS);
  raf = requestAnimationFrame(() => {
    raf = 0;
    if (alive) layoutGuide(true);
  });
  report();

  return () => {
    alive = false;
    dragging = false;
    raidToken += 1;
    clearAllTimers();
    if (raf) cancelAnimationFrame(raf);
    cat.removeEventListener('pointerdown', onPointerDown);
    cat.removeEventListener('pointermove', onPointerMove);
    cat.removeEventListener('pointerup', onPointerUp);
    cat.removeEventListener('pointercancel', onPointerUp);
    keyboard.removeEventListener('pointerdown', onKbDown);
    box.removeEventListener('pointerdown', onBoxDown);
    nextBtn.removeEventListener('click', onNext);
    muteCleanup();
    style.remove();
    root.remove();
    ctx.root.style.position = prevRootPos;
    ctx.root.style.width = prevRootW;
    ctx.root.style.height = prevRootH;
    ctx.root.style.flex = prevRootFlex;
  };
}

export const room2Keyboard: ClinicRoomModule = {
  id: 'room2',
  title: '14:00 悔过专注室',
  mount(ctx) {
    return mountRoom2(ctx);
  },
};
export default room2Keyboard;
