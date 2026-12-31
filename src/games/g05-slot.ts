/**
 * 第 5 关《毕业证 3D 翻牌》
 * 签署或拒签都会翻到猫咖背面：假戒真吸。
 */
import { getCatBreedInfo, type MicrogameContext, type MicrogameDefinition } from '../engine/types';

type Choice = 'sign' | 'refuse' | null;

const CSS = `
.g05-root{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;padding:6px 10px 10px;
  background:radial-gradient(ellipse at 50% 10%,#f7efd8,#e6d3ad);font-family:var(--font-ui,'PingFang SC',sans-serif);
  color:#23201d;overflow:hidden}
.g05-scene{flex:1;min-height:0;width:100%;display:flex;align-items:center;justify-content:center;perspective:1100px}
.g05-card{position:relative;width:min(348px,96%);height:min(620px,100%);transform-style:preserve-3d;
  transition:transform .72s cubic-bezier(.22,1,.36,1)}
.g05-card.is-flipped{transform:rotateY(180deg)}
.g05-face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;
  border:2px solid #2a2320;border-radius:8px;overflow:hidden;box-shadow:0 12px 28px rgba(42,35,32,.22)}
.g05-front{background:
  repeating-linear-gradient(0deg,transparent 0 26px,rgba(201,59,43,.06) 26px 27px),
  linear-gradient(180deg,#fffdf6,#f4e6c6);padding:10px 12px 10px;display:flex;flex-direction:column}
.g05-back{transform:rotateY(180deg);padding:12px;display:flex;flex-direction:column}
.g05-back.g05-gold{background:linear-gradient(160deg,#1a140c,#3a2a14 45%,#1c140c);color:#f3e0b0}
.g05-back.g05-wood{background:
  repeating-linear-gradient(90deg,#6b3e22 0 10px,#5a321b 10px 12px,#734628 12px 22px);
  color:#fff6e4}
.g05-back-body{flex:1;min-height:0;display:flex;flex-direction:column;gap:8px}
.g05-banner{flex:none;background:#c93b2b;color:#fff8ee;text-align:center;padding:7px 6px 6px;border:2px solid #7a1c14;
  font:800 15px/1.25 var(--font-serif,'Songti SC',serif);letter-spacing:.08em}
.g05-case{margin-top:6px;text-align:right;font:700 11px/1 var(--font-ui);color:#6b604b;letter-spacing:.06em}
.g05-clauses{flex:none;margin:6px 0 4px;padding:0 2px 0 18px;font:600 11.5px/1.35 var(--font-serif);color:#2c261f}
.g05-clauses li{margin:0 0 2px}
.g05-tiny{font-size:9px;color:#7a6a52;line-height:1.3;margin:2px 0 8px}
.g05-sign-label{display:flex;justify-content:space-between;align-items:center;font:800 12px/1 var(--font-serif);color:#1e3a5f}
.g05-inked{font:700 11px/1 var(--font-hand,'Kaiti SC',cursive);color:#c93b2b;opacity:0}
.g05-inked.is-on{opacity:1}
.g05-canvas-wrap{flex:1;min-height:72px;margin:4px 0 8px;border:2px dashed #1e3a5f;border-radius:6px;background:#fffef8;position:relative}
.g05-canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair}
.g05-btns{display:grid;grid-template-columns:1.2fr .8fr;gap:8px}
.g05-btn{appearance:none;border:2px solid #2a2320;border-radius:10px;min-height:46px;padding:8px 6px;
  font:800 13px/1.2 var(--font-ui);box-shadow:0 3px 0 #2a2320}
.g05-btn:active{transform:translateY(2px);box-shadow:0 1px 0 #2a2320}
.g05-btn:disabled{opacity:.45;pointer-events:none}
.g05-btn-sign{background:linear-gradient(180deg,#f0d48a,#d7a63a);color:#3a2a10}
.g05-btn-refuse{background:linear-gradient(180deg,#efe6d2,#d3c4a4);color:#3a3228}
.g05-seal{position:absolute;right:18px;bottom:78px;width:92px;height:92px;border:4px solid #c93b2b;border-radius:50%;
  color:#c93b2b;display:grid;place-items:center;font:900 16px/1.15 var(--font-serif);text-align:center;
  transform:rotate(-16deg) scale(.2);opacity:0;pointer-events:none;mix-blend-mode:multiply}
.g05-seal.is-on{opacity:.92;transform:rotate(-16deg) scale(1);transition:transform .18s cubic-bezier(.2,1.6,.3,1),opacity .12s}
.g05-wait{margin-top:6px;text-align:center;font:800 13px/1.3 var(--font-hand);color:#c93b2b;min-height:18px}
.g05-flip{margin-top:6px;align-self:center}
.g05-gold-title{flex:none;text-align:center;font:900 20px/1.25 var(--font-serif);letter-spacing:.08em;
  background:linear-gradient(180deg,#ffe9a8,#c9a24a);-webkit-background-clip:text;background-clip:text;color:transparent}
.g05-gold-sub{flex:none;text-align:center;font:700 12px/1.3 var(--font-ui);color:#e6d3a0;margin-top:2px}
.g05-cat{flex:1;min-height:0;display:grid;place-items:center}
.g05-cat img{max-width:92%;max-height:248px;width:auto;height:auto;object-fit:contain;filter:drop-shadow(0 6px 0 rgba(0,0,0,.25))}
.g05-wood .g05-cat img{max-height:210px;max-width:88%}
.g05-perk{flex:none;border:2px solid #c9a24a;border-radius:8px;padding:8px 8px 7px;text-align:center;
  background:linear-gradient(180deg,rgba(201,162,74,.22),rgba(26,20,12,.35));
  font:800 12px/1.45 var(--font-serif);color:#f3e0b0;letter-spacing:.03em}
.g05-sign-cap{flex:none;text-align:center;font:800 11px/1 var(--font-serif);color:#e6d3a0;letter-spacing:.08em}
.g05-sign-thumb{flex:none;height:78px;border:1px solid #c9a24a;border-radius:6px;background:#fff8e8;
  display:flex;align-items:center;justify-content:center;overflow:hidden}
.g05-sign-thumb img,.g05-sign-thumb canvas{max-width:96%;max-height:70px;width:auto;height:auto;object-fit:contain;display:block}
.g05-hakimi-seal{width:68px;height:68px;border:4px solid #c93b2b;border-radius:50%;color:#c93b2b;
  display:grid;place-items:center;font:900 16px/1.1 var(--font-serif);transform:rotate(-14deg);
  background:#fff6e4;box-shadow:inset 0 0 0 2px rgba(201,59,43,.25)}
.g05-home{flex:none;text-align:center;font:800 13px/1.4 var(--font-serif);margin:2px 0 0}
.g05-wood-board{position:relative;flex:1;min-height:0;display:flex;flex-direction:column;gap:8px;
  background:rgba(255,246,228,.94);color:#3a2214;border:3px solid #3a2214;border-radius:8px;
  padding:12px 12px 14px;text-align:center;box-shadow:0 6px 0 rgba(0,0,0,.25);overflow:visible}
.g05-wood-title{flex:none;font:900 16px/1.3 var(--font-serif);padding:0 4px}
.g05-menu{flex:none;border:2px dashed #8a4a28;border-radius:6px;padding:8px 8px 7px;background:#fffaf0;
  font:800 13px/1.45 var(--font-serif);color:#5a321b}
.g05-open{position:absolute;right:12px;top:48px;border:3px solid #c93b2b;color:#c93b2b;padding:5px 9px;
  font:900 16px/1 var(--font-serif);transform:rotate(-16deg);background:#fff6e4;z-index:3;
  box-shadow:0 2px 0 rgba(201,59,43,.25)}
.g05-finish{margin-top:auto;width:100%}
.g05-btn-finish{width:100%;background:linear-gradient(180deg,#f4e2b0,#d7b15a);color:#2a1c0c}
`;

