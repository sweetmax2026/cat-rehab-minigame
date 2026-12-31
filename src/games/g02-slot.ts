/**
 * 第 2 关《把小猫推下键盘》
 * 拖拽小猫进纸箱；三次后连箱带猫滚回键盘，压成猫饼。
 * 节奏按 p = 1 - remaining/total 与 speedMultiplier 缩放；cleanup 清掉全部监听 / RAF / 定时器。
 */
import type { MicrogameContext, MicrogameDefinition } from '../engine/types';

const CHAOS_BITS = ['哈基米喵喵喵', 'aaaaaaa=^･ω･^=', '我要吃冻干!!!', '咪咪咪咪'] as const;
const DRAG_LINES = ['键盘热乎乎的嘛…', '别推我嘛', '我就踩一下'] as const;
const BASE_NOTE = '本人郑重检讨，绝不再吸猫……';

const KEY_ROWS: string[][] = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];

const STYLE = `
.g02-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;padding:8px 10px 10px;background:linear-gradient(180deg,#F6EFE0,#EFE5CF);color:#3A2E28;font-family:'PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}
.g02-note{flex:0 0 26%;min-height:132px;max-height:176px;position:relative;background:#FFFBF0;border:3px solid #3A2E28;border-radius:6px;box-shadow:3px 4px 0 rgba(58,46,40,.18);padding:10px 12px 8px 28px;overflow:hidden}
.g02-note:before{content:'';position:absolute;left:16px;top:0;bottom:0;width:2px;background:repeating-linear-gradient(#C93B2B 0 8px,transparent 8px 14px);opacity:.55}
.g02-note-hd{display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px dashed #C93B2B;padding-bottom:4px;margin-bottom:6px}
.g02-note-hd b{font:800 15px/1.2 'Songti SC','STSong',serif;color:#1E3A5F;letter-spacing:.12em}
.g02-note-hd span{font:700 10px/1 'Kaiti SC',serif;color:#C93B2B}
.g02-note-body{font:600 13px/1.55 'Kaiti SC','STKaiti',serif;color:#3A2E28;white-space:pre-wrap;word-break:break-all;max-height:calc(100% - 28px);overflow:hidden}
.g02-note-body .g02-chaos{color:#C93B2B}
.g02-note-body .g02-void{display:block;margin-top:4px;color:#C93B2B;font-weight:800}
.g02-kb-wrap{flex:1 1 auto;min-height:0;display:flex;align-items:flex-start;justify-content:center;position:relative;padding-top:6px}
.g02-kb{width:100%;max-width:368px;background:linear-gradient(180deg,#efe6d2,#d9ccb0);border:3px solid #3A2E28;border-radius:12px;padding:10px 8px 12px;box-shadow:inset 0 2px 0 #fff8ea,0 6px 0 #8d7a57;position:relative}
.g02-kb-row{display:flex;justify-content:center;gap:4px;margin-top:5px}
.g02-kb-row:first-child{margin-top:0}
.g02-key{flex:1;max-width:32px;height:28px;border:2px solid #3A2E28;border-radius:5px;background:linear-gradient(180deg,#fffdf6,#e8dcc0);box-shadow:0 3px 0 #8d7a57;font:800 10px/24px sans-serif;text-align:center;color:#1E3A5F}
.g02-key.is-on{background:#ffe08a;transform:translateY(2px);box-shadow:0 1px 0 #8d7a57}
.g02-cat{position:absolute;width:86px;height:86px;z-index:6;cursor:grab;touch-action:none;transform-origin:50% 80%;filter:drop-shadow(0 4px 0 rgba(58,46,40,.18))}
.g02-cat img{width:100%;height:100%;object-fit:contain;pointer-events:none;display:block}
.g02-cat.is-drag{cursor:grabbing;z-index:12}
.g02-cat.is-hide{opacity:0;pointer-events:none}
.g02-cat.is-cake{z-index:14}
.g02-bubble{position:absolute;z-index:16;max-width:150px;padding:6px 8px;background:#fffdf6;border:2px solid #3A2E28;border-radius:10px 10px 10px 2px;font:700 12px/1.3 'Kaiti SC',serif;color:#1E3A5F;box-shadow:2px 2px 0 rgba(58,46,40,.15);pointer-events:none}
.g02-box-zone{flex:0 0 128px;display:flex;justify-content:flex-end;align-items:flex-end;padding:0 16px 2px 0;position:relative}
.g02-box{width:148px;height:118px;position:relative;border:3px dashed #C93B2B;border-radius:8px;background:repeating-linear-gradient(90deg,#e2c48a 0 10px,#d4b06e 10px 12px);box-shadow:inset 0 0 0 3px #c9a05a,3px 4px 0 rgba(58,46,40,.2);transition:transform .16s cubic-bezier(.3,1.6,.5,1),box-shadow .16s}
.g02-box.is-hot{transform:scale(1.08);box-shadow:inset 0 0 0 3px #C93B2B,0 0 0 4px rgba(201,59,43,.25),3px 4px 0 rgba(58,46,40,.2)}
.g02-box-flap{position:absolute;left:8px;right:8px;top:-10px;height:18px;background:#c9a05a;border:2px solid #3A2E28;border-radius:3px 3px 0 0;transform:skewX(-8deg)}
.g02-box-label{position:absolute;left:50%;bottom:10px;transform:translateX(-50%) rotate(-4deg);background:#fff6e4;border:2px solid #C93B2B;color:#C93B2B;font:800 12px/1.2 'Kaiti SC',serif;padding:4px 8px;white-space:nowrap}
.g02-box.is-gone{opacity:.15;pointer-events:none}
`;

