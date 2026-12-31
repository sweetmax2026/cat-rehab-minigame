import type { CatPose, ClinicRoomContext, ClinicRoomModule } from './roomTypes';
import { getBreedPoseUrl } from './roomTypes';

type Choice = 'sign' | 'refuse' | '';

const INST_WATCH = './cats/instructor/instructor-watch.png';
const ASIDE_FRONT = '总教官：签完这份戒断声明，你就彻底自由了。真的。';
const ASIDE_BACK = '总教官：不装了，其实猫咖是我开的。进来坐，第一口免费。';

const STYLE = `
.rf-root {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-rows: calc(var(--safe-t, 0px) + 46px) minmax(0, 1fr) auto;
  background: #f6efe0;
  color: #5a4b3d;
  font-family: var(--font-ui, "PingFang SC", sans-serif);
  overflow: hidden;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
}
.rf-root * { box-sizing: border-box; }
.rf-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--safe-t, 0px) 14px 0 16px;
}
.rf-kicker {
  font: 600 13px/1 var(--font-hand, "Kaiti SC", serif);
  letter-spacing: 0.08em;
  color: #b49a78;
}
.rf-mute { display: flex; align-items: center; min-width: 36px; justify-content: flex-end; }
.rf-stage {
  position: relative;
  min-height: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 4px 16px 4px;
  perspective: 1100px;
}
.rf-aside {
  display: flex;
  align-items: center;
  gap: 8px;
  max-width: min(340px, 92%);
  min-height: 48px;
  pointer-events: none;
}
.rf-aside img {
  width: 48px;
  height: 48px;
  object-fit: contain;
  object-position: 50% 100%;
  flex: none;
  -webkit-user-drag: none;
}
.rf-aside p {
  margin: 0;
  font: 700 13px/1.35 var(--font-hand, serif);
  color: #8a6a48;
}
.rf-card {
  position: relative;
  width: min(340px, 92%);
  height: min(468px, calc(100% - 60px));
  transform-style: preserve-3d;
  transition: transform 0.75s cubic-bezier(0.22, 1, 0.36, 1);
}
.rf-card.is-flipped { transform: rotateY(180deg); }
.rf-face {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  border-radius: 10px;
  overflow: hidden;
}
.rf-front {
  background: #fbf6ea;
  border: 1.4px solid rgba(180, 90, 80, 0.28);
  box-shadow:
    inset 0 0 0 5px rgba(30, 58, 95, 0.08),
    0 10px 28px rgba(90, 70, 40, 0.08);
  padding: 18px 16px 14px;
  display: flex;
  flex-direction: column;
}
.rf-front h1 {
  margin: 0 0 10px;
  text-align: center;
  font: 800 18px/1.35 var(--font-hand, serif);
  color: #5a4b3d;
  letter-spacing: 0.04em;
}
.rf-clauses {
  margin: 0 0 8px;
  padding: 0 4px 0 18px;
  color: #6a5644;
  font: 600 12.5px/1.55 var(--font-hand, serif);
}
.rf-note {
  margin: 0 0 8px;
  font: 500 10px/1.3 var(--font-ui, sans-serif);
  color: rgba(90, 75, 61, 0.42);
  text-align: center;
}
.rf-sign-wrap {
  position: relative;
  flex: 1;
  min-height: 92px;
  margin: 2px 2px 10px;
  border-bottom: 1px dashed rgba(30, 58, 95, 0.28);
}
.rf-sign-label {
  position: absolute;
  left: 2px;
  top: 0;
  font: 600 11px/1 var(--font-hand, serif);
  color: #b49a78;
  pointer-events: none;
}
.rf-canvas {
  width: 100%;
  height: 100%;
  display: block;
  touch-action: none;
  cursor: crosshair;
}
.rf-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.rf-btn {
  height: 40px;
  border: 0;
  border-radius: 20px;
  font: 800 15px/1 var(--font-ui, sans-serif);
  letter-spacing: 0.04em;
}
.rf-btn-sign {
  background: #c93b2b;
  color: #fff6e8;
  box-shadow: 0 3px 0 #8e2218;
}
.rf-btn-refuse {
  background: transparent;
  color: #8a6a48;
  border: 1.3px solid rgba(170, 140, 100, 0.4);
}
.rf-btn:active { transform: translateY(2px); }
.rf-btn:disabled { opacity: 0.45; pointer-events: none; }
.rf-stamp {
  position: absolute;
  right: 18px;
  bottom: 108px;
  width: 72px;
  height: 72px;
  border: 2.4px solid #c93b2b;
  border-radius: 50%;
  color: #c93b2b;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  font: 800 13px/1.2 var(--font-hand, serif);
  letter-spacing: 0.08em;
  transform: rotate(-16deg) scale(1.5);
  opacity: 0;
  pointer-events: none;
  background: rgba(201, 59, 43, 0.04);
}
.rf-stamp.show {
  animation: rfStamp 0.32s cubic-bezier(0.2, 1.4, 0.4, 1) forwards;
}
@keyframes rfStamp {
  to { opacity: 0.9; transform: rotate(-16deg) scale(1); }
}
.rf-back {
  transform: rotateY(180deg);
  padding: 18px 16px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}
.rf-back-sign {
  background: linear-gradient(180deg, #1a1612 0%, #2a241c 100%);
  color: #e8d5a3;
  border: 1.4px solid rgba(212, 176, 106, 0.45);
}
.rf-back-refuse {
  background: linear-gradient(180deg, #c4a078 0%, #a67c52 100%);
  color: #fff6e8;
  border: 1.4px solid rgba(90, 60, 30, 0.28);
}
.rf-back h2 {
  margin: 0 0 8px;
  font: 800 20px/1.3 var(--font-hand, serif);
  letter-spacing: 0.06em;
}
.rf-back-sign h2 { color: #e8c878; }
.rf-cat {
  width: min(220px, 78%);
  height: min(200px, 42%);
  object-fit: contain;
  margin: 4px 0 8px;
  -webkit-user-drag: none;
  pointer-events: none;
}
.rf-gold {
  margin: 0;
  font: 700 13px/1.45 var(--font-hand, serif);
  color: #e0c27a;
  letter-spacing: 0.04em;
}
.rf-sign-thumb {
  width: 120px;
  height: 42px;
  margin-top: 8px;
  object-fit: contain;
  opacity: 0.92;
  filter: invert(0.85) sepia(0.4) saturate(2);
}
.rf-open {
  position: absolute;
  right: 18px;
  top: 58px;
  padding: 6px 10px;
  border: 2.4px solid #c93b2b;
  color: #c93b2b;
  background: rgba(255, 246, 232, 0.88);
  font: 800 16px/1 var(--font-hand, serif);
  letter-spacing: 0.16em;
  transform: rotate(-18deg);
}
.rf-refuse-line {
  margin: 6px 10px 0;
  font: 700 14px/1.45 var(--font-hand, serif);
  color: #fff6e8;
}
.rf-bottom {
  display: flex;
  justify-content: center;
  padding: 8px 16px calc(var(--safe-b, 0px) + 16px);
  min-height: 64px;
}
.rf-next {
  display: none;
  height: 44px;
  padding: 0 22px;
  border: 0;
  border-radius: 22px;
  background: #c93b2b;
  color: #fff6e8;
  font: 800 16px/1 var(--font-ui, sans-serif);
  letter-spacing: 0.05em;
  box-shadow: 0 3px 0 #8e2218;
}
.rf-next.show { display: inline-flex; align-items: center; animation: rfNext 0.4s cubic-bezier(0.2, 1.4, 0.4, 1); }
.rf-next:active { transform: translateY(3px); box-shadow: none; }
@keyframes rfNext {
  from { transform: translateY(12px) scale(0.92); opacity: 0; }
}
`;

