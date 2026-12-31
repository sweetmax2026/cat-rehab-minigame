/**
 * 第 3 关《趁教官转头偷吸》
 * 教官背身时长按吸猫，回头前松手。节奏按 speedMultiplier 缩放；cleanup 清掉全部监听 / RAF / 定时器。
 */
import type { MicrogameContext, MicrogameDefinition } from '../engine/types';

type InstructorState = 'away' | 'warning' | 'watching';

const SNIFF_LINES = ['吸——', '真香', '呼噜呼噜'] as const;

const STYLE = `
.g03-root{position:absolute;inset:0;display:flex;flex-direction:column;background:linear-gradient(180deg,#F6EFE0,#EFE5CF);color:#3A2E28;font-family:'PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}
.g03-window{flex:0 0 36%;min-height:168px;position:relative;margin:8px 10px 0;border:8px solid #2f5a3a;border-radius:8px;background:linear-gradient(180deg,#cfe3c8,#9fbf9a);box-shadow:inset 0 0 0 3px #1E3A5F,0 4px 0 rgba(58,46,40,.2);overflow:hidden}
.g03-mullion{position:absolute;background:#2f5a3a;z-index:3;pointer-events:none}
.g03-mullion-v1{left:44%;top:0;bottom:0;width:6px;margin-left:-3px}
.g03-mullion-v2{left:72%;top:0;bottom:0;width:6px;margin-left:-3px}
.g03-mullion-h{top:46%;left:0;right:0;height:6px;margin-top:-3px}
.g03-lamp{position:absolute;top:8px;right:10px;z-index:5;display:flex;align-items:center;gap:6px;background:#fffbf0;border:2px solid #3A2E28;border-radius:999px;padding:3px 8px;font:800 11px/1.2 sans-serif}
.g03-lamp i{width:10px;height:10px;border-radius:50%;display:block;border:1px solid #3A2E28}
.g03-lamp.is-safe i{background:#2e7d5b;box-shadow:0 0 8px #5dce8a}
.g03-lamp.is-warn i{background:#e0a020;box-shadow:0 0 8px #f2c14b}
.g03-lamp.is-watch i{background:#C93B2B;box-shadow:0 0 8px #ff6a58}
.g03-lamp.is-safe{color:#2e7d5b}
.g03-lamp.is-warn,.g03-lamp.is-watch{color:#C93B2B}
.g03-guard{position:absolute;left:24%;bottom:2px;width:158px;height:158px;margin-left:-79px;z-index:2;transform-origin:50% 90%;transition:transform .18s}
.g03-guard.is-away{transform:rotate(-4deg)}
.g03-guard.is-warning{animation:g03twist .18s linear infinite}
.g03-guard.is-watching{transform:none}
.g03-bang{position:absolute;top:6px;left:24%;margin-left:-22px;z-index:6;font:900 64px/1 sans-serif;color:#C93B2B;text-shadow:3px 3px 0 #fff,0 0 0 #3A2E28;display:none}
.g03-bang.is-on{display:block;animation:g03bang .28s cubic-bezier(.3,1.6,.5,1)}
.g03-glare{position:absolute;inset:0;background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.55) 50%,transparent 60%);opacity:0;pointer-events:none;z-index:4}
.g03-window.is-watching .g03-glare{opacity:1;animation:g03glare .7s ease}
.g03-progress-wrap{flex:0 0 54px;padding:8px 14px 4px}
.g03-progress-lab{display:flex;justify-content:space-between;font:800 12px/1 'Songti SC',serif;color:#1E3A5F;margin-bottom:4px}
.g03-progress-track{height:18px;border:2px solid #3A2E28;border-radius:10px;background:#fffbf0;overflow:hidden;box-shadow:inset 0 2px 0 rgba(58,46,40,.08)}
.g03-progress-fill{height:100%;width:0;background:linear-gradient(90deg,#e07a62,#C93B2B);transition:width .08s linear}
.g03-desk{flex:1 1 auto;min-height:0;margin:4px 10px 10px;position:relative;border:3px solid #3A2E28;border-radius:10px;background:linear-gradient(180deg,#e8d3a4,#d2b57a);box-shadow:inset 0 8px 0 rgba(255,255,255,.18),0 5px 0 #8d7a57;overflow:hidden}
.g03-book{position:absolute;left:50%;top:18%;width:168px;margin-left:-84px;background:#fffbf0;border:3px solid #1E3A5F;border-radius:4px 10px 10px 4px;padding:12px 10px 14px;box-shadow:4px 5px 0 rgba(30,58,95,.18);transform:rotate(-3deg);z-index:2}
.g03-book b{display:block;font:800 15px/1.3 'Songti SC',serif;color:#1E3A5F;text-align:center;border-bottom:2px dashed #C93B2B;padding-bottom:6px;margin-bottom:6px}
.g03-book p{margin:0;font:600 12px/1.45 'Kaiti SC',serif;color:#3A2E28}
.g03-book.is-upside{transform:rotate(177deg)}
.g03-peek{position:absolute;right:18px;bottom:10px;width:72px;height:54px;overflow:hidden;z-index:1}
.g03-peek img{width:78px;height:78px;object-fit:contain;display:block}
.g03-sniff-cat{position:absolute;left:50%;bottom:8px;width:132px;height:132px;margin-left:-66px;z-index:4;display:none;pointer-events:none}
.g03-sniff-cat img{width:100%;height:100%;object-fit:contain;display:block}
.g03-desk.is-sniff .g03-book{opacity:.18}
.g03-desk.is-sniff .g03-peek{opacity:0}
.g03-desk.is-sniff .g03-sniff-cat{display:block;animation:g03bounce .28s ease-in-out infinite}
.g03-float{position:absolute;z-index:7;font:800 14px/1 'Kaiti SC',serif;color:#C93B2B;pointer-events:none;animation:g03float .9s ease-out forwards}
.g03-catch{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);z-index:8;background:#fffbf0;border:3px solid #C93B2B;color:#C93B2B;font:800 14px/1.3 'Kaiti SC',serif;padding:8px 10px;border-radius:8px;display:none;max-width:86%;text-align:center}
.g03-catch.is-on{display:block}
@keyframes g03twist{0%{transform:rotate(-10deg)}50%{transform:rotate(12deg)}100%{transform:rotate(-10deg)}}
@keyframes g03bang{0%{transform:scale(.4)}100%{transform:scale(1)}}
@keyframes g03glare{0%{transform:translateX(-40%)}100%{transform:translateX(40%)}}
@keyframes g03bounce{0%,100%{transform:scale(1.08,.94) rotate(-3deg)}50%{transform:scale(.96,1.1) rotate(3deg)}}
@keyframes g03float{0%{opacity:1;transform:translateY(0)}100%{opacity:0;transform:translateY(-28px)}}
`;

