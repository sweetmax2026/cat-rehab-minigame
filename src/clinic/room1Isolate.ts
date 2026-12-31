import type { CatPose, ClinicRoomContext, ClinicRoomModule } from './roomTypes';
import { getBreedPoseUrl } from './roomTypes';

type Stage = 1 | 2 | 3;
type Phase = 'boot' | 'approach' | 'return' | 'breach' | 'climaxWait' | 'climaxSlide' | 'done';

const TOTAL_REPELS = 7;
const MAX_HEARTS = 3;
const CAT_SIZE = 195;
const TAP_NUDGE = 34;
const TAP_SLOP = 12;
const PRELOAD: CatPose[] = ['idle', 'paw', 'belly', 'squish', 'dangle'];

const STAGE_HINT: Record<Stage, string> = {
  1: '第 1/3 阶段 · 试探蹭蹭',
  2: '第 2/3 阶段 · 赖皮猫饼（有点沉，用力推！）',
  3: '第 3/3 阶段 · 粘人冲刺',
};

const APPROACH_BUBBLES: Record<Stage, string[]> = {
  1: ['就贴一下嘛…', '我刚洗完澡香香的…'],
  2: ['我动不了了，自己滚过来的…', '就躺在线边上晒太阳…'],
  3: ['线是画给别人的！', '再近一厘米就好…', '求求你摸一下嘛！'],
};