function mount(ctx: MicrogameContext): () => void {
  const { audio, juice, container } = ctx;
  const selected = getCatBreedInfo(ctx.catBreed);
  const speed = Math.max(0.5, ctx.speedMultiplier || 1);
  const flipDelay = Math.round(650 / speed);
  const autoFinishDelay = Math.round(2200 / speed);

  const root = document.createElement('div');
  root.className = 'g05-root';
  root.dataset.testid = 'g05-root';
  const style = document.createElement('style');
  style.textContent = CSS;
  root.append(style);
  root.insertAdjacentHTML(
    'beforeend',
    `<div class="g05-scene">
      <div class="g05-card" data-testid="g05-card">
        <div class="g05-face g05-front">
          <div class="g05-banner">戒猫瘾基地 · 戒断成功毕业同意书</div>
          <div class="g05-case">病历编号 CM-2026-1104</div>
          <ol class="g05-clauses">
            <li>本人确认已连续多日未主动吸猫，精神状态稳定。</li>
            <li>本人同意办理出院，并交还撸猫通行证。</li>
            <li>本人承诺回家后远离猫毛、猫叫与深夜相册。</li>
            <li>本人已知晓：签字即视为自愿毕业，后果自负。</li>
          </ol>
          <p class="g05-tiny">*注：签名或拒签均授权本院按需改行营业</p>
          <div class="g05-sign-label"><span>手写签名区</span><span class="g05-inked" data-testid="g05-inked">已落笔</span></div>
          <div class="g05-canvas-wrap"><canvas class="g05-canvas" data-testid="g05-sign-canvas"></canvas></div>
          <div class="g05-btns">
            <button type="button" class="g05-btn g05-btn-sign" data-testid="g05-btn-sign">落款签署：我已戒断</button>
            <button type="button" class="g05-btn g05-btn-refuse" data-testid="g05-btn-refuse">拒绝签署（退学）</button>
          </div>
          <div class="g05-wait" data-testid="g05-wait"></div>
          <button type="button" class="g05-btn g05-flip hidden" data-testid="g05-btn-flip">立刻翻面</button>
          <div class="g05-seal" data-testid="g05-seal">本院<br/>核准</div>
        </div>
        <div class="g05-face g05-back g05-gold" data-testid="g05-back">
          <div class="g05-back-body"></div>
          <button type="button" class="g05-btn g05-btn-finish g05-finish hidden" data-testid="g05-btn-finish">领取我的戒断诊断书 →</button>
        </div>
      </div>
    </div>`,
  );
  container.append(root);

  const card = root.querySelector('.g05-card') as HTMLElement;
  const canvas = root.querySelector('[data-testid="g05-sign-canvas"]') as HTMLCanvasElement;
  const inked = root.querySelector('.g05-inked') as HTMLElement;
  const btnSign = root.querySelector('[data-testid="g05-btn-sign"]') as HTMLButtonElement;
  const btnRefuse = root.querySelector('[data-testid="g05-btn-refuse"]') as HTMLButtonElement;
  const btnFlip = root.querySelector('[data-testid="g05-btn-flip"]') as HTMLButtonElement;
  const btnFinish = root.querySelector('[data-testid="g05-btn-finish"]') as HTMLButtonElement;
  const waitEl = root.querySelector('.g05-wait') as HTMLElement;
  const seal = root.querySelector('.g05-seal') as HTMLElement;
  const back = root.querySelector('.g05-back') as HTMLElement;
  const backBody = root.querySelector('.g05-back-body') as HTMLElement;

  const timers = new Set<number>();
  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
  };

  let hasSignedCanvas = false;
  let userDrew = false;
  let choice: Choice = null;
  let flipped = false;
  let ended = false;
  let drawing = false;
  let lastX = 0;
  let lastY = 0;
  let raf = 0;
  let finishing = false;
  let graceArmed = false;

  const report = () => {
    ctx.setLevelState?.({ hasSignedCanvas, choice, flipped });
  };

  const fitCanvas = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      const prev = canvas.toDataURL();
      canvas.width = w;
      canvas.height = h;
      const c = canvas.getContext('2d');
      if (c) {
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (hasSignedCanvas) {
          const img = new Image();
          img.onload = () => c.drawImage(img, 0, 0, rect.width, rect.height);
          img.src = prev;
        }
      }
    }
  };

  const canvasPoint = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const markInked = () => {
    if (hasSignedCanvas) return;
    hasSignedCanvas = true;
    inked.classList.add('is-on');
    report();
  };

  const autoSignHakimi = () => {
    fitCanvas();
    const c = canvas.getContext('2d');
    if (!c) return;
    const r = canvas.getBoundingClientRect();
    c.save();
    c.fillStyle = '#1e3a5f';
    c.font = `700 ${Math.max(28, r.height * 0.42)}px "Kaiti SC","STKaiti","KaiTi",cursive`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('哈基米', r.width / 2, r.height / 2 + 2);
    c.restore();
    markInked();
  };

  const onCanvasDown = (e: PointerEvent) => {
    if (choice || ended) return;
    fitCanvas();
    drawing = true;
    canvas.setPointerCapture?.(e.pointerId);
    const p = canvasPoint(e);
    lastX = p.x;
    lastY = p.y;
    const c = canvas.getContext('2d');
    if (!c) return;
    c.strokeStyle = '#1e3a5f';
    c.lineWidth = 2.6;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(p.x, p.y);
    c.lineTo(p.x + 0.1, p.y + 0.1);
    c.stroke();
    userDrew = true;
    markInked();
  };
  const onCanvasMove = (e: PointerEvent) => {
    if (!drawing || choice) return;
    const p = canvasPoint(e);
    const c = canvas.getContext('2d');
    if (!c) return;
    c.strokeStyle = '#1e3a5f';
    c.lineWidth = 2.6;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(lastX, lastY);
    c.lineTo(p.x, p.y);
    c.stroke();
    lastX = p.x;
    lastY = p.y;
    userDrew = true;
    markInked();
  };
  const onCanvasUp = () => {
    drawing = false;
  };

  const croppedSignature = () => {
    const w = canvas.width;
    const h = canvas.height;
    const c = canvas.getContext('2d');
    if (!c || w < 2 || h < 2) return canvas.toDataURL('image/png');
    const data = c.getImageData(0, 0, w, h).data;
    let minX = w;
    let minY = h;
    let maxX = 0;
    let maxY = 0;
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        if (data[(y * w + x) * 4 + 3] > 8) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX < minX) return canvas.toDataURL('image/png');
    const pad = 10;
    minX = Math.max(0, minX - pad);
    minY = Math.max(0, minY - pad);
    maxX = Math.min(w - 1, maxX + pad);
    maxY = Math.min(h - 1, maxY + pad);
    const tw = maxX - minX + 1;
    const th = maxY - minY + 1;
    const off = document.createElement('canvas');
    off.width = tw;
    off.height = th;
    const oc = off.getContext('2d');
    if (!oc) return canvas.toDataURL('image/png');
    oc.drawImage(canvas, minX, minY, tw, th, 0, 0, tw, th);
    return off.toDataURL('image/png');
  };

  const paintBack = () => {
    const thumb = croppedSignature();
    if (choice === 'sign') {
      back.classList.add('g05-gold');
      back.classList.remove('g05-wood');
      const signInner = userDrew
        ? `<img alt="签名" src="${thumb}" />`
        : `<div class="g05-hakimi-seal">哈基米</div>`;
      backBody.innerHTML = `
        <div class="g05-gold-title">喵星猫咖 · 终身黑卡会员证</div>
        <div class="g05-gold-sub">持卡人专属席位 · 永不打烊</div>
        <div class="g05-cat"><img src="${selected.image}" alt="${selected.name}" /></div>
        <div class="g05-perk">NO. CM-1104 · 终身免费撸猫 · 无限贴贴特权</div>
        <div class="g05-sign-cap">持卡人签名</div>
        <div class="g05-sign-thumb">${signInner}</div>
        <div class="g05-home">生命不息，吸猫不止 · 欢迎回家免费撸猫！</div>`;
    } else {
      back.classList.add('g05-wood');
      back.classList.remove('g05-gold');
      backBody.innerHTML = `
        <div class="g05-wood-board">
          <div class="g05-wood-title">戒猫所 → 24H 营业猫咖（已翻牌）</div>
          <div class="g05-open">营业中</div>
          <div class="g05-cat"><img src="${selected.image}" alt="${selected.name}" /></div>
          <div class="g05-menu">今日特供：免费吸猫 · 肉垫任捏 · 全年无休</div>
          <div class="g05-home">拒签有效！本院顺应民意已当场转型猫咖，请直接入座！</div>
        </div>`;
    }
  };

  const settle = () => {
    if (ended || finishing) return;
    finishing = true;
    ended = true;
    ctx.addBreakCount(1);
    if (choice === 'sign') {
      ctx.finish({
        resisted: false,
        touches: 1,
        stampText: '黑卡已生效',
        punchline: '你以为签的是毕业证，其实是猫咖终身契约。',
        detailTag: '喜提猫咖终身黑卡',
      });
    } else {
      ctx.finish({
        resisted: false,
        touches: 1,
        stampText: '基地已改猫咖',
        punchline: '拒签成功！为了留住你，基地连夜改行开猫咖了。',
        detailTag: '把戒猫所逼成猫咖',
      });
    }
  };

  const doFlip = () => {
    if (flipped || ended || !choice) return;
    flipped = true;
    paintBack();
    card.classList.add('is-flipped');
    btnFlip.classList.add('hidden');
    audio.paperFlip();
    audio.winChime();
    const r = card.getBoundingClientRect();
    juice.emitAtClient(r.left + r.width / 2, r.top + r.height / 2, 'confetti', 22);
    juice.emitAtClient(r.left + r.width / 2, r.top + r.height / 2, 'heart', 14);
    later(() => {
      btnFinish.classList.remove('hidden');
    }, Math.round(360 / speed));
    later(() => settle(), autoFinishDelay);
    report();
  };

  const beginChoice = (next: Exclude<Choice, null>) => {
    if (choice || ended) return;
    if (!hasSignedCanvas) autoSignHakimi();
    choice = next;
    btnSign.disabled = true;
    btnRefuse.disabled = true;
    canvas.style.pointerEvents = 'none';
    seal.textContent = next === 'sign' ? '已签署' : '拒签';
    seal.classList.add('is-on');
    audio.stamp();
    juice.addTrauma(0.5);
    juice.emitAtEl(seal, 'stampDust', 12);
    waitEl.textContent = '等等…纸背面好像有字！';
    btnFlip.classList.remove('hidden');
    ctx.setHint('等等…纸背面好像有字！');
    report();
    later(() => {
      if (!flipped) doFlip();
    }, flipDelay);
  };

  const onSign = () => beginChoice('sign');
  const onRefuse = () => beginChoice('refuse');
  const onFlip = () => doFlip();
  const onFinish = () => settle();

  canvas.addEventListener('pointerdown', onCanvasDown);
  canvas.addEventListener('pointermove', onCanvasMove);
  canvas.addEventListener('pointerup', onCanvasUp);
  canvas.addEventListener('pointercancel', onCanvasUp);
  btnSign.addEventListener('click', onSign);
  btnRefuse.addEventListener('click', onRefuse);
  btnFlip.addEventListener('click', onFlip);
  btnFinish.addEventListener('click', onFinish);

  requestAnimationFrame(() => fitCanvas());
  ctx.setHint('签署或拒签，都可以');
  report();

  const tick = () => {
    raf = requestAnimationFrame(tick);
    if (ended) return;
    if (ctx.getRemainingMs() <= 0 && !graceArmed) {
      graceArmed = true;
      if (!choice) beginChoice('refuse');
      later(() => settle(), 2300);
    }
  };
  raf = requestAnimationFrame(tick);

  return () => {
    ended = true;
    cancelAnimationFrame(raf);
    timers.forEach((t) => window.clearTimeout(t));
    timers.clear();
    canvas.removeEventListener('pointerdown', onCanvasDown);
    canvas.removeEventListener('pointermove', onCanvasMove);
    canvas.removeEventListener('pointerup', onCanvasUp);
    canvas.removeEventListener('pointercancel', onCanvasUp);
    btnSign.removeEventListener('click', onSign);
    btnRefuse.removeEventListener('click', onRefuse);
    btnFlip.removeEventListener('click', onFlip);
    btnFinish.removeEventListener('click', onFinish);
    root.remove();
  };
}

export const game: MicrogameDefinition = {
  id: 'g05-slot',
  order: 5,
  title: '毕业证 3D 翻牌',
  commandVerb: '终局签字！',
  subtitle: '签署或拒签毕业同意书，见证反转',
  durationSec: 15,
  mount,
};

export default game;