function instructorSvg(state: InstructorState): string {
  const ink = '#3A2E28';
  const olive = '#3d6b4a';
  const cap = '#2f5a3a';
  const skin = '#f0d2b0';
  const away = `
    <text x="118" y="26" font-size="20" font-weight="800" fill="#1E3A5F">♪</text>
    <text x="136" y="42" font-size="14" font-weight="800" fill="#C93B2B">♫</text>
    <ellipse cx="70" cy="40" rx="34" ry="14" fill="${cap}" stroke="${ink}" stroke-width="3"/>
    <path d="M38 42 Q70 6 102 42" fill="#4a7a55" stroke="${ink}" stroke-width="3"/>
    <rect x="36" y="38" width="68" height="11" rx="3" fill="${cap}" stroke="${ink}" stroke-width="2.6"/>
    <ellipse cx="70" cy="64" rx="27" ry="28" fill="${skin}" stroke="${ink}" stroke-width="3"/>
    <ellipse cx="43" cy="66" rx="6" ry="8" fill="${skin}" stroke="${ink}" stroke-width="2.2"/>
    <ellipse cx="97" cy="66" rx="6" ry="8" fill="${skin}" stroke="${ink}" stroke-width="2.2"/>
    <path d="M58 88 Q70 96 82 88" fill="none" stroke="${ink}" stroke-width="2"/>
    <path d="M34 112 Q70 96 108 112 L116 172 L26 172 Z" fill="${olive}" stroke="${ink}" stroke-width="3"/>
    <path d="M52 112 L70 128 L88 112" fill="#2a4a34" stroke="${ink}" stroke-width="2.4"/>
    <rect x="96" y="114" width="24" height="18" rx="2" fill="#C93B2B" stroke="${ink}" stroke-width="2.2"/>
    <text x="108" y="127" text-anchor="middle" font-size="8" font-weight="800" fill="#fff">纠</text>
    <path d="M108 128 Q132 136 136 154" fill="none" stroke="${ink}" stroke-width="9" stroke-linecap="round"/>
    <rect x="122" y="136" width="30" height="34" rx="3" fill="#f7f4ea" stroke="${ink}" stroke-width="2.6"/>
    <rect x="122" y="136" width="30" height="6" fill="#C93B2B"/>
    <path d="M152 144 h7 a7 7 0 0 1 0 16 h-7" fill="none" stroke="${ink}" stroke-width="2.6"/>
    <text x="137" y="154" text-anchor="middle" font-size="7.5" font-weight="800" fill="#C93B2B">戒猫</text>
    <text x="137" y="164" text-anchor="middle" font-size="7.5" font-weight="800" fill="#C93B2B">标兵</text>
    <path d="M128 130 q4 -9 0 -16" fill="none" stroke="#7d929a" stroke-width="2.2"/>
    <path d="M137 128 q5 -10 0 -18" fill="none" stroke="#7d929a" stroke-width="2.2"/>
    <path d="M146 131 q3 -8 0 -14" fill="none" stroke="#7d929a" stroke-width="2.2"/>`;
  const warning = `
    <g stroke="#C93B2B" stroke-width="3.2" stroke-linecap="round">
      <path d="M78 4 v14"/><path d="M58 10 l8 10"/><path d="M98 10 l-8 10"/>
      <path d="M46 24 l12 6"/><path d="M110 24 l-12 6"/>
    </g>
    <text x="78" y="48" text-anchor="middle" font-size="34" font-weight="900" fill="#C93B2B" stroke="#fff" stroke-width="1.2">！</text>
    <path d="M46 70 Q58 48 86 52 Q108 56 112 78 Q114 98 96 108 Q78 116 60 108 Q42 98 46 70 Z" fill="${skin}" stroke="${ink}" stroke-width="3"/>
    <path d="M50 62 Q78 28 112 58 L106 70 L56 68 Z" fill="${cap}" stroke="${ink}" stroke-width="3"/>
    <rect x="48" y="58" width="62" height="10" rx="3" fill="#244a30" stroke="${ink}" stroke-width="2.4"/>
    <circle cx="86" cy="50" r="6" fill="#C93B2B" stroke="${ink}" stroke-width="2"/>
    <ellipse cx="92" cy="80" rx="7" ry="8" fill="#fff" stroke="${ink}" stroke-width="2.2"/>
    <circle cx="94" cy="81" r="3.2" fill="${ink}"/>
    <path d="M78 96 Q90 100 100 94" fill="none" stroke="${ink}" stroke-width="2.4"/>
    <path d="M40 124 Q78 108 118 126 L122 174 L34 174 Z" fill="${olive}" stroke="${ink}" stroke-width="3"/>
    <rect x="38" y="128" width="22" height="16" rx="2" fill="#C93B2B" stroke="${ink}" stroke-width="2.2"/>
    <path d="M108 132 Q128 140 124 158" fill="none" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>`;
  const watching = `
    <rect x="46" y="48" width="58" height="58" rx="10" fill="${skin}" stroke="${ink}" stroke-width="3"/>
    <path d="M40 52 Q75 10 110 52 L104 64 L46 64 Z" fill="${cap}" stroke="${ink}" stroke-width="3"/>
    <rect x="38" y="50" width="74" height="12" rx="3" fill="#244a30" stroke="${ink}" stroke-width="2.6"/>
    <circle cx="75" cy="40" r="7" fill="#C93B2B" stroke="${ink}" stroke-width="2.2"/>
    <circle cx="75" cy="40" r="2.4" fill="#f3e0b0"/>
    <rect x="48" y="70" width="54" height="18" rx="8" fill="#1a1a1a" stroke="${ink}" stroke-width="2.6"/>
    <path d="M54 74 l16 12" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M82 74 l14 11" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>
    <path d="M62 98 h26" stroke="${ink}" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M32 118 Q75 102 118 118 L124 174 L26 174 Z" fill="${olive}" stroke="${ink}" stroke-width="3"/>
    <path d="M48 128 Q75 148 102 128" fill="none" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M42 136 Q75 158 108 136" fill="none" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <rect x="108" y="118" width="16" height="28" rx="3" fill="#d9c27a" stroke="${ink}" stroke-width="2.4"/>
    <path d="M116 118 v-10" stroke="${ink}" stroke-width="3"/>
    <circle cx="116" cy="104" r="7" fill="#fff6c8" stroke="${ink}" stroke-width="2.2"/>
    <rect x="28" y="122" width="22" height="16" rx="2" fill="#C93B2B" stroke="${ink}" stroke-width="2.2"/>
    <text x="39" y="134" text-anchor="middle" font-size="8" font-weight="800" fill="#fff">纠</text>`;
  const face = state === 'away' ? away : state === 'warning' ? warning : watching;
  return `<svg viewBox="0 0 160 180" width="158" height="158" aria-hidden="true">${face}</svg>`;
}

