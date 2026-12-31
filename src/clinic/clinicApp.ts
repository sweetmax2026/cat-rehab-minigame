/**
 * V4《戒猫瘾基地》总控壳层：
 * 封面 → 开场 2 步（6 选 1 认领致瘾源 → 教官课表）→ 09:00 隔离课 → 14:00 悔过专注室 → 19:00 晚自习 → 21:00 结业窗口
 * → 全院总诊断书（可存 PNG）→ 猫咖 VIP 撸猫包间（自由互动）。
 * 4 个房间由独立模块挂载到 roomStage；本文件只负责选猫持久化、串联转场、清理、总诊断书与 VIP 包间。
 */
import { AudioEngine } from '../engine/audio';
import { JuiceEngine } from '../engine/juice';
import { downloadBlob } from '../engine/share';
import { buildReportRows, CASE_NO, renderClinicPng, type ClinicRoomId, type ClinicRoomResults } from './clinicShare';
import { room1Isolate } from './room1Isolate';
import { room2Keyboard } from './room2Keyboard';
import { room3Sneak } from './room3Sneak';
import { roomFinale } from './roomFinale';
import {
  BREED_DEFAULTS,
  getBreedPoseUrl,
  type CatBreed,
  type CatPose,
  type ClinicRoomContext,
  type ClinicRoomModule,
  type RoomCompleteData,
} from './roomTypes';

export type ClinicPhase = 'title' | 'story' | 'transition' | 'room1' | 'room2' | 'room3' | 'finale' | 'report' | 'freeplay';

export interface ClinicSnapshot {
  mode: 'clinic-v4';
  phase: ClinicPhase;
  selectedCat: CatBreed;
  catName: string;
  /** 开场当前步：-1 不在剧情 | 0 选猫 | 1 教官课表 */
  storyIndex: number;
  muted: boolean;
  /** 当前房间通过 setRoomState 上报的状态；切房间时清空 */
  roomState: Record<string, unknown>;
  roomResults: ClinicRoomResults;
  /** 关间转场卡片正在展示的目标房间，否则 null */
  transitionTo: ClinicRoomId | null;
  /** VIP 包间当前互动工具，其余阶段为 null */
  vipTool: VipTool | null;
}

const STORAGE_KEY = 'cat-rehab-breed';
const BREEDS: CatBreed[] = ['white', 'black', 'tuxedo', 'orange', 'tabby', 'calico'];
const PICK_SHORT: Record<CatBreed, string> = { white: '白猫', black: '黑猫', tuxedo: '黑白猫', orange: '橘猫', tabby: '狸花', calico: '三花' };
const VIP_SHORT: Record<CatBreed, string> = { white: '白猫', black: '黑猫', tuxedo: '黑白', orange: '橘猫', tabby: '狸花', calico: '三花' };
const PRELOAD_POSES: CatPose[] = ['idle', 'paw', 'belly', 'squish', 'sniff', 'keyboard', 'dangle', 'peek'];
const INSTRUCTOR = (k: 'away' | 'warn' | 'watch'): string => `./cats/instructor/instructor-${k}.png`;

const ROOM_MODULES: Record<ClinicRoomId, ClinicRoomModule> = {
  room1: room1Isolate,
  room2: room2Keyboard,
  room3: room3Sneak,
  finale: roomFinale,
};
const ROOM_NEXT: Record<ClinicRoomId, ClinicRoomId | 'report'> = { room1: 'room2', room2: 'room3', room3: 'finale', finale: 'report' };

const TRANS: Record<Exclude<ClinicRoomId, 'room1'>, { title: string; line: string; img: 'away' | 'warn' | 'watch'; clock: number }> = {
  room2: { title: '14:00 · 2 号悔过专注室', line: '隔都隔不住？去打 51 字悔过书冷静一下！', img: 'watch', clock: 1 },
  room3: { title: '19:00 · 3 号晚自习教室', line: '总教官亲自监考，千万管住你的手…', img: 'away', clock: 2 },
  finale: { title: '21:00 · 结业领证窗口', line: '总教官要当面给你颁发毕业证了', img: 'watch', clock: 3 },
};
const TRANS_MS = 1100;
const CLOCKS = ['09:00', '14:00', '19:00', '21:00'];

const SCHEDULE: { time: string; text: string }[] = [
  { time: '09:00', text: '物理隔离课 · 守住 1 米线' },
  { time: '14:00', text: '悔过专注室 · 敲字防扑键' },
  { time: '19:00', text: '晚自习实操 · 教官背身偷吸' },
];

const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));
const esc = (t: string): string => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);

function h<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', html = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html) e.innerHTML = html;
  return e;
}

const isBreed = (v: unknown): v is CatBreed => typeof v === 'string' && (BREEDS as string[]).includes(v);

/** URL ?cat= > localStorage > white */
function resolveInitialBreed(): CatBreed {
  const q = new URLSearchParams(location.search).get('cat');
  if (isBreed(q)) return q;
  try {
    const s = localStorage.getItem(STORAGE_KEY);
    if (isBreed(s)) return s;
  } catch {
    /* 隐私模式读取失败：用默认 */
  }
  return 'white';
}

const preloaded = new Set<string>();
function preloadUrl(url: string): void {
  const abs = new URL(url, document.baseURI).href;
  if (preloaded.has(abs)) return;
  preloaded.add(abs);
  const im = new Image();
  im.src = abs;
  void im.decode?.().catch(() => undefined);
}
function preloadBreed(b: CatBreed): void {
  for (const p of PRELOAD_POSES) preloadUrl(getBreedPoseUrl(b, p));
}

const ICON_SOUND_ON =
  '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const ICON_SOUND_OFF =
  '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const HEART_SVG =
  '<svg viewBox="0 0 24 22" width="1em" height="1em" aria-hidden="true"><path d="M12 21C5 15.6 1.5 12 1.5 7.6 1.5 4.4 4 2 7 2c2 0 3.7 1 5 2.8C13.3 3 15 2 17 2c3 0 5.5 2.4 5.5 5.6 0 4.4-3.5 8-10.5 13.4z" fill="currentColor"/></svg>';

