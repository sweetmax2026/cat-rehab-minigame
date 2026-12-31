import type { CatPose, ClinicRoomContext, ClinicRoomModule } from './roomTypes';
import { getBreedPoseUrl } from './roomTypes';

type InstructorState = 'away' | 'warning' | 'watching';
type RoomPose = 'peek' | 'paw' | 'squish' | 'sniff' | 'belly';

const ROOM_POSES: RoomPose[] = ['peek', 'paw', 'squish', 'sniff', 'belly'];

const INST_URL: Record<InstructorState, string> = {
  away: './cats/instructor/instructor-away.png',
  warning: './cats/instructor/instructor-warn.png',
  watching: './cats/instructor/instructor-watch.png',
};

const ROUND_HOLD_MS = 2400;
const CATCH_GRACE_MS = 220;
const CATCH_PENALTY = 0.18;
const CATCH_COOLDOWN_MS = 700;
const TOTAL_ROUNDS = 3;
const CATCH_LINES = ['书都拿倒了，满脸都是猫毛！', '我就知道你在吸！', '再抓一次直接记大过！'];
const SNIFF_LINES = ['真香…', '趁他喝茶再吸一口…', '太阳味…'];
const ROUND_HINT = ['第 1 回合 · 轻闻解馋', '第 2 回合 · 偷偷揉脸', '第 3 回合 · 埋头狂吸续命'];

