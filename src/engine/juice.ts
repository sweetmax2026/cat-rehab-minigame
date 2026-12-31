/**
 * Juice 引擎：trauma 震屏、hit-stop、squash & stretch、全屏轻量粒子层、限频闪光。
 * 遵循 game-feel skill：
 *  - 震屏只作用于「舞台视觉容器」的 transform，不改变任何关卡内坐标 / 命中区域；
 *  - trauma 用真实时间衰减，shake = trauma²，叠加正弦噪声而非逐帧随机；
 *  - hit-stop 仅冻结视觉（CSS 动画暂停 + 粒子暂停），≤150ms，且不阻塞输入；
 *  - 「减弱晃动」：震屏降到 25%，关闭 hit-stop 与大面积闪光（改为淡色调）；
 *  - 闪光限频 ≤3 次/秒（WCAG 2.3.1）。
 */
import { drawPaw, HEART_PATH, INK } from './catArt';

export type ParticleKind = 'heart' | 'paw' | 'spark' | 'confetti' | 'stampDust';

interface Particle {
  kind: ParticleKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  g: number;
  rot: number;
  vr: number;
  size: number;
  life: number;
  max: number;
  color: string;
  flip: number;
}

export interface JuiceOptions {
  /** 被震动的舞台视觉容器 */
  shakeTarget: HTMLElement;
  /** 全屏粒子层 canvas（pointer-events:none） */
  fxCanvas: HTMLCanvasElement;
  /** 闪光层 */
  flashEl: HTMLElement;
  /** 用于 hit-stop 时暂停 CSS 动画的根元素 */
  frameEl: HTMLElement;
}

const LS_REDUCE = 'catrehab.reduceMotion';
const HEART_P = new Path2D(HEART_PATH);
const HEART_COLORS = ['#FF7E95', '#FF5C7A', '#F9A3B5', '#E8456B'];
const CONFETTI_COLORS = ['#C93B2B', '#1E3A5F', '#F2B84B', '#F8A5B5', '#5BA88C', '#FFFDF6'];

export class JuiceEngine {
  private opts: JuiceOptions;
  private ctx2d: CanvasRenderingContext2D;
  private particles: Particle[] = [];
  private _trauma = 0;
  private shakeRaf = 0;
  private fxRaf = 0;
  private lastShakeTs = 0;
  private lastFxTs = 0;
  private frozenUntil = 0;
  private freezeTimer = 0;
  private flashStamps: number[] = [];
  private _reduceMotion: boolean;
  private dpr = 1;
  private cssW = 390;
  private cssH = 844;
  private ro: ResizeObserver | null = null;
  private listeners = new Set<() => void>();

  /** 衰减速度（trauma/秒）、最大位移 px、最大转角 deg */
  decay = 1.6;
  maxOffset = 11;
  maxRoll = 0.9;

