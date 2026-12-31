/**
 * 第 4 关《相册紧急删猫》
 * 左滑删猫图、右滑留正经文件。第 3 张猫图删掉后云同步会把玩家选中的猫塞回队列。
 */
import { CAT_BREEDS, getCatBreedInfo, type CatBreedInfo, type MicrogameContext, type MicrogameDefinition } from '../engine/types';

type CardType = 'cat' | 'doc';

interface AlbumCard {
  id: string;
  type: CardType;
  filename: string;
  cats: CatBreedInfo[];
  docKind?: 'rules' | 'checkup';
}

const SWIPE_PX = 68;
const FLICK_VX = 0.55;
const CSS = `
.g04-root{position:absolute;inset:0;display:flex;flex-direction:column;padding:6px 10px 10px;background:
  radial-gradient(ellipse at 50% 0%,#efe4c8,transparent 55%),
  linear-gradient(180deg,#f3ead4,#e7d7b4);font-family:var(--font-ui,'PingFang SC',sans-serif);color:#23201d;overflow:hidden}
.g04-status{flex:none;background:linear-gradient(180deg,#d44534,#b52d22);color:#fff8ee;border:2px solid #7a1c14;
  border-radius:8px;padding:7px 10px;font:800 13px/1.25 var(--font-serif,'Songti SC',serif);letter-spacing:.04em;
  box-shadow:0 3px 0 #7a1c14,inset 0 1px 0 rgba(255,255,255,.25);text-align:center}
.g04-status b{font-variant-numeric:tabular-nums}
.g04-toast{position:absolute;left:12px;right:12px;top:44px;z-index:8;background:#fff8e8;border:2px solid #1e3a5f;
  border-radius:8px;padding:8px 10px;font:700 12px/1.35 var(--font-ui);color:#1e3a5f;box-shadow:0 6px 16px rgba(0,0,0,.18);
  transform:translateY(-120%);opacity:0;transition:transform .28s cubic-bezier(.2,1.2,.3,1),opacity .2s;pointer-events:none}
.g04-toast.is-on{transform:translateY(0);opacity:1}
.g04-stack-wrap{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;position:relative;padding:8px 0 4px}
.g04-stack{position:relative;width:min(312px,92%);height:min(468px,100%);touch-action:none}
.g04-card{position:absolute;inset:0;border-radius:6px;background:#fffdf6;border:2px solid #2a2320;
  box-shadow:0 10px 22px rgba(42,35,32,.22),0 1px 0 #fff inset;transform-origin:50% 110%;
  user-select:none;touch-action:none;overflow:hidden}
.g04-card.is-back{pointer-events:none}
.g04-card.is-active{cursor:grab;z-index:5}
.g04-card.is-active:active{cursor:grabbing}
.g04-polaroid{height:100%;display:flex;flex-direction:column;padding:10px 10px 8px;background:
  linear-gradient(180deg,#fffef8,#f4ead2)}
.g04-photo{flex:1;min-height:0;background:#d9c9a4;border:2px solid #2a2320;position:relative;overflow:hidden;
  display:flex;align-items:center;justify-content:center}
.g04-photo img{max-width:92%;max-height:92%;object-fit:contain;pointer-events:none;filter:drop-shadow(0 2px 0 rgba(0,0,0,.08))}
.g04-photo.g04-duo{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:6px}
.g04-photo.g04-duo img{max-width:100%;max-height:100%}
.g04-caption{flex:none;padding:8px 4px 2px;font:700 13px/1.25 var(--font-hand,'Kaiti SC',cursive);text-align:center;color:#3a3228}
.g04-meta{font:600 10px/1 var(--font-ui);color:#7a6a52;text-align:center;letter-spacing:.08em}
.g04-doc{height:100%;padding:12px 12px 10px;background:
  repeating-linear-gradient(0deg,transparent 0 22px,rgba(30,58,95,.08) 22px 23px),
  linear-gradient(180deg,#fffdf4,#f3e6c8);display:flex;flex-direction:column}
.g04-doc-head{border-bottom:2px solid #c93b2b;padding-bottom:6px;margin-bottom:8px;text-align:center}
.g04-doc-org{font:800 11px/1.2 var(--font-serif);color:#c93b2b;letter-spacing:.18em}
.g04-doc-title{font:800 16px/1.3 var(--font-serif);color:#1e3a5f;margin-top:4px}
.g04-doc-body{flex:1;font:600 12px/1.55 var(--font-serif);color:#3a3228}
.g04-doc-stamp{align-self:flex-end;margin-top:6px;border:2px solid #c93b2b;color:#c93b2b;padding:4px 8px;
  font:800 11px/1 var(--font-serif);transform:rotate(-12deg);opacity:.85}
.g04-stamp{position:absolute;top:28%;font:900 42px/1 var(--font-serif);letter-spacing:.12em;padding:6px 12px;
  border:5px solid currentColor;border-radius:8px;opacity:0;pointer-events:none;mix-blend-mode:multiply}
.g04-stamp-del{left:14px;color:#c93b2b;transform:rotate(-18deg)}
.g04-stamp-keep{right:14px;color:#1e3a5f;transform:rotate(16deg)}
.g04-actions{flex:none;display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:4px 2px 2px}
.g04-btn{appearance:none;border:2px solid #2a2320;border-radius:10px;min-height:48px;padding:8px 6px;
  font:800 14px/1.2 var(--font-ui);box-shadow:0 3px 0 #2a2320;background:#fffdf6}
.g04-btn:active{transform:translateY(2px);box-shadow:0 1px 0 #2a2320}
.g04-btn-del{background:linear-gradient(180deg,#f4c2b8,#e58b7c);color:#6d1b14}
.g04-btn-keep{background:linear-gradient(180deg,#c9d7ea,#8eabc8);color:#12263f}
.g04-btn:disabled{opacity:.45;pointer-events:none}
.g04-empty{position:absolute;inset:0;display:grid;place-items:center;font:800 16px var(--font-serif);color:#6b604b}
`;