const STYLE = `
.r3-root {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-rows: calc(var(--safe-t, 0px) + 46px) 185px minmax(0, 1fr) minmax(78px, 18%);
  background: #f6efe0;
  color: #5a4b3d;
  font-family: var(--font-ui, "PingFang SC", sans-serif);
  overflow: hidden;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
}
.r3-root * { box-sizing: border-box; }
.r3-top {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  padding: var(--safe-t, 0px) 14px 0 16px;
  z-index: 4;
}
.r3-dots {
  display: flex;
  align-items: center;
  gap: 7px;
  font: 600 13px/1 var(--font-hand, "Kaiti SC", serif);
  letter-spacing: 0.06em;
  color: #b49a78;
}
.r3-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  border: 1.5px solid #b49a78;
  background: transparent;
}
.r3-dot.is-done { border-color: #c93b2b; background: #c93b2b; }
.r3-dot.is-now { border-color: #e7849a; background: #e7849a; }
.r3-stars {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  color: #c93b2b;
  font-size: 15px;
  letter-spacing: 0.04em;
}
.r3-stars span { opacity: 1; transition: opacity 0.2s, transform 0.2s; }
.r3-stars span.is-lost { opacity: 0.22; transform: scale(0.86); }
.r3-mute { display: flex; align-items: center; justify-content: flex-end; min-width: 36px; }
.r3-window {
  position: relative;
  margin: 2px 16px 0;
  min-height: 0;
  overflow: visible;
}
.r3-glass {
  position: absolute;
  inset: 0;
  z-index: 1;
  border: 1.1px solid rgba(150, 168, 142, 0.28);
  border-radius: 10px 10px 4px 4px;
  background:
    linear-gradient(180deg, rgba(214, 226, 210, 0.34), rgba(186, 204, 188, 0.16) 55%, rgba(168, 188, 170, 0.1));
  box-shadow: inset 0 0 0 1px rgba(255, 252, 243, 0.22);
  overflow: hidden;
}
.r3-glass::before {
  content: '';
  position: absolute;
  left: 12%;
  right: 12%;
  top: 16%;
  height: 1px;
  background: rgba(150, 168, 142, 0.08);
}
.r3-glass::after {
  content: '';
  position: absolute;
  top: 10%;
  bottom: 14%;
  left: 50%;
  width: 1px;
  background: rgba(150, 168, 142, 0.07);
}
.r3-sill {
  position: absolute;
  left: -4px;
  right: -4px;
  bottom: -4px;
  height: 8px;
  border-radius: 2px;
  background: rgba(196, 176, 142, 0.42);
  z-index: 2;
}
.r3-instructor {
  position: absolute;
  left: 42%;
  bottom: 2px;
  width: 172px;
  height: 172px;
  transform: translateX(-50%);
  pointer-events: none;
  z-index: 3;
}
.r3-instructor img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: bottom center;
  opacity: 0;
  -webkit-user-drag: none;
  transform-origin: 50% 100%;
}
.r3-root[data-inst="away"] .r3-inst-away {
  opacity: 1;
  animation: r3Bob 2.6s ease-in-out infinite;
}
.r3-root[data-inst="warning"] .r3-inst-warn {
  opacity: 1;
  animation: r3WarnPop 0.34s cubic-bezier(0.2, 1.45, 0.4, 1);
}
.r3-root[data-inst="watching"] .r3-inst-watch { opacity: 1; }
@keyframes r3Bob {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-4px); }
}
@keyframes r3WarnPop {
  0% { transform: translateY(4px) rotate(-2deg) scale(0.96); }
  55% { transform: translateY(-3px) rotate(1.4deg) scale(1.03); }
  100% { transform: translateY(0) rotate(0) scale(1); }
}
.r3-note {
  position: absolute;
  left: 58%;
  top: 8px;
  color: #c4a06a;
  font: 700 15px/1 var(--font-hand, serif);
  opacity: 0;
  pointer-events: none;
  z-index: 5;
}
.r3-root[data-inst="away"] .r3-note {
  animation: r3Note 1.8s ease-in-out infinite;
}
@keyframes r3Note {
  0%, 100% { opacity: 0; transform: translateY(4px); }
  30% { opacity: 0.85; }
  100% { opacity: 0; transform: translateY(-10px); }
}
.r3-status {
  position: absolute;
  right: 8px;
  bottom: 10px;
  display: flex;
  align-items: center;
  gap: 5px;
  z-index: 5;
  font: 600 11px/1 var(--font-hand, serif);
  color: #8a9a7c;
  pointer-events: none;
}
.r3-led {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #9bb892;
}
.r3-root[data-inst="warning"] .r3-led { background: #e0b15a; }
.r3-root[data-inst="warning"] .r3-status { color: #b08948; }
.r3-root[data-inst="watching"] .r3-led { background: #c93b2b; }
.r3-root[data-inst="watching"] .r3-status { color: #c93b2b; }
.r3-toast {
  position: absolute;
  left: 50%;
  top: 8px;
  transform: translateX(-50%) translateY(-6px);
  padding: 4px 10px;
  border-radius: 12px;
  background: rgba(255, 252, 243, 0.92);
  color: #8a5a48;
  font: 700 12px/1.3 var(--font-hand, serif);
  opacity: 0;
  pointer-events: none;
  z-index: 6;
  white-space: nowrap;
  transition: opacity 0.25s, transform 0.25s;
}
.r3-toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
.r3-stage {
  position: relative;
  min-height: 0;
  overflow: hidden;
}
.r3-vignette {
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0;
  background: radial-gradient(ellipse at 50% 58%, transparent 42%, rgba(231, 132, 154, 0.22) 100%);
  transition: opacity 0.35s ease;
  z-index: 1;
}
.r3-root.is-sniffing .r3-vignette { opacity: 1; }
.r3-desk {
  position: absolute;
  left: 8%;
  right: 8%;
  bottom: 10%;
  height: 18%;
  border-radius: 50% 50% 8px 8px / 28% 28% 8px 8px;
  background: radial-gradient(ellipse at 50% 30%, rgba(232, 200, 150, 0.28), rgba(246, 239, 224, 0) 72%);
  pointer-events: none;
}
.r3-book {
  position: absolute;
  left: 50%;
  bottom: 16%;
  width: min(168px, 46%);
  height: min(118px, 42%);
  transform: translateX(-50%);
  border: 1.3px solid rgba(170, 140, 100, 0.38);
  border-radius: 3px 8px 6px 3px;
  background: linear-gradient(90deg, #efe4cc 0 8px, #f7f0de 8px);
  box-shadow: 2px 4px 0 rgba(170, 140, 100, 0.08);
  transition: transform 0.38s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s;
  z-index: 2;
  pointer-events: none;
}
.r3-book-title {
  position: absolute;
  inset: 18% 12% auto 16%;
  text-align: center;
  font: 700 13px/1.35 var(--font-hand, serif);
  color: #8a6a48;
  letter-spacing: 0.08em;
}
.r3-book-line {
  position: absolute;
  left: 18%;
  right: 14%;
  height: 1px;
  background: rgba(170, 140, 100, 0.22);
}
.r3-root.is-sniffing .r3-book,
.r3-root.is-caught .r3-book {
  transform: translateX(-50%) translateY(78%);
  opacity: 0.18;
}
.r3-root.is-done .r3-book { opacity: 0; transform: translateX(-50%) translateY(90%); }
.r3-cat {
  position: absolute;
  left: 50%;
  bottom: 22%;
  width: min(210px, 58%);
  height: min(210px, 72%);
  transform: translateX(-50%);
  z-index: 3;
  pointer-events: none;
  transition: width 0.28s ease, height 0.28s ease, bottom 0.28s ease;
}
.r3-root.is-sniffing .r3-cat {
  width: min(268px, 74%);
  height: min(268px, 86%);
  bottom: 14%;
}
.r3-root.is-done .r3-cat {
  width: min(280px, 78%);
  height: min(220px, 78%);
  bottom: 16%;
}
.r3-cat img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: 50% 100%;
  opacity: 0;
  transition: opacity 0.18s ease;
  -webkit-user-drag: none;
}
.r3-cat img.is-on { opacity: 1; }
.r3-sniff-zone {
  position: absolute;
  inset: 6% 8% 4%;
  z-index: 4;
  cursor: pointer;
  touch-action: none;
}
.r3-hint {
  position: absolute;
  left: 50%;
  bottom: 8%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  z-index: 5;
  pointer-events: none;
  transition: opacity 0.28s;
}
.r3-hint.is-gone { opacity: 0; }
.r3-hint-ring {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  border: 1.6px solid rgba(231, 132, 154, 0.7);
  background: radial-gradient(circle, rgba(231, 132, 154, 0.16), transparent 70%);
  animation: r3Pulse 1.6s ease-in-out infinite;
}
@keyframes r3Pulse {
  50% { transform: scale(1.12); opacity: 0.55; }
}
.r3-hint-txt {
  font: 600 12px/1.3 var(--font-hand, serif);
  color: #b49a78;
  white-space: nowrap;
}
.r3-fx {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 6;
  overflow: hidden;
}
.r3-heart, .r3-bubble {
  position: absolute;
  opacity: 0;
  animation: r3Float 1.7s ease-out forwards;
}
.r3-heart { color: #e7849a; font-size: 16px; }
.r3-bubble {
  color: #cf8aa0;
  font: 700 13px/1.2 var(--font-hand, serif);
  text-shadow: 0 0 6px #f6efe0;
  white-space: nowrap;
}
@keyframes r3Float {
  0% { opacity: 0; transform: translate(-50%, 0) scale(0.5); }
  18% { opacity: 0.95; transform: translate(-50%, -8px) scale(1.04); }
  100% { opacity: 0; transform: translate(calc(-50% + var(--dx, 0px)), -64px) scale(1); }
}
.r3-stamp {
  position: absolute;
  left: 10%;
  bottom: 8%;
  z-index: 7;
  padding: 7px 10px;
  border: 2px solid #c93b2b;
  color: #c93b2b;
  font: 800 15px/1.1 var(--font-hand, serif);
  letter-spacing: 0.12em;
  transform: rotate(-12deg) scale(1.4);
  opacity: 0;
  pointer-events: none;
}
.r3-stamp.show {
  animation: r3Stamp 0.38s cubic-bezier(0.2, 1.4, 0.4, 1) forwards;
}
@keyframes r3Stamp {
  to { opacity: 0.92; transform: rotate(-12deg) scale(1); }
}
.r3-bottom {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 4px 22px calc(var(--safe-b, 0px) + 12px);
  min-height: 0;
}
.r3-play {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  width: 100%;
  transition: opacity 0.3s;
}
.r3-root.is-done .r3-play { opacity: 0; pointer-events: none; height: 0; overflow: hidden; }
.r3-round {
  font: 600 12px/1 var(--font-hand, serif);
  color: #b49a78;
}
.r3-hintline {
  font: 600 14px/1.3 var(--font-hand, serif);
  color: #8a6a48;
  letter-spacing: 0.04em;
}
.r3-bar {
  width: min(220px, 72%);
  height: 5px;
  border-radius: 3px;
  background: rgba(231, 132, 154, 0.18);
  overflow: hidden;
}
.r3-bar > i {
  display: block;
  height: 100%;
  width: 0%;
  border-radius: 3px;
  background: #e7849a;
  transition: width 0.08s linear;
}
.r3-done {
  display: none;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  text-align: center;
}
.r3-root.is-done .r3-done { display: flex; }
.r3-advice {
  margin: 0;
  max-width: 280px;
  font: 700 14px/1.45 var(--font-hand, serif);
  color: #7a5a3c;
}
.r3-next {
  height: 42px;
  padding: 0 22px;
  border: 0;
  border-radius: 21px;
  background: #c93b2b;
  color: #fff6e8;
  font: 800 16px/1 var(--font-ui, sans-serif);
  letter-spacing: 0.06em;
  box-shadow: 0 3px 0 #8e2218;
}
.r3-next:active { transform: translateY(3px); box-shadow: none; }
`;

