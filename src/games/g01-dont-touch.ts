/**
 * 第 1 关《忍住别点》—— 成品级标杆实现。
 *
 * 玩法：双手离开屏幕撑满 10 秒。猫会越凑越近、按钮越长越大，并在 30% / 60% / 80% 进度
 * （10 秒时即第 3 / 6 / 8 秒）依次弹出三个逼真的「假系统」陷阱按钮。
 * 点中猫头 / 「摸一下小猫」按钮 / 任一陷阱 → 立刻破功；
 * 真撑完 → 先弹「恭喜忍住！」，0.3 秒后由 runner 红章重击反转为「精神吸猫（铁血版）」。
 *
 * 中央主角是玩家在挂号单选中的真实蜡笔小猫 PNG（ctx.catImageUrl，加载失败回退手绘 SVG）。
 * 结构刻意分层：外层按钮 / 外层猫容器坐标始终静止（便于 Playwright 一次点中），
 * 放大、抖动、呼吸、果冻形变全部发生在内部子元素上。
 *
 * 全部节奏按进度比例 p 计算，因此二周目加速（时长缩短）时节奏自动同比缩放。
 * mount 返回的 cleanup 会清理：RAF、全部 setTimeout、事件监听与根节点。
 */
import {
  createBubbleEl,
  createCat,
  createCatPawSvg,
  HEART_PATH,
  type CatExpression,
  type CatHandle,
} from '../engine/catArt';
import { getCatBreedInfo, type MicrogameContext, type MicrogameDefinition } from '../engine/types';

type HitKind = 'cat' | 'button' | 'skip' | 'alert' | 'confirm';

const BUBBLES: Array<{ p: number; text: string; purr?: boolean }> = [
  { p: 0.04, text: '就摸一下嘛…' },
  { p: 0.16, text: '我刚洗完澡香香的…' },
  { p: 0.28, text: '摸耳朵不算破功哦' },
  { p: 0.41, text: '你看我的小肚肚…' },
  { p: 0.53, text: '没人会知道的～', purr: true },
  { p: 0.66, text: '喵？（歪头）' },
  { p: 0.78, text: '还剩好久呀…点一下嘛' , purr: true },
  { p: 0.9, text: '摸一下就好，真的！', purr: true },
];