  constructor(opts: JuiceOptions) {
    this.opts = opts;
    this.ctx2d = opts.fxCanvas.getContext('2d')!;
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(LS_REDUCE);
    } catch {
      /* ignore */
    }
    this._reduceMotion =
      saved !== null ? saved === '1' : window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    this.resize();
    if (typeof ResizeObserver !== 'undefined') {
      this.ro = new ResizeObserver(() => this.resize());
      this.ro.observe(opts.fxCanvas);
    }
  }

  // ---------- 设置 ----------
  get reduceMotion(): boolean {
    return this._reduceMotion;
  }
  setReduceMotion(v: boolean): void {
    this._reduceMotion = v;
    try {
      localStorage.setItem(LS_REDUCE, v ? '1' : '0');
    } catch {
      /* ignore */
    }
    if (v) this.endHitStop();
    this.listeners.forEach((cb) => cb());
  }
  onSettingsChange(cb: () => void): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  // ---------- 震屏 ----------
  get trauma(): number {
    return this._trauma;
  }
  /** small 0.1~0.2 / medium 0.3~0.5 / large 0.7~1.0 */
  addTrauma(amount: number): void {
    const a = this._reduceMotion ? amount * 0.5 : amount;
    this._trauma = Math.min(1, this._trauma + Math.max(0, a));
    if (!this.shakeRaf) {
      this.lastShakeTs = performance.now();
      this.shakeRaf = requestAnimationFrame(this.shakeTick);
    }
  }
  private shakeTick = (ts: number): void => {
    const dt = Math.min(0.05, (ts - this.lastShakeTs) / 1000);
    this.lastShakeTs = ts;
    this._trauma = Math.max(0, this._trauma - this.decay * dt);
    const el = this.opts.shakeTarget;
    if (this._trauma <= 0) {
      el.style.transform = '';
      this.shakeRaf = 0;
      return;
    }
    const strength = this._reduceMotion ? 0.25 : 1;
    const s = this._trauma * this._trauma * strength;
    const t = ts / 1000 * 32;
    const dx = this.maxOffset * s * (Math.sin(t * 1.7) + 0.5 * Math.sin(t * 3.1));
    const dy = this.maxOffset * s * (Math.sin(t * 2.3 + 1) + 0.5 * Math.sin(t * 2.9));
    const rot = this.maxRoll * s * Math.sin(t * 1.1);
    el.style.transform = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) rotate(${rot.toFixed(3)}deg)`;
    this.shakeRaf = requestAnimationFrame(this.shakeTick);
  };

  // ---------- hit-stop ----------
  /** 视觉定格（ms ≤150）；多次调用共用同一截止时间；减弱晃动时忽略。 */
  hitStop(ms = 80): void {
    if (this._reduceMotion) return;
    const dur = Math.min(150, Math.max(0, ms));
    if (dur <= 0) return;
    const now = performance.now();
    this.frozenUntil = Math.max(this.frozenUntil, now + dur);
    this.opts.frameEl.classList.add('hitstop');
    window.clearTimeout(this.freezeTimer);
    this.freezeTimer = window.setTimeout(() => this.endHitStop(), this.frozenUntil - now + 4);
  }
  isFrozen(): boolean {
    return performance.now() < this.frozenUntil;
  }
  private endHitStop(): void {
    this.frozenUntil = 0;
    window.clearTimeout(this.freezeTimer);
    this.opts.frameEl.classList.remove('hitstop');
  }

  // ---------- squash & stretch ----------
  squashPop(el: Element, o: { sx?: number; sy?: number; ms?: number } = {}): void {
    const sx = o.sx ?? 1.22;
    const sy = o.sy ?? 0.8;
    const base = getComputedStyle(el).transform;
    const prefix = base && base !== 'none' ? `${base} ` : '';
    (el as HTMLElement).animate?.(
      [
        { transform: `${prefix}scale(1,1)` },
        { transform: `${prefix}scale(${sx},${sy})`, offset: 0.22 },
        { transform: `${prefix}scale(${(2 - sx) * 0.96 + 0.04},${1 + (1 - sy) * 0.6})`, offset: 0.55 },
        { transform: `${prefix}scale(1,1)` },
      ],
      { duration: o.ms ?? 360, easing: 'cubic-bezier(.3,1.6,.5,1)' },
    );
  }

  // ---------- 闪光 ----------
  flash(color = '#ffffff', alpha = 0.55): void {
    const now = performance.now();
    this.flashStamps = this.flashStamps.filter((t) => now - t < 1000);
    if (this.flashStamps.length >= 3) return;
    this.flashStamps.push(now);
    const a = this._reduceMotion ? Math.min(alpha, 0.12) : alpha;
    const el = this.opts.flashEl;
    el.style.background = color;
    el.animate?.([{ opacity: a }, { opacity: 0 }], { duration: this._reduceMotion ? 260 : 180, easing: 'ease-out' });
  }

  // ---------- 粒子 ----------
  private resize(): void {
    const c = this.opts.fxCanvas;
    this.cssW = c.clientWidth || 390;
    this.cssH = c.clientHeight || 844;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.round(this.cssW * this.dpr);
    c.height = Math.round(this.cssH * this.dpr);
  }

  /** 把 client 坐标（含 transform:scale 的机框）换算为画布本地 css 坐标 */
  localPoint(clientX: number, clientY: number): { x: number; y: number } {
    const r = this.opts.fxCanvas.getBoundingClientRect();
    const sx = r.width ? this.cssW / r.width : 1;
    const sy = r.height ? this.cssH / r.height : 1;
    return { x: (clientX - r.left) * sx, y: (clientY - r.top) * sy };
  }
  emitAtClient(clientX: number, clientY: number, kind: ParticleKind, count = 10): void {
    const p = this.localPoint(clientX, clientY);
    this.emit(kind, p.x, p.y, count);
  }
  emitAtEl(el: Element, kind: ParticleKind, count = 10): void {
    const r = el.getBoundingClientRect();
    this.emitAtClient(r.left + r.width / 2, r.top + r.height / 2, kind, count);
  }

  emit(kind: ParticleKind, x: number, y: number, count = 10): void {
    const n = this._reduceMotion ? Math.ceil(count * 0.6) : count;
    for (let i = 0; i < n; i++) {
      if (this.particles.length > 420) this.particles.shift();
      this.particles.push(this.spawn(kind, x, y));
    }
    if (!this.fxRaf) {
      this.lastFxTs = performance.now();
      this.fxRaf = requestAnimationFrame(this.fxTick);
    }
  }

  private spawn(kind: ParticleKind, x: number, y: number): Particle {
    const a = Math.random() * Math.PI * 2;
    const base: Particle = {
      kind,
      x,
      y,
      vx: 0,
      vy: 0,
      g: 0,
      rot: Math.random() * 6.28,
      vr: (Math.random() - 0.5) * 4,
      size: 16,
      life: 0,
      max: 1,
      color: '#fff',
      flip: Math.random() * 6.28,
    };
    switch (kind) {
      case 'heart': {
        const sp = 90 + Math.random() * 190;
        base.vx = Math.cos(a) * sp * 0.8;
        base.vy = -Math.abs(Math.sin(a)) * sp - 60;
        base.g = 260;
        base.size = 15 + Math.random() * 20;
        base.max = 0.9 + Math.random() * 0.7;
        base.color = HEART_COLORS[(Math.random() * HEART_COLORS.length) | 0];
        base.vr *= 0.3;
        break;
      }
      case 'paw': {
        const sp = 120 + Math.random() * 220;
        base.vx = Math.cos(a) * sp;
        base.vy = Math.sin(a) * sp - 120;
        base.g = 420;
        base.size = 22 + Math.random() * 20;
        base.max = 0.9 + Math.random() * 0.5;
        base.color = Math.random() < 0.7 ? '#F8A5B5' : '#F6A85C';
        break;
      }
      case 'spark': {
        const sp = 140 + Math.random() * 260;
        base.vx = Math.cos(a) * sp;
        base.vy = Math.sin(a) * sp;
        base.g = 0;
        base.size = 8 + Math.random() * 10;
        base.max = 0.3 + Math.random() * 0.3;
        base.color = Math.random() < 0.5 ? '#FFD66B' : '#FFFFFF';
        break;
      }
      case 'confetti': {
        const sp = 160 + Math.random() * 300;
        base.vx = Math.cos(a) * sp;
        base.vy = -Math.abs(Math.sin(a)) * sp - 160;
        base.g = 520;
        base.size = 7 + Math.random() * 7;
        base.max = 1.1 + Math.random() * 0.9;
        base.color = CONFETTI_COLORS[(Math.random() * CONFETTI_COLORS.length) | 0];
        base.vr = (Math.random() - 0.5) * 14;
        break;
      }
      case 'stampDust': {
        const sp = 90 + Math.random() * 160;
        base.vx = Math.cos(a) * sp;
        base.vy = Math.sin(a) * sp * 0.55;
        base.g = 0;
        base.size = 6 + Math.random() * 12;
        base.max = 0.45 + Math.random() * 0.35;
        base.color = Math.random() < 0.5 ? '#B8A079' : '#8D7A57';
        break;
      }
    }
    return base;
  }

  private fxTick = (ts: number): void => {
    const dt = Math.min(0.05, (ts - this.lastFxTs) / 1000);
    this.lastFxTs = ts;
    const frozen = this.isFrozen();
    const c = this.ctx2d;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    c.clearRect(0, 0, this.cssW, this.cssH);
    const alive: Particle[] = [];
    for (const p of this.particles) {
      if (!frozen) {
        p.life += dt;
        if (p.life >= p.max) continue;
        const drag = p.kind === 'stampDust' || p.kind === 'spark' ? 0.92 : 0.995;
        p.vx *= drag;
        p.vy = p.vy * drag + p.g * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        p.flip += dt * 9;
      }
      alive.push(p);
      this.drawParticle(c, p);
    }
    this.particles = alive;
    if (alive.length) {
      this.fxRaf = requestAnimationFrame(this.fxTick);
    } else {
      this.fxRaf = 0;
      c.clearRect(0, 0, this.cssW, this.cssH);
    }
  };

  private drawParticle(c: CanvasRenderingContext2D, p: Particle): void {
    const t = p.life / p.max;
    const fade = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
    c.save();
    c.globalAlpha = Math.max(0, fade);
    c.translate(p.x, p.y);
    switch (p.kind) {
      case 'heart': {
        const pop = t < 0.15 ? 0.4 + (t / 0.15) * 0.8 : 1.2 - Math.min(0.2, (t - 0.15) * 0.3);
        const k = (p.size / 24) * pop;
        c.rotate(p.rot * 0.15);
        c.scale(k, k);
        c.translate(-12, -12);
        c.fillStyle = p.color;
        c.strokeStyle = INK;
        c.lineWidth = 1.9 / Math.max(0.5, k) * 0.9;
        c.lineJoin = 'round';
        c.fill(HEART_P);
        c.stroke(HEART_P);
        break;
      }
      case 'paw': {
        c.rotate(p.rot * 0.3);
        const pop = t < 0.12 ? 0.5 + (t / 0.12) * 0.6 : 1.1;
        drawPaw(c, 0, 0, p.size * pop, p.color);
        break;
      }
      case 'spark': {
        const s = Math.max(0.5, p.size * (1 - Math.max(0, t) * 0.6));
        c.rotate(p.rot);
        c.fillStyle = p.color;
        c.beginPath();
        c.moveTo(0, -s);
        c.quadraticCurveTo(0, 0, s, 0);
        c.quadraticCurveTo(0, 0, 0, s);
        c.quadraticCurveTo(0, 0, -s, 0);
        c.quadraticCurveTo(0, 0, 0, -s);
        c.fill();
        break;
      }
      case 'confetti': {
        c.rotate(p.rot);
        c.scale(1, Math.cos(p.flip));
        c.fillStyle = p.color;
        c.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        break;
      }
      case 'stampDust': {
        const r = Math.max(0.5, p.size * (0.6 + Math.max(0, t) * 1.6));
        c.fillStyle = p.color;
        c.globalAlpha = Math.max(0, fade) * 0.55;
        c.beginPath();
        c.arc(0, 0, r, 0, Math.PI * 2);
        c.fill();
        break;
      }
    }
    c.restore();
  }

  /** 关卡切换 / 回到标题时调用：清掉震屏、hit-stop、粒子。 */
  clear(): void {
    this._trauma = 0;
    cancelAnimationFrame(this.shakeRaf);
    this.shakeRaf = 0;
    this.opts.shakeTarget.style.transform = '';
    this.endHitStop();
    this.particles = [];
    cancelAnimationFrame(this.fxRaf);
    this.fxRaf = 0;
    this.ctx2d.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx2d.clearRect(0, 0, this.opts.fxCanvas.width, this.opts.fxCanvas.height);
  }

  destroy(): void {
    this.clear();
    this.ro?.disconnect();
    this.listeners.clear();
  }
}