function preload(urls: string[]): void {
  for (const url of urls) {
    const img = new Image();
    img.src = url;
  }
}

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function holdPose(round: number): RoomPose {
  if (round === 1) return 'paw';
  if (round === 2) return 'squish';
  return 'sniff';
}

export const room3Sneak: ClinicRoomModule = {
  id: 'room3',
  title: '19:00 晚自习 3 回合偷吸',
  mount(ctx: ClinicRoomContext) {
    const poseUrl = (p: CatPose): string =>
      ctx.poseUrl ? ctx.poseUrl(p) : getBreedPoseUrl(ctx.catBreed ?? 'white', p);
    const catName = ctx.catName ?? '糯米';
    const poseSrc = Object.fromEntries(ROOM_POSES.map((p) => [p, poseUrl(p)])) as Record<RoomPose, string>;
    preload([...Object.values(poseSrc), ...Object.values(INST_URL), poseUrl('idle')]);

    const style = document.createElement('style');
    style.textContent = STYLE;
    ctx.root.append(style);

    const root = document.createElement('div');
    root.className = 'r3-root';
    root.dataset.inst = 'away';
    root.innerHTML = `
      <header class="r3-top">
        <div class="r3-dots" aria-label="3/3 晚自习">
          <span class="r3-dot is-done"></span>
          <span class="r3-dot is-done"></span>
          <span class="r3-dot is-now"></span>
          <span>3/3 晚自习</span>
        </div>
        <div class="r3-stars" data-testid="r3-stars" aria-label="教官容忍度">
          <span>★</span><span>★</span><span>★</span>
        </div>
        <div class="r3-mute" data-r3-mute></div>
      </header>
      <section class="r3-window">
        <div class="r3-glass"></div>
        <div class="r3-sill"></div>
        <div class="r3-instructor">
          <img class="r3-inst-away" src="${INST_URL.away}" alt="总教官背身喝茶" draggable="false">
          <img class="r3-inst-warn" src="${INST_URL.warning}" alt="总教官侧身预警" draggable="false">
          <img class="r3-inst-watch" src="${INST_URL.watching}" alt="总教官正面盯梢" draggable="false">
        </div>
        <span class="r3-note">♪</span>
        <div class="r3-status"><i class="r3-led"></i><span data-r3-status>教官背身中</span></div>
        <div class="r3-toast" data-r3-toast>书都拿倒了，满脸都是猫毛！</div>
      </section>
      <section class="r3-stage">
        <div class="r3-vignette"></div>
        <div class="r3-desk"></div>
        <div class="r3-book">
          <div class="r3-book-title">科学戒猫<br>守则</div>
          <i class="r3-book-line" style="top:62%"></i>
          <i class="r3-book-line" style="top:74%"></i>
        </div>
        <div class="r3-cat">
          <img data-pose="peek" src="${poseSrc.peek}" alt="${catName}探头" draggable="false">
          <img data-pose="paw" src="${poseSrc.paw}" alt="${catName}举爪" draggable="false">
          <img data-pose="squish" src="${poseSrc.squish}" alt="${catName}被揉脸" draggable="false">
          <img data-pose="sniff" src="${poseSrc.sniff}" alt="${catName}偷吸" draggable="false">
          <img data-pose="belly" src="${poseSrc.belly}" alt="${catName}躺平" draggable="false">
        </div>
        <div class="r3-sniff-zone" data-testid="r3-sniff-zone"></div>
        <div class="r3-hint" data-r3-hint>
          <div class="r3-hint-ring"></div>
          <div class="r3-hint-txt">教官背身时，按住${catName}偷吸</div>
        </div>
        <div class="r3-fx" data-r3-fx></div>
        <div class="r3-stamp" data-r3-stamp></div>
      </section>
      <footer class="r3-bottom">
        <div class="r3-play">
          <div class="r3-round" data-r3-round>${ROUND_HINT[0]}</div>
          <div class="r3-hintline" data-r3-line>按住${catName}偷吸一口</div>
          <div class="r3-bar"><i data-r3-bar></i></div>
        </div>
        <div class="r3-done">
          <p class="r3-advice" data-r3-advice></p>
          <button type="button" class="r3-next" data-testid="r3-next-btn">去结业窗口 →</button>
        </div>
      </footer>
    `;
    ctx.root.append(root);

    const muteHost = root.querySelector('[data-r3-mute]') as HTMLElement;
    const unmountMute = ctx.mountMuteBtn(muteHost);
    const zone = root.querySelector('[data-testid="r3-sniff-zone"]') as HTMLElement;
    const hint = root.querySelector('[data-r3-hint]') as HTMLElement;
    const statusEl = root.querySelector('[data-r3-status]') as HTMLElement;
    const lineEl = root.querySelector('[data-r3-line]') as HTMLElement;
    const roundEl = root.querySelector('[data-r3-round]') as HTMLElement;
    const barEl = root.querySelector('[data-r3-bar]') as HTMLElement;
    const fx = root.querySelector('[data-r3-fx]') as HTMLElement;
    const toast = root.querySelector('[data-r3-toast]') as HTMLElement;
    const stamp = root.querySelector('[data-r3-stamp]') as HTMLElement;
    const advice = root.querySelector('[data-r3-advice]') as HTMLElement;
    const nextBtn = root.querySelector('[data-testid="r3-next-btn"]') as HTMLButtonElement;
    const starEls = Array.from(root.querySelectorAll<HTMLElement>('.r3-stars span'));
    const poseImgs = Array.from(root.querySelectorAll<HTMLImageElement>('.r3-cat img'));

    for (const img of poseImgs) {
      img.addEventListener('error', () => {
        const pose = (img.dataset.pose ?? 'peek') as RoomPose;
        const fallback = pose === 'peek' ? poseSrc.paw : poseUrl('idle');
        if (img.src.indexOf(fallback) === -1) img.src = fallback;
      });
    }

    let instructorState: InstructorState = 'away';
    let round = 1;
    let roundProgress = 0;
    let sniffing = false;
    let caughtCount = 0;
    let starsLeft = 3;
    let done = false;
    let caughtOut = false;
    let cooldownUntil = 0;
    let watchStartedAt = 0;
    let holding = false;
    let hintGone = false;
    let lastTick = 0;
    let raf = 0;
    let cycleTimer = 0;
    let fxTimer = 0;
    let toastTimer = 0;
    let catchLock = false;
    let feintUsed = false;
    let alive = true;
    const timers = new Set<number>();

    const later = (fn: () => void, ms: number): number => {
      const id = window.setTimeout(() => {
        timers.delete(id);
        if (alive) fn();
      }, ms);
      timers.add(id);
      return id;
    };

    const setPose = (pose: RoomPose): void => {
      for (const img of poseImgs) img.classList.toggle('is-on', img.dataset.pose === pose);
    };

    const renderStars = (): void => {
      starEls.forEach((el, i) => el.classList.toggle('is-lost', i >= starsLeft));
    };

    const report = (): void => {
      ctx.setRoomState({
        room: 'room3',
        round,
        totalRounds: TOTAL_ROUNDS,
        starsLeft,
        instructorState,
        progress: Math.round(roundProgress * 100),
        sniffing,
        caughtCount,
        done,
      });
    };

    const setInstructor = (state: InstructorState): void => {
      instructorState = state;
      root.dataset.inst = state;
      if (state === 'away') {
        statusEl.textContent = '教官背身中';
        if (!done) lineEl.textContent = `按住${catName}偷吸一口`;
      } else if (state === 'warning') {
        statusEl.textContent = '要回头了，快松手！';
        if (!done) lineEl.textContent = '快松手，假装看书！';
        ctx.audio.click();
      } else {
        statusEl.textContent = '教官盯着呢！';
        if (!done) lineEl.textContent = '快松手，假装看书！';
        watchStartedAt = performance.now();
      }
      report();
    };

    const cycleWait = (): number => {
      if (instructorState === 'warning') return round === 3 ? 950 : round === 2 ? 1000 : 1100;
      if (instructorState === 'watching') return round === 3 ? 1500 : 1400;
      if (round === 3) return 1800 + Math.random() * 500;
      if (round === 2) return 2400;
      return 2600;
    };

    const scheduleCycle = (overrideMs?: number): void => {
      window.clearTimeout(cycleTimer);
      if (!alive || done) return;
      const feintNow =
        instructorState === 'away' && (round === 2 || round === 3) && !feintUsed && Math.random() < 0.72;
      if (feintNow) feintUsed = true;
      const wait = overrideMs ?? (feintNow ? 1200 : cycleWait());
      cycleTimer = window.setTimeout(() => {
        if (!alive || done) return;
        if (instructorState === 'away') {
          setInstructor('warning');
          if (feintNow) {
            cycleTimer = window.setTimeout(() => {
              if (!alive || done) return;
              setInstructor('watching');
              scheduleCycle(1300);
            }, 900);
            return;
          }
        } else if (instructorState === 'warning') {
          setInstructor('watching');
        } else {
          setInstructor('away');
        }
        scheduleCycle();
      }, wait);
    };

    const spawnFx = (): void => {
      if (round < 3 && Math.random() < 0.45) return;
      const heart = document.createElement('span');
      heart.className = 'r3-heart';
      heart.textContent = '♥';
      heart.style.left = `${38 + Math.random() * 28}%`;
      heart.style.top = `${28 + Math.random() * 22}%`;
      heart.style.setProperty('--dx', `${(Math.random() * 24 - 12).toFixed(0)}px`);
      fx.append(heart);
      later(() => heart.remove(), 1800);

      if (round === 3 && Math.random() < 0.55) {
        const bubble = document.createElement('span');
        bubble.className = 'r3-bubble';
        bubble.textContent = SNIFF_LINES[Math.floor(Math.random() * SNIFF_LINES.length)]!;
        bubble.style.left = `${18 + Math.random() * 58}%`;
        bubble.style.top = `${18 + Math.random() * 18}%`;
        fx.append(bubble);
        later(() => bubble.remove(), 1800);
      }
    };

    const stopSniffVisual = (): void => {
      sniffing = false;
      root.classList.remove('is-sniffing');
      ctx.audio.stopPurrLoop();
      window.clearInterval(fxTimer);
      fxTimer = 0;
    };

    const settle = (out: boolean): void => {
      if (done) return;
      done = true;
      caughtOut = out;
      holding = false;
      stopSniffVisual();
      roundProgress = out ? roundProgress : 1;
      barEl.style.width = `${Math.round(roundProgress * 100)}%`;
      root.classList.add('is-done');
      root.classList.remove('is-caught');
      setPose('belly');
      ctx.audio.winChime();
      if (out) {
        stamp.textContent = '晚自习违纪单';
        advice.textContent = '三颗容忍星全扣光仍不撒手，教官已彻底放弃管教。';
        ctx.onComplete({
          summary: '三次被抓 · 顶风作案',
          verdict: '三颗容忍星全扣光仍不撒手，教官已彻底放弃管教。',
          metrics: { caughtCount, starsLeft, round, caughtOut: 1 },
        });
      } else {
        stamp.textContent = caughtCount === 0 ? '地下吸猫影帝' : '顶风吸猫大师';
        advice.textContent =
          caughtCount === 0
            ? '三回合零失误吸满，演技堪比影帝，建议直接移交猫咖。'
            : '被抓了几次还是把三管吸满，晚自习纪律已经名存实亡。';
        ctx.onComplete({
          summary: caughtCount === 0 ? '三回合零失误偷吸' : '顶风吸满三回合',
          verdict:
            caughtCount === 0
              ? '三回合零失误吸满，演技堪比影帝，建议直接移交猫咖。'
              : '被抓了几次还是把三管吸满，晚自习纪律已经名存实亡。',
          metrics: { caughtCount, starsLeft, round: TOTAL_ROUNDS, caughtOut: 0 },
        });
      }
      stamp.classList.add('show');
      window.clearTimeout(cycleTimer);
      report();
    };

    const advanceRound = (): void => {
      stopSniffVisual();
      if (round >= TOTAL_ROUNDS) {
        settle(false);
        return;
      }
      round += 1;
      roundProgress = 0;
      feintUsed = false;
      barEl.style.width = '0%';
      roundEl.textContent = ROUND_HINT[round - 1]!;
      setPose('peek');
      ctx.audio.pop();
      report();
    };

    const catchPlayer = (): void => {
      if (done || catchLock || !sniffing) return;
      catchLock = true;
      holding = false;
      stopSniffVisual();
      roundProgress = clamp01(roundProgress - CATCH_PENALTY);
      caughtCount += 1;
      starsLeft = Math.max(0, starsLeft - 1);
      cooldownUntil = performance.now() + CATCH_COOLDOWN_MS;
      root.classList.add('is-caught');
      setPose('paw');
      ctx.audio.meow();
      ctx.juice.addTrauma(0.35);
      toast.textContent = CATCH_LINES[Math.min(CATCH_LINES.length - 1, caughtCount - 1)]!;
      toast.classList.add('show');
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => toast.classList.remove('show'), 1600);
      barEl.style.width = `${Math.round(roundProgress * 100)}%`;
      renderStars();
      later(() => {
        catchLock = false;
        root.classList.remove('is-caught');
        if (!done && !sniffing) setPose('peek');
      }, CATCH_COOLDOWN_MS);
      report();
      if (starsLeft <= 0) settle(true);
    };

    const beginSniff = (): void => {
      if (done || catchLock || performance.now() < cooldownUntil) return;
      if (instructorState === 'watching' && performance.now() - watchStartedAt > CATCH_GRACE_MS) {
        sniffing = true;
        catchPlayer();
        return;
      }
      sniffing = true;
      root.classList.add('is-sniffing');
      root.classList.remove('is-caught');
      setPose(holdPose(round));
      if (round >= 3) ctx.audio.startPurrLoop(true);
      else ctx.audio.startPurrLoop(false);
      if (!hintGone) {
        hintGone = true;
        hint.classList.add('is-gone');
      }
      spawnFx();
      window.clearInterval(fxTimer);
      fxTimer = window.setInterval(() => {
        if (sniffing) spawnFx();
      }, 520);
      report();
    };

    const endSniff = (): void => {
      holding = false;
      if (!sniffing || done) {
        report();
        return;
      }
      stopSniffVisual();
      if (!catchLock) setPose('peek');
      report();
    };

    const tick = (ts: number): void => {
      if (!alive) return;
      const dt = lastTick ? Math.min(0.05, (ts - lastTick) / 1000) : 0;
      lastTick = ts;
      if (sniffing && !done) {
        roundProgress = clamp01(roundProgress + (dt * 1000) / ROUND_HOLD_MS);
        barEl.style.width = `${(roundProgress * 100).toFixed(1)}%`;
        if (instructorState === 'watching' && ts - watchStartedAt > CATCH_GRACE_MS) {
          catchPlayer();
        } else if (roundProgress >= 1) {
          advanceRound();
        } else {
          report();
        }
      }
      raf = requestAnimationFrame(tick);
    };

    const onPointerDown = (ev: PointerEvent): void => {
      ev.preventDefault();
      ctx.audio.unlock();
      holding = true;
      try {
        zone.setPointerCapture(ev.pointerId);
      } catch {
        /* ignore */
      }
      beginSniff();
    };
    const onPointerUp = (ev: PointerEvent): void => {
      ev.preventDefault();
      if (!holding && !sniffing) return;
      endSniff();
    };
    const onContext = (ev: Event): void => {
      ev.preventDefault();
    };

    zone.addEventListener('pointerdown', onPointerDown);
    zone.addEventListener('pointerup', onPointerUp);
    zone.addEventListener('pointercancel', onPointerUp);
    zone.addEventListener('lostpointercapture', onPointerUp);
    zone.addEventListener('contextmenu', onContext);
    nextBtn.addEventListener('click', () => {
      ctx.audio.click();
      ctx.onNext();
    });

    renderStars();
    setPose('peek');
    setInstructor('away');
    scheduleCycle();
    raf = requestAnimationFrame(tick);
    report();

    return () => {
      alive = false;
      holding = false;
      sniffing = false;
      cancelAnimationFrame(raf);
      window.clearTimeout(cycleTimer);
      window.clearInterval(fxTimer);
      window.clearTimeout(toastTimer);
      for (const id of timers) window.clearTimeout(id);
      timers.clear();
      ctx.audio.stopPurrLoop();
      zone.removeEventListener('pointerdown', onPointerDown);
      zone.removeEventListener('pointerup', onPointerUp);
      zone.removeEventListener('pointercancel', onPointerUp);
      zone.removeEventListener('lostpointercapture', onPointerUp);
      zone.removeEventListener('contextmenu', onContext);
      unmountMute();
      root.remove();
      style.remove();
    };
  },
};

export default room3Sneak;