// ============================================================
// 弹簧猫精灵（任意品种 × 任意姿态）：幽灵层淡出 + 压扁弹起
// ============================================================
interface Spring {
  x: number;
  v: number;
  t: number;
}
const mkSpring = (x: number): Spring => ({ x, v: 0, t: x });

class CatSprite {
  readonly el = h('div', 'cl-sprite');
  readonly box = h('div', 'cl-sprite-box');
  readonly img = h('img', 'cl-sprite-img');
  private ghost = h('img', 'cl-sprite-ghost');
  pose: CatPose = 'idle';
  breed: CatBreed;
  sx = mkSpring(1);
  sy = mkSpring(1);
  rot = mkSpring(0);
  tx = mkSpring(0);
  ty = mkSpring(0);
  breathe = 1;

  constructor(breed: CatBreed, testId?: string) {
    this.breed = breed;
    this.img.alt = `${BREED_DEFAULTS[breed].name}`;
    this.img.draggable = false;
    this.ghost.alt = '';
    this.ghost.draggable = false;
    this.ghost.setAttribute('aria-hidden', 'true');
    this.img.src = getBreedPoseUrl(breed, 'idle');
    if (testId) this.img.setAttribute('data-testid', testId);
    this.img.dataset.pose = 'idle';
    this.box.append(this.img);
    this.el.append(this.box);
  }

  setBreed(b: CatBreed): void {
    if (b === this.breed) return;
    this.breed = b;
    this.img.alt = BREED_DEFAULTS[b].name;
    this.swap('idle');
    this.kick('idle');
  }

  setPose(p: CatPose, kick = true): void {
    if (p === this.pose) return;
    this.swap(p);
    if (kick) this.kick(p);
  }