function mount(ctx: MicrogameContext): () => void {
  const { audio, juice, container } = ctx;
  const totalMs = Math.max(1, ctx.getRemainingMs());
  const speed = Math.max(0.5, ctx.speedMultiplier || 1);
  const catUrl = ctx.catImageUrl ?? './cats/cat-white.png';
  const ms = (n: number) => n / speed;

  const style = document.createElement('style');
  style.textContent = STYLE;
  container.append(style);

  const root = document.createElement('div');
  root.className = 'g03-root';
  root.innerHTML = `
    <div class="g03-window" data-testid="g03-window">
      <div class="g03-mullion g03-mullion-v1"></div>
      <div class="g03-mullion g03-mullion-v2"></div>
      <div class="g03-mullion g03-mullion-h"></div>
      <div class="g03-glare"></div>
      <div class="g03-lamp is-safe" data-testid="g03-lamp"><i></i><span>教官已背身 · 安全</span></div>
      <div class="g03-bang" data-testid="g03-bang">！</div>
      <div class="g03-guard is-away" data-testid="g03-guard">${instructorSvg('away')}</div>
    </div>
    <div class="g03-progress-wrap">
      <div class="g03-progress-lab"><span>吸猫满足度</span><span data-testid="g03-progress">0%</span></div>
      <div class="g03-progress-track"><div class="g03-progress-fill"></div></div>
    </div>
    <div class="g03-desk" data-testid="g03-sniff-zone">
      <div class="g03-book"><b>科学戒猫守则</b><p>第一条：看见猫，先把书拿正。第二条：不许把脸埋进去。</p></div>
      <div class="g03-peek"><img alt="" draggable="false" src="${catUrl}"></div>
      <div class="g03-sniff-cat"><img alt="偷吸中的小猫" draggable="false" src="${catUrl}"></div>
      <div class="g03-catch" data-testid="g03-catch">书都拿倒了！还吸！</div>
    </div>`;
  container.append(root);

  const winEl = root.querySelector('.g03-window') as HTMLElement;
  const lamp = root.querySelector('.g03-lamp') as HTMLElement;
  const lampText = lamp.querySelector('span') as HTMLElement;
  const bang = root.querySelector('.g03-bang') as HTMLElement;
  const guard = root.querySelector('.g03-guard') as HTMLElement;
  const progressTxt = root.querySelector('[data-testid="g03-progress"]') as HTMLElement;
  const fill = root.querySelector('.g03-progress-fill') as HTMLElement;
  const desk = root.querySelector('.g03-desk') as HTMLElement;
  const book = root.querySelector('.g03-book') as HTMLElement;
  const catchEl = root.querySelector('.g03-catch') as HTMLElement;
  const sniffCat = root.querySelector('.g03-sniff-cat') as HTMLElement;

  const timers = new Set<number>();
  const later = (fn: () => void, t: number) => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      fn();
    }, t);
    timers.add(id);
  };

  let raf = 0;
  let ended = false;
  let instructorState: InstructorState = 'away';
  let progress = 0;
  let sniffing = false;
  let caughtCount = 0;
  let pointerId = -1;
  let cooldownUntil = 0;
  let watchingSince = 0;
  let lastTs = 0;
  let purrAcc = 0;
  let heartAcc = 0;
  let bubbleAcc = 0;
  let cycle = 0;
  let phaseLeft = 0;

  const report = () => {
    ctx.setLevelState?.({
      instructorState,
      sniffProgress: Math.round(progress),
      sniffing,
      caughtCount,
    });
  };

  const setProgressUi = () => {
    const n = Math.round(progress);
    progressTxt.textContent = `${n}%`;
    fill.style.width = `${Math.min(100, Math.max(0, progress))}%`;
  };

  const applyInstructor = (st: InstructorState) => {
    instructorState = st;
    guard.className = `g03-guard is-${st}`;
    guard.innerHTML = instructorSvg(st);
    winEl.classList.toggle('is-watching', st === 'watching');
    bang.classList.toggle('is-on', st === 'warning');
    lamp.classList.remove('is-safe', 'is-warn', 'is-watch');
    if (st === 'away') {
      lamp.classList.add('is-safe');
      lampText.textContent = '教官已背身 · 安全';
      ctx.setHint('教官背身了，快吸！');
    } else if (st === 'warning') {
      lamp.classList.add('is-warn');
      lampText.textContent = '要回头了！快松手！';
      ctx.setHint('要回头了！快松手！');
      audio.tickUrgent();
    } else {
      lamp.classList.add('is-watch');
      lampText.textContent = '教官盯梢中！假装看书！';
      ctx.setHint('教官盯梢中！假装看书！');
      watchingSince = performance.now();
    }
    report();
  };

  const scheduleNext = () => {
    if (ended) return;
    if (instructorState === 'away') {
      applyInstructor('warning');
      phaseLeft = ms(700);
    } else if (instructorState === 'warning') {
      applyInstructor('watching');
      phaseLeft = cycle === 0 ? ms(1400) : ms(1300);
    } else {
      cycle += 1;
      applyInstructor('away');
      const away = 1400 + Math.random() * 700;
      phaseLeft = ms(away);
    }
  };

  const stopSniff = () => {
    sniffing = false;
    pointerId = -1;
    desk.classList.remove('is-sniff');
    book.classList.remove('is-upside');
    report();
  };

  const spawnFloat = (text: string) => {
    const f = document.createElement('div');
    f.className = 'g03-float';
    f.textContent = text;
    f.style.left = `${28 + Math.random() * 58}%`;
    f.style.top = `${36 + Math.random() * 28}%`;
    desk.append(f);
    later(() => f.remove(), ms(900));
  };

  const winNow = () => {
    if (ended) return;
    ended = true;
    stopSniff();
    audio.winChime();
    juice.emitAtEl(sniffCat, 'heart', 18);
    juice.emitAtEl(desk, 'heart', 10);
    if (caughtCount === 0) {
      ctx.finish({
        resisted: true,
        touches: 0,
        stampText: '地下吸猫大师',
        punchline: '教官眼皮底下吸满一口，演技堪比影帝。',
        detailTag: '零失误偷吸 100%',
      });
    } else {
      ctx.finish({
        resisted: false,
        touches: 1,
        stampText: '顶风作案',
        punchline: '被瞪了一眼还敢接着吸，基地彻底管不住你了。',
        detailTag: '顶风偷吸成功',
      });
    }
  };

  const failCaughtTwice = () => {
    if (ended) return;
    ended = true;
    stopSniff();
    ctx.finish({
      resisted: false,
      touches: caughtCount,
      stampText: '人赃并获',
      punchline: '教官：你书拿倒了，而且满脸都是猫毛！',
      detailTag: '课桌偷吸被抓现行',
    });
  };

  const catchNow = () => {
    if (ended || !sniffing) return;
    stopSniff();
    caughtCount += 1;
    progress = Math.max(0, progress - 20);
    setProgressUi();
    cooldownUntil = performance.now() + ms(600);
    audio.failSlide();
    juice.addTrauma(0.75);
    ctx.addBreakCount(1);
    book.classList.add('is-upside');
    catchEl.classList.add('is-on');
    later(() => {
      catchEl.classList.remove('is-on');
      if (!sniffing) book.classList.remove('is-upside');
    }, ms(900));
    ctx.setHint('被抓现行！冷却中');
    report();
    if (caughtCount >= 2) failCaughtTwice();
  };

  const onPointerDown = (e: PointerEvent) => {
    if (ended) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (performance.now() < cooldownUntil) return;
    e.preventDefault();
    sniffing = true;
    pointerId = e.pointerId;
    try {
      desk.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    desk.classList.add('is-sniff');
    audio.purr();
    juice.squashPop(sniffCat, { sx: 1.12, sy: 0.9, ms: 280 });
    spawnFloat(SNIFF_LINES[0]);
    report();
  };

  const onPointerUp = (e: PointerEvent) => {
    if (!sniffing || (pointerId >= 0 && e.pointerId !== pointerId)) return;
    try {
      desk.releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    stopSniff();
  };

  const onContext = (e: Event) => {
    e.preventDefault();
  };

  desk.addEventListener('pointerdown', onPointerDown);
  desk.addEventListener('pointerup', onPointerUp);
  desk.addEventListener('pointercancel', onPointerUp);
  desk.addEventListener('contextmenu', onContext);
  root.addEventListener('contextmenu', onContext);

  const tick = (ts: number) => {
    raf = requestAnimationFrame(tick);
    if (ended) return;
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    const rem = ctx.getRemainingMs();

    phaseLeft -= dt * 1000;
    if (phaseLeft <= 0) scheduleNext();

    if (sniffing) {
      progress = Math.min(100, progress + 34 * dt);
      setProgressUi();
      purrAcc += dt;
      heartAcc += dt;
      bubbleAcc += dt;
      if (purrAcc >= 0.85 / speed) {
        purrAcc = 0;
        audio.purr();
      }
      if (heartAcc >= 0.16 / speed) {
        heartAcc = 0;
        juice.emitAtEl(sniffCat, 'heart', 3);
      }
      if (bubbleAcc >= 0.55 / speed) {
        bubbleAcc = 0;
        spawnFloat(SNIFF_LINES[(Math.random() * SNIFF_LINES.length) | 0]);
      }
      if (instructorState === 'watching' && performance.now() - watchingSince > 160) {
        catchNow();
      }
      if (progress >= 100) {
        winNow();
        return;
      }
    }

    if (rem <= 0 && progress < 100) {
      ended = true;
      stopSniff();
      ctx.addBreakCount(1);
      ctx.finish({
        resisted: false,
        touches: Math.max(1, caughtCount),
        stampText: '瘾发未遂',
        punchline: '光顾着提防教官，一口正经猫都没吸上。',
        detailTag: '偷吸未遂',
      });
      return;
    }

    report();
  };

  applyInstructor('away');
  phaseLeft = ms(1600);
  setProgressUi();
  ctx.setHint('教官背身了，快吸！');
  report();
  raf = requestAnimationFrame(tick);

  return () => {
    ended = true;
    cancelAnimationFrame(raf);
    raf = 0;
    timers.forEach((t) => window.clearTimeout(t));
    timers.clear();
    desk.removeEventListener('pointerdown', onPointerDown);
    desk.removeEventListener('pointerup', onPointerUp);
    desk.removeEventListener('pointercancel', onPointerUp);
    desk.removeEventListener('contextmenu', onContext);
    root.removeEventListener('contextmenu', onContext);
    root.remove();
    style.remove();
  };
}

export const game: MicrogameDefinition = {
  id: 'g03-slot',
  order: 3,
  title: '趁教官转头偷吸',
  commandVerb: '趁机偷吸！',
  subtitle: '教官背身长按猛吸，回头前快松手！',
  durationSec: 13,
  mount,
};

export default game;