const PUSH_BUBBLES: Record<Stage, string[]> = {
  1: ['喵呜…推我干嘛', '就蹭一下都不行！'],
  2: ['我只是重了一点点！', '肚皮这么软你忍心推吗…'],
  3: ['线是画给别人的！', '再近一厘米就好…', '求求你摸一下嘛！'],
};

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
  grid-template-rows: calc(var(--safe-t, 0px) + 46px) 34px minmax(0, 1fr) minmax(96px, 15%);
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
  padding: 0 16px;
  color: var(--r1-ink-soft);
  font: 600 13px/1.25 var(--font-hand, "Kaiti SC", serif);
  letter-spacing: 0.03em;
  text-align: center;
}
.r1-stage {
  position: relative;
  min-height: 0;
  overflow: hidden;
}
.r1-nest {
  position: absolute;
  left: 50%;
  top: 4.5%;
  width: min(228px, 64%);
  height: 86px;
  transform: translateX(-50%);
  pointer-events: none;
  z-index: 1;
}
.r1-nest-pad {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: radial-gradient(ellipse at 50% 38%, #f4e6cc 0%, #ead6b4 58%, #e0c79a 100%);
  border: 1.5px dashed rgba(138, 106, 72, 0.34);
  box-shadow: inset 0 -8px 12px rgba(160, 120, 70, 0.1), 0 5px 0 rgba(180, 140, 90, 0.1);
}
.r1-nest-label {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  padding: 1px 8px;
  border: 1px dashed rgba(138, 106, 72, 0.42);
  border-radius: 99px;
  color: #8a6a48;
  background: rgba(246, 239, 224, 0.72);
  font: 600 11px/1.2 var(--font-hand, "Kaiti SC", serif);
  letter-spacing: 0.14em;
  white-space: nowrap;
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
.r1-cat.is-bounce img { animation: r1Bounce 0.42s cubic-bezier(.3,1.6,.5,1); }
.r1-cat.is-heavy img { transform-origin: 50% 80%; }
.r1-cat.is-heavy.is-drag img { animation: r1Squish 0.28s ease-in-out infinite; }
.r1-cat.is-belly { animation: r1Roll 0.9s ease-in-out infinite; }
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
  width: 86px;
  pointer-events: none;
  z-index: 7;
  opacity: 0;
  text-align: center;
}
.r1-guide.is-show { opacity: 1; }
.r1-guide i {
  display: block;
  width: 0;
  height: 28px;
  margin: 0 auto;
  border-left: 2px dashed rgba(231, 132, 154, 0.85);
}
.r1-guide b {
  display: block;
  width: 16px;
  height: 16px;
  margin: -2px auto 4px;
  border-radius: 50% 50% 50% 4px;
  background: rgba(231, 132, 154, 0.55);
  transform: rotate(-20deg);
  animation: r1Hand 1.2s ease-in-out infinite;
}
.r1-guide span {
  display: block;
  color: #c46d82;
  font: 700 11px/1.2 var(--font-hand, "Kaiti SC", serif);
  white-space: nowrap;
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
  padding: 6px 20px calc(var(--safe-b, 0px) + 12px);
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
@keyframes r1Squish {
  0%, 100% { transform: scale(1.04, 0.94); }
  50% { transform: scale(0.96, 1.05); }
}
@keyframes r1Roll {
  0%, 100% { transform: translate(-50%, 0) rotate(-4deg); }
  50% { transform: translate(-50%, 0) rotate(4deg); }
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
@keyframes r1Shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-4px); }
  50% { transform: translateX(4px); }
  75% { transform: translateX(-2px); }
}
@media (prefers-reduced-motion: reduce) {
  .r1-cat.is-idle img,
  .r1-cat.is-belly,
  .r1-cat.is-heavy.is-drag img,
  .r1-guide b { animation: none; }
}
`;

function clamp(n: number, a: number, b: number): number {
  return Math.min(b, Math.max(a, n));
}

function stageOf(repelled: number): Stage {
  if (repelled < 2) return 1;
  if (repelled < 4) return 2;
  return 3;
}

function approachMs(repelled: number): number {
  if (repelled < 2) return 4800;
  if (repelled < 4) return 4600;
  return [3500, 3200, 2900][repelled - 4] ?? 2900;
}

function pushNeed(stage: Stage): number {
  if (stage === 1) return 52;
  if (stage === 2) return 90;
  return 68;
}

function dragScale(stage: Stage): number {
  return stage === 2 ? 0.62 : 1;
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
  let stage: Stage = 1;
  let hearts = MAX_HEARTS;
  let repelled = 0;
  let done = false;
  let hintGone = false;
  let dragging = false;
  let pointerId: number | null = null;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragStartTop = 0;
  let lastPointerY = 0;
  let moved = 0;
  let tapCount = 0;
  let pushAccum = 0;
  let catX = 0;
  let catY = 0;
  let approachFrom = 0;
  let approachTo = 0;
  let approachDur = 1;
  let approachStarted = 0;
  let returnFrom = 0;
  let returnStarted = 0;
  let slideFrom = 0;
  let slideTo = 0;
  let slideStarted = 0;
  let raf = 0;
  let lastTs = 0;
  let wobble = 0;
  let poseTick = 0;
  let pose: CatPose = 'idle';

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
      <div class="r1-nest">
        <div class="r1-nest-pad"></div>
        <span class="r1-nest-label">安全猫窝</span>
      </div>
      <div class="r1-line"><span class="r1-line-label">── 1 米安全隔离线 ──</span></div>
      <div class="r1-cat is-idle" data-testid="r1-cat">
        <img alt="${catName}" draggable="false" />
      </div>
      <div class="r1-bubble"></div>
      <div class="r1-guide" aria-hidden="true"><i></i><b></b><span>往上拖回猫窝</span></div>
      <div class="r1-fx"></div>
      <div class="r1-stamp"></div>
    </section>
    <footer class="r1-bottom">
      <div class="r1-play">
        <p class="r1-hint">按住把${catName}向上推回猫窝</p>
        <div class="r1-bar"><i></i></div>
      </div>
      <div class="r1-end">
        <p class="r1-note"></p>
        <button type="button" class="r1-next" data-testid="r1-next-btn">前往 2 号悔过室 →</button>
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
  const stageEl = root.querySelector('.r1-stage') as HTMLElement;
  const line = root.querySelector('.r1-line') as HTMLElement;
  const cat = root.querySelector('.r1-cat') as HTMLElement;
  const catImg = cat.querySelector('img') as HTMLImageElement;
  const bubble = root.querySelector('.r1-bubble') as HTMLElement;
  const guide = root.querySelector('.r1-guide') as HTMLElement;
  const fx = root.querySelector('.r1-fx') as HTMLElement;
  const stamp = root.querySelector('.r1-stamp') as HTMLElement;
  const hint = root.querySelector('.r1-hint') as HTMLElement;
  const barFill = root.querySelector('.r1-bar i') as HTMLElement;
  const note = root.querySelector('.r1-note') as HTMLElement;
  const nextBtn = root.querySelector('.r1-next') as HTMLButtonElement;
  const heartEls = Array.from(root.querySelectorAll('.r1-heart')) as HTMLElement[];

  const report = (): void => {
    ctx.setRoomState({
      room: 'room1',
      stage,
      repelled,
      targetRepels: TOTAL_REPELS,
      hearts,
      pose,
      done,
    });
  };

  const setPose = (next: CatPose): void => {
    pose = next;
    catImg.src = poseUrl(next);
    catImg.alt = catName;
    cat.classList.toggle('is-belly', next === 'belly' && phase === 'approach' && !dragging);
    cat.classList.toggle('is-heavy', stage === 2);
    report();
  };

  const renderHearts = (): void => {
    heartEls.forEach((el, i) => {
      const on = i < hearts;
      el.classList.toggle('is-on', on);
      el.classList.toggle('is-lost', !on);
    });
  };

  const layoutLine = (): number => {
    const h = stageEl.clientHeight || 520;
    const y = Math.round(h * 0.74);
    line.style.top = `${y}px`;
    return y;
  };

  const catSize = (): number => Math.min(CAT_SIZE, Math.round((stageEl.clientWidth || 390) * 0.52));

  const placeCat = (x: number, y: number): void => {
    catX = x;
    catY = y;
    const size = catSize();
    cat.style.width = `${size}px`;
    cat.style.height = `${size}px`;
    cat.style.left = `${x}px`;
    cat.style.top = `${y}px`;
    if (!cat.classList.contains('is-belly')) cat.style.transform = 'translate(-50%, 0)';
  };

  const centerX = (): number => (stageEl.clientWidth || 390) * 0.5;
  const restY = (): number => Math.max(18, Math.round((stageEl.clientHeight || 520) * 0.078));
  const failY = (): number => layoutLine() - catSize() * 0.78;
  const hugY = (): number => Math.min((stageEl.clientHeight || 520) - catSize() - 8, layoutLine() - catSize() * 0.22);
  const feetY = (): number => catY + catSize() * 0.86;

  const placeBubble = (): void => {
    const sr = stageEl.getBoundingClientRect();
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
    const sr = stageEl.getBoundingClientRect();
    const cr = cat.getBoundingClientRect();
    guide.style.left = `${Math.min((stageEl.clientWidth || 390) - 90, cr.left - sr.left + cr.width - 8)}px`;
    guide.style.top = `${cr.top - sr.top + cr.height * 0.28}px`;
    guide.classList.add('is-show');
  };

  const spawnHearts = (n: number): void => {
    const sr = stageEl.getBoundingClientRect();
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

  const shake = (): void => {
    ctx.juice.addTrauma(0.28);
    root.classList.remove('is-shake');
    void root.offsetWidth;
    root.classList.add('is-shake');
    later(() => root.classList.remove('is-shake'), 340);
  };

  const setCopy = (): void => {
    wavebar.textContent = STAGE_HINT[stage];
    barFill.style.width = `${Math.round((repelled / TOTAL_REPELS) * 100)}%`;
    hint.textContent = `按住把${catName}向上推回猫窝`;
  };

  const loseHeart = (): void => {
    hearts = Math.max(0, hearts - 1);
    renderHearts();
  };

  const finish = (ok: boolean): void => {
    if (done) return;
    done = true;
    phase = 'done';
    dragging = false;
    hideGuide();
    hideBubble();
    cat.classList.remove('is-drag', 'is-idle', 'is-belly', 'is-heavy');
    setPose('belly');
    ctx.audio.purr();
    if (ok) {
      placeCat(centerX(), hugY());
      stamp.textContent = '隔离失效';
      note.textContent = `扛住了三轮撒娇攻势，最后一秒还是被${catName}滑铲钻进了怀里！`;
      ctx.onComplete({
        summary: '守住3轮 · 仍被滑铲钻怀',
        verdict: `扛住了三轮撒娇攻势，最后一秒还是被${catName}滑铲钻进了怀里！`,
        metrics: { heartsLeft: hearts, repelled, stage, targetRepels: TOTAL_REPELS },
      });
    } else {
      placeCat(centerX(), hugY());
      stamp.textContent = '防线失守';
      note.textContent = `理智防线全线崩溃，还没撑完三轮就抱着${catName}不撒手了。`;
      ctx.onComplete({
        summary: '3颗心归零 · 当场沦陷',
        verdict: `理智防线全线崩溃，还没撑完三轮就抱着${catName}不撒手了。`,
        metrics: { heartsLeft: hearts, repelled, stage, targetRepels: TOTAL_REPELS },
      });
    }
    stamp.classList.add('is-show');
    ctx.audio.stamp();
    root.classList.add('is-done');
    report();
  };

  const startClimax = (): void => {
    phase = 'climaxWait';
    dragging = false;
    hideGuide();
    cat.classList.remove('is-drag', 'is-belly', 'is-heavy');
    cat.classList.add('is-idle');
    setPose('idle');
    placeCat(centerX(), restY());
    showBubble('哼，那我放大招了！', true);
    later(() => {
      if (!alive || done) return;
      hideBubble();
      phase = 'climaxSlide';
      cat.classList.remove('is-idle');
      setPose('belly');
      spawnHearts(7);
      ctx.audio.meow();
      slideFrom = catY;
      slideTo = hugY();
      slideStarted = performance.now();
    }, 450);
  };

  const afterReturn = (): void => {
    if (!alive || done) return;
    if (hearts <= 0) {
      finish(false);
      return;
    }
    if (repelled >= TOTAL_REPELS) {
      startClimax();
      return;
    }
    startApproach();
  };

  const beginReturn = (fromBreach: boolean, cleared: Stage = stage): void => {
    phase = 'return';
    dragging = false;
    pointerId = null;
    hideGuide();
    cat.classList.remove('is-drag', 'is-belly');
    cat.classList.add('is-bounce');
    returnFrom = catY;
    returnStarted = performance.now();
    if (!fromBreach) {
      if (cleared === 2) {
        setPose('belly');
        ctx.audio.squish();
      } else {
        setPose(repelled % 2 === 0 ? 'paw' : 'idle');
        if (repelled % 2 === 0) ctx.audio.meow();
        else ctx.audio.squish();
      }
      const lines = PUSH_BUBBLES[cleared];
      const lineIdx = cleared === 1 ? repelled - 1 : cleared === 2 ? repelled - 3 : repelled - 5;
      showBubble(lines[lineIdx] ?? lines[0] ?? '喵呜…');
    }
    later(() => cat.classList.remove('is-bounce'), 430);
  };

  const succeedRepel = (): void => {
    if (phase !== 'approach' || done) return;
    const cleared = stage;
    repelled += 1;
    setCopy();
    report();
    beginReturn(false, cleared);
  };

  const failCross = (): void => {
    if (phase !== 'approach' || done) return;
    phase = 'breach';
    dragging = false;
    pointerId = null;
    hideGuide();
    cat.classList.remove('is-drag', 'is-idle', 'is-belly');
    setPose('squish');
    placeCat(catX, hugY());
    spawnHearts(6);
    ctx.audio.meow();
    loseHeart();
    shake();
    showBubble('蹭到了！真香…', true);
    report();
    later(() => {
      hideBubble();
      if (hearts <= 0) {
        finish(false);
        return;
      }
      beginReturn(true);
    }, 850);
  };

  const startApproach = (): void => {
    if (!alive || done) return;
    stage = stageOf(repelled);
    phase = 'approach';
    tapCount = 0;
    pushAccum = 0;
    cat.classList.remove('is-drag', 'is-idle', 'is-bounce');
    const walkPose: CatPose = stage === 2 ? 'belly' : repelled % 2 === 0 ? 'paw' : 'idle';
    setPose(walkPose);
    if (walkPose === 'idle') cat.classList.add('is-idle');
    approachFrom = restY();
    approachTo = failY();
    approachDur = approachMs(repelled);
    approachStarted = performance.now();
    wobble = Math.random() * Math.PI * 2;
    poseTick = 0;
    placeCat(centerX(), approachFrom);
    const lines = APPROACH_BUBBLES[stage];
    const lineIdx = stage === 1 ? repelled : stage === 2 ? repelled - 2 : repelled - 4;
    showBubble(lines[lineIdx] ?? lines[0] ?? '就贴一下嘛…', true);
    setCopy();
    if (repelled === 0) later(() => showGuide(), 280);
    report();
  };

  const tick = (ts: number): void => {
    if (!alive) return;
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0;
    lastTs = ts;
    layoutLine();

    if (phase === 'approach' && !dragging) {
      const t = clamp((ts - approachStarted) / approachDur, 0, 1);
      const y = approachFrom + (approachTo - approachFrom) * t;
      wobble += dt * (stage === 3 ? 7.4 : stage === 2 ? 4.6 : 3.4);
      const amp = stage === 3 ? 18 : stage === 2 ? 14 : 6;
      const x = centerX() + Math.sin(wobble) * amp;
      placeCat(x, y);
      poseTick += dt;
      if (stage !== 2 && poseTick > 0.42) {
        poseTick = 0;
        const next: CatPose = pose === 'paw' ? 'idle' : 'paw';
        setPose(next);
        cat.classList.toggle('is-idle', next === 'idle');
      }
      if (bubble.classList.contains('is-show')) placeBubble();
      if (guide.classList.contains('is-show')) showGuide();
      if (t >= 1 || feetY() >= layoutLine()) failCross();
    } else if (phase === 'return') {
      const t = clamp((ts - returnStarted) / 320, 0, 1);
      const ease = 1 - (1 - t) * (1 - t);
      placeCat(centerX(), returnFrom + (restY() - returnFrom) * ease);
      if (bubble.classList.contains('is-show')) placeBubble();
      if (t >= 1) {
        cat.classList.add('is-idle');
        if (stageOf(repelled) !== 2) setPose('idle');
        phase = 'boot';
        later(() => afterReturn(), 180);
      }
    } else if (phase === 'climaxSlide') {
      const t = clamp((ts - slideStarted) / 720, 0, 1);
      const ease = t * t;
      placeCat(centerX() + Math.sin(t * Math.PI) * 10, slideFrom + (slideTo - slideFrom) * ease);
      if (t >= 1) finish(true);
    }

    raf = requestAnimationFrame(tick);
  };

  const pushedEnough = (): boolean => {
    if (pushAccum >= pushNeed(stage)) return true;
    if (dragStartTop - catY >= pushNeed(stage)) return true;
    if (catY <= restY() + 8 && dragStartTop - catY >= 18) return true;
    if (tapCount >= 2) return true;
    return false;
  };

  const onCatDown = (ev: PointerEvent): void => {
    if (!alive || done) return;
    ev.preventDefault();
    ctx.audio.unlock();
    if (phase !== 'approach') return;
    dragging = true;
    pointerId = ev.pointerId;
    dragStartX = ev.clientX;
    dragStartY = ev.clientY;
    lastPointerY = ev.clientY;
    dragStartTop = catY;
    moved = 0;
    pushAccum = Math.max(0, pushAccum);
    cat.classList.add('is-drag');
    cat.classList.remove('is-idle', 'is-belly');
    if (stage === 1 || stage === 3) setPose('dangle');
    else {
      setPose('belly');
      ctx.audio.squish(0.42);
    }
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
    const dx = ev.clientX - dragStartX;
    const dy = ev.clientY - dragStartY;
    moved = Math.max(moved, Math.hypot(dx, dy));
    const fingerStep = lastPointerY - ev.clientY;
    if (fingerStep > 0) pushAccum += fingerStep;
    const step = (ev.clientY - lastPointerY) * dragScale(stage);
    lastPointerY = ev.clientY;
    const nextY = clamp(catY + step, restY() - 8, failY() + 18);
    placeCat(catX, nextY);
    if (bubble.classList.contains('is-show')) placeBubble();
    if (moved > TAP_SLOP && pushedEnough()) {
      dragging = false;
      pointerId = null;
      cat.classList.remove('is-drag');
      succeedRepel();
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
    if (moved <= TAP_SLOP) {
      tapCount += 1;
      pushAccum += TAP_NUDGE;
      const nextY = clamp(catY - TAP_NUDGE, restY() - 4, failY() + 8);
      placeCat(catX, nextY);
      showGuide();
      if (stage === 2) ctx.audio.squish(0.38);
      else ctx.audio.meow(0.55);
    }
    if (pushedEnough()) {
      succeedRepel();
      return;
    }
    if (stage === 2) setPose('belly');
    else {
      setPose('paw');
      cat.classList.add('is-idle');
    }
    approachFrom = catY;
    const remain = Math.max(0.18, (failY() - catY) / Math.max(1, failY() - restY()));
    approachDur = Math.max(700, approachMs(repelled) * remain);
    approachStarted = performance.now();
    approachTo = failY();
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
  nextBtn.addEventListener('click', onNext);

  setPose('idle');
  renderHearts();
  layoutLine();
  placeCat(centerX(), restY());
  setCopy();
  report();
  later(() => startApproach(), 520);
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