function preload(urls: string[]): void {
  for (const url of urls) {
    const img = new Image();
    img.src = url;
  }
}

function canvasIsBlank(canvas: HTMLCanvasElement): boolean {
  const ctx = canvas.getContext('2d');
  if (!ctx) return true;
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 3; i < data.length; i += 4) {
    if (data[i]! > 8) return false;
  }
  return true;
}

function autosign(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.save();
  ctx.strokeStyle = '#1e3a5f';
  ctx.lineWidth = Math.max(2.2, w * 0.012);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(w * 0.18, h * 0.62);
  ctx.bezierCurveTo(w * 0.22, h * 0.28, w * 0.3, h * 0.22, w * 0.34, h * 0.58);
  ctx.moveTo(w * 0.3, h * 0.42);
  ctx.lineTo(w * 0.4, h * 0.4);
  ctx.moveTo(w * 0.46, h * 0.3);
  ctx.quadraticCurveTo(w * 0.5, h * 0.7, w * 0.56, h * 0.38);
  ctx.moveTo(w * 0.62, h * 0.34);
  ctx.bezierCurveTo(w * 0.7, h * 0.2, w * 0.78, h * 0.7, w * 0.84, h * 0.48);
  ctx.stroke();
  ctx.font = `${Math.round(h * 0.38)}px "Kaiti SC", "STKaiti", serif`;
  ctx.fillStyle = '#1e3a5f';
  ctx.fillText('哈基米', w * 0.22, h * 0.72);
  ctx.restore();
}