function clamp(v: number, a: number, b: number): number {
  return Math.min(b, Math.max(a, v));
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
  root.className = 'g02-root';
  root.innerHTML = `
    <section class="g02-note">
      <div class="g02-note-hd"><b>戒猫检讨书</b><span>社区医院 · 第贰联</span></div>
      <div class="g02-note-body" data-testid="g02-note">${BASE_NOTE}</div>
    </section>
    <div class="g02-kb-wrap">
      <div class="g02-kb" data-testid="g02-keyboard"></div>
    </div>
    <div class="g02-cat" data-testid="g02-cat"><img alt="赖皮小猫" draggable="false" src="${catUrl}"></div>
    <div class="g02-box-zone">
      <div class="g02-box" data-testid="g02-box">
        <div class="g02-box-flap"></div>
        <div class="g02-box-label">把猫放进纸箱</div>
      </div>
    </div>`;
  container.append(root);

  const noteBody = root.querySelector('.g02-note-body') as HTMLElement;
  const kb = root.querySelector('.g02-kb') as HTMLElement;
  const catEl = root.querySelector('.g02-cat') as HTMLElement;
  const boxEl = root.querySelector('.g02-box') as HTMLElement;

  KEY_ROWS.forEach((row) => {
    const r = document.createElement('div');
    r.className = 'g02-kb-row';
    row.forEach((k) => {
      const key = document.createElement('div');
      key.className = 'g02-key';
      key.textContent = k;
      r.append(key);
    });
    kb.append(r);
  });
  const keys = Array.from(kb.querySelectorAll('.g02-key')) as HTMLElement[];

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
  let dragging = false;
  let pointerId = -1;
  let draggedCount = 0;
  let catOnKeyboard = true;
  let chaosChars = 0;
  let finaleTriggered = false;
  let inBox = false;
  let chaosAcc = 0;
  let lastTs = 0;
  let catX = 0;
  let catY = 0;
  let dragOffX = 0;
  let dragOffY = 0;
  let wobble = 0;
  let bubbleEl: HTMLElement | null = null;
  let chaosText = '';
  let finaleLine = false;

  const report = () => {
    ctx.setLevelState?.({ draggedCount, catOnKeyboard, chaosChars, finaleTriggered });
  };

  const localPoint = (cx: number, cy: number) => {
    const r = root.getBoundingClientRect();
    const sx = r.width ? root.offsetWidth / r.width : 1;
    const sy = r.height ? root.offsetHeight / r.height : 1;
    return { x: (cx - r.left) * sx, y: (cy - r.top) * sy };
  };

  const placeCat = (x: number, y: number, extra = '') => {
    catX = x;
    catY = y;
    catEl.style.left = `${x}px`;
    catEl.style.top = `${y}px`;
    if (extra) catEl.style.transform = extra;
  };

  const kbLocal = () => {
    const wr = kb.getBoundingClientRect();
    const rr = root.getBoundingClientRect();
    const kx = root.offsetWidth / Math.max(1, rr.width);
    const ky = root.offsetHeight / Math.max(1, rr.height);
    return {
      left: (wr.left - rr.left) * kx,
      top: (wr.top - rr.top) * ky,
      w: wr.width * kx,
      h: wr.height * ky,
    };
  };

  const homeOnKeyboard = (rand: boolean) => {
    const k = kbLocal();
    const cx = k.left + k.w * (rand ? 0.28 + Math.random() * 0.44 : 0.5) - 43;
    const cy = k.top + k.h * (rand ? 0.28 + Math.random() * 0.22 : 0.38) - 50;
    placeCat(cx, cy, '');
  };

  const boxCenter = () => {
    const br = boxEl.getBoundingClientRect();
    const rr = root.getBoundingClientRect();
    const kx = root.offsetWidth / Math.max(1, rr.width);
    const ky = root.offsetHeight / Math.max(1, rr.height);
    return {
      x: (br.left + br.width / 2 - rr.left) * kx,
      y: (br.top + br.height / 2 - rr.top) * ky,
      w: br.width * kx,
      h: br.height * ky,
    };
  };

  const nearBox = () => {
    const c = boxCenter();
    const catCx = catX + 43;
    const catCy = catY + 43;
    const dx = catCx - c.x;
    const dy = catCy - c.y;
    const dist = Math.hypot(dx, dy);
    const overlap =
      catCx > c.x - c.w * 0.72 &&
      catCx < c.x + c.w * 0.72 &&
      catCy > c.y - c.h * 0.78 &&
      catCy < c.y + c.h * 0.78;
    return overlap || dist < Math.max(92, c.w * 0.78);
  };

  const renderNote = () => {
    const chaos = chaosText ? `<span class="g02-chaos">${chaosText}</span>` : '';
    const voidLine = finaleLine ? `<span class="g02-void">综上，猫太软了，检讨作废。</span>` : '';
    noteBody.innerHTML = `${BASE_NOTE}${chaos}${voidLine}`;
    chaosChars = chaosText.length;
  };

  const flashKeys = () => {
    const n = 2 + ((Math.random() * 3) | 0);
    for (let i = 0; i < n; i++) {
      const k = keys[(Math.random() * keys.length) | 0];
      k.classList.add('is-on');
      later(() => k.classList.remove('is-on'), ms(140));
    }
  };

  const showBubble = (text: string) => {
    bubbleEl?.remove();
    const b = document.createElement('div');
    b.className = 'g02-bubble';
    b.textContent = text;
    root.append(b);
    bubbleEl = b;
    const sync = () => {
      if (!bubbleEl) return;
      bubbleEl.style.left = `${clamp(catX - 8, 8, root.offsetWidth - 158)}px`;
      bubbleEl.style.top = `${Math.max(6, catY - 28)}px`;
    };
    sync();
    later(() => {
      b.remove();
      if (bubbleEl === b) bubbleEl = null;
    }, ms(1100));
  };

  const startFinale = () => {
    if (finaleTriggered || ended) return;
    finaleTriggered = true;
    dragging = false;
    inBox = false;
    catOnKeyboard = true;
    catEl.classList.remove('is-drag', 'is-hide');
    catEl.classList.add('is-cake');
    boxEl.classList.add('is-gone');
    bubbleEl?.remove();
    bubbleEl = null;

    const k = kbLocal();
    const tx = k.left + k.w * 0.5 - 43;
    const ty = k.top + k.h * 0.38 - 42;
    catEl.style.transition = `left ${ms(420)}ms cubic-bezier(.2,.8,.2,1), top ${ms(420)}ms cubic-bezier(.2,.8,.2,1), transform ${ms(420)}ms`;
    placeCat(tx, ty, 'rotate(18deg) scale(1.24, 0.78)');
    audio.purr();
    juice.emitAtEl(catEl, 'heart', 16);
    juice.squashPop(catEl, { sx: 1.24, sy: 0.78, ms: 420 });
    finaleLine = true;
    renderNote();
    ctx.setHint(draggedCount >= 3 ? '猫饼压境' : '检讨书作废');
    report();

    later(() => {
      if (ended) return;
      ended = true;
      if (draggedCount >= 3) {
        ctx.finish({
          resisted: true,
          touches: 0,
          stampText: '猫饼压境',
          punchline: '请进纸箱三次，它连纸箱一起搬上了键盘。',
          detailTag: '三请三回 · 猫饼压境',
        });
      } else {
        ctx.addBreakCount(1);
        ctx.finish({
          resisted: false,
          touches: 1,
          stampText: '检讨书作废',
          punchline: '键盘已成哈基米专用输入法，全篇乱码。',
          detailTag: '纵容踩键盘',
        });
      }
    }, ms(900));
  };

  const succeedDrop = () => {
    draggedCount += 1;
    catOnKeyboard = false;
    inBox = true;
    catEl.classList.add('is-hide');
    catEl.classList.remove('is-drag');
    catEl.style.transform = '';
    juice.squashPop(boxEl, { sx: 1.18, sy: 0.84, ms: 360 });
    juice.emitAtEl(boxEl, 'spark', 12);
    audio.pop();
    if (chaosText.length > 0) {
      const cut = Math.min(chaosText.length, 6 + ((Math.random() * 8) | 0));
      chaosText = chaosText.slice(0, Math.max(0, chaosText.length - cut));
      renderNote();
    }
    ctx.setHint(`已请进纸箱 ${draggedCount}/3 次`);
    report();

    if (draggedCount >= 3) {
      later(() => startFinale(), ms(280));
      return;
    }

    const hideMs = draggedCount === 1 ? ms(650) : ms(420);
    later(() => {
      if (ended || finaleTriggered) return;
      inBox = false;
      catEl.classList.remove('is-hide');
      homeOnKeyboard(true);
      catOnKeyboard = true;
      audio.meow();
      juice.squashPop(catEl, { sx: 1.12, sy: 0.88, ms: 280 });
      report();
    }, hideMs);
  };

  const onPointerDown = (e: PointerEvent) => {
    if (ended || finaleTriggered || inBox || dragging) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    dragging = true;
    pointerId = e.pointerId;
    catOnKeyboard = false;
    catEl.classList.add('is-drag');
    try {
      catEl.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    const p = localPoint(e.clientX, e.clientY);
    dragOffX = p.x - catX;
    dragOffY = p.y - catY;
    catEl.style.transform = 'scale(0.92, 1.12) rotate(-8deg)';
    audio.meow();
    showBubble(DRAG_LINES[(Math.random() * DRAG_LINES.length) | 0]);
    report();
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!dragging || e.pointerId !== pointerId) return;
    e.preventDefault();
    const p = localPoint(e.clientX, e.clientY);
    const x = clamp(p.x - dragOffX, -10, root.offsetWidth - 76);
    const y = clamp(p.y - dragOffY, 4, root.offsetHeight - 76);
    placeCat(x, y, 'scale(0.92, 1.12) rotate(-8deg)');
    if (bubbleEl) {
      bubbleEl.style.left = `${clamp(catX - 8, 8, root.offsetWidth - 158)}px`;
      bubbleEl.style.top = `${Math.max(6, catY - 28)}px`;
    }
    boxEl.classList.toggle('is-hot', nearBox());
  };

  const endDrag = (e: PointerEvent) => {
    if (!dragging || e.pointerId !== pointerId) return;
    dragging = false;
    pointerId = -1;
    catEl.classList.remove('is-drag');
    catEl.style.transform = '';
    boxEl.classList.remove('is-hot');
    try {
      catEl.releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    if (ended || finaleTriggered) return;
    if (nearBox()) {
      succeedDrop();
    } else {
      homeOnKeyboard(false);
      catOnKeyboard = true;
      report();
    }
  };

  catEl.addEventListener('pointerdown', onPointerDown);
  catEl.addEventListener('pointermove', onPointerMove);
  catEl.addEventListener('pointerup', endDrag);
  catEl.addEventListener('pointercancel', endDrag);

  const tick = (ts: number) => {
    raf = requestAnimationFrame(tick);
    if (ended) return;
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    const rem = ctx.getRemainingMs();
    if (!finaleTriggered && rem <= ms(2200)) startFinale();
    if (!finaleTriggered && rem <= 0) startFinale();

    if (catOnKeyboard && !dragging && !finaleTriggered && !inBox) {
      wobble += dt * (draggedCount >= 1 ? 7.2 : 5.4) * speed;
      catEl.style.transform = `translateY(${Math.sin(wobble) * 3}px) rotate(${Math.sin(wobble * 0.7) * 4}deg)`;
      chaosAcc += dt * 1000;
      if (chaosAcc >= ms(850)) {
        chaosAcc = 0;
        const bit = CHAOS_BITS[(Math.random() * CHAOS_BITS.length) | 0];
        chaosText += bit;
        if (chaosText.length > 72) chaosText = chaosText.slice(-72);
        renderNote();
        juice.addTrauma(0.14);
        flashKeys();
        report();
      }
    }

    report();
  };

  homeOnKeyboard(false);
  ctx.setHint('把赖皮猫拖进纸箱');
  renderNote();
  report();
  raf = requestAnimationFrame(tick);

  return () => {
    ended = true;
    cancelAnimationFrame(raf);
    raf = 0;
    timers.forEach((t) => window.clearTimeout(t));
    timers.clear();
    catEl.removeEventListener('pointerdown', onPointerDown);
    catEl.removeEventListener('pointermove', onPointerMove);
    catEl.removeEventListener('pointerup', endDrag);
    catEl.removeEventListener('pointercancel', endDrag);
    bubbleEl?.remove();
    root.remove();
    style.remove();
  };
}

export const game: MicrogameDefinition = {
  id: 'g02-slot',
  order: 2,
  title: '把小猫推下键盘',
  commandVerb: '推下键盘！',
  subtitle: '把赖皮猫拖进纸箱，别让它踩检讨书',
  durationSec: 12,
  mount,
};

export default game;