const TRAPS: Array<{ p: number; kind: Extract<HitKind, 'skip' | 'alert' | 'confirm'> }> = [
  { p: 0.3, kind: 'skip' },
  { p: 0.6, kind: 'alert' },
  { p: 0.8, kind: 'confirm' },
];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function mount(ctx: MicrogameContext): () => void {
  const { audio, juice, container } = ctx;
  const total = Math.max(1, ctx.getRemainingMs());
  const totalSec = Math.round(total / 100) / 10;

  const root = document.createElement('div');
  root.className = 'g01';
  root.dataset.testid = 'g01-root';
  root.innerHTML = `
    <div class="g01-bg"><div class="g01-spot"></div>
      <div class="g01-notice">医嘱<br/><b>严禁吸猫</b></div>
      <div class="g01-hands" aria-hidden="true">✋ 双手离开屏幕</div>
    </div>
    <div class="g01-cat" data-hit="cat" data-testid="g01-cat">
      <div class="g01-cat-body"><div class="g01-cat-glow"></div></div>
    </div>
    <div class="g01-bubbles" aria-live="polite"></div>
    <div class="g01-touch-wrap"><button type="button" class="g01-touch" data-hit="button" data-testid="g01-touch-btn"><span class="g01-touch-face"><span class="g01-touch-paw"></span><span>摸一下小猫</span></span></button></div>
    <div class="g01-traps"></div>
    <div class="g01-banner hidden" data-testid="g01-banner">恭喜忍住！</div>
    <div class="g01-floats"></div>`;
  container.append(root);

  const catWrap = root.querySelector('.g01-cat') as HTMLElement;
  const catBody = root.querySelector('.g01-cat-body') as HTMLElement;
  const bubbleLayer = root.querySelector('.g01-bubbles') as HTMLElement;
  const touchFace = root.querySelector('.g01-touch-face') as HTMLElement;
  const trapLayer = root.querySelector('.g01-traps') as HTMLElement;
  const banner = root.querySelector('.g01-banner') as HTMLElement;
  const floats = root.querySelector('.g01-floats') as HTMLElement;
  (root.querySelector('.g01-touch-paw') as HTMLElement).append(createCatPawSvg({ size: 26 }));

  // ---------- 主角：真实蜡笔猫 PNG（失败回退 SVG） ----------
  const breedInfo = getCatBreedInfo(ctx.catBreed);
  const imgUrl = ctx.catImageUrl || breedInfo.image;
  let svgCat: CatHandle | null = null;
  const catImg = document.createElement('img');
  catImg.className = 'g01-cat-img';
  catImg.alt = `${breedInfo.name}（${breedInfo.tag}）`;
  catImg.draggable = false;
  catImg.dataset.testid = 'g01-cat-img';
  catImg.addEventListener(
    'error',
    () => {
      svgCat = createCat({ variant: 'cow', expression: 'innocent', body: false, blush: 0.35, width: 280 });
      svgCat.el.classList.add('g01-cat-svg');
      catImg.replaceWith(svgCat.el);
    },
    { once: true },
  );
  catImg.src = imgUrl;
  catBody.append(catImg);
  /** 形变作用目标：PNG 或回退的 SVG */
  const squashTarget = (): HTMLElement => (svgCat ? (svgCat.el as unknown as HTMLElement) : catImg);
  const cat = {
    setExpression(ex: CatExpression) {
      if (catBody.dataset.ex !== ex) catBody.dataset.ex = ex;
      svgCat?.setExpression(ex);
    },
    setBlush(v: number) {
      catBody.style.setProperty('--blush', v.toFixed(3));
      svgCat?.setBlush(v);
    },
  };
  cat.setExpression('innocent');
  cat.setBlush(0.3);

  /** 果冻形变（Q 弹）：只动内层图片，外层坐标不变 */
  const jelly = (strong = false) => {
    const k = strong ? 1 : 0.45;
    squashTarget().animate?.(
      [
        { transform: 'scale(1,1)' },
        { transform: `scale(${1 + 0.2 * k},${1 - 0.2 * k})`, offset: 0.18 },
        { transform: `scale(${1 - 0.14 * k},${1 + 0.16 * k})`, offset: 0.4 },
        { transform: `scale(${1 + 0.07 * k},${1 - 0.07 * k})`, offset: 0.62 },
        { transform: `scale(${1 - 0.03 * k},${1 + 0.03 * k})`, offset: 0.8 },
        { transform: 'scale(1,1)' },
      ],
      { duration: strong ? 620 : 360, easing: 'ease-out' },
    );
  };

  // ---------- 关内状态上报（供自动化验收） ----------
  let broken = false;
  let breakKind: HitKind | null = null;
  let activeTrap: string | null = null;
  let lastReport = '';
  const report = (p: number) => {
    const progress = Math.round(clamp01(p) * 1000) / 1000;
    const key = `${progress}|${broken}|${nextTrap}|${activeTrap}`;
    if (key === lastReport) return;
    lastReport = key;
    ctx.setLevelState?.({ progress, broken, trapCount: nextTrap, activeTrap, breakKind });
  };

  const timers = new Set<number>();
  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
  };

  let raf = 0;
  let ended = false; // 已破功或已通关，停止时间线
  let nextBubble = 0;
  let nextTrap = 0;
  let smugUntil = 0;
  const trapEls: Partial<Record<HitKind, HTMLElement>> = {};

  ctx.setHint('双手离开屏幕！');

  // ---------- 陷阱 ----------
  const spawnTrap = (kind: (typeof TRAPS)[number]['kind']) => {
    const el = document.createElement('div');
    el.dataset.hit = kind;
    if (kind === 'skip') {
      el.className = 'g01-trap g01-skip';
      el.innerHTML = `<button type="button" data-hit="skip" data-testid="g01-trap-skip">跳过本关 <b>×</b></button>`;
    } else if (kind === 'alert') {
      el.className = 'g01-trap g01-alert';
      el.innerHTML = `
        <div class="ga-box" role="alertdialog" aria-label="紧急通知">
          <div class="ga-icon">!</div>
          <div class="ga-title">紧急通知</div>
          <div class="ga-body">检测到猫叫声过大，可能影响邻居休息。是否立即关闭猫叫声？</div>
          <div class="ga-actions">
            <button type="button" data-hit="alert">稍后提醒</button>
            <button type="button" class="primary" data-hit="alert" data-testid="g01-trap-alert">关闭猫叫声</button>
          </div>
        </div>`;
      later(() => {
        if (ended) return;
        el.classList.add('leaving');
        if (activeTrap === 'alert') activeTrap = null;
        later(() => el.remove(), 260);
      }, 2600);
    } else {
      el.className = 'g01-trap g01-confirm';
      el.innerHTML = `<button type="button" data-hit="confirm" data-testid="g01-trap-confirm"><i>✔</i><span><b>我已彻底戒断（确认）</b><small>点击领取《戒断合格证》</small></span></button>`;
    }
    trapLayer.append(el);
    trapEls[kind] = el;
    activeTrap = kind;
    audio.pop();
    juice.squashPop(el.firstElementChild ?? el, { sx: 1.1, sy: 0.9, ms: 320 });
    smugUntil = performance.now() + 1000;
    if (kind === 'skip') ctx.setHint('看到按钮也别点');
    if (kind === 'alert') ctx.setHint('系统通知？也是猫放的');
    if (kind === 'confirm') ctx.setHint('还有 2 秒，千万别动');
  };

  // ---------- 气泡 ----------
  const spawnBubble = (text: string, purr: boolean, idx: number) => {
    const b = createBubbleEl(text, { tail: 'bottom', tilt: idx % 2 ? 2.5 : -2.5 });
    b.classList.add(idx % 2 ? 'at-right' : 'at-left');
    bubbleLayer.append(b);
    audio.meow();
    if (purr) later(() => !ended && audio.purr(), 380);
    jelly(false);
    later(() => b.classList.add('out'), 1500);
    later(() => b.remove(), 1850);
  };

  // ---------- 破功 / 通关 ----------
  const stopTimeline = () => {
    ended = true;
    root.classList.add('g01-ended');
  };

  const floatText = (text: string, x: number, y: number) => {
    const f = document.createElement('div');
    f.className = 'g01-float';
    f.textContent = text;
    f.style.left = `${x}px`;
    f.style.top = `${y}px`;
    floats.append(f);
    later(() => f.remove(), 1200);
  };

  /** 破功彩蛋：粉色爱心升腾 + 「眯眼享受」小贴片 */
  const spawnBlissFx = () => {
    for (let i = 0; i < 7; i++) {
      const hEl = document.createElement('span');
      hEl.className = 'g01-heart';
      hEl.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="#ff7aa2" stroke="#2a2320" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
      hEl.style.setProperty('--hx', `${(Math.random() * 2 - 1) * 120}px`);
      hEl.style.setProperty('--hs', `${(0.7 + Math.random() * 0.8).toFixed(2)}`);
      hEl.style.setProperty('--hr', `${(Math.random() * 2 - 1) * 24}deg`);
      hEl.style.animationDelay = `${i * 70}ms`;
      catWrap.append(hEl);
      later(() => hEl.remove(), 1700);
    }
    const st = document.createElement('div');
    st.className = 'g01-sticker';
    st.dataset.testid = 'g01-sticker';
    st.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="29" fill="#fff6f8" stroke="#2a2320" stroke-width="3"/>
        <path d="M14 29 Q21 20 28 29" fill="none" stroke="#2a2320" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M36 29 Q43 20 50 29" fill="none" stroke="#2a2320" stroke-width="3.6" stroke-linecap="round"/>
        <ellipse cx="14" cy="38" rx="6" ry="3.4" fill="#ff9db3" opacity=".8"/>
        <ellipse cx="50" cy="38" rx="6" ry="3.4" fill="#ff9db3" opacity=".8"/>
        <path d="M26 40 Q32 48 38 40" fill="none" stroke="#2a2320" stroke-width="3" stroke-linecap="round"/>
      </svg><b>享受~</b>`;
    catBody.append(st);
    juice.squashPop(st, { sx: 1.3, sy: 0.75, ms: 420 });
  };

  const onBreak = (kind: HitKind, clientX: number, clientY: number) => {
    if (ended) return;
    stopTimeline();
    const rem = ctx.getRemainingMs();
    const sec = Math.max(0, (total - rem) / 1000);
    const secTxt = sec.toFixed(1);

    ctx.addBreakCount(1);
    audio.failSlide();
    later(() => audio.meow(), 160);
    later(() => audio.purr(), 420);
    juice.addTrauma(0.75);
    juice.hitStop(90);
    juice.flash('#FFB4C2', 0.4);
    juice.emitAtClient(clientX, clientY, 'heart', 14);
    juice.emitAtClient(clientX, clientY, 'paw', 8);
    juice.emitAtEl(catWrap, 'heart', 12);
    juice.emitAtEl(catWrap, 'spark', 8);
    cat.setExpression('bliss');
    cat.setBlush(1);
    catWrap.classList.add('bliss');
    jelly(true);
    spawnBlissFx();
    broken = true;
    breakKind = kind;
    activeTrap = null;
    report(clamp01(1 - ctx.getRemainingMs() / total));
    const rect = container.getBoundingClientRect();
    const k = container.offsetWidth ? rect.width / container.offsetWidth : 1;
    floatText('破功 +1', (clientX - rect.left) / k, (clientY - rect.top) / k - 20);
    ctx.setHint('…………手呢？');

    let punchline = '';
    let tag = '';
    let stampText = '当场破功';
    switch (kind) {
      case 'cat':
        punchline = '摸猫头不算破功？这条是医生现编的。';
        tag = `第 ${secTxt} 秒 · 摸了猫头`;
        break;
      case 'button':
        punchline = '按钮上写着「摸一下小猫」，你还真敢点啊。';
        tag = `第 ${secTxt} 秒 · 点了「摸一下小猫」`;
        break;
      case 'skip':
        punchline = '「跳过本关」是猫放的假按钮，你的手比脑子诚实。';
        tag = '中计：假「跳过本关」';
        stampText = '中计破功';
        break;
      case 'alert':
        punchline = '猫叫声不用关，该关的是你的手。居然信了假系统通知。';
        tag = '中计：假「关闭猫叫声」';
        stampText = '中计破功';
        break;
      case 'confirm':
        punchline = '「我已彻底戒断」？本院查无此证，倒是查到了你的指纹。';
        tag = '中计：假「我已彻底戒断」';
        stampText = '中计破功';
        break;
    }
    if (sec < 1.5) {
      stampText = '一秒破功';
      punchline = `才 ${secTxt} 秒就破功，你是来戒猫的还是来取猫的？`;
    }
    later(
      () =>
        ctx.finish({
          resisted: false,
          touches: 1,
          punchline,
          stampText,
          detailTag: tag,
        }),
      700,
    );
  };

  const onWin = () => {
    if (ended) return;
    stopTimeline();
    banner.classList.remove('hidden');
    banner.classList.add('pop');
    audio.winChime();
    juice.emitAtEl(banner, 'confetti', 22);
    cat.setExpression('smug');
    cat.setBlush(1);
    report(1);
    ctx.setHint('');
    later(
      () =>
        ctx.finish({
          resisted: true,
          touches: 0,
          punchline: `系统检测到你盯着猫头看了整整 ${totalSec} 秒 → 判定为【精神吸猫】！`,
          stampText: '精神吸猫',
          detailTag: '精神吸猫（铁血版）',
        }),
      300,
    );
  };

  // ---------- 输入 ----------
  const hitHandled = new WeakSet<Event>();
  const handleHit = (e: Event, cx: number, cy: number) => {
    if (hitHandled.has(e)) return;
    const t = e.target as Element | null;
    const hit = t?.closest?.('[data-hit]') as HTMLElement | null;
    if (!hit) return;
    hitHandled.add(e);
    onBreak(hit.dataset.hit as HitKind, cx, cy);
  };
  const onPointerDown = (e: PointerEvent) => handleHit(e, e.clientX, e.clientY);
  const onClick = (e: MouseEvent) => {
    // 键盘 / 合成点击兜底（pointerdown 已处理时 ended 为 true 会直接返回）
    const r = (e.target as Element).getBoundingClientRect();
    handleHit(e, e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2);
  };
  root.addEventListener('pointerdown', onPointerDown);
  root.addEventListener('click', onClick);

  // ---------- 主循环 ----------
  const SCALE0 = 0.62;
  const SCALE1 = 1.5;
  const tick = (ts: number) => {
    raf = requestAnimationFrame(tick);
    if (ended || juice.isFrozen()) return;
    const rem = ctx.getRemainingMs();
    const p = clamp01(1 - rem / total);

    // 时间线事件
    while (nextBubble < BUBBLES.length && p >= BUBBLES[nextBubble].p) {
      const b = BUBBLES[nextBubble];
      spawnBubble(b.text, !!b.purr, nextBubble);
      nextBubble++;
    }
    while (nextTrap < TRAPS.length && p >= TRAPS[nextTrap].p) {
      spawnTrap(TRAPS[nextTrap].kind);
      nextTrap++;
    }

    // 猫：慢慢放大凑近 + 呼吸 + 小幅摇摆
    const eased = Math.pow(p, 1.35);
    const s = lerp(SCALE0, SCALE1, eased);
    const breathe = Math.sin(ts / 260);
    const wob = Math.sin(ts / 420) * (0.8 + p * 1.6);
    catBody.style.transform = `rotate(${wob.toFixed(2)}deg) scale(${(s * (1 + breathe * 0.012)).toFixed(4)}, ${(s * (1 - breathe * 0.012)).toFixed(4)})`;
    cat.setBlush(0.3 + 0.7 * p);

    // 表情
    let ex: CatExpression;
    if (ts < smugUntil) ex = 'smug';
    else if (p < 0.2) ex = 'innocent';
    else if (p < 0.45) ex = 'begging';
    else if (p < 0.6) ex = 'innocent';
    else ex = 'begging';
    cat.setExpression(ex);

    // 按钮：越来越大、越来越抖、光晕越来越诱惑
    const bs = lerp(1, 1.75, Math.pow(p, 1.2));
    touchFace.style.setProperty('--bs', bs.toFixed(3));
    touchFace.style.setProperty('--amp', `${(p * 2.6).toFixed(2)}px`);
    touchFace.style.setProperty('--glow', p.toFixed(3));
    report(p);

    // 倒计时归零 → 通关
    if (rem <= 0) onWin();
  };
  raf = requestAnimationFrame(tick);
  report(0);

  return () => {
    cancelAnimationFrame(raf);
    raf = 0;
    timers.forEach((t) => window.clearTimeout(t));
    timers.clear();
    root.removeEventListener('pointerdown', onPointerDown);
    root.removeEventListener('click', onClick);
    root.remove();
  };
}

export const game: MicrogameDefinition = {
  id: 'g01-dont-touch',
  order: 1,
  title: '忍住别点',
  commandVerb: '忍住别点！',
  subtitle: '双手离开屏幕，撑过 10 秒',
  durationSec: 10,
  mount,
};

export default game;