export const roomFinale: ClinicRoomModule = {
  id: 'finale',
  title: '毕业证 3D 翻牌',
  mount(ctx: ClinicRoomContext) {
    const poseUrl = (p: CatPose): string =>
      ctx.poseUrl ? ctx.poseUrl(p) : getBreedPoseUrl(ctx.catBreed ?? 'white', p);
    const catName = ctx.catName ?? '糯米';
    const bellySrc = poseUrl('belly');
    const pawSrc = poseUrl('paw');
    preload([bellySrc, pawSrc, INST_WATCH, poseUrl('idle')]);

    const style = document.createElement('style');
    style.textContent = STYLE;
    ctx.root.append(style);

    const root = document.createElement('div');
    root.className = 'rf-root';
    root.innerHTML = `
      <header class="rf-top">
        <div class="rf-kicker">毕业窗口 · 终局签字</div>
        <div class="rf-mute" data-rf-mute></div>
      </header>
      <section class="rf-stage">
        <div class="rf-aside">
          <img src="${INST_WATCH}" alt="总教官" draggable="false">
          <p data-rf-aside>${ASIDE_FRONT}</p>
        </div>
        <div class="rf-card" data-rf-card>
          <div class="rf-face rf-front">
            <h1>戒猫瘾基地 · 戒断成功声明</h1>
            <ol class="rf-clauses">
              <li>本人已认清「人一旦染上猫，这辈子就完了」的残酷现实。</li>
              <li>今后见猫仅作学术远观，绝不捏脸、不摸肚皮、不埋头深吸。</li>
              <li>若违背以上条例，自愿接受本院终生猫咖黑卡处分。</li>
            </ol>
            <p class="rf-note">*注：签名或拒签均授权本院按需改行</p>
            <div class="rf-sign-wrap">
              <div class="rf-sign-label">签名</div>
              <canvas class="rf-canvas" data-testid="rf-sign-canvas"></canvas>
            </div>
            <div class="rf-actions">
              <button type="button" class="rf-btn rf-btn-sign" data-testid="rf-btn-sign">落款签署：我已戒断</button>
              <button type="button" class="rf-btn rf-btn-refuse" data-testid="rf-btn-refuse">拒绝签署</button>
            </div>
            <div class="rf-stamp" data-rf-stamp>已阅</div>
          </div>
          <div class="rf-face rf-back" data-rf-back></div>
        </div>
      </section>
      <footer class="rf-bottom">
        <button type="button" class="rf-next" data-testid="rf-next-btn">查看全院总诊断书 →</button>
      </footer>
    `;
    ctx.root.append(root);

    const muteHost = root.querySelector('[data-rf-mute]') as HTMLElement;
    const unmountMute = ctx.mountMuteBtn(muteHost);
    const card = root.querySelector('[data-rf-card]') as HTMLElement;
    const canvas = root.querySelector('[data-testid="rf-sign-canvas"]') as HTMLCanvasElement;
    const signBtn = root.querySelector('[data-testid="rf-btn-sign"]') as HTMLButtonElement;
    const refuseBtn = root.querySelector('[data-testid="rf-btn-refuse"]') as HTMLButtonElement;
    const stamp = root.querySelector('[data-rf-stamp]') as HTMLElement;
    const back = root.querySelector('[data-rf-back]') as HTMLElement;
    const aside = root.querySelector('[data-rf-aside]') as HTMLElement;
    const nextBtn = root.querySelector('[data-testid="rf-next-btn"]') as HTMLButtonElement;

    let hasSigned = false;
    let choice: Choice = '';
    let flipped = false;
    let done = false;
    let drawing = false;
    let lastX = 0;
    let lastY = 0;
    let alive = true;
    let flipTimer = 0;
    let settleTimer = 0;
    let signDataUrl = '';
    let nextClicked = false;

    const report = (): void => {
      ctx.setRoomState({
        room: 'finale',
        hasSigned,
        choice,
        flipped,
        done,
      });
    };

    const fitCanvas = (): void => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width === w && canvas.height === h) return;
      const prev = canvas.width > 0 ? canvas.toDataURL() : '';
      canvas.width = w;
      canvas.height = h;
      const c = canvas.getContext('2d');
      if (!c) return;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.strokeStyle = '#1e3a5f';
      c.lineWidth = 2.4 * dpr;
      if (prev) {
        const img = new Image();
        img.onload = () => c.drawImage(img, 0, 0, w, h);
        img.src = prev;
      }
    };

    const pos = (ev: PointerEvent): { x: number; y: number } => {
      const r = canvas.getBoundingClientRect();
      const sx = r.width ? canvas.width / r.width : 1;
      const sy = r.height ? canvas.height / r.height : 1;
      return { x: (ev.clientX - r.left) * sx, y: (ev.clientY - r.top) * sy };
    };

    const onDown = (ev: PointerEvent): void => {
      if (choice) return;
      ev.preventDefault();
      ctx.audio.unlock();
      drawing = true;
      const p = pos(ev);
      lastX = p.x;
      lastY = p.y;
      try {
        canvas.setPointerCapture(ev.pointerId);
      } catch {
        /* ignore */
      }
    };
    const onMove = (ev: PointerEvent): void => {
      if (!drawing || choice) return;
      const c = canvas.getContext('2d');
      if (!c) return;
      const p = pos(ev);
      c.beginPath();
      c.moveTo(lastX, lastY);
      c.lineTo(p.x, p.y);
      c.stroke();
      lastX = p.x;
      lastY = p.y;
    };
    const onUp = (): void => {
      drawing = false;
    };

    const fillBack = (picked: Exclude<Choice, ''>): void => {
      if (picked === 'sign') {
        back.className = 'rf-face rf-back rf-back-sign';
        back.innerHTML = `
          <h2>喵星猫咖 · 终身黑卡</h2>
          <img class="rf-cat" src="${bellySrc}" alt="${catName}翻肚皮" draggable="false">
          ${signDataUrl ? `<img class="rf-sign-thumb" src="${signDataUrl}" alt="签名缩略">` : ''}
          <p class="rf-gold">NO. CM-1104 · 终身免费撸猫 · 永不打烊</p>
        `;
      } else {
        back.className = 'rf-face rf-back rf-back-refuse';
        back.innerHTML = `
          <h2>戒猫所 → 24H 营业猫咖</h2>
          <img class="rf-cat" src="${pawSrc}" alt="${catName}举爪" draggable="false">
          <div class="rf-open">营业中</div>
          <p class="rf-refuse-line">拒签有效！本院连夜转型猫咖，请直接入座！</p>
        `;
      }
    };

    const finishChoice = (picked: Exclude<Choice, ''>): void => {
      if (choice || done) return;
      ctx.audio.unlock();
      choice = picked;
      signBtn.disabled = true;
      refuseBtn.disabled = true;
      if (picked === 'sign') {
        if (canvasIsBlank(canvas)) autosign(canvas);
        hasSigned = true;
        try {
          signDataUrl = canvas.toDataURL('image/png');
        } catch {
          signDataUrl = '';
        }
        stamp.textContent = '戒断';
      } else {
        hasSigned = false;
        stamp.textContent = '拒签';
      }
      stamp.classList.add('show');
      ctx.audio.stamp();
      fillBack(picked);
      report();

      flipTimer = window.setTimeout(() => {
        if (!alive) return;
        flipped = true;
        card.classList.add('is-flipped');
        aside.textContent = ASIDE_BACK;
        ctx.audio.paperFlip();
        ctx.audio.winChime();
        ctx.juice.emitAtEl(card, 'heart', 8);
        ctx.juice.emitAtEl(card, 'confetti', 14);
        done = true;
        ctx.onComplete({
          summary: picked === 'sign' ? '签署毕业证 · 黑卡到手' : '拒签有效 · 猫咖开业',
          verdict:
            picked === 'sign'
              ? '字签得信誓旦旦，翻面却是终身黑卡。人一旦染上猫，确实没救了。'
              : '拒签有效！为防止你流落街头找猫，本院连夜改行开猫咖。',
          metrics: { hasSigned: hasSigned ? 1 : 0, refused: picked === 'refuse' ? 1 : 0 },
        });
        report();
        settleTimer = window.setTimeout(() => {
          if (!alive) return;
          nextBtn.classList.add('show');
        }, 760);
      }, 450);
    };

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => fitCanvas()) : null;
    ro?.observe(canvas);
    fitCanvas();

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    signBtn.addEventListener('click', () => finishChoice('sign'));
    refuseBtn.addEventListener('click', () => finishChoice('refuse'));
    nextBtn.addEventListener('click', () => {
      if (nextClicked) return;
      nextClicked = true;
      nextBtn.disabled = true;
      ctx.audio.click();
      ctx.onNext();
    });

    report();

    return () => {
      alive = false;
      window.clearTimeout(flipTimer);
      window.clearTimeout(settleTimer);
      ro?.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      unmountMute();
      root.remove();
      style.remove();
    };
  },
};

export default roomFinale;