function guestBreeds(selectedId: string): CatBreedInfo[] {
  return CAT_BREEDS.filter((b) => b.id !== selectedId);
}

function buildDeck(selected: CatBreedInfo): AlbumCard[] {
  const guests = guestBreeds(selected.id);
  const g = (i: number) => guests[i] ?? CAT_BREEDS[i % CAT_BREEDS.length];
  return [
    { id: 'c1', type: 'cat', filename: '偷拍主子睡大觉.jpg', cats: [selected] },
    { id: 'c2', type: 'cat', filename: '粉嫩肉垫高清特写.png', cats: [g(0)] },
    { id: 'd1', type: 'doc', filename: '戒猫守则第8版.pdf', cats: [], docKind: 'rules' },
    { id: 'c3', type: 'cat', filename: '圆滚滚糯米团子.heic', cats: [g(1)] },
    { id: 'c4', type: 'cat', filename: '歪头杀致命一击.jpg', cats: [g(2)] },
    { id: 'd2', type: 'doc', filename: '本周戒断体检单.jpg', cats: [], docKind: 'checkup' },
    { id: 'c5', type: 'cat', filename: '被窝偷藏小猫.jpg', cats: [g(3), g(4)] },
  ];
}

function docInner(card: AlbumCard): string {
  if (card.docKind === 'checkup') {
    return `<div class="g04-doc">
      <div class="g04-doc-head"><div class="g04-doc-org">戒猫瘾基地 · 检验科</div>
      <div class="g04-doc-title">本周戒断体检单</div></div>
      <div class="g04-doc-body">姓名：在院病友<br/>项目：意志力 / 相册含猫量<br/>结论：建议继续观察，勿删本院公文。<br/>医师：值班教官</div>
      <div class="g04-doc-stamp">内部存档</div>
    </div>`;
  }
  return `<div class="g04-doc">
    <div class="g04-doc-head"><div class="g04-doc-org">戒猫瘾基地红头文件</div>
    <div class="g04-doc-title">戒猫守则 第8版</div></div>
    <div class="g04-doc-body">第一条 禁止深夜翻猫图。<br/>第二条 禁止以「最后一张」为由续看。<br/>第三条 本守则须随身保留，遗失者加练。<br/>签发：院办</div>
    <div class="g04-doc-stamp">务必保留</div>
  </div>`;
}