  private swap(p: CatPose): void {
    this.ghost.style.transition = 'none';
    this.ghost.src = this.img.src;
    if (!this.ghost.isConnected) this.box.insertBefore(this.ghost, this.img);
    this.ghost.style.opacity = '1';
    this.img.src = new URL(getBreedPoseUrl(this.breed, p), document.baseURI).href;
    this.img.dataset.pose = p;
    this.pose = p;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        this.ghost.style.transition = 'opacity 0.2s ease-out';
        this.ghost.style.opacity = '0';
      }),
    );
  }

  kick(p: CatPose | 'poke' = 'poke'): void {
    const big = p === 'belly' ? 1.3 : p === 'squish' ? 1.1 : 1;
    this.sy.v -= 5.5 * big;
    this.sx.v += 4.2 * big;
    this.ty.v -= 90 * big;
    this.rot.v += (Math.random() < 0.5 ? -1 : 1) * 14;
  }

  setTarget(sx: number, sy: number, rot = 0, tx = 0, ty = 0): void {
    this.sx.t = sx;
    this.sy.t = sy;
    this.rot.t = rot;
    this.tx.t = tx;
    this.ty.t = ty;
  }
  relax(): void {
    this.setTarget(1, 1, 0, 0, 0);
  }

  step(dt: number, time: number): void {
    const k = 230;
    const c = 13.5;
    for (const s of [this.sx, this.sy, this.rot, this.tx, this.ty]) {
      s.v += (k * (s.t - s.x) - c * s.v) * dt;
      s.x += s.v * dt;
    }
    const b = Math.sin(time * 2.2) * this.breathe;
    const sy = this.sy.x * (1 + 0.013 * b);
    const sx = this.sx.x * (1 - 0.008 * b);
    this.box.style.transform = `translate(${this.tx.x.toFixed(2)}px, ${this.ty.x.toFixed(2)}px) rotate(${this.rot.x.toFixed(2)}deg) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
  }
}

// ============================================================
// 猫咖 VIP 撸猫包间：纯放松，无倒计时 / 无失败 / 无教官
// ============================================================
type VipTool = 'purr' | 'squish' | 'sniff';
const VIP_TOOLS: { id: VipTool; label: string; hint: string }[] = [
  { id: 'purr', label: '听呼噜', hint: '按住小猫，听它打呼噜；轻点一下戳戳它' },
  { id: 'squish', label: '揉猫饼', hint: '按住小猫左右拖拽，揉成一块软糯猫饼' },
  { id: 'sniff', label: '深吸猫头', hint: '按住小猫的脑袋，深吸一大口' },
];
const SNIFF_WORDS = ['太阳晒过的被子味…', '烤小饼干味…', '好香…', '奶香奶香的', '再深吸一口…', '完了，要上头'];

interface VipDeps {
  audio: AudioEngine;
  juice: JuiceEngine;
  host: HTMLElement;
  breed: CatBreed;
  onBack(): void;
  onPickBreed(b: CatBreed): void;
  mountMute(host: HTMLElement): () => void;
}

class VipRoom {
  private d: VipDeps;
  private sprite: CatSprite;
  private stage!: HTMLElement;
  private glowEl!: HTMLElement;
  private floats!: HTMLElement;
  private hintEl!: HTMLElement;
  private unmountMute: () => void = () => undefined;
  tool: VipTool = 'purr';
  private breed: CatBreed;
  private down: { id: number; x: number; y: number; lx: number; ly: number; t0: number; moved: number; begun: boolean } | null = null;
  private active: VipTool | null = null;
  private restTimer = 0;
  private lastHeart = 0;
  private lastMew = 0;
  private lastPoke = 0;
  private squishDist = 0;
  private squishN = 0;
  private petDist = 0;
  private glow = 0;
  private glowT = 0;
  private dead = false;

  constructor(d: VipDeps) {
    this.d = d;
    this.breed = d.breed;
    this.sprite = new CatSprite(d.breed, 'vip-stage-cat');
    this.build();
  }

  private build(): void {
    const { host } = this.d;
    host.innerHTML = `
      <header class="vip-bar">
        <button type="button" class="vip-back" data-testid="vip-back">← 诊断书</button>
        <h2 class="vip-title">猫咖 VIP 包间 · 随便撸</h2>
        <span class="vip-mute-slot"></span>
      </header>
      <nav class="vip-cats" aria-label="换只猫陪玩">
        ${BREEDS.map(
          (b) =>
            `<button type="button" class="vip-chip" data-testid="vip-cat-${b}" data-breed="${b}" aria-pressed="${b === this.breed}">${VIP_SHORT[b]}</button>`,
        ).join('')}
      </nav>
      <section class="vip-stage" data-testid="vip-stage" aria-label="猫咖 VIP 包间舞台">
        <div class="vip-glow"></div>
        <div class="vip-cat"></div>
        <div class="vip-floats"></div>
        <p class="vip-hint" data-testid="vip-hint"></p>
      </section>
      <footer class="vip-tools" role="group" aria-label="互动方式">
        ${VIP_TOOLS.map(
          (t) =>
            `<button type="button" class="vip-tool" data-testid="vip-tool-${t.id}" data-tool="${t.id}" aria-pressed="${t.id === this.tool}">${t.label}</button>`,
        ).join('')}
      </footer>`;
    const q = <T extends Element>(s: string) => host.querySelector(s) as T;
    this.stage = q('.vip-stage');
    this.glowEl = q('.vip-glow');
    this.floats = q('.vip-floats');
    this.hintEl = q('.vip-hint');
    q('.vip-cat').append(this.sprite.el);
    this.unmountMute = this.d.mountMute(q('.vip-mute-slot'));
    this.syncHint();

    q('.vip-back').addEventListener('click', () => this.d.onBack());
    host.querySelectorAll<HTMLButtonElement>('.vip-chip').forEach((b) =>
      b.addEventListener('click', () => {
        const br = b.dataset.breed as CatBreed;
        this.endInteraction();
        this.d.onPickBreed(br);
        this.setBreed(br);
      }),
    );
    host.querySelectorAll<HTMLButtonElement>('.vip-tool').forEach((b) =>
      b.addEventListener('click', () => {
        this.d.audio.unlock();
        this.d.audio.click();
        this.setTool(b.dataset.tool as VipTool);
      }),
    );
    this.stage.addEventListener('pointerdown', (e) => this.onDown(e));
    this.stage.addEventListener('pointermove', (e) => this.onMove(e));
    const up = (e: PointerEvent) => this.onUp(e);
    this.stage.addEventListener('pointerup', up);
    this.stage.addEventListener('pointercancel', up);
    this.stage.addEventListener('lostpointercapture', up);
  }

  private syncHint(): void {
    this.hintEl.textContent = VIP_TOOLS.find((t) => t.id === this.tool)?.hint ?? '';
  }

  private setBreed(b: CatBreed): void {
    this.breed = b;
    this.sprite.setBreed(b);
    this.d.host.querySelectorAll<HTMLButtonElement>('.vip-chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.breed === b)));
    this.heartsBurst(3);
  }

  private setTool(t: VipTool): void {
    if (t === this.tool) return;
    this.endInteraction();
    this.tool = t;
    this.d.host.querySelectorAll<HTMLButtonElement>('.vip-tool').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tool === t)));
    this.syncHint();
    this.sprite.kick('poke');
  }

  // ---------- 坐标 ----------
  private k(): number {
    return this.stage.getBoundingClientRect().width / (this.stage.offsetWidth || 1) || 1;
  }
  private catRect(): DOMRect {
    return this.sprite.img.getBoundingClientRect();
  }

  // ---------- 指针 ----------
  private onDown(e: PointerEvent): void {
    if (this.down) return;
    e.preventDefault();
    this.d.audio.unlock();
    this.stage.setPointerCapture(e.pointerId);
    window.clearTimeout(this.restTimer);
    this.down = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t0: performance.now(), moved: 0, begun: false };
    // 轻按瞬间给一点触感：猫身微缩
    this.sprite.sy.v -= 1.2;
  }

  private onMove(e: PointerEvent): void {
    const dn = this.down;
    if (!dn || e.pointerId !== dn.id) return;
    const dx = e.clientX - dn.lx;
    const dy = e.clientY - dn.ly;
    const dist = Math.hypot(dx, dy) / this.k();
    dn.lx = e.clientX;
    dn.ly = e.clientY;
    dn.moved += dist;
    if (!dn.begun) return;
    if (this.active === 'squish') {
      this.applySquish(e);
      this.squishDist += dist;
      while (this.squishDist >= 34) {
        this.squishDist -= 34;
        this.squishTick();
      }
    } else if (this.active === 'purr') {
      // 抚摸：拖动时每隔一段冒爱心 + 偶尔撒娇
      this.petDist += dist;
      while (this.petDist >= 70) {
        this.petDist -= 70;
        this.heartsBurst(1);
        this.softMew();
      }
    }
  }

  private onUp(e: PointerEvent): void {
    const dn = this.down;
    if (!dn) return;
    if (e.type !== 'lostpointercapture' && e.pointerId !== dn.id) return;
    this.down = null;
    if (!dn.begun) {
      this.poke(dn.lx, dn.ly);
      return;
    }
    this.endInteraction();
  }

  /** 按下后：按住 ≥180ms，或「揉猫饼」拖动超过 8px，才进入持续互动；更短的按压算轻戳 */
  private beginIfNeeded(now: number): void {
    const dn = this.down;
    if (!dn || dn.begun) return;
    const held = now - dn.t0;
    if (held >= 180 || (this.tool === 'squish' && dn.moved > 8)) {
      dn.begun = true;
      this.active = this.tool;
      this.begin(this.tool);
    }
  }

  private begin(t: VipTool): void {
    const { audio } = this.d;
    this.glowT = 1;
    if (t === 'purr') {
      this.sprite.setPose('belly');
      audio.startPurrLoop(false);
      audio.squish(0.3);
      this.glowT = 0.75;
    } else if (t === 'squish') {
      this.sprite.setPose('squish');
      audio.squish(0.4);
      this.squishDist = 0;
      this.glowT = 0.8;
      this.sprite.sy.v -= 3;
      this.sprite.sx.v += 2.5;
    } else {
      this.sprite.setPose('sniff');
      audio.startPurrLoop(true);
      audio.squish(0.8);
      this.sprite.setTarget(1.17, 1.17, 0, 0, 22);
      this.glowT = 1;
    }
    this.lastHeart = 0;
  }

  private endInteraction(): void {
    const had = this.active;
    this.active = null;
    this.down = null;
    this.d.audio.stopPurrLoop(had === 'sniff' ? 0.5 : 0.3);
    this.glowT = 0;
    if (!had) return;
    this.sprite.relax();
    // 松手 Q 弹
    this.sprite.sx.v -= 3.2;
    this.sprite.sy.v += 4;
    this.sprite.rot.v += this.sprite.rot.x * -3;
    window.clearTimeout(this.restTimer);
    this.restTimer = window.setTimeout(() => {
      if (!this.down && !this.dead) this.sprite.setPose('idle');
    }, had === 'sniff' ? 1100 : 900);
    if (had === 'sniff') this.sprite.setPose('paw');
  }

  private poke(cx: number, cy: number): void {
    const now = performance.now();
    if (now - this.lastPoke < 160) return;
    this.lastPoke = now;
    this.d.audio.meow();
    this.sprite.setPose('paw');
    this.sprite.rot.v += (Math.random() < 0.5 ? -1 : 1) * 40;
    this.sprite.sx.v += 3;
    this.sprite.sy.v -= 4;
    this.heartAtClient(cx, cy - 20);
    this.heartsBurst(1);
    this.glow = Math.max(this.glow, 0.5);
    window.clearTimeout(this.restTimer);
    this.restTimer = window.setTimeout(() => {
      if (!this.down && !this.dead) this.sprite.setPose('idle');
    }, 1200);
  }

  private applySquish(e: PointerEvent): void {
    const r = this.catRect();
    const k = this.k();
    const dx = (e.clientX - (r.left + r.width / 2)) / k;
    const dy = (e.clientY - (r.top + r.height * 0.55)) / k;
    this.sprite.setTarget(
      1 + clamp(dx / 180, -0.14, 0.18),
      1 - clamp(dx / 260, -0.12, 0.12) - clamp(Math.abs(dy) / 700, 0, 0.05),
      clamp(dx / 40, -6, 6),
      clamp(dx * 0.08, -12, 12),
      clamp(dy * 0.05, -8, 8),
    );
  }

  private squishTick(): void {
    this.squishN++;
    this.d.audio.squish((this.squishN % 8) / 8);
    if (this.squishN % 4 === 0) this.softMew();
    if (this.squishN % 3 === 0) this.heartsBurst(1);
  }

  private softMew(): void {
    const t = performance.now();
    if (t - this.lastMew < 900) return;
    this.lastMew = t;
    this.d.audio.softMeow();
  }

  // ---------- 小爱心 ----------
  private heartAtClient(cx: number, cy: number): void {
    if (this.floats.childElementCount > 16) return;
    const sr = this.stage.getBoundingClientRect();
    const k = this.k();
    const e = h('span', 'cl-float', HEART_SVG);
    e.style.left = `${(cx - sr.left) / k + (Math.random() - 0.5) * 20}px`;
    e.style.top = `${(cy - sr.top) / k}px`;
    e.style.setProperty('--dx', `${((Math.random() - 0.5) * 46).toFixed(0)}px`);
    e.style.setProperty('--dr', `${((Math.random() - 0.5) * 30).toFixed(0)}deg`);
    e.style.setProperty('--s', (0.8 + Math.random() * 0.5).toFixed(2));
    this.floats.append(e);
    window.setTimeout(() => e.remove(), 1700);
  }
  /** 爱心只从耳朵 / 头顶外圈冒出，不盖住猫脸 */
  private heartsBurst(n: number): void {
    const r = this.catRect();
    for (let i = 0; i < n; i++) {
      const side = Math.random() < 0.5 ? -1 : 1;
      const fx = Math.random() < 0.8 ? 0.5 + side * (0.26 + Math.random() * 0.1) : 0.5 + (Math.random() - 0.5) * 0.2;
      this.heartAtClient(r.left + r.width * fx, r.top + r.height * (0.12 + Math.random() * 0.06));
    }
  }
  private sniffWord(): void {
    if (this.floats.childElementCount > 12) return;
    const sr = this.stage.getBoundingClientRect();
    const r = this.catRect();
    const k = this.k();
    const e = h('span', 'cl-danmaku');
    e.textContent = SNIFF_WORDS[Math.floor(Math.random() * SNIFF_WORDS.length)];
    const side = Math.random() < 0.5 ? 0.06 : 0.58;
    e.style.left = `${clamp((r.left - sr.left) / k + r.width * side / k, 8, this.stage.offsetWidth - 150)}px`;
    e.style.top = `${(r.top - sr.top) / k + r.height * (0.15 + Math.random() * 0.2) / k}px`;
    this.floats.append(e);
    window.setTimeout(() => e.remove(), 2400);
  }

  tick(dt: number, time: number, now: number): void {
    this.beginIfNeeded(now);
    this.sprite.step(dt, time);
    // 暖光
    this.glow += (this.glowT - this.glow) * (1 - Math.exp(-dt * 4));
    if (this.glow < 0.002 && this.glowT === 0) this.glow = 0;
    this.glowEl.style.opacity = this.glow.toFixed(3);
    // 持续冒爱心
    if (this.active && now - this.lastHeart > (this.active === 'sniff' ? 850 : 650)) {
      this.lastHeart = now;
      this.heartsBurst(1);
      if (this.active === 'sniff') {
        const r = this.catRect();
        this.d.juice.emitAtClient(r.left + r.width * 0.5, r.top + r.height * 0.2, 'heart', 1);
        if (Math.random() < 0.55) this.sniffWord();
      }
    }
  }

  destroy(): void {
    this.dead = true;
    window.clearTimeout(this.restTimer);
    this.d.audio.stopPurrLoop(0.1);
    this.unmountMute();
    this.d.host.innerHTML = '';
  }
}

// ============================================================
// 主控
// ============================================================
export class ClinicApp {
  readonly audio: AudioEngine;
  readonly juice: JuiceEngine;

  private shell!: HTMLElement;
  private device!: HTMLElement;
  private screen!: HTMLElement;
  private world!: HTMLElement;
  private view!: HTMLElement;
  private roomStage!: HTMLElement;
  private muteBtn!: HTMLButtonElement;
  private toastEl!: HTMLElement;

  private phase: ClinicPhase = 'title';
  private selectedBreed: CatBreed = 'white';
  private vipBreed: CatBreed = 'white';
  private storyIdx = -1;
  private reportEnteredAt = 0;
  private replayArmedAt = 0;
  private storyNextAt = 0;
  private roomState: Record<string, unknown> = {};
  private roomResults: ClinicRoomResults = {};
  private transTo: ClinicRoomId | null = null;
  private roomCleanup: (() => void) | null = null;
  private roomToken = 0;
  private roomMuteOff = new Set<() => void>();
  private vip: VipRoom | null = null;
  private timers = new Set<number>();
  private titleTimer = 0;
  private previewToken = 0;
  private raf = 0;
  private lastTs = 0;

  constructor(root: HTMLElement) {
    this.selectedBreed = resolveInitialBreed();
    this.vipBreed = this.selectedBreed;
    this.buildDom(root);
    this.audio = new AudioEngine();
    this.juice = new JuiceEngine({
      shakeTarget: this.world,
      fxCanvas: this.screen.querySelector('canvas.fx') as HTMLCanvasElement,
      flashEl: this.screen.querySelector('.flash') as HTMLElement,
      frameEl: this.device,
    });
    preloadBreed(this.selectedBreed);
    for (const k of ['away', 'warn', 'watch'] as const) preloadUrl(INSTRUCTOR(k));
    this.bindGlobal();
    this.exposeState();
    this.fit();
    window.addEventListener('resize', () => this.fit());
    window.addEventListener('orientationchange', () => this.fit());
    this.syncMute();
    this.audio.onChange(() => this.syncMute());
    this.raf = requestAnimationFrame(this.loop);

    // 直达：?room=1|2|3|finale|report|vip 跳过剧情与转场
    const q = new URLSearchParams(location.search).get('room');
    if (q === '1' || q === '2' || q === '3') this.enterRoom((`room${q}`) as ClinicRoomId, false);
    else if (q === 'finale') this.enterRoom('finale', false);
    else if (q === 'report') this.showReport();
    else if (q === 'vip' || q === 'freeplay') this.showFreeplay();
    else this.showTitle();
  }

  // ======================= 基础 =======================
  private later(fn: () => void, ms: number): number {
    const id = window.setTimeout(() => {
      this.timers.delete(id);
      fn();
    }, ms);
    this.timers.add(id);
    return id;
  }

  private get catNick(): string {
    return BREED_DEFAULTS[this.selectedBreed].nick;
  }
  private poseUrl(p: CatPose): string {
    return getBreedPoseUrl(this.selectedBreed, p);
  }

  private exposeState(): void {
    const self = this;
    const snap = {
      mode: 'clinic-v4',
      get phase() {
        return self.phase;
      },
      get selectedCat() {
        return self.selectedBreed;
      },
      get vipCat() {
        return self.vipBreed;
      },
      get catName() {
        return self.catNick;
      },
      get storyIndex() {
        return self.storyIdx;
      },
      get muted() {
        return self.audio.muted;
      },
      get roomState() {
        return self.roomState;
      },
      get roomResults() {
        return self.roomResults;
      },
      get transitionTo() {
        return self.transTo;
      },
      get vipTool() {
        return self.vip ? self.vip.tool : null;
      },
    } as ClinicSnapshot;
    Object.defineProperty(window, '__GAME_STATE__', { value: snap, configurable: true, enumerable: true });
  }

  /** 选猫：持久化 + 预加载 + 真实猫叫 + 同步观测状态 */
  private selectBreed(b: CatBreed): void {
    this.selectedBreed = b;
    try {
      localStorage.setItem(STORAGE_KEY, b);
    } catch {
      /* ignore */
    }
    preloadBreed(b);
    this.audio.unlock();
    this.audio.meow();
  }

  private buildDom(root: HTMLElement): void {
    root.innerHTML = '';
    this.shell = h('div', 'shell cl-shell');
    this.device = h('div', 'device');
    const label = h('div', 'device-label', `<span class="led"></span><span>戒猫瘾基地 · 猫咖营业中</span><span class="led led-off"></span>`);
    const foot = h('div', 'device-foot', `<i></i><i></i><i></i><i></i><i></i><i></i><span class="dev-btn"></span>`);
    this.screen = h('div', 'screen cl-screen');
    this.screen.innerHTML = `
      <div class="cl-world">
        <div class="cl-room-stage hidden" data-testid="room-stage"></div>
        <div class="cl-view hidden" data-testid="clinic-view"></div>
      </div>
      <canvas class="fx"></canvas>
      <div class="flash"></div>
      <button type="button" class="cl-mute" data-testid="clinic-mute" aria-label="静音开关"></button>
      <div class="cl-toast" data-testid="toast"></div>`;
    this.device.append(label, this.screen, foot);
    this.shell.append(this.device);
    root.append(this.shell);
    const q = <T extends Element>(s: string) => this.screen.querySelector(s) as T;
    this.world = q('.cl-world');
    this.roomStage = q('.cl-room-stage');
    this.view = q('.cl-view');
    this.muteBtn = q('.cl-mute');
    this.toastEl = q('.cl-toast');
  }

  private fit(): void {
    const mobile = window.innerWidth <= 520 || window.innerHeight <= 560;
    this.shell.classList.toggle('mode-mobile', mobile);
    this.shell.classList.toggle('mode-desktop', !mobile);
    if (!mobile) {
      const dw = this.device.offsetWidth || 430;
      const dh = this.device.offsetHeight || 930;
      const s = Math.min(1, (window.innerHeight - 16) / dh, (window.innerWidth - 16) / dw);
      this.shell.style.setProperty('--fit', String(Math.max(0.4, s)));
    }
  }

  private syncMute(): void {
    this.muteBtn.innerHTML = this.audio.muted ? ICON_SOUND_OFF : ICON_SOUND_ON;
    this.muteBtn.classList.toggle('is-muted', this.audio.muted);
    this.muteBtn.setAttribute('aria-pressed', String(this.audio.muted));
  }

  private bindGlobal(): void {
    this.screen.addEventListener('contextmenu', (e) => e.preventDefault());
    this.screen.addEventListener('dragstart', (e) => e.preventDefault());
    this.muteBtn.addEventListener('click', () => {
      this.audio.unlock();
      const m = this.audio.toggleMute();
      if (!m) this.audio.click();
    });
  }

  private toast(t: string): void {
    this.toastEl.textContent = t;
    this.toastEl.classList.remove('show');
    void this.toastEl.offsetWidth;
    this.toastEl.classList.add('show');
    this.later(() => this.toastEl.classList.remove('show'), 2200);
  }

  /** 统一切阶段前的清理：房间 cleanup、VIP 销毁、定时器、呼噜、视图。幂等。 */
  private reset(): void {
    this.leaveRoom();
    if (this.vip) {
      this.vip.destroy();
      this.vip = null;
    }
    window.clearTimeout(this.titleTimer);
    this.timers.forEach((t) => window.clearTimeout(t));
    this.timers.clear();
    this.previewToken++;
    this.storyIdx = -1;
    this.transTo = null;
    this.audio.stopPurrLoop(0.1);
    this.view.classList.add('hidden');
    this.view.innerHTML = '';
    this.view.className = 'cl-view hidden';
  }

  private openView(cls: string, html: string): void {
    this.view.className = `cl-view ${cls}`;
    this.view.innerHTML = html;
    this.view.scrollTop = 0;
    this.setGlobalMute(true);
  }

  /** 全局静音钮只在封面 / 绘本 / 诊断书可见；其余阶段由房内 / VIP 顶栏自己的静音钮接管（testid 恒唯一） */
  private setGlobalMute(visible: boolean): void {
    this.muteBtn.classList.toggle('hidden', !visible);
    if (visible) this.muteBtn.setAttribute('data-testid', 'clinic-mute');
    else this.muteBtn.removeAttribute('data-testid');
  }

  private q<T extends Element = HTMLElement>(sel: string): T {
    return this.view.querySelector(sel) as T;
  }

  // ======================= 封面 =======================
  private showTitle(): void {
    this.reset();
    this.phase = 'title';
    this.openView(
      'v-title',
      `
      <div class="tt-cat" data-testid="clinic-title-cat" role="button" tabindex="0" aria-label="戳一下小猫">
        <img src="${this.poseUrl('idle')}" alt="${BREED_DEFAULTS[this.selectedBreed].name}" data-testid="clinic-title-cat-img" draggable="false" />
      </div>
      <h1 class="tt-title" data-testid="clinic-title">戒猫瘾基地</h1>
      <p class="tt-sub" data-testid="clinic-subtitle"><span>人一旦染上猫，这辈子就完了。</span><span>昨晚你对着手机里的猫傻笑到凌晨三点，亲友连夜把你押送到了这里。</span></p>
      <button type="button" class="cl-btn tt-start" data-testid="clinic-start">办理入院</button>`,
    );
    const cat = this.q('.tt-cat');
    const img = this.q<HTMLImageElement>('.tt-cat img');
    cat.addEventListener('click', () => {
      this.audio.unlock();
      img.src = this.poseUrl('paw');
      this.audio.meow();
      const r = img.getBoundingClientRect();
      this.juice.emitAtClient(r.left + r.width * 0.5, r.top + r.height * 0.28, 'heart', 4);
      cat.classList.remove('poke');
      void cat.offsetWidth;
      cat.classList.add('poke');
      window.clearTimeout(this.titleTimer);
      this.titleTimer = window.setTimeout(() => {
        img.src = this.poseUrl('idle');
      }, 1300);
    });
    this.q('.tt-start').addEventListener('click', () => {
      this.audio.unlock();
      this.audio.paperFlip();
      this.showStory(0);
    });
  }

  // ======================= 开场 2 步 =======================
  private showStory(i: 0 | 1): void {
    this.reset();
    this.phase = 'story';
    this.storyIdx = i;
    const dots = `<span class="st-dots" aria-hidden="true">${[0, 1].map((k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</span>`;
    const bar = `
      <div class="st-bar">
        <span class="st-prog" data-testid="story-progress">${dots}<b>${i + 1} / 2</b></span>
        <button type="button" class="st-skip" data-testid="story-skip">跳过</button>
      </div>`;
    let body = '';
    if (i === 0) {
      const d = BREED_DEFAULTS[this.selectedBreed];
      body = `
        <div class="st-head" data-testid="story-text"><h2>入院登记 · 请指认你的致瘾源</h2><p>选一只最让你把持不住的猫，它会陪你走完全部课程</p></div>
        <div class="st-preview"><img src="${this.poseUrl('paw')}" alt="${d.name}" data-testid="cat-preview-img" draggable="false" /></div>
        <p class="st-cap" data-testid="cat-preview-name">${d.name} · ${d.nick}</p>
        <div class="st-grid" role="group" aria-label="6 选 1 认领致瘾源">
          ${BREEDS.map(
            (b) => `
            <button type="button" class="st-pick" data-testid="cat-pick-${b}" data-breed="${b}" aria-pressed="${b === this.selectedBreed}">
              <img src="${getBreedPoseUrl(b, 'idle')}" alt="" draggable="false" /><span>${PICK_SHORT[b]}</span>
            </button>`,
          ).join('')}
        </div>
        <button type="button" class="cl-btn st-next" data-testid="story-next">就认领这只！</button>`;
    } else {
      body = `
        <div class="st-inst"><img src="${INSTRUCTOR('watch')}" alt="戒猫总教官" style="height:150px;object-fit:contain" draggable="false" /></div>
        <p class="st-bubble" data-testid="story-text">总教官：「今天就这三门硬核脱敏课，全部忍住不犯瘾，晚上 21:00 准你领毕业证回家！」</p>
        <ul class="st-sched" data-testid="story-schedule">
          ${SCHEDULE.map((s) => `<li><b>${s.time}</b><span>${s.text}</span></li>`).join('')}
        </ul>
        <button type="button" class="cl-btn st-next" data-testid="story-next">进入 09:00 隔离课</button>`;
    }
    this.openView('v-story', `${bar}<div class="st-body" data-frame="${i}">${body}</div>`);

    this.q('.st-skip').addEventListener('click', () => {
      this.audio.unlock();
      this.audio.paperFlip();
      this.enterRoom('room1', false);
    });
    this.q('.st-next').addEventListener('click', () => {
      const now = performance.now();
      if (now - this.storyNextAt < 220) return;
      this.storyNextAt = now;
      this.audio.unlock();
      this.audio.paperFlip();
      if (i < 1) this.showStory(1);
      else {
        this.audio.stamp();
        this.juice.addTrauma(0.15);
        this.enterRoom('room1', false);
      }
    });
    if (i === 0) {
      this.view.querySelectorAll<HTMLButtonElement>('.st-pick').forEach((btn) =>
        btn.addEventListener('click', () => this.pickInStory(btn.dataset.breed as CatBreed)),
      );
      // 进入选猫格时预热全部品种的 paw 姿态，切换时无空白帧
      for (const b of BREEDS) preloadUrl(getBreedPoseUrl(b, 'paw'));
    }
  }

  private pickInStory(b: CatBreed): void {
    this.selectBreed(b);
    this.view.querySelectorAll<HTMLButtonElement>('.st-pick').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.breed === b)));
    const d = BREED_DEFAULTS[b];
    this.q('.st-cap').textContent = `${d.name} · ${d.nick}`;
    const img = this.q<HTMLImageElement>('.st-preview img');
    const token = ++this.previewToken;
    const url = new URL(getBreedPoseUrl(b, 'paw'), document.baseURI).href;
    const apply = () => {
      if (token !== this.previewToken || this.phase !== 'story') return;
      img.src = url;
      img.alt = d.name;
      img.classList.remove('spring');
      void img.offsetWidth;
      img.classList.add('spring');
    };
    const probe = new Image();
    probe.src = url;
    if (probe.complete) apply();
    else void (probe.decode ? probe.decode().then(apply, apply) : Promise.resolve().then(apply));
    const r = img.getBoundingClientRect();
    this.juice.emitAtClient(r.left + r.width * 0.5, r.top + r.height * 0.3, 'heart', 3);
  }

  // ======================= 房间串联 =======================
  /** 卸载当前房间：先调房间 cleanup，再停呼噜、清舞台与 roomState、解绑房内静音钮。幂等。 */
  private leaveRoom(): void {
    this.roomToken++;
    const fn = this.roomCleanup;
    this.roomCleanup = null;
    if (fn) {
      try {
        fn();
      } catch (e) {
        console.error('[clinic] room cleanup failed', e);
      }
    }
    this.roomMuteOff.forEach((off) => off());
    this.roomMuteOff.clear();
    this.audio.stopPurrLoop(0.1);
    this.roomStage.innerHTML = '';
    this.roomStage.classList.add('hidden');
    delete this.roomStage.dataset.room;
    this.roomState = {};
  }

  private mountMuteBtn(host: HTMLElement, testId = 'mute-btn'): () => void {
    const btn = h('button', 'cl-mute in-room') as HTMLButtonElement;
    btn.type = 'button';
    btn.setAttribute('data-testid', testId);
    btn.setAttribute('aria-label', '静音开关');
    const sync = () => {
      btn.innerHTML = this.audio.muted ? ICON_SOUND_OFF : ICON_SOUND_ON;
      btn.classList.toggle('is-muted', this.audio.muted);
      btn.setAttribute('aria-pressed', String(this.audio.muted));
    };
    const onClick = () => {
      this.audio.unlock();
      const m = this.audio.toggleMute();
      if (!m) this.audio.click();
    };
    btn.addEventListener('click', onClick);
    const off = this.audio.onChange(sync);
    sync();
    host.append(btn);
    let done = false;
    const unbind = () => {
      if (done) return;
      done = true;
      off();
      btn.removeEventListener('click', onClick);
      btn.remove();
      this.roomMuteOff.delete(unbind);
    };
    this.roomMuteOff.add(unbind);
    return unbind;
  }

  /** card=true：先展示 1.1 秒时间线转场卡（点击可立刻进场）；URL 直达不展示。 */
  private enterRoom(id: ClinicRoomId, card: boolean): void {
    this.reset();
    this.phase = id;
    this.setGlobalMute(false);
    if (!card || id === 'room1') {
      this.mountRoom(id);
      return;
    }
    const t = TRANS[id];
    const token = this.roomToken;
    this.phase = 'transition';
    this.transTo = id;
    this.openView(
      'v-trans',
      `
      <ol class="tr-clock" aria-hidden="true">${CLOCKS.map((c, k) => `<li class="${k < t.clock ? 'past' : k === t.clock ? 'now' : ''}"><i></i><span>${c}</span></li>`).join('')}</ol>
      <div class="tr-main" data-testid="transition-card">
        <img class="tr-img" src="${INSTRUCTOR(t.img)}" alt="戒猫总教官" draggable="false" />
        <h2 class="tr-title" data-testid="transition-title">${t.title}</h2>
        <p class="tr-line" data-testid="transition-line">${t.line}</p>
      </div>
      <div class="tr-bar"><i style="animation-duration:${TRANS_MS}ms"></i></div>
      <span class="tr-tap">轻点跳过</span>`,
    );
    this.setGlobalMute(false);
    let fired = false;
    const skipHandler = () => {
      if (fired) return;
      fired = true;
      this.view.removeEventListener('click', skipHandler);
      if (token !== this.roomToken || this.phase !== 'transition' || this.transTo !== id) return;
      this.phase = id;
      this.transTo = null;
      this.view.classList.add('hidden');
      this.view.innerHTML = '';
      this.mountRoom(id);
    };
    this.view.addEventListener('click', skipHandler);
    this.later(() => {
      this.view.removeEventListener('click', skipHandler);
      skipHandler();
    }, TRANS_MS);
  }

  private mountRoom(id: ClinicRoomId): void {
    this.audio.unlock();
    this.view.classList.add('hidden');
    this.setGlobalMute(false);
    this.roomStage.classList.remove('hidden');
    this.roomStage.dataset.room = id;
    const token = this.roomToken;
    const alive = () => token === this.roomToken && this.phase === id;
    const ctx: ClinicRoomContext = {
      root: this.roomStage,
      audio: this.audio,
      juice: this.juice,
      catBreed: this.selectedBreed,
      catName: this.catNick,
      poseUrl: (pose) => getBreedPoseUrl(this.selectedBreed, pose),
      onComplete: (data: RoomCompleteData) => {
        if (!alive()) return;
        this.roomResults[id] = data;
      },
      onNext: () => {
        if (!alive()) return;
        const nx = ROOM_NEXT[id];
        if (nx === 'report') this.showReport();
        else this.enterRoom(nx, true);
      },
      setRoomState: (patch) => {
        if (!alive()) return;
        this.roomState = { ...this.roomState, ...patch };
      },
      mountMuteBtn: (host) => (alive() ? this.mountMuteBtn(host) : () => undefined),
    };
    delete this.roomResults[id];
    try {
      this.roomCleanup = ROOM_MODULES[id].mount(ctx);
    } catch (e) {
      console.error(`[clinic] mount ${id} failed`, e);
      this.toast('诊室临时停电，先去下一站～');
    }
  }

  // ======================= 全院总诊断书 =======================
  private showReport(): void {
    this.reset();
    this.phase = 'report';
    this.reportEnteredAt = performance.now();
    this.replayArmedAt = 0;
    const d = BREED_DEFAULTS[this.selectedBreed];
    const rows = buildReportRows(this.roomResults);
    const li = (r: (typeof rows)[number]) => `
      <li data-testid="stat-${r.id}" class="${r.played ? '' : 'is-default'}">
        <div class="rp-row-head"><time>${r.time}</time><b>${r.title}</b></div>
        <p class="rp-sum">${esc(r.summary)}</p>
        <p class="rp-ver">${esc(r.verdict)}</p>
      </li>`;
    this.openView(
      'v-report',
      `
      <h1 class="rp-title" data-testid="report-title"><span>戒猫瘾基地 · 全院总诊断书</span></h1>
      <div class="rp-body" data-testid="report-card">
        <div class="rp-hero">
          <div class="rp-cat"><img src="${this.poseUrl('belly')}" alt="${d.name}翻肚皮融化成猫饼" data-testid="report-cat-img" draggable="false" /></div>
          <div class="rp-stamp" data-testid="report-stamp" aria-label="无药可救 · 欢迎常来猫咖"><b>无药可救</b><small>欢迎常来猫咖</small></div>
        </div>
        <p class="rp-src" data-testid="report-source">主治致瘾源：${d.name} · ${d.nick}<em>病历号 ${CASE_NO}</em></p>
        <ol class="rp-list" data-testid="report-lines">${rows.map(li).join('')}</ol>
      </div>
      <div class="rp-foot">
        <div class="rp-go" data-testid="go-vip"><button type="button" class="cl-btn rp-free" data-testid="clinic-freeplay">进猫咖 VIP 包间随便撸</button></div>
        <div class="rp-row">
          <button type="button" class="rp-paper" data-testid="clinic-save">保存诊断书长图</button>
          <button type="button" class="rp-paper" data-testid="clinic-replay">换只猫再戒一次</button>
        </div>
      </div>`,
    );
    this.later(() => {
      this.audio.stamp();
      this.juice.addTrauma(0.25);
    }, 160);
    this.q('.rp-free').addEventListener('click', () => {
      if (performance.now() - this.reportEnteredAt < 600) return;
      this.audio.unlock();
      this.audio.paperFlip();
      this.showFreeplay();
    });
    this.q('[data-testid=clinic-replay]').addEventListener('click', () => {
      const now = performance.now();
      if (now - this.reportEnteredAt < 800) return;
      const replayBtn = this.q<HTMLButtonElement>('[data-testid=clinic-replay]');
      const hasResults = Object.keys(this.roomResults).length > 0;
      if (hasResults) {
        if (!this.replayArmedAt) {
          this.replayArmedAt = now;
          replayBtn.textContent = '确认重来？';
          replayBtn.classList.add('is-replay-armed');
          this.later(() => {
            if (this.phase !== 'report' || !this.replayArmedAt) return;
            this.replayArmedAt = 0;
            replayBtn.textContent = '换只猫再戒一次';
            replayBtn.classList.remove('is-replay-armed');
          }, 3500);
          return;
        }
        if (now - this.replayArmedAt < 350) return;
      }
      this.audio.unlock();
      this.audio.paperFlip();
      this.roomResults = {};
      this.replayArmedAt = 0;
      this.showStory(0);
    });
    const save = this.q<HTMLButtonElement>('[data-testid=clinic-save]');
    save.addEventListener('click', () => void this.saveCard(save));
  }

  private async saveCard(btn: HTMLButtonElement): Promise<void> {
    this.audio.unlock();
    this.audio.click();
    btn.disabled = true;
    const old = btn.textContent;
    btn.textContent = '正在盖章…';
    try {
      const blob = await renderClinicPng({ catBreed: this.selectedBreed, catName: this.catNick, roomResults: this.roomResults });
      downloadBlob(blob, `戒猫瘾基地-全院总诊断书-${CASE_NO}.png`);
      this.audio.winChime();
      this.toast('诊断书长图已保存～');
    } catch {
      this.toast('保存失败，请长按截图');
    } finally {
      btn.disabled = false;
      btn.textContent = old;
    }
  }

  // ======================= 猫咖 VIP 撸猫包间 =======================
  private showFreeplay(): void {
    this.reset();
    this.phase = 'freeplay';
    this.vipBreed = this.selectedBreed;
    this.openView('v-vip', '');
    this.setGlobalMute(false);
    preloadBreed(this.vipBreed);
    this.vip = new VipRoom({
      audio: this.audio,
      juice: this.juice,
      host: this.view,
      breed: this.vipBreed,
      onBack: () => {
        this.audio.unlock();
        this.audio.paperFlip();
        this.showReport();
      },
      onPickBreed: (b) => {
        this.vipBreed = b;
        preloadBreed(b);
      },
      mountMute: (host) => this.mountMuteBtn(host, 'clinic-mute'),
    });
  }

  // ======================= 主循环 =======================
  private loop = (ts: number): void => {
    const dt = Math.min(0.05, this.lastTs ? (ts - this.lastTs) / 1000 : 0.016);
    this.lastTs = ts;
    if (this.vip) this.vip.tick(dt, ts / 1000, ts);
    this.raf = requestAnimationFrame(this.loop);
  };
}