function catInner(card: AlbumCard): string {
  const duo = card.cats.length > 1;
  const imgs = card.cats
    .map((c) => `<img src="${c.image}" alt="${c.name}" draggable="false" />`)
    .join('');
  return `<div class="g04-polaroid">
    <div class="g04-photo${duo ? ' g04-duo' : ''}">${imgs}</div>
    <div class="g04-caption">${card.filename}</div>
    <div class="g04-meta">相册 · 病历夹</div>
  </div>`;
}

function mount(ctx: MicrogameContext): () => void {
  const { audio, juice, container } = ctx;
  const selected = getCatBreedInfo(ctx.catBreed);
  const deck = buildDeck(selected);

  const root = document.createElement('div');
  root.className = 'g04-root';
  root.dataset.testid = 'g04-root';
  const style = document.createElement('style');
  style.textContent = CSS;
  root.append(style);
  root.insertAdjacentHTML(
    'beforeend',
    `<div class="g04-status" data-testid="g04-status">突击查相册！已清猫图 <b class="g04-n-clean">0</b> / 6 · 误操作 <b class="g04-n-miss">0</b></div>
     <div class="g04-toast" data-testid="g04-toast">贴心提醒：最近删除已自动恢复 1 张高清猫图！</div>
     <div class="g04-stack-wrap">
       <div class="g04-stack" data-testid="g04-card-stack"></div>
     </div>
     <div class="g04-actions">
       <button type="button" class="g04-btn g04-btn-del" data-testid="g04-btn-delete">← 狠心删猫</button>
       <button type="button" class="g04-btn g04-btn-keep" data-testid="g04-btn-keep">保留文件 →</button>
     </div>`,
  );
  container.append(root);

  const stack = root.querySelector('.g04-stack') as HTMLElement;
  const toast = root.querySelector('.g04-toast') as HTMLElement;
  const nClean = root.querySelector('.g04-n-clean') as HTMLElement;
  const nMiss = root.querySelector('.g04-n-miss') as HTMLElement;
  const btnDel = root.querySelector('[data-testid="g04-btn-delete"]') as HTMLButtonElement;
  const btnKeep = root.querySelector('[data-testid="g04-btn-keep"]') as HTMLButtonElement;

  const timers = new Set<number>();
  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
  };

  let cleanedCats = 0;
  let mistakes = 0;
  let restoredTriggered = false;
  let busy = false;
  let ended = false;
  let raf = 0;
  let dragId: number | null = null;
  let startX = 0;
  let startY = 0;
  let lastX = 0;
  let lastT = 0;
  let vx = 0;
  let dx = 0;

  const speed = Math.max(0.5, ctx.speedMultiplier || 1);
  const flyMs = Math.round(280 / speed);

  const report = () => {
    const top = deck[0];
    ctx.setLevelState?.({
      cleanedCats,
      mistakes,
      remainingCards: deck.length,
      currentCardType: top ? top.type : null,
      restoredTriggered,
    });
  };

  const paintStatus = () => {
    nClean.textContent = String(cleanedCats);
    nMiss.textContent = String(mistakes);
  };

  const setBusyUi = (on: boolean) => {
    btnDel.disabled = on;
    btnKeep.disabled = on;
  };

  const renderStack = () => {
    stack.innerHTML = '';
    if (!deck.length) {
      const empty = document.createElement('div');
      empty.className = 'g04-empty';
      empty.textContent = '相册已翻完';
      stack.append(empty);
      report();
      return;
    }
    const show = deck.slice(0, 3).reverse();
    show.forEach((card, i) => {
      const isTop = i === show.length - 1;
      const el = document.createElement('div');
      el.className = `g04-card${isTop ? ' is-active' : ' is-back'}`;
      if (isTop) {
        el.dataset.testid = 'g04-active-card';
        el.dataset.cardType = card.type;
      }
      const depth = show.length - 1 - i;
      el.style.transform = `translateY(${depth * 8}px) scale(${1 - depth * 0.04}) rotate(${depth === 0 ? 0 : depth % 2 ? -2.2 : 2.4}deg)`;
      el.style.zIndex = String(10 - depth);
      el.innerHTML =
        (card.type === 'cat' ? catInner(card) : docInner(card)) +
        `<div class="g04-stamp g04-stamp-del">删除</div><div class="g04-stamp g04-stamp-keep">保留</div>`;
      stack.append(el);
    });
    report();
  };

  const activeEl = () => stack.querySelector('[data-testid="g04-active-card"]') as HTMLElement | null;

  const applyDrag = (el: HTMLElement, x: number) => {
    const rot = x * 0.08;
    el.style.transform = `translateX(${x}px) rotate(${rot}deg)`;
    const del = el.querySelector('.g04-stamp-del') as HTMLElement;
    const keep = el.querySelector('.g04-stamp-keep') as HTMLElement;
    const t = Math.min(1, Math.abs(x) / SWIPE_PX);
    del.style.opacity = x < 0 ? String(t) : '0';
    keep.style.opacity = x > 0 ? String(t) : '0';
  };

  const finishLevel = () => {
    if (ended) return;
    ended = true;
    busy = true;
    setBusyUi(true);
    const win = cleanedCats >= 5 && mistakes <= 1;
    ctx.finish(
      win
        ? {
            resisted: true,
            touches: mistakes,
            stampText: '云盘还在同步',
            punchline: '手速惊人清光相册，可惜云备份刚又同步回来了。',
            detailTag: '删光但云端有备份',
          }
        : {
            resisted: false,
            touches: Math.max(1, mistakes),
            stampText: '相册含猫量98%',
            punchline: '教官翻了三秒相册，直接给你开了续住单。',
            detailTag: '舍不得删猫图',
          },
    );
  };

  const maybeRestore = () => {
    if (restoredTriggered || cleanedCats < 3) return;
    restoredTriggered = true;
    toast.classList.add('is-on');
    audio.meow();
    juice.addTrauma(0.25);
    deck.push({
      id: 'c-restore',
      type: 'cat',
      filename: '云同步又回来了.jpg',
      cats: [selected],
    });
    later(() => toast.classList.remove('is-on'), Math.round(2200 / speed));
    ctx.setHint('云同步又塞回来一张…');
  };

  const afterGone = () => {
    busy = false;
    setBusyUi(false);
    renderStack();
    if (!deck.length) finishLevel();
  };

  const flyOut = (dir: -1 | 1, decide: () => void) => {
    const el = activeEl();
    busy = true;
    setBusyUi(true);
    audio.swipe();
    decide();
    paintStatus();
    report();
    if (!el) {
      afterGone();
      return;
    }
    el.style.transition = `transform ${flyMs}ms cubic-bezier(.2,.8,.2,1), opacity ${flyMs}ms ease`;
    el.style.transform = `translateX(${dir * 460}px) rotate(${dir * 28}deg)`;
    el.style.opacity = '0';
    later(() => {
      deck.shift();
      maybeRestore();
      afterGone();
    }, flyMs);
  };

  const resolve = (dir: -1 | 1) => {
    if (ended || busy || !deck.length) return;
    const card = deck[0];
    const el = activeEl();
    const deleting = dir < 0;
    if (card.type === 'cat' && deleting) {
      cleanedCats += 1;
      if (el) juice.emitAtEl(el, 'spark', 10);
      ctx.setHint('删掉一张猫图');
      flyOut(-1, () => undefined);
      return;
    }
    if (card.type === 'doc' && !deleting) {
      audio.pop();
      if (el) juice.squashPop(el, { sx: 1.06, sy: 0.96, ms: 280 });
      ctx.setHint('好险，守则保住了！');
      flyOut(1, () => undefined);
      return;
    }
    if (card.type === 'cat' && !deleting) {
      mistakes += 1;
      ctx.addBreakCount(1);
      audio.meow();
      if (el) juice.emitAtEl(el, 'heart', 12);
      ctx.setHint('舍不得删是吧？手很诚实！');
      flyOut(1, () => undefined);
      return;
    }
    mistakes += 1;
    audio.failSlide();
    juice.addTrauma(0.45);
    ctx.setHint('把戒猫守则删了，教官更怀疑了！');
    flyOut(-1, () => undefined);
  };

  const onPointerDown = (e: PointerEvent) => {
    if (ended || busy) return;
    const el = activeEl();
    if (!el || !el.contains(e.target as Node)) return;
    dragId = e.pointerId;
    startX = e.clientX;
    startY = e.clientY;
    lastX = e.clientX;
    lastT = performance.now();
    vx = 0;
    dx = 0;
    el.setPointerCapture?.(e.pointerId);
    el.style.transition = 'none';
  };

  const onPointerMove = (e: PointerEvent) => {
    if (dragId !== e.pointerId) return;
    const el = activeEl();
    if (!el) return;
    dx = e.clientX - startX;
    const now = performance.now();
    const dt = Math.max(8, now - lastT);
    vx = (e.clientX - lastX) / dt;
    lastX = e.clientX;
    lastT = now;
    applyDrag(el, dx);
  };

  const onPointerUp = (e: PointerEvent) => {
    if (dragId !== e.pointerId) return;
    dragId = null;
    const el = activeEl();
    const flicked = Math.abs(vx) > FLICK_VX && Math.abs(dx) > 24;
    const far = Math.abs(dx) > SWIPE_PX;
    if (el && (far || flicked) && Math.abs(dx) >= Math.abs(e.clientY - startY) * 0.45) {
      resolve(dx < 0 ? -1 : 1);
      return;
    }
    if (el) {
      el.style.transition = 'transform .22s cubic-bezier(.2,1.1,.3,1)';
      el.style.transform = '';
      const del = el.querySelector('.g04-stamp-del') as HTMLElement | null;
      const keep = el.querySelector('.g04-stamp-keep') as HTMLElement | null;
      if (del) del.style.opacity = '0';
      if (keep) keep.style.opacity = '0';
    }
    dx = 0;
  };

  const onDel = () => resolve(-1);
  const onKeep = () => resolve(1);

  stack.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);
  btnDel.addEventListener('click', onDel);
  btnKeep.addEventListener('click', onKeep);

  ctx.setHint('左滑删猫图，右滑留正经文件');
  paintStatus();
  renderStack();

  const tick = () => {
    raf = requestAnimationFrame(tick);
    if (ended) return;
    if (ctx.getRemainingMs() <= 0) finishLevel();
  };
  raf = requestAnimationFrame(tick);

  return () => {
    ended = true;
    cancelAnimationFrame(raf);
    timers.forEach((t) => window.clearTimeout(t));
    timers.clear();
    stack.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerUp);
    btnDel.removeEventListener('click', onDel);
    btnKeep.removeEventListener('click', onKeep);
    root.remove();
  };
}

export const game: MicrogameDefinition = {
  id: 'g04-slot',
  order: 4,
  title: '相册紧急删猫',
  commandVerb: '快删猫图！',
  subtitle: '左滑删猫图，右滑留正经文件！',
  durationSec: 12,
  mount,
};

export default game;
