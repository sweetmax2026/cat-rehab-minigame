/**
 * V3《戒猫瘾康复基地》三诊室连闯主控：
 * 标题页 → 1 号体检室（听诊器 → 捏脸 → 闻脑门）→ 2 号诊室（写检讨）→ 3 号诊室（自习室）→ 终局 3D 翻牌 → 全院总诊断书 → 自由撸猫。
 * 2/3/终局 房间由独立模块挂载到 roomStage，本文件只负责串联、清理与总诊断书。
 * - 无全局倒计时，节奏完全由玩家掌控；每步满 100% 后盖章 + 医嘱，由玩家点「下一项」。
 * - 5 张白猫姿态 PNG 全部预加载；切姿态 = 幽灵图淡出 + 弹簧 Q 弹（不是粗暴缩放）。
 * - 复用 .shell/.device/.screen 外壳（含桌面居中缩放）、AudioEngine、JuiceEngine。
 */
import { AudioEngine } from '../engine/audio';
import { createStampEl } from '../engine/catArt';
import { JuiceEngine } from '../engine/juice';
import { downloadBlob } from '../engine/share';
import { CASE_NO, renderClinicPng, type ClinicStats, type ClinicVerdicts } from './clinicShare';
import type { ClinicRoomContext, ClinicRoomModule, RoomCompleteData } from './roomTypes';
import { room2Keyboard } from './room2Keyboard';
import { room3Sneak } from './room3Sneak';
import { roomFinale } from './roomFinale';

export type ClinicPhase = 'title' | 'story' | 'step1' | 'step2' | 'step3' | 'room2' | 'room3' | 'finale' | 'report' | 'freeplay';
type RoomPhase = 'room2' | 'room3' | 'finale';
export type Pose = 'idle' | 'paw' | 'belly' | 'squish' | 'sniff';
type Mode = 'stethoscope' | 'squish' | 'sniff' | 'wave';

export interface ClinicSnapshot {
  mode: 'v2-clinic';
  phase: ClinicPhase;
  pose: Pose;
  /** 当前检查项进度 0~1（标题页 0；体检单 / 自由模式 1） */
  progress: number;
  stepDone: boolean;
  muted: boolean;
  stats: { purrMs: number; squishCount: number; sniffMs: number; pokeCount: number };
  /** 当前房间（2 号 / 3 号 / 终局）通过 setRoomState 上报的状态；切房间时清空 */
  roomState: Record<string, unknown>;
  /** 各房间已上报的战绩（未玩的房间无该键） */
  roomResults: Partial<Record<RoomPhase, RoomCompleteData>>;
  /** 声响警戒 0~1（仅 1 号诊室 step1~3 未完成时 > 0） */
  alertLevel: number;
  /** 教官正面盯梢中（警戒冲满后的 0.9 秒） */
  inspectorWatching: boolean;
  /** 开场绘本当前格：-1 不在剧情 | 0 | 1 | 2 */
  storyIndex: number;
  /** 关间时间线卡片正在展示的目标房间，否则 null */
  transition: RoomPhase | null;
}

const ROOM_MODULES: Record<RoomPhase, ClinicRoomModule> = {
  room2: room2Keyboard,
  room3: room3Sneak,
  finale: roomFinale,
};
const INSTRUCTOR = (k: 'away' | 'warn' | 'watch'): string => `./cats/instructor/instructor-${k}.png`;

/** 开场 3 格绘本 */
const STORY: { img: string; alt: string; text: string; btn: string }[] = [
  {
    img: './cats/poses/white-paw.png',
    alt: '白猫歪头举肉垫',
    text: '人一旦染上猫，这辈子就完了。因为每天偷吸猫片 6 小时、路过猫咖腿软，你已经被亲友连夜押送到「戒猫瘾基地」。',
    btn: '认命入院 →',
  },
  {
    img: INSTRUCTOR('watch'),
    alt: '戒猫总教官正面登场',
    text: '总教官宣读条例：本院实行封闭戒断。只有熬过【早体检 · 午检讨 · 晚自习】3 项脱敏考核，才有资格签字出院。',
    btn: '听从管教 →',
  },
  {
    img: './cats/poses/white-belly.png',
    alt: '白猫翻肚皮',
    text: '基地特意配发了代号“糯米”的高危诱惑源。记住条例第一条：它再软，也绝不是合法毒品……大概吧。',
    btn: '09:00 进入 1 号体检室 →',
  },
];

/** 关间时间线小卡片 */
const TRANS: Record<RoomPhase, { title: string; img: string; alt: string; line: string }> = {
  room2: { title: '下午 14:00 · 2 号检讨室', img: INSTRUCTOR('watch'), alt: '总教官盯梢', line: '把三行悔过书老实敲完。猫敢上键盘，立刻依法拎走！' },
  room3: { title: '晚上 19:00 · 3 号晚自习', img: INSTRUCTOR('away'), alt: '总教官背身巡逻', line: '熟背戒猫条例。我去窗外巡查，别以为我听不见吸猫声。' },
  finale: { title: '结业窗口 · 21:00', img: INSTRUCTOR('watch'), alt: '总教官盯梢', line: '居然撑到最后一关？签完这份戒断声明，立刻放你回归社会。' },
};
const TRANS_MS = 1300;

/** 声响警戒（教官敏感度）参数 */
const ALERT = {
  riseCalm: 0.75 / 1.4, // 持续吵 1.4 秒 → 75%
  riseWarn: 0.45, // 75% 之后约 0.55 秒冲到 100%：看到警告立刻松手即可躲过，贪吸不松手会被查到
  warnAt: 0.75,
  showAt: 0.55,
  decay: 0.9,
  dodgeQuietMs: 700,
  watchMs: 900,
  rollback: 0.18,
};

const ROOM_NEXT: Record<RoomPhase, RoomPhase | 'report'> = { room2: 'room3', room3: 'finale', finale: 'report' };

/** 玩家跳关未玩前几关时，总诊断书用的幽默兜底评语 */
const DEFAULT_ROOM: Record<RoomPhase, { summary: string; verdict: string }> = {
  room2: { summary: '检讨 0 字 · 键盘已被猫占领', verdict: '未到场，检讨由猫代写：「喵喵喵喵喵」。' },
  room3: { summary: '自习缺席 · 书桌被猫霸占', verdict: '未到场，猫已替你坐稳书桌，请勿打扰。' },
  finale: { summary: '翻牌未抽 · 默认留院', verdict: '没翻牌，护士直接盖章：不予毕业，终身陪猫。' },
};

const POSES: Pose[] = ['idle', 'paw', 'belly', 'squish', 'sniff'];
const poseUrl = (p: Pose): string => `./cats/poses/white-${p}.png`;

const STEP_TIME = { purr: 2.2, sniff: 2.5 };
const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));

function h<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', html = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html) e.innerHTML = html;
  return e;
}

const ICON_SOUND_ON =
  '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const ICON_SOUND_OFF =
  '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

const HAND_SVG =
  '<svg viewBox="0 0 48 58" width="40" height="48" aria-hidden="true"><path d="M21 4c-3 0-5.2 2.2-5.2 5.2V32l-4.6-4.2c-2.2-2-5.2-1.2-6.2 1.2-.8 1.8-.2 3.4 1 4.8L18 50c2.4 3.2 5.6 5 9.6 5h6c7.6 0 12-5 12-12.4V27c0-3-2.2-4.6-4.6-4.6-1.2 0-2.2.6-3 1.2-.4-2.2-2.2-3.4-4.2-3.4-1.2 0-2.4.5-3.2 1.3-.6-2-2.4-3.2-4.4-3.2-1 0-2 .3-2.8 1V9.2C26.2 6.2 24 4 21 4z" fill="#fffdf6" stroke="#23201d" stroke-width="2.6" stroke-linejoin="round"/><path d="M21 12v13M28 27v6M34 28v6" stroke="#d9cdb4" stroke-width="2" stroke-linecap="round" fill="none"/></svg>';

const HEART_PATH_SVG =
  '<svg viewBox="0 0 24 22" width="1em" height="1em" aria-hidden="true"><path d="M12 21C5 15.6 1.5 12 1.5 7.6 1.5 4.4 4 2 7 2c2 0 3.7 1 5 2.8C13.3 3 15 2 17 2c3 0 5.5 2.4 5.5 5.6 0 4.4-3.5 8-10.5 13.4z" fill="currentColor"/></svg>';

// ============================================================
// 白猫精灵：5 姿态预加载 + 幽灵淡出 + 弹簧形变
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
  pose: Pose = 'idle';
  sx = mkSpring(1);
  sy = mkSpring(1);
  rot = mkSpring(0);
  tx = mkSpring(0);
  ty = mkSpring(0);
  breathe = 1;
  private ghostTimer = 0;

  constructor(imgTestId?: string, alt = '白猫') {
    this.img.alt = alt;
    this.img.draggable = false;
    this.ghost.alt = '';
    this.ghost.draggable = false;
    this.ghost.setAttribute('aria-hidden', 'true');
    this.img.src = poseUrl('idle');
    this.img.dataset.pose = 'idle';
    if (imgTestId) this.img.setAttribute('data-testid', imgTestId);
    this.box.append(this.ghost, this.img);
    this.el.append(this.box);
  }

  setPose(p: Pose, kick = true): void {
    if (p === this.pose) return;
    // 幽灵层：先把旧姿态盖在上面，再淡出 → 绝不出现空白帧
    this.ghost.style.transition = 'none';
    this.ghost.src = this.img.src;
    this.ghost.style.opacity = '1';
    this.img.src = new URL(poseUrl(p), document.baseURI).href;
    this.img.dataset.pose = p;
    this.pose = p;
    window.clearTimeout(this.ghostTimer);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        this.ghost.style.transition = 'opacity 0.2s ease-out';
        this.ghost.style.opacity = '0';
      }),
    );
    if (kick) this.kick(p);
  }

  /** 弹簧冲量：压扁 → 弹起 → 回正 */
  kick(p: Pose | 'poke' = 'poke'): void {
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
    this.box.style.transform = `translate(${this.tx.x.toFixed(2)}px, ${this.ty.x.toFixed(2)}px) rotate(${this.rot.x.toFixed(
      2,
    )}deg) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
  }
}

// ============================================================
// 主控
// ============================================================
const STEP_INFO: Record<1 | 2 | 3, { chip: string; mode: Mode }> = {
  1: { chip: '听心率', mode: 'stethoscope' },
  2: { chip: '查浮肿', mode: 'squish' },
  3: { chip: '测气味', mode: 'sniff' },
};

const POKE_LINES = ['医生，轻点查呀～', '喵？有事吗', '别戳啦…好痒', '再戳要收挂号费咯', '咪～继续嘛'];
const SQUISH_LINES = ['好软…像刚蒸好的糯米糍', '再捏左边一下', '别停嘛…', '咪呜～脸要化了', '这是什么神仙手感'];
const DANMAKU = ['太阳晒过的被子味…', '烤小饼干味…', '好香…', '哈基米…', '奶香奶香的', '再深吸一口…', '完了，要上头'];

const DOCTOR_NOTE: Record<1 | 2 | 3, { stamp: string; text: string }> = {
  1: {
    stamp: '心率异常：纯在贴贴',
    text: '监测结论：心跳 0 次，呼噜 180 分贝。你不是在体检，你在公然揩油。',
  },
  2: {
    stamp: '确诊：实心糯米糍',
    text: '临床判定：不是浮肿，是高危软糯猫饼，你的手已丧失脱离能力。',
  },
  3: {
    stamp: '体检中止：医生已吸晕',
    text: '紧急通报：主检人员已吸入过量，建议全院放弃治疗、集体陪猫。',
  },
};

const MODE_LABEL: Record<Mode, string> = {
  stethoscope: '听诊',
  squish: '捏脸',
  sniff: '闻猫',
  wave: '逗爪',
};

export class ClinicApp {
  readonly audio: AudioEngine;
  readonly juice: JuiceEngine;

  // DOM
  private shell!: HTMLElement;
  private device!: HTMLElement;
  private screen!: HTMLElement;
  private main!: HTMLElement;
  private titlePage!: HTMLElement;
  private reportEl!: HTMLElement;
  private stage!: HTMLElement;
  private world!: HTMLElement;
  private vignette!: HTMLElement;
  private catWrap!: HTMLElement;
  private sniffTarget!: HTMLElement;
  private floats!: HTMLElement;
  private bubble!: HTMLElement;
  private stampLayer!: HTMLElement;
  private tray!: HTMLElement;
  private tube!: SVGSVGElement;
  private tubePath!: SVGPathElement;
  private tubeShine!: SVGPathElement;
  private tubePort!: SVGCircleElement;
  private guide!: HTMLElement;
  private muteBtn!: HTMLButtonElement;
  private roomStage!: HTMLElement;
  private backBtn!: HTMLButtonElement;
  private readoutEl!: HTMLElement;
  private readoutBig!: HTMLElement;
  private readoutSmall!: HTMLElement;
  private stepLabel!: HTMLElement;
  private stampChips: HTMLElement[] = [];
  private toastEl!: HTMLElement;
  // 托盘动态引用
  private hintEl: HTMLElement | null = null;
  private progFill: HTMLElement | null = null;
  private progPct: HTMLElement | null = null;
  private noteEl: HTMLElement | null = null;
  private actionEl: HTMLElement | null = null;
  private counterEl: HTMLElement | null = null;
  private jarFill: HTMLElement | null = null;
  private probe: HTMLElement | null = null;
  private slot: HTMLElement | null = null;
  private portEl: HTMLElement | null = null;

  private sprite = new CatSprite('cat-img', '白猫');
  private titleSprite = new CatSprite('title-cat-img', '白猫');

  // 状态
  private phase: ClinicPhase = 'title';
  private mode: Mode = 'stethoscope';
  private stepNo: 1 | 2 | 3 = 1;
  private stepProg: Record<1 | 2 | 3, number> = { 1: 0, 2: 0, 3: 0 };
  private stepDone: Record<1 | 2 | 3, boolean> = { 1: false, 2: false, 3: false };
  private stats = { purrMs: 0, squishCount: 0, sniffMs: 0, pokeCount: 0 };
  private sniffCount = 0;
  // 房间串联
  private roomCleanup: (() => void) | null = null;
  private roomToken = 0;
  private roomDone = false;
  private roomState: Record<string, unknown> = {};
  private roomResults: Partial<Record<RoomPhase, RoomCompleteData>> = {};
  private roomMuteOff = new Set<() => void>();
  // 叙事 / 转场
  private storyIdx = -1;
  private storyEl!: HTMLElement;
  private transEl!: HTMLElement;
  private transTo: RoomPhase | null = null;
  // 声响警戒 / 教官查房
  private alertV = 0;
  private alertState: 'calm' | 'warn' | 'watch' = 'calm';
  private quietMs = 0;
  private watchUntil = 0;
  private lastNoiseAt = 0;
  private alertEl!: HTMLElement;
  private alertRing!: SVGCircleElement;
  private inspEl!: HTMLElement;
  private inspImg!: HTMLImageElement;
  private inspSay!: HTMLElement;
  private inspHideTimer = 0;

  // 交互状态
  private contact = false;
  private squishDown = false;
  private sniffDown = false;
  private squishDist = 0;
  private lastSquish: { x: number; y: number } | null = null;
  private lastDragSpeed = 0;
  private lastMoveAt = 0;
  private holdTimer = 0;
  private bubbleTimer = 0;
  private interactedAt = 0;
  private guideKind = '';
  private guideOn = false;
  private lastHeartAt = 0;
  private lastPoke = 0;
  private lastBubbleAt = 0;
  private titleTimer = 0;
  private camZ = 1;
  // 听诊器
  private probeOff = { x: 0, y: 0, vx: 0, vy: 0 };
  private probeDrag: { id: number; gx: number; gy: number } | null = null;
  private probeReturn = false;
  private tubeCtl = { x: 0, y: 0, vx: 0, vy: 0, init: false };
  // 读数 / 粉色小波浪
  private pinkTarget = 0;
  private calmAt = 0;
  private lastBeatTxt = 0;
  private lastSoftMewAt = 0;

  private raf = 0;
  private lastTs = 0;
  private timers = new Set<number>();

  constructor(root: HTMLElement) {
    this.buildDom(root);
    this.audio = new AudioEngine();
    this.juice = new JuiceEngine({
      shakeTarget: this.stage,
      fxCanvas: this.screen.querySelector('canvas.fx') as HTMLCanvasElement,
      flashEl: this.screen.querySelector('.flash') as HTMLElement,
      frameEl: this.device,
    });
    this.preload();
    this.bind();
    this.exposeState();
    this.fit();
    window.addEventListener('resize', () => this.fit());
    window.addEventListener('orientationchange', () => this.fit());
    this.syncMute();
    this.audio.onChange(() => this.syncMute());
    this.raf = requestAnimationFrame(this.loop);

    const params = new URLSearchParams(location.search);
    const q = params.get('room') ?? params.get('step');
    if (q === '1' || q === '2' || q === '3') {
      if (params.get('room') === null) this.startStep(Number(q) as 1 | 2 | 3, true);
      else if (q === '1') this.startStep(1, true);
      else this.enterRoom(q === '2' ? 'room2' : 'room3');
    } else if (q === 'finale') {
      this.enterRoom('finale');
    } else if (q === 'report') {
      this.demoStats();
      this.showReport();
    } else if (q === 'freeplay') {
      this.demoStats();
      this.enterFreeplay();
    } else {
      this.showTitle();
    }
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

  private preload(): void {
    for (const p of POSES) {
      const im = new Image();
      im.src = new URL(poseUrl(p), document.baseURI).href;
      void im.decode?.().catch(() => undefined);
    }
    for (const u of [INSTRUCTOR('away'), INSTRUCTOR('warn'), INSTRUCTOR('watch')]) {
      const im = new Image();
      im.src = new URL(u, document.baseURI).href;
      void im.decode?.().catch(() => undefined);
    }
  }

  private demoStats(): void {
    this.stats = { purrMs: 4200, squishCount: 12, sniffMs: 3100, pokeCount: 3 };
    this.sniffCount = 2;
    this.stepDone = { 1: true, 2: true, 3: true };
    this.stepProg = { 1: 1, 2: 1, 3: 1 };
    this.roomResults = {};
  }

  private exposeState(): void {
    const self = this;
    const snap: ClinicSnapshot = {
      mode: 'v2-clinic',
      get phase() {
        return self.phase;
      },
      get pose() {
        return self.currentPose();
      },
      get progress() {
        return self.currentProgress();
      },
      get stepDone() {
        return self.currentDone();
      },
      get muted() {
        return self.audio.muted;
      },
      get stats() {
        return Object.freeze({ ...self.stats });
      },
      get roomState() {
        return self.roomState;
      },
      get roomResults() {
        return self.roomResults;
      },
      get alertLevel() {
        return Math.round(self.alertV * 1000) / 1000;
      },
      get inspectorWatching() {
        return self.alertState === 'watch';
      },
      get storyIndex() {
        return self.storyIdx;
      },
      get transition() {
        return self.transTo;
      },
    } as ClinicSnapshot;
    Object.defineProperty(window, '__GAME_STATE__', { value: snap, configurable: true, enumerable: true });
  }
  private currentPose(): Pose {
    return this.phase === 'title' ? this.titleSprite.pose : this.sprite.pose;
  }
  private isRoomPhase(p: ClinicPhase = this.phase): p is RoomPhase {
    return p === 'room2' || p === 'room3' || p === 'finale';
  }
  private currentProgress(): number {
    if (this.phase === 'title') return 0;
    if (this.phase === 'story') return 0;
    if (this.isRoomPhase()) return this.roomDone ? 1 : 0;
    if (this.phase === 'report' || this.phase === 'freeplay') return 1;
    return Math.round(this.stepProg[this.stepNo] * 1000) / 1000;
  }
  private currentDone(): boolean {
    if (this.phase === 'report' || this.phase === 'freeplay') return true;
    if (this.phase === 'title' || this.phase === 'story') return false;
    if (this.isRoomPhase()) return this.roomDone;
    return this.stepDone[this.stepNo];
  }

  // ======================= DOM =======================
  private buildDom(root: HTMLElement): void {
    root.innerHTML = '';
    this.shell = h('div', 'shell cl-shell');
    this.device = h('div', 'device');
    const label = h(
      'div',
      'device-label',
      `<span class="led"></span><span>康复基地病历机 · 门诊大厅</span><span class="led led-off"></span>`,
    );
    const foot = h('div', 'device-foot', `<i></i><i></i><i></i><i></i><i></i><i></i><span class="dev-btn"></span>`);
    this.screen = h('div', 'screen cl-screen');
    this.screen.innerHTML = `
      <div class="cl-main hidden" data-testid="clinic-main">
        <header class="cl-top">
          <button type="button" class="cl-back hidden" data-testid="back-report-btn">← 诊断书</button>
          <div class="cl-progress-dots" aria-label="检查进度">
            <i class="cl-dot" data-testid="stamp-1" data-state="todo"></i>
            <i class="cl-dot" data-testid="stamp-2" data-state="todo"></i>
            <i class="cl-dot" data-testid="stamp-3" data-state="todo"></i>
            <span class="cl-step-label">1/3 听心率</span>
          </div>
        </header>
        <section class="cl-stage" data-testid="cat-stage" aria-label="白猫诊疗台">
          <div class="cl-world">
            <div class="cl-pad"></div>
            <div class="cl-cat"><div class="cl-sprite-slot"></div>
              <div class="cl-sniff-target" data-testid="sniff-target"><i class="ring"></i></div>
            </div>
            <div class="cl-floats"></div>
          </div>
          <div class="cl-readout" data-testid="ecg-readout">
            <svg class="cl-wave" viewBox="0 0 56 22" aria-hidden="true"><path d="M2 12 C 7 3, 11 3, 15 12 S 23 21, 28 12 S 36 3, 41 12 S 49 20, 54 11"/></svg>
            <span class="cl-readout-txt"><b>心率 72</b><small>平静</small></span>
          </div>
          <div class="cl-vignette"></div>
          <div class="cl-bubble" data-testid="bubble"></div>
          <div class="cl-stamp-layer"></div>
          <div class="cl-alert" data-testid="alert-meter" aria-hidden="true">
            <svg viewBox="0 0 40 40"><circle class="al-track" cx="20" cy="20" r="14"/><circle class="al-ring" cx="20" cy="20" r="14"/></svg>
            <img src="${INSTRUCTOR('away')}" alt="" draggable="false" />
          </div>
          <div class="cl-inspector" data-testid="inspector" aria-hidden="true">
            <img alt="戒猫总教官" draggable="false" />
            <p></p>
          </div>
        </section>
        <section class="cl-tray" data-testid="tray"></section>
      </div>
      <div class="cl-guide" aria-hidden="true"></div>
      <svg class="cl-tube" aria-hidden="true"><path class="tube-body"/><path class="tube-shine"/><circle class="tube-port" r="5"/></svg>
      <div class="cl-room-stage hidden" data-testid="room-stage"></div>
      <div class="cl-trans hidden" data-testid="transition-card"></div>
      <div class="cl-story hidden" data-testid="story-page"></div>
      <div class="cl-title-page hidden" data-testid="title-page"></div>
      <div class="cl-report hidden" data-testid="report-page"></div>
      <canvas class="fx"></canvas>
      <div class="flash"></div>
      <button type="button" class="cl-mute" data-testid="mute-btn" aria-label="静音开关"></button>
      <div class="cl-toast" data-testid="toast"></div>`;
    this.device.append(label, this.screen, foot);
    this.shell.append(this.device);
    root.append(this.shell);

    const q = <T extends Element>(s: string) => this.screen.querySelector(s) as T;
    this.main = q('.cl-main');
    this.roomStage = q('.cl-room-stage');
    this.transEl = q('.cl-trans');
    this.storyEl = q('.cl-story');
    this.alertEl = q('.cl-alert');
    this.alertRing = q('.al-ring');
    this.inspEl = q('.cl-inspector');
    this.inspImg = q('.cl-inspector img');
    this.inspSay = q('.cl-inspector p');
    this.titlePage = q('.cl-title-page');
    this.reportEl = q('.cl-report');
    this.stage = q('.cl-stage');
    this.world = q('.cl-world');
    this.vignette = q('.cl-vignette');
    this.catWrap = q('.cl-cat');
    this.sniffTarget = q('.cl-sniff-target');
    this.floats = q('.cl-floats');
    this.bubble = q('.cl-bubble');
    this.stampLayer = q('.cl-stamp-layer');
    this.tray = q('.cl-tray');
    this.tube = q('svg.cl-tube');
    this.tubePath = q('.tube-body');
    this.tubeShine = q('.tube-shine');
    this.tubePort = q('.tube-port');
    this.guide = q('.cl-guide');
    this.muteBtn = q('.cl-mute');
    this.backBtn = q('.cl-back');
    this.readoutEl = q('.cl-readout');
    this.readoutBig = q('.cl-readout b');
    this.readoutSmall = q('.cl-readout small');
    this.stepLabel = q('.cl-step-label');
    this.stampChips = Array.from(this.screen.querySelectorAll<HTMLElement>('.cl-dot'));
    this.toastEl = q('.cl-toast');
    (q('.cl-sprite-slot') as HTMLElement).replaceWith(this.sprite.el);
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

  // ======================= 坐标 =======================
  private scaleK(): number {
    const r = this.screen.getBoundingClientRect();
    return r.width / (this.screen.offsetWidth || 390) || 1;
  }
  private local(cx: number, cy: number): { x: number; y: number } {
    const r = this.screen.getBoundingClientRect();
    const s = this.scaleK();
    return { x: (cx - r.left) / s, y: (cy - r.top) / s };
  }
  private rectOf(el: Element): { l: number; t: number; r: number; b: number; w: number; h: number; cx: number; cy: number } {
    const r = el.getBoundingClientRect();
    const a = this.local(r.left, r.top);
    const b = this.local(r.right, r.bottom);
    return { l: a.x, t: a.y, r: b.x, b: b.y, w: b.x - a.x, h: b.y - a.y, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 };
  }
  /** 猫盒内 (fx,fy 0~1) → 舞台本地坐标 */
  private stagePt(fx: number, fy: number): { x: number; y: number } {
    const c = this.rectOf(this.catWrap);
    const s = this.rectOf(this.stage);
    return { x: c.l + c.w * fx - s.l, y: c.t + c.h * fy - s.t };
  }
  private clientOfCat(fx: number, fy: number): { x: number; y: number } {
    const r = this.catWrap.getBoundingClientRect();
    return { x: r.left + r.width * fx, y: r.top + r.height * fy };
  }

  // ======================= 事件绑定 =======================
  private bind(): void {
    this.screen.addEventListener('contextmenu', (e) => e.preventDefault());
    this.screen.addEventListener('dragstart', (e) => e.preventDefault());
    this.muteBtn.addEventListener('click', () => {
      this.audio.unlock();
      const m = this.audio.toggleMute();
      if (!m) this.audio.click();
    });
    this.storyEl.addEventListener('click', () => this.storyNext());
    this.backBtn.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.paperFlip();
      this.showReport();
    });

    // 舞台：揉脸 / 轻戳彩蛋
    this.stage.addEventListener('pointerdown', (e) => this.onStageDown(e));
    this.stage.addEventListener('pointermove', (e) => this.onStageMove(e));
    const up = (e: PointerEvent) => this.onStageUp(e);
    this.stage.addEventListener('pointerup', up);
    this.stage.addEventListener('pointercancel', up);
    this.stage.addEventListener('lostpointercapture', up);

    // 闻脑门
    this.sniffTarget.addEventListener('pointerdown', (e) => this.onSniffDown(e));
    const sup = (e: PointerEvent) => this.onSniffUp(e);
    this.sniffTarget.addEventListener('pointerup', sup);
    this.sniffTarget.addEventListener('pointercancel', sup);
    this.sniffTarget.addEventListener('lostpointercapture', sup);
    this.sniffTarget.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  // ======================= 标题页 =======================
  private showTitle(): void {
    this.phase = 'title';
    this.stopAllHolds();
    this.main.classList.add('hidden');
    this.reportEl.classList.add('hidden');
    this.guide.innerHTML = '';
    this.tube.classList.remove('on');
    this.titlePage.classList.remove('hidden');
    this.titlePage.innerHTML = `
      <div class="tp-head">
        <div class="tp-stamp" data-testid="title-heading"><b>戒猫瘾康复基地</b><i>·</i><b>门诊挂号</b></div>
        <div class="tp-no">病历号 <b>${CASE_NO}</b></div>
      </div>
      <div class="tp-cat-area">
        <div class="tp-bubble" data-testid="title-bubble"></div>
        <div class="tp-cat" data-testid="title-cat"></div>
        <div class="tp-tap">点点小猫试试</div>
      </div>
      <div class="tp-bottom">
        <button type="button" class="cl-seal" data-testid="start-btn">办理强制入院</button>
        <p class="tp-foot" data-testid="title-foot">人一旦染上猫，这辈子就完了 · 3 场考核，慢慢戒</p>
        <nav class="tp-jump" aria-label="诊室直达">
          <button type="button" data-testid="jump-room-1">1号体检</button><i>·</i>
          <button type="button" data-testid="jump-room-2">2号键盘</button><i>·</i>
          <button type="button" data-testid="jump-room-3">3号自习</button>
        </nav>
      </div>`;
    const slot = this.titlePage.querySelector('.tp-cat') as HTMLElement;
    this.titleSprite.setPose('idle', false);
    slot.append(this.titleSprite.el);
    const tb = this.titlePage.querySelector('.tp-bubble') as HTMLElement;
    const sayTitle = (txt: string) => {
      tb.textContent = txt;
      tb.classList.remove('show');
      void tb.offsetWidth;
      tb.classList.add('show');
    };
    slot.addEventListener('pointerdown', () => {
      this.audio.unlock();
      this.titleSprite.setPose('paw');
      this.audio.meow();
      sayTitle('医生，轻点查呀～');
      this.juice.emitAtClient(
        slot.getBoundingClientRect().left + slot.getBoundingClientRect().width * 0.5,
        slot.getBoundingClientRect().top + slot.getBoundingClientRect().height * 0.3,
        'heart',
        5,
      );
      window.clearTimeout(this.titleTimer);
      this.titleTimer = window.setTimeout(() => {
        this.titleSprite.setPose('idle');
        tb.classList.remove('show');
      }, 1400);
    });
    (this.titlePage.querySelector('[data-testid=start-btn]') as HTMLButtonElement).addEventListener('click', () => {
      this.audio.unlock();
      this.audio.stamp();
      this.audio.paperFlip();
      this.juice.addTrauma(0.2);
      window.clearTimeout(this.titleTimer);
      this.beginStory();
    });
    const jump = (id: string, go: () => void) =>
      (this.titlePage.querySelector(`[data-testid=${id}]`) as HTMLButtonElement).addEventListener('click', () => {
        this.audio.unlock();
        this.audio.paperFlip();
        window.clearTimeout(this.titleTimer);
        go();
      });
    jump('jump-room-1', () => this.startStep(1));
    jump('jump-room-2', () => this.enterRoom('room2'));
    jump('jump-room-3', () => this.enterRoom('room3'));
  }

  // ======================= 进入检查 =======================
  private startStep(n: 1 | 2 | 3, direct = false): void {
    this.stopAllHolds();
    this.titlePage.classList.add('hidden');
    this.reportEl.classList.add('hidden');
    this.main.classList.remove('hidden');
    this.backBtn.classList.add('hidden');
    this.phase = `step${n}` as ClinicPhase;
    this.stepNo = n;
    this.mode = STEP_INFO[n].mode;
    if (direct) {
      for (const i of [1, 2, 3] as const) {
        if (i < n) {
          this.stepDone[i] = true;
          this.stepProg[i] = 1;
        }
      }
    }
    this.stepDone[n] = false;
    this.stepProg[n] = 0;
    this.stampLayer.innerHTML = '';
    this.syncChips();
    this.resetSprite(n === 3 ? 'paw' : 'idle');
    this.renderTray();
    this.updateGuide();
    this.refreshTargets();
    this.interactedAt = performance.now();
    this.pinkTarget = 0;
    this.setReadout('心率 72', '平静', false);
    this.hideBubble();
    if (n === 3) this.later(() => this.say('医生…你要不要靠近一点？'), 500);
  }

  private resetSprite(p: Pose): void {
    this.contact = false;
    this.squishDown = false;
    this.sniffDown = false;
    this.audio.stopPurrLoop(0.1);
    this.sprite.relax();
    this.sprite.setPose(p, false);
    this.sprite.kick('poke');
    this.camZ = 1;
    this.probeOff = { x: 0, y: 0, vx: 0, vy: 0 };
    this.probeDrag = null;
    this.probeReturn = false;
  }

  private enterFreeplay(): void {
    this.stopAllHolds();
    this.titlePage.classList.add('hidden');
    this.reportEl.classList.add('hidden');
    this.main.classList.remove('hidden');
    this.backBtn.classList.remove('hidden');
    this.phase = 'freeplay';
    this.mode = 'stethoscope';
    this.stampLayer.innerHTML = '';
    this.syncChips();
    this.resetSprite('idle');
    this.renderTray();
    this.updateGuide();
    this.refreshTargets();
    this.pinkTarget = 0;
    this.setReadout('心率 72', '平静', false);
    this.say('自由 rua 猫时间！想怎么玩都行～');
  }

  private stopAllHolds(): void {
    this.leaveRoom();
    this.hideStory();
    this.resetAlert();
    window.clearTimeout(this.holdTimer);
    this.timers.forEach((t) => window.clearTimeout(t));
    this.timers.clear();
    this.audio.stopPurrLoop(0.1);
    this.contact = false;
    this.squishDown = false;
    this.sniffDown = false;
    this.pinkTarget = 0;
    this.camZ = 1;
  }

  private refreshTargets(): void {
    this.sniffTarget.classList.toggle('on', this.mode === 'sniff');
    this.sniffTarget.classList.toggle('done', this.mode === 'sniff' && this.stepProg[3] >= 1);
    this.tube.classList.toggle('on', this.mode === 'stethoscope' && this.phase !== 'title' && this.phase !== 'report');
    this.stage.dataset.mode = this.mode;
  }

  private syncChips(): void {
    this.stampChips.forEach((c, i) => {
      const n = (i + 1) as 1 | 2 | 3;
      let state = 'todo';
      if (this.stepDone[n]) state = 'done';
      else if (this.phase.startsWith('step') && n === this.stepNo) state = 'current';
      c.dataset.state = state;
    });
    this.stepLabel.textContent = `${this.stepNo}/3 ${STEP_INFO[this.stepNo].chip}`;
    this.main.classList.toggle('is-free', this.phase === 'freeplay');
  }

  // ======================= 托盘 =======================
  private renderTray(): void {
    const free = this.phase === 'freeplay';
    const n = this.stepNo;
    const mode = this.mode;
    this.probe = null;
    this.slot = null;
    this.counterEl = null;
    this.jarFill = null;
    this.progFill = null;
    this.progPct = null;
    this.actionEl = null;

    let tool = '';
    if (mode === 'stethoscope') {
      tool = `<div class="cl-slot" data-testid="tool-slot"><button type="button" class="cl-probe" data-testid="tool-stethoscope" aria-label="听诊器探头">
        <svg viewBox="0 0 76 88" width="76" height="88" aria-hidden="true">
          <defs>
            <radialGradient id="stGrad" cx="38%" cy="32%" r="80%"><stop offset="0" stop-color="#fbfdfc"/><stop offset=".55" stop-color="#c9d3cf"/><stop offset="1" stop-color="#8d9d99"/></radialGradient>
            <linearGradient id="stStem" x1="0" x2="1"><stop offset="0" stop-color="#9aaaa6"/><stop offset=".5" stop-color="#eef2f0"/><stop offset="1" stop-color="#8d9d99"/></linearGradient>
          </defs>
          <rect x="33" y="2" width="10" height="34" rx="5" fill="url(#stStem)" stroke="#6b7b77" stroke-width="2"/>
          <ellipse cx="38" cy="78" rx="24" ry="4" fill="rgba(90,60,20,.12)"/>
          <circle cx="38" cy="56" r="27" fill="url(#stGrad)" stroke="#6b7b77" stroke-width="2.6"/>
          <circle cx="38" cy="56" r="19" fill="#e6ece9" stroke="#8d9d99" stroke-width="1.8"/>
          <circle cx="38" cy="56" r="8" fill="#f6efe0" stroke="#8d9d99" stroke-width="1.4"/>
          <path d="M26 46q6-8 16-7" stroke="#fff" stroke-width="3.5" stroke-linecap="round" fill="none" opacity=".85"/>
        </svg></button></div>`;
    }
    const aux =
      mode === 'squish'
        ? '<span class="sr-only" data-testid="squish-counter"><b>0</b> 次揉捏</span>'
        : mode === 'sniff'
          ? '<span class="sr-only" data-testid="sample-jar"><i class="jar-fill"></i>香气采样</span>'
          : '';

    const caps = free
      ? `<div class="cl-modes" role="tablist">${(['stethoscope', 'squish', 'sniff', 'wave'] as Mode[])
          .map(
            (m) =>
              `<button type="button" class="cl-mode${m === mode ? ' on' : ''}" role="tab" aria-selected="${m === mode}" data-mode="${m}" data-testid="mode-${m}">${MODE_LABEL[m]}</button>`,
          )
          .join('')}</div>`
      : '';

    this.tray.classList.remove('is-done');
    this.tray.classList.toggle('is-free', free);
    this.tray.classList.toggle('has-tool', !!tool);
    this.tray.innerHTML = `
      <span class="cl-port"></span>
      ${tool ? `<div class="cl-tool">${tool}</div>` : ''}
      <div class="cl-text">
        <div class="cl-work">
          <div class="cl-hint" data-testid="hint-bar"><p></p></div>
          ${
            free
              ? caps
              : `<div class="cl-prog" data-testid="progress-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="cl-prog-fill"></div></div>`
          }
        </div>
        ${
          free
            ? ''
            : `<div class="cl-done"><div class="cl-note hidden" data-testid="doctor-note"><p></p></div><div class="cl-action"></div></div>`
        }
      </div>
      ${aux}`;

    const q = <T extends Element>(s: string) => this.tray.querySelector(s) as T | null;
    this.hintEl = q<HTMLElement>('.cl-hint p');
    this.portEl = q<HTMLElement>('.cl-port');
    this.progFill = q<HTMLElement>('.cl-prog-fill');
    this.noteEl = q<HTMLElement>('.cl-note p');
    this.actionEl = q<HTMLElement>('.cl-action');
    this.counterEl = q<HTMLElement>('[data-testid=squish-counter] b');
    this.jarFill = q<HTMLElement>('.jar-fill');
    this.slot = q<HTMLElement>('.cl-slot');
    this.probe = q<HTMLElement>('.cl-probe');

    if (this.probe) {
      const p = this.probe;
      p.addEventListener('pointerdown', (e) => this.onProbeDown(e));
      p.addEventListener('pointermove', (e) => this.onProbeMove(e));
      p.addEventListener('pointerup', (e) => this.onProbeUp(e));
      p.addEventListener('pointercancel', (e) => this.onProbeUp(e));
      p.addEventListener('lostpointercapture', (e) => this.onProbeUp(e));
    }
    this.tray.querySelectorAll<HTMLButtonElement>('.cl-mode').forEach((b) =>
      b.addEventListener('click', () => {
        this.audio.unlock();
        this.audio.click();
        this.switchMode(b.dataset.mode as Mode);
      }),
    );

    // 初始文案
    this.setHint(this.hintFor());
    if (!free) {
      this.renderAction();
      this.setProgress(this.stepProg[n]);
      if (this.stepDone[n]) this.showDoctor(n);
    }
  }

  private switchMode(m: Mode): void {
    if (m === this.mode) return;
    this.stopHoldInteractions();
    this.mode = m;
    this.resetSprite('idle');
    this.renderTray();
    this.updateGuide();
    this.refreshTargets();
    this.interactedAt = performance.now();
    this.say(
      m === 'stethoscope'
        ? '听诊器来啦～'
        : m === 'squish'
          ? '准备捏麻薯！'
          : m === 'sniff'
            ? '想闻就闻吧～'
            : '招手招手～',
    );
  }

  private stopHoldInteractions(): void {
    this.contact = false;
    this.squishDown = false;
    this.sniffDown = false;
    this.audio.stopPurrLoop(0.15);
    this.pinkTarget = 0;
  }

  private hintFor(state: 'idle' | 'active' | 'done' = 'idle'): string {
    const m = this.mode;
    if (this.phase === 'freeplay') {
      return m === 'stethoscope'
        ? '拖听诊器到小猫肚皮上'
        : m === 'squish'
          ? '按住小猫脸蛋，随便搓～'
          : m === 'sniff'
            ? '按住猫脑门，深吸一口'
            : '点点小猫，它会招手';
    }
    if (state === 'done') {
      return m === 'stethoscope' ? '听完啦，还能继续蹭肚皮～' : m === 'squish' ? '还可以继续捏～' : '医生已晕～';
    }
    if (state === 'active') {
      return m === 'stethoscope' ? '贴紧啦…听到什么了？' : m === 'squish' ? '好软…继续揉！' : '吸…吸…（别深呼吸）';
    }
    return m === 'stethoscope'
      ? '拖听诊器贴到肚皮'
      : m === 'squish'
        ? '手指左右揉揉它的脸蛋'
        : '按住猫脑门闻一闻（别深呼吸）';
  }
  private setHint(t: string): void {
    if (this.hintEl) this.hintEl.textContent = t;
  }
  private setNote(t: string, doctor = false): void {
    if (!this.noteEl) return;
    this.noteEl.textContent = t;
    const card = this.noteEl.parentElement as HTMLElement;
    card.classList.toggle('hidden', !doctor);
    if (doctor) {
      card.classList.remove('flip');
      void card.offsetWidth;
      card.classList.add('flip');
    }
  }
  /** 本项完成后：进度细线淡出，原位换成一句医嘱 + 朱砂按钮 */
  private showDoctor(n: 1 | 2 | 3): void {
    this.tray.classList.add('is-done');
    this.setNote(DOCTOR_NOTE[n].text, true);
  }
  private setProgress(v: number): void {
    const p = clamp(v, 0, 1);
    if (this.progFill) this.progFill.style.width = `${(p * 100).toFixed(1)}%`;
    const pct = Math.round(p * 100);
    const bar = this.tray.querySelector('.cl-prog');
    if (bar) bar.setAttribute('aria-valuenow', String(pct));
    if (this.jarFill) this.jarFill.style.height = `${(p * 100).toFixed(0)}%`;
  }
  private renderAction(): void {
    if (!this.actionEl) return;
    const n = this.stepNo;
    if (!this.stepDone[n]) {
      this.actionEl.innerHTML = '';
      return;
    }
    // 第 3 项完成后进入 2 号诊室。同一个可点击区域同时挂 next-step-btn / go-room2-btn / view-report-btn 三个 testid（兼容新旧选择器）
    this.actionEl.innerHTML =
      n === 3
        ? `<div class="cl-next-wrap" data-testid="next-step-btn"><button type="button" class="cl-next" data-testid="go-room2-btn"><span data-testid="view-report-btn">去 2 号诊室：写检讨 →</span></button></div>`
        : `<button type="button" class="cl-next" data-testid="next-step-btn">下一项 →</button>`;
    const host = this.actionEl.firstElementChild as HTMLElement;
    host.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.paperFlip();
      if (n === 3) this.enterRoom('room2', true);
      else this.startStep((n + 1) as 2 | 3);
    });
  }

  // ======================= 气泡 / 特效 =======================
  private say(txt: string, ms = 2200): void {
    this.bubble.textContent = txt;
    this.bubble.classList.remove('show');
    void this.bubble.offsetWidth;
    this.bubble.classList.add('show');
    window.clearTimeout(this.bubbleTimer);
    this.bubbleTimer = window.setTimeout(() => this.bubble.classList.remove('show'), ms);
    this.lastBubbleAt = performance.now();
  }
  private hideBubble(): void {
    window.clearTimeout(this.bubbleTimer);
    this.bubble.classList.remove('show');
  }

  private floatAt(kind: 'heart' | 'note' | 'star' | 'blush', fx: number, fy: number, spread = 30): void {
    if (this.floats.childElementCount > 18) return;
    const p = this.stagePt(fx, fy);
    const e = h('span', `cl-float f-${kind}`);
    e.innerHTML = kind === 'heart' ? HEART_PATH_SVG : kind === 'note' ? '♪' : kind === 'star' ? '✦' : '';
    e.style.left = `${p.x + (Math.random() - 0.5) * spread}px`;
    e.style.top = `${p.y}px`;
    e.style.setProperty('--dx', `${((Math.random() - 0.5) * 44).toFixed(0)}px`);
    e.style.setProperty('--dr', `${((Math.random() - 0.5) * 30).toFixed(0)}deg`);
    e.style.setProperty('--s', (0.75 + Math.random() * 0.4).toFixed(2));
    this.floats.append(e);
    window.setTimeout(() => e.remove(), 1700);
  }
  /** 爱心只在耳朵 / 头顶外圈冒出来，绝不盖住脸中心 */
  private ringSpot(): { fx: number; fy: number } {
    const r = Math.random();
    if (r < 0.75) {
      const side = Math.random() < 0.5 ? -1 : 1;
      return { fx: 0.5 + side * (0.3 + Math.random() * 0.08), fy: 0.1 + Math.random() * 0.08 };
    }
    return { fx: 0.5 + (Math.random() - 0.5) * 0.16, fy: 0.02 + Math.random() * 0.03 };
  }
  private earFloat(kind: 'heart' | 'note' | 'star' = 'heart'): void {
    const { fx, fy } = this.ringSpot();
    this.floatAt(kind, fx, fy, 18);
  }
  private danmaku(): void {
    if (this.floats.childElementCount > 14) return;
    const p = this.stagePt(0.05 + Math.random() * 0.4, 1.16 + Math.random() * 0.12);
    const e = h('span', 'cl-danmaku');
    e.textContent = DANMAKU[Math.floor(Math.random() * DANMAKU.length)];
    e.style.left = `${clamp(p.x, 8, 230)}px`;
    e.style.top = `${p.y}px`;
    this.floats.append(e);
    window.setTimeout(() => e.remove(), 2600);
  }

  private setReadout(big: string, small: string, pink: boolean): void {
    this.readoutBig.textContent = big;
    this.readoutSmall.textContent = small;
    this.readoutEl.classList.toggle('pink', pink);
    this.pinkTarget = pink ? 1 : 0;
  }

  private toast(t: string): void {
    this.toastEl.textContent = t;
    this.toastEl.classList.remove('show');
    void this.toastEl.offsetWidth;
    this.toastEl.classList.add('show');
    this.later(() => this.toastEl.classList.remove('show'), 2200);
  }

  // ======================= 姿态 =======================
  private restPose(): Pose {
    if (this.phase === 'freeplay') return 'idle';
    const n = this.stepNo;
    if (n === 1) return this.stepDone[1] ? 'belly' : 'idle';
    if (n === 2) return this.stepDone[2] ? 'squish' : 'idle';
    return this.stepDone[3] ? 'sniff' : 'paw';
  }
  private interacting(): boolean {
    return this.contact || this.squishDown || this.sniffDown;
  }
  private hold(p: Pose, ms: number): void {
    this.sprite.setPose(p);
    window.clearTimeout(this.holdTimer);
    this.holdTimer = window.setTimeout(() => {
      if (!this.interacting()) this.sprite.setPose(this.restPose());
    }, ms);
  }
  private scheduleRest(ms: number): void {
    window.clearTimeout(this.holdTimer);
    this.holdTimer = window.setTimeout(() => {
      if (!this.interacting()) this.sprite.setPose(this.restPose());
    }, ms);
  }

  // ======================= 引导（小手 / 虚线） =======================
  private updateGuide(): void {
    this.guide.innerHTML = '';
    this.guideOn = false;
    this.guideKind = '';
    if (this.stepDone[this.stepNo] && this.phase.startsWith('step')) return;
    this.later(() => this.buildGuide(), 80);
  }
  private buildGuide(): void {
    if (this.phase === 'title' || this.phase === 'report') return;
    const W = this.screen.offsetWidth;
    const H = this.screen.offsetHeight;
    this.guide.innerHTML = '';
    const mode = this.mode;
    if (mode === 'stethoscope' && this.slot) {
      const s = this.rectOf(this.slot);
      const c = this.rectOf(this.catWrap);
      const x0 = s.cx;
      const y0 = s.cy;
      const x1 = c.l + c.w * 0.5;
      const y1 = c.t + c.h * 0.72;
      const mx = (x0 + x1) / 2 - 60;
      const my = Math.min(y0, y1) - 20;
      const d = `M ${x0.toFixed(0)} ${y0.toFixed(0)} Q ${mx.toFixed(0)} ${my.toFixed(0)} ${x1.toFixed(0)} ${y1.toFixed(0)}`;
      this.guide.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><path class="g-path" d="${d}"/><circle class="g-end" cx="${x1.toFixed(0)}" cy="${y1.toFixed(0)}" r="16"/></svg><div class="g-hand" style="offset-path:path('${d}')">${HAND_SVG}</div>`;
    } else if (mode === 'squish') {
      const c = this.rectOf(this.catWrap);
      const y = c.t + c.h * 0.4;
      const x0 = c.l + c.w * 0.12;
      const x1 = c.l + c.w * 0.88;
      this.guide.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><path class="g-path" d="M ${x0.toFixed(0)} ${y.toFixed(0)} L ${x1.toFixed(0)} ${y.toFixed(0)}"/><path class="g-arrow" d="M ${(x0 + 12).toFixed(0)} ${(y - 9).toFixed(0)} L ${x0.toFixed(0)} ${y.toFixed(0)} L ${(x0 + 12).toFixed(0)} ${(y + 9).toFixed(0)} M ${(x1 - 12).toFixed(0)} ${(y - 9).toFixed(0)} L ${x1.toFixed(0)} ${y.toFixed(0)} L ${(x1 - 12).toFixed(0)} ${(y + 9).toFixed(0)}"/></svg><div class="g-hand g-sweep" style="left:${((x0 + x1) / 2 - 20).toFixed(0)}px;top:${(y - 6).toFixed(0)}px;--sw:${((x1 - x0) / 2 - 18).toFixed(0)}px">${HAND_SVG}</div>`;
    } else if (mode === 'sniff') {
      const c = this.rectOf(this.sniffTarget);
      this.guide.innerHTML = `<div class="g-hand g-press" style="left:${(c.cx - 14).toFixed(0)}px;top:${(c.cy - 2).toFixed(0)}px">${HAND_SVG}</div>`;
    } else if (mode === 'wave') {
      const c = this.rectOf(this.catWrap);
      this.guide.innerHTML = `<div class="g-hand g-press" style="left:${(c.cx - 14).toFixed(0)}px;top:${(c.t + c.h * 0.45).toFixed(0)}px">${HAND_SVG}</div>`;
    }
    this.guideKind = mode;
    this.guideOn = true;
    this.guide.classList.remove('gone');
  }
  private hideGuide(): void {
    if (!this.guideOn) return;
    this.guideOn = false;
    this.guide.classList.add('gone');
  }
  private showGuideAgain(): void {
    if (this.guideOn) return;
    this.guide.classList.remove('gone');
    if (!this.guide.firstChild) this.buildGuide();
    this.guideOn = true;
  }

  // ======================= 听诊器 =======================
  private homeCenter(): { x: number; y: number } {
    if (!this.slot) return { x: 80, y: 700 };
    const s = this.rectOf(this.slot);
    return { x: s.cx, y: s.cy };
  }
  private onProbeDown(e: PointerEvent): void {
    if (!this.probe) return;
    e.preventDefault();
    this.audio.unlock();
    this.audio.click();
    this.probe.setPointerCapture(e.pointerId);
    const hc = this.homeCenter();
    const p = this.local(e.clientX, e.clientY);
    this.probeDrag = { id: e.pointerId, gx: p.x - hc.x - this.probeOff.x, gy: p.y - hc.y - this.probeOff.y };
    this.probeReturn = false;
    this.probeOff.vx = 0;
    this.probeOff.vy = 0;
    this.probe.classList.add('drag');
    this.hideGuide();
    this.interactedAt = performance.now();
    this.lastMoveAt = performance.now();
  }
  private onProbeMove(e: PointerEvent): void {
    const d = this.probeDrag;
    if (!d || e.pointerId !== d.id) return;
    const hc = this.homeCenter();
    const p = this.local(e.clientX, e.clientY);
    const nx = p.x - hc.x - d.gx;
    const ny = p.y - hc.y - d.gy;
    const now = performance.now();
    const dtm = Math.max(1, now - this.lastMoveAt);
    this.lastDragSpeed = (Math.hypot(nx - this.probeOff.x, ny - this.probeOff.y) / dtm) * 1000;
    this.lastMoveAt = now;
    this.probeOff.x = nx;
    this.probeOff.y = ny;
    this.interactedAt = now;
    this.updateContact();
  }
  private onProbeUp(e: PointerEvent): void {
    const d = this.probeDrag;
    if (!d || (e.pointerId !== d.id && e.type !== 'lostpointercapture')) return;
    this.probeDrag = null;
    this.probe?.classList.remove('drag');
    this.probeReturn = true;
    this.setContact(false);
    this.lastDragSpeed = 0;
  }
  /** 探头判定中心（本地坐标）：探头盘面圆心 */
  private probeTip(): { x: number; y: number } {
    const hc = this.homeCenter();
    return { x: hc.x + this.probeOff.x, y: hc.y + this.probeOff.y + 12 };
  }
  private updateContact(): void {
    if (!this.probeDrag) return;
    const tip = this.probeTip();
    const c = this.rectOf(this.catWrap);
    const inZone = tip.x > c.l + c.w * 0.1 && tip.x < c.r - c.w * 0.1 && tip.y > c.t + c.h * 0.34 && tip.y < c.b - c.h * 0.02;
    this.setContact(inZone);
  }
  private setContact(v: boolean): void {
    if (v === this.contact) return;
    this.contact = v;
    window.clearTimeout(this.holdTimer);
    if (v) {
      this.sprite.setPose('belly');
      this.audio.startPurrLoop(false);
      this.audio.squish(0.3);
      this.setReadout('呼噜 180 dB ♪', '心率测不出', true);
      this.setHint(this.hintFor('active'));
      this.lastHeartAt = 0;
      this.say('噗通～翻肚皮！', 1500);
      this.hideGuide();
    } else {
      this.audio.stopPurrLoop(0.35);
      this.calmAt = performance.now() + 700;
      this.setHint(this.phase === 'freeplay' ? this.hintFor() : this.hintFor(this.stepDone[this.stepNo] ? 'done' : 'idle'));
      if (this.phase === 'freeplay' || !this.stepDone[1]) this.scheduleRest(900);
    }
  }

  // ======================= 舞台指针（捏脸 / 轻戳） =======================
  private onStageDown(e: PointerEvent): void {
    if (this.phase === 'title' || this.phase === 'report') return;
    if ((e.target as HTMLElement).closest('.cl-sniff-target')) return;
    this.audio.unlock();
    this.interactedAt = performance.now();
    if (this.mode === 'squish') {
      e.preventDefault();
      this.stage.setPointerCapture(e.pointerId);
      this.squishDown = true;
      this.squishDist = 0;
      this.lastSquish = { x: e.clientX, y: e.clientY };
      window.clearTimeout(this.holdTimer);
      this.sprite.setPose('squish');
      this.hideGuide();
      this.squishEvent(true);
      this.applySquishTarget(e);
      this.setHint(this.hintFor('active'));
    } else {
      this.poke();
    }
  }
  private onStageMove(e: PointerEvent): void {
    if (!this.squishDown) return;
    this.interactedAt = performance.now();
    this.applySquishTarget(e);
    if (this.lastSquish) {
      const k = this.scaleK();
      const d = Math.hypot(e.clientX - this.lastSquish.x, e.clientY - this.lastSquish.y) / k;
      this.lastSquish = { x: e.clientX, y: e.clientY };
      this.squishDist += d;
      while (this.squishDist >= 35) {
        this.squishDist -= 35;
        this.squishEvent(false);
      }
    }
  }
  private onStageUp(_e: PointerEvent): void {
    if (!this.squishDown) return;
    this.squishDown = false;
    this.lastSquish = null;
    this.sprite.relax();
    // 松手 Q 弹：给一个反向冲量
    this.sprite.sx.v -= 3.2;
    this.sprite.sy.v += 4;
    this.sprite.rot.v += this.sprite.rot.x * -3;
    this.calmAt = performance.now() + 900;
    this.setHint(this.hintFor(this.stepDone[2] ? 'done' : 'idle'));
    if (this.phase === 'freeplay' || !this.stepDone[2]) this.scheduleRest(1100);
  }
  private applySquishTarget(e: PointerEvent): void {
    const c = this.clientOfCat(0.5, 0.55);
    const k = this.scaleK();
    const dx = (e.clientX - c.x) / k;
    const dy = (e.clientY - c.y) / k;
    this.sprite.setTarget(
      1 + clamp(dx / 180, -0.14, 0.18),
      1 - clamp(dx / 260, -0.12, 0.12) - clamp(Math.abs(dy) / 700, 0, 0.05),
      clamp(dx / 40, -6, 6),
      clamp(dx * 0.08, -12, 12),
      clamp(dy * 0.05, -8, 8),
    );
  }
  private squishEvent(tap: boolean): void {
    this.lastNoiseAt = performance.now();
    this.stats.squishCount++;
    const pitch = (this.stats.squishCount % 8) / 8;
    this.audio.squish(pitch);
    if (this.stats.squishCount % 4 === 0) {
      // 每 4 下一声软糯真猫叫（间隔 ≥0.9s，避免连成串）
      const t = performance.now();
      if (t - this.lastSoftMewAt > 900) {
        this.lastSoftMewAt = t;
        this.audio.softMeow();
      }
    }
    if (this.stats.squishCount % 8 === 0) {
      const { fx, fy } = this.ringSpot();
      const cp = this.clientOfCat(fx, fy);
      this.juice.emitAtClient(cp.x, cp.y, 'heart', 1);
    }
    if (this.stats.squishCount % 3 === 0) this.floatAt('blush', Math.random() < 0.5 ? 0.27 : 0.73, 0.36, 10);
    if (tap) {
      this.sprite.sy.v -= 3;
      this.sprite.sx.v += 2.5;
    }
    const now = performance.now();
    if (now - this.lastBubbleAt > 700) {
      this.say(SQUISH_LINES[this.stats.squishCount % SQUISH_LINES.length], 1800);
    }
    if (this.counterEl) {
      this.counterEl.textContent = String(this.stats.squishCount);
    }
    this.pinkTarget = 1;
    this.calmAt = now + 700;
    if (this.phase === 'step2') {
      this.addProgress(tap ? 0.11 : 0.015);
      const pct = Math.round(40 + this.stepProg[2] * 59);
      this.setReadout(`麻薯度 ${pct}%`, '评估中', true);
    } else {
      this.setReadout('麻薯度 99%', '软糯无敌', true);
    }
  }

  private poke(): void {
    const now = performance.now();
    if (now - this.lastPoke < 220) return;
    this.lastPoke = now;
    this.stats.pokeCount++;
    this.audio.meow();
    this.hold('paw', 1100);
    this.sprite.rot.v += (Math.random() < 0.5 ? -1 : 1) * 40;
    this.sprite.sx.v += 3;
    this.sprite.sy.v -= 4;
    this.say(POKE_LINES[this.stats.pokeCount % POKE_LINES.length], 1500);
    this.earFloat('heart');
    const p = this.clientOfCat(0.5, 0.45);
    this.juice.emitAtClient(p.x, p.y, 'spark', 2);
    this.hideGuide();
  }

  // ======================= 闻脑门 =======================
  private onSniffDown(e: PointerEvent): void {
    if (this.mode !== 'sniff') return;
    e.preventDefault();
    e.stopPropagation();
    this.audio.unlock();
    this.sniffTarget.setPointerCapture(e.pointerId);
    this.sniffDown = true;
    this.sniffCount++;
    this.sniffTarget.classList.add('down');
    window.clearTimeout(this.holdTimer);
    this.sprite.setPose('sniff');
    this.audio.startPurrLoop(true);
    this.audio.squish(0.8);
    this.setReadout('好香…', '别深呼吸', true);
    this.setHint(this.hintFor('active'));
    this.hideGuide();
    this.interactedAt = performance.now();
    this.lastHeartAt = 0;
    this.say('太…太近了…', 1200);
  }
  private onSniffUp(_e: PointerEvent): void {
    if (!this.sniffDown) return;
    this.sniffDown = false;
    this.sniffTarget.classList.remove('down');
    this.audio.stopPurrLoop(0.5);
    this.calmAt = performance.now() + 800;
    this.setHint(this.phase === 'freeplay' ? this.hintFor() : this.hintFor(this.stepDone[3] ? 'done' : 'idle'));
    if (this.phase === 'freeplay') {
      this.hold('paw', 1200);
      this.say('这就停啦？再来一口嘛', 2000);
    } else if (!this.stepDone[3]) {
      this.sprite.setPose('paw');
      this.say('这就停啦？再来一口嘛', 2200);
    }
  }

  // ======================= 进度 / 完成 =======================
  private addProgress(d: number): void {
    const n = this.stepNo;
    if (!this.phase.startsWith('step') || this.stepDone[n] || this.alertState === 'watch') {
      return;
    }
    this.stepProg[n] = clamp(this.stepProg[n] + d, 0, 1);
    this.setProgress(this.stepProg[n]);
    if (this.stepProg[n] >= 1) this.completeStep(n);
  }

  private completeStep(n: 1 | 2 | 3): void {
    this.resetAlert();
    this.stepDone[n] = true;
    this.stepProg[n] = 1;
    this.setProgress(1);
    this.syncChips();
    const info = DOCTOR_NOTE[n];
    this.showDoctor(n);
    this.setHint(this.hintFor('done'));
    this.renderAction();
    const actionBtn = this.actionEl?.querySelector('button');
    if (actionBtn) this.juice.squashPop(actionBtn, { sx: 1.08, sy: 0.9, ms: 420 });

    // 红章
    const big = n === 3;
    const stamp = createStampEl(
      big
        ? { text: '体检中止', sub: '医生已吸晕', color: 'red', shape: 'rect', size: 'sm', rotate: -7 }
        : { text: info.stamp.split('：')[0], sub: info.stamp.split('：')[1], color: 'red', shape: 'rect', size: 'sm', rotate: -8 },
    );
    stamp.classList.add('slam', 'cl-step-stamp');
    stamp.setAttribute('data-testid', 'step-stamp');
    stamp.setAttribute('data-stamp', info.stamp);
    stamp.setAttribute('aria-label', info.stamp);
    stamp.classList.add(big ? 'at-right' : 'at-corner');
    this.stampLayer.append(stamp);
    this.audio.stamp();
    this.juice.addTrauma(big ? 0.4 : 0.24);
    this.juice.hitStop(big ? 110 : 70);
    this.juice.flash(big ? '#FFD6DF' : '#FFF1F4', big ? 0.3 : 0.18);
    if (big) {
      this.sniffTarget.classList.add('done');
      this.audio.winChime();
      const W = this.screen.offsetWidth;
      this.juice.emit('confetti', W * 0.2, 200, 16);
      this.juice.emit('confetti', W * 0.8, 200, 16);
      this.juice.emit('heart', W * 0.16, 190, 3);
      this.later(() => this.juice.emit('heart', W * 0.84, 190, 3), 300);
      this.say('体检中止！医生已晕过去了～', 3000);
    } else {
      this.audio.pop();
      this.say(n === 1 ? '心跳 0 次，呼噜 180 分贝…' : '这脸，100% 软糯猫饼！', 2600);
    }
    // 完成后保持当前姿态，不强行切走
    if (n === 1 && !this.contact) this.sprite.setPose('belly');
    if (n === 2 && !this.squishDown) this.scheduleRest(600);
    this.pinkTarget = 1;
    this.calmAt = performance.now() + 1400;
    this.guide.innerHTML = '';
  }

  // ======================= 开场 3 格绘本 =======================
  private beginStory(): void {
    this.stopAllHolds();
    this.titlePage.classList.add('hidden');
    this.reportEl.classList.add('hidden');
    this.main.classList.add('hidden');
    this.tube.classList.remove('on');
    this.guide.innerHTML = '';
    this.phase = 'story';
    this.storyEl.classList.remove('hidden');
    this.showStory(0);
  }

  private hideStory(): void {
    this.storyIdx = -1;
    this.storyEl.classList.add('hidden');
    this.storyEl.innerHTML = '';
  }

  private showStory(i: 0 | 1 | 2): void {
    this.storyIdx = i;
    const f = STORY[i];
    this.storyEl.innerHTML = `
      <button type="button" class="st-skip" data-testid="story-skip-btn">跳过</button>
      <div class="st-fig"><img class="st-img" src="${f.img}" alt="${f.alt}" draggable="false" /></div>
      <p class="st-text" data-testid="story-text">${f.text}</p>
      <div class="st-dots" aria-hidden="true">${[0, 1, 2].map((k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
      <div class="st-bottom"><button type="button" class="cl-seal st-next" data-testid="story-next-btn">${f.btn}</button></div>`;
    (this.storyEl.querySelector('[data-testid=story-skip-btn]') as HTMLElement).addEventListener('click', (e) => {
      e.stopPropagation();
      this.audio.unlock();
      this.audio.paperFlip();
      this.startStep(1);
    });
  }

  private storyNext(): void {
    if (this.phase !== 'story') return;
    this.audio.unlock();
    this.audio.paperFlip();
    if (this.storyIdx < 2) {
      this.showStory((this.storyIdx + 1) as 1 | 2);
    } else {
      this.audio.stamp();
      this.juice.addTrauma(0.15);
      this.startStep(1);
    }
  }

  // ======================= 声响警戒 / 教官查房 =======================
  private alertActive(): boolean {
    return this.phase.startsWith('step') && !this.stepDone[this.stepNo];
  }

  private resetAlert(): void {
    window.clearTimeout(this.inspHideTimer);
    this.alertV = 0;
    this.alertState = 'calm';
    this.quietMs = 0;
    this.alertEl.style.opacity = '0';
    this.alertEl.classList.remove('hot');
    this.inspEl.classList.remove('show', 'ok', 'watch');
  }

  private showInspector(kind: 'warn' | 'watch' | 'away', text: string, cls: '' | 'ok' | 'watch'): void {
    window.clearTimeout(this.inspHideTimer);
    this.inspImg.src = new URL(INSTRUCTOR(kind), document.baseURI).href;
    this.inspSay.textContent = text;
    this.inspEl.classList.remove('ok', 'watch');
    if (cls) this.inspEl.classList.add(cls);
    this.inspEl.classList.add('show');
  }
  private hideInspector(afterMs = 0): void {
    window.clearTimeout(this.inspHideTimer);
    if (afterMs <= 0) this.inspEl.classList.remove('show');
    else this.inspHideTimer = window.setTimeout(() => this.inspEl.classList.remove('show'), afterMs);
  }

  private tickAlert(dt: number, now: number): void {
    if (!this.alertActive()) {
      if (this.alertV > 0 || this.alertState !== 'calm') this.resetAlert();
      return;
    }
    if (this.alertState === 'watch') {
      if (now >= this.watchUntil) this.endWatch();
      return;
    }
    const noisy =
      this.contact || this.sniffDown || (this.mode === 'squish' && now - this.lastNoiseAt < 350);
    if (noisy) {
      this.quietMs = 0;
      if (this.alertState === 'calm') {
        this.alertV += dt * ALERT.riseCalm;
        if (this.alertV >= ALERT.warnAt) this.enterWarn();
      } else {
        this.alertV += dt * ALERT.riseWarn;
        if (this.alertV >= 1) {
          this.alertV = 1;
          this.startWatch(now);
        }
      }
    } else {
      this.quietMs += dt * 1000;
      if (this.alertState === 'calm') {
        if (this.quietMs > 300) this.alertV = Math.max(0, this.alertV - dt * ALERT.decay);
      } else if (this.quietMs >= ALERT.dodgeQuietMs) {
        this.dodge();
      }
    }
    // 极轻的预警圆环：55% 以下完全隐身
    const vis = this.alertState === 'calm' ? clamp((this.alertV - ALERT.showAt) / 0.08, 0, 1) : 0;
    this.alertEl.style.opacity = vis.toFixed(2);
    this.alertEl.classList.toggle('hot', this.alertState === 'warn');
    this.alertRing.style.strokeDashoffset = (87.96 * (1 - clamp(this.alertV, 0, 1))).toFixed(2);
  }

  private enterWarn(): void {
    this.alertState = 'warn';
    this.alertV = Math.max(this.alertV, ALERT.warnAt);
    this.audio.click(); // 轻轻的敲门声
    this.showInspector('warn', '教官快听见呼噜声了！先松手装正经！', '');
  }

  private dodge(): void {
    this.alertState = 'calm';
    this.alertV = Math.min(this.alertV, 0.2);
    this.quietMs = 0;
    this.showInspector('away', '躲过查房！', 'ok');
    this.hideInspector(1200);
  }

  private startWatch(now: number): void {
    this.alertState = 'watch';
    this.watchUntil = now + ALERT.watchMs;
    this.showInspector('watch', '里面怎么有震天呼噜声？！重测一段！', 'watch');
    this.audio.meow();
    this.audio.stopPurrLoop(0.2);
    const n = this.stepNo;
    this.stepProg[n] = clamp(this.stepProg[n] - ALERT.rollback, 0, 1);
    this.setProgress(this.stepProg[n]);
    this.alertEl.style.opacity = '0';
    this.juice.addTrauma(0.2);
  }

  private endWatch(): void {
    this.alertState = 'calm';
    this.alertV = 0;
    this.quietMs = 0;
    this.hideInspector();
    if (this.contact) this.audio.startPurrLoop(false);
    else if (this.sniffDown) this.audio.startPurrLoop(true);
  }

  // ======================= 房间串联 =======================
  /** 卸载当前房间：先调房间自带 cleanup，再停呼噜、清舞台与 roomState，恢复全局静音钮。幂等。 */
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
    this.hideTrans();
    this.roomStage.innerHTML = '';
    this.roomStage.classList.add('hidden');
    this.roomState = {};
    this.roomDone = false;
    this.muteBtn.classList.remove('hidden');
    this.muteBtn.setAttribute('data-testid', 'mute-btn');
  }

  private mountMuteBtn(host: HTMLElement): () => void {
    const btn = h('button', 'cl-mute in-room') as HTMLButtonElement;
    btn.type = 'button';
    btn.setAttribute('data-testid', 'mute-btn');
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

  /** card=true：自然推进时先展示 1.3 秒「时间线小卡片」（轻点可立刻进关）；URL / 直达链接不展示。 */
  private enterRoom(id: RoomPhase, card = false): void {
    this.stopAllHolds(); // 内含 leaveRoom：上一个房间 cleanup + stopPurrLoop + 清 roomState
    this.titlePage.classList.add('hidden');
    this.reportEl.classList.add('hidden');
    this.main.classList.add('hidden');
    this.backBtn.classList.add('hidden');
    this.guide.innerHTML = '';
    this.tube.classList.remove('on');
    this.hideBubble();
    this.phase = id;
    this.muteBtn.classList.add('hidden');
    this.muteBtn.removeAttribute('data-testid');
    if (!card) {
      this.mountRoom(id);
      return;
    }
    const token = this.roomToken;
    const t = TRANS[id];
    this.transTo = id;
    this.transEl.innerHTML = `
      <div class="tr-inner">
        <h2 class="tr-title">${t.title}</h2>
        <img class="tr-img" src="${t.img}" alt="${t.alt}" draggable="false" />
        <p class="tr-line">「${t.line}」</p>
        <div class="tr-bar"><i style="animation-duration:${TRANS_MS}ms"></i></div>
        <span class="tr-tap">轻点立刻进场</span>
      </div>`;
    this.transEl.classList.remove('hidden');
    let fired = false;
    const go = () => {
      if (fired) return;
      fired = true;
      this.transEl.removeEventListener('click', go);
      if (token !== this.roomToken || this.phase !== id) return;
      this.mountRoom(id);
    };
    this.transGo = go;
    this.transEl.addEventListener('click', go);
    this.later(go, TRANS_MS);
  }

  private transGo: (() => void) | null = null;
  private hideTrans(): void {
    if (this.transGo) this.transEl.removeEventListener('click', this.transGo);
    this.transGo = null;
    this.transTo = null;
    this.transEl.classList.add('hidden');
    this.transEl.innerHTML = '';
  }

  private mountRoom(id: RoomPhase): void {
    this.hideTrans();
    this.audio.unlock();
    this.roomStage.classList.remove('hidden');
    this.roomStage.dataset.room = id;
    const token = this.roomToken;
    const alive = () => token === this.roomToken && this.phase === id;
    const ctx: ClinicRoomContext = {
      root: this.roomStage,
      audio: this.audio,
      juice: this.juice,
      onComplete: (data) => {
        if (!alive()) return;
        this.roomResults[id] = data;
        this.roomDone = true;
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
    // 重玩某房间时清掉旧战绩，避免跳关后残留
    delete this.roomResults[id];
    try {
      this.roomCleanup = ROOM_MODULES[id].mount(ctx);
    } catch (e) {
      console.error(`[clinic] mount ${id} failed`, e);
      this.toast('诊室临时停电，先去下一站～');
    }
  }

  // ======================= 全院总诊断书 =======================
  private statsForReport(): ClinicStats {
    return {
      purrSec: this.stats.purrMs / 1000,
      squishCount: this.stats.squishCount,
      sniffSec: this.stats.sniffMs / 1000,
      sniffCount: Math.max(this.sniffCount, this.stats.sniffMs > 0 ? 1 : 0),
      pokeCount: this.stats.pokeCount,
    };
  }

  /** 四项评语：玩过用真实战绩，没玩过用幽默默认，永不空白 */
  private buildVerdicts(): ClinicVerdicts {
    const s = this.statsForReport();
    const r1Played = s.purrSec > 0 || s.squishCount > 0 || s.sniffSec > 0;
    const room1 = r1Played
      ? {
          title: '1 号体检室',
          summary: `听诊 ${s.purrSec.toFixed(1)} 秒 · 捏脸 ${s.squishCount} 次 · 闻脑门 ${s.sniffCount} 次`,
          verdict: '不是水肿，是软糯猫饼；医生已吸晕。',
          played: true,
        }
      : {
          title: '1 号体检室',
          summary: '体检跳过 · 猫已自行完成',
          verdict: '医生没来，猫替你查完了：一切正常，就是太可爱。',
          played: false,
        };
    const pick = (id: RoomPhase, title: string) => {
      const r = this.roomResults[id];
      const d = DEFAULT_ROOM[id];
      const ok = !!r && !!(r.summary || r.verdict);
      return {
        title,
        summary: (ok && r!.summary) || d.summary,
        verdict: (ok && r!.verdict) || d.verdict,
        played: ok,
      };
    };
    return {
      room1,
      room2: pick('room2', '2 号写检讨'),
      room3: pick('room3', '3 号自习室'),
      finale: pick('finale', '毕业翻牌'),
    };
  }

  private showReport(): void {
    this.stopAllHolds();
    this.phase = 'report';
    this.main.classList.add('hidden');
    this.titlePage.classList.add('hidden');
    this.tube.classList.remove('on');
    this.guide.innerHTML = '';
    this.reportEl.classList.remove('hidden');
    this.reportEl.scrollTop = 0;
    this.hideBubble();
    const s = this.statsForReport();
    const v = this.buildVerdicts();
    const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
    const line = (tid: string, vd: ClinicVerdicts[keyof ClinicVerdicts], head: string) => `
          <li data-testid="${tid}" class="${vd.played ? '' : 'is-default'}">
            <em>${vd.title}</em>
            <div><b>${head}</b><span>${esc(vd.verdict)}</span></div>
          </li>`;
    const room1Head = v.room1.played
      ? `听诊 <s data-testid="stat-purr">${s.purrSec.toFixed(1)}秒</s> · 捏脸 <s data-testid="stat-squish">${s.squishCount}次</s> · 闻 <s data-testid="stat-sniff">${s.sniffCount}次</s>`
      : `${esc(v.room1.summary)}<s class="sr-only" data-testid="stat-purr">0.0秒</s><s class="sr-only" data-testid="stat-squish">0次</s><s class="sr-only" data-testid="stat-sniff">0次</s>`;
    this.reportEl.innerHTML = `
      <div class="rp-card" data-testid="report-card">
        <div class="rp-head"><span>全院总诊断书</span><em>病历号 ${CASE_NO}</em></div>
        <div class="rp-photo">
          <img src="${poseUrl('belly')}" alt="白猫翻肚皮融化猫饼" data-testid="report-cat-img" draggable="false" />
          <div class="rp-stamp"></div>
          <div class="rp-index" data-testid="stat-index"><small>沦陷指数</small><b>100<i>%</i></b></div>
        </div>
        <ul class="rp-lines" data-testid="report-lines">
          ${line('stat-room1', v.room1, room1Head)}
          ${line('stat-room2', v.room2, esc(v.room2.summary))}
          ${line('stat-room3', v.room3, esc(v.room3.summary))}
          ${line('stat-finale', v.finale, esc(v.finale.summary))}
        </ul>
        <div class="rp-btns">
          <button type="button" class="rp-free" data-testid="free-play-btn">留在诊室自由 rua 猫</button>
          <div class="rp-row">
            <button type="button" class="rp-paper" data-testid="save-card-btn">保存总诊断书</button>
            <button type="button" class="rp-paper" data-testid="replay-btn">重新入院</button>
          </div>
        </div>
      </div>`;
    const stampHost = this.reportEl.querySelector('.rp-stamp') as HTMLElement;
    const st = createStampEl({ text: '彻底沦陷', sub: '建议留院陪猫', color: 'red', shape: 'rect', size: 'sm', rotate: -9 });
    st.classList.add('slam');
    stampHost.append(st);
    this.later(() => {
      this.audio.stamp();
      this.juice.addTrauma(0.3);
    }, 120);
    const t = (id: string) => this.reportEl.querySelector(`[data-testid=${id}]`) as HTMLButtonElement;
    t('free-play-btn').addEventListener('click', () => {
      this.audio.unlock();
      this.audio.paperFlip();
      this.enterFreeplay();
    });
    t('replay-btn').addEventListener('click', () => {
      this.audio.unlock();
      this.audio.paperFlip();
      this.resetAll();
      this.showTitle();
    });
    t('save-card-btn').addEventListener('click', () => void this.saveCard(t('save-card-btn')));
  }

  private async saveCard(btn: HTMLButtonElement): Promise<void> {
    this.audio.unlock();
    this.audio.click();
    btn.disabled = true;
    const old = btn.textContent;
    btn.textContent = '正在盖章…';
    try {
      const blob = await renderClinicPng(this.statsForReport(), this.buildVerdicts());
      downloadBlob(blob, `全院总诊断书-${CASE_NO}.png`);
      this.audio.winChime();
      this.toast('总诊断书已保存～');
    } catch {
      this.toast('保存失败，请长按截图');
    } finally {
      btn.disabled = false;
      btn.textContent = old;
    }
  }

  private resetAll(): void {
    this.stats = { purrMs: 0, squishCount: 0, sniffMs: 0, pokeCount: 0 };
    this.sniffCount = 0;
    this.stepProg = { 1: 0, 2: 0, 3: 0 };
    this.stepDone = { 1: false, 2: false, 3: false };
    this.stepNo = 1;
    this.roomResults = {};
    this.stampLayer.innerHTML = '';
  }

  // ======================= 主循环 =======================
  private loop = (ts: number): void => {
    const dt = Math.min(0.05, this.lastTs ? (ts - this.lastTs) / 1000 : 0.016);
    this.lastTs = ts;
    const t = ts / 1000;
    const now = ts;

    if (this.phase === 'title') {
      this.titleSprite.step(dt, t);
    } else if (this.isRoomPhase()) {
      // 房间自己跑动画，主控不再 tick 白猫 / 听诊器
    } else {
      this.sprite.step(dt, t);
      this.tickInteractions(dt, now);
      this.tickAlert(dt, now);
      this.tickCamera(dt);
      this.tickProbe(dt);
    }
    // 读数：松手后回到平静
    if (this.phase !== 'title' && this.phase !== 'report' && !this.isRoomPhase()) {
      if (now > this.calmAt && !this.interacting() && this.pinkTarget === 1) {
        this.setReadout('心率 72', '平静', false);
      }
      if (now - this.lastBeatTxt > 1100 && this.pinkTarget === 0) {
        this.lastBeatTxt = now;
        this.readoutBig.textContent = `心率 ${70 + Math.floor(Math.random() * 5)}`;
      }
    }
    this.raf = requestAnimationFrame(this.loop);
  };

  private tickInteractions(dt: number, now: number): void {
    // 听诊
    if (this.contact) {
      this.stats.purrMs += dt * 1000;
      if (this.phase === 'step1') {
        const boost = 1 + Math.min(0.6, this.lastDragSpeed / 700);
        this.addProgress((dt / STEP_TIME.purr) * boost);
      }
      this.lastDragSpeed *= 0.92;
      this.calmAt = now + 600;
      if (now - this.lastHeartAt > 800) {
        this.lastHeartAt = now;
        this.earFloat(Math.random() < 0.65 ? 'heart' : 'note');
      }
    }
    // 闻脑门
    if (this.sniffDown) {
      this.stats.sniffMs += dt * 1000;
      this.calmAt = now + 600;
      if (this.phase === 'step3') this.addProgress(dt / STEP_TIME.sniff);
      if (now - this.lastHeartAt > 800) {
        this.lastHeartAt = now;
        this.earFloat('heart');
        if (Math.random() < 0.4) this.danmaku();
      }
    }
    // 空闲重新出现引导
    if (
      this.phase !== 'freeplay' &&
      this.phase.startsWith('step') &&
      !this.stepDone[this.stepNo] &&
      !this.interacting() &&
      !this.probeDrag &&
      !this.guideOn &&
      now - this.interactedAt > 6000
    ) {
      this.showGuideAgain();
    }
    // 麻薯度读数随进度
    if (this.phase === 'step2' && this.squishDown) {
      const pct = Math.round(40 + this.stepProg[2] * 59);
      this.readoutBig.textContent = `麻薯度 ${pct}%`;
    }
  }

  private tickCamera(dt: number): void {
    const target = this.sniffDown ? 1.16 : 1;
    const rate = this.sniffDown ? 1.5 : 3.2;
    this.camZ += (target - this.camZ) * (1 - Math.exp(-dt * rate));
    if (Math.abs(this.camZ - 1) < 0.0005 && target === 1) this.camZ = 1;
    this.world.style.transform = this.camZ === 1 ? '' : `scale(${this.camZ.toFixed(4)})`;
    const v = clamp((this.camZ - 1) / 0.16, 0, 1);
    this.vignette.style.opacity = v.toFixed(3);
  }

  private tickProbe(dt: number): void {
    const on = this.tube.classList.contains('on');
    if (!on || !this.probe) return;
    const W = this.screen.offsetWidth;
    const H = this.screen.offsetHeight;
    if (this.tube.getAttribute('width') !== String(W) || this.tube.getAttribute('height') !== String(H)) {
      this.tube.setAttribute('width', String(W));
      this.tube.setAttribute('height', String(H));
      this.tube.setAttribute('viewBox', `0 0 ${W} ${H}`);
    }
    const o = this.probeOff;
    if (this.probeReturn && !this.probeDrag) {
      const k = 190;
      const c = 17;
      o.vx += (-k * o.x - c * o.vx) * dt;
      o.vy += (-k * o.y - c * o.vy) * dt;
      o.x += o.vx * dt;
      o.y += o.vy * dt;
      if (Math.hypot(o.x, o.y) < 0.4 && Math.hypot(o.vx, o.vy) < 6) {
        o.x = o.y = o.vx = o.vy = 0;
        this.probeReturn = false;
      }
    }
    this.probe.style.transform = `translate(${o.x.toFixed(2)}px, ${o.y.toFixed(2)}px) scale(${this.probeDrag ? 1.1 : 1})`;
    // 胶管：port → 探头柄
    const port = this.portEl ? this.rectOf(this.portEl) : { cx: 36, cy: 640 };
    const hc = this.homeCenter();
    const ax = hc.x + o.x;
    const ay = hc.y + o.y - 40;
    const px = port.cx;
    const py = port.cy;
    const dist = Math.hypot(ax - px, ay - py);
    const sag = clamp(34 + dist * 0.32, 34, 120);
    const tx = (px + ax) / 2;
    const ty = (py + ay) / 2 + sag;
    const c = this.tubeCtl;
    if (!c.init) {
      c.x = tx;
      c.y = ty;
      c.init = true;
    }
    c.vx += (150 * (tx - c.x) - 10 * c.vx) * dt;
    c.vy += (150 * (ty - c.y) - 10 * c.vy) * dt;
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    const d = `M ${px.toFixed(1)} ${py.toFixed(1)} Q ${c.x.toFixed(1)} ${c.y.toFixed(1)} ${ax.toFixed(1)} ${ay.toFixed(1)}`;
    this.tubePath.setAttribute('d', d);
    this.tubeShine.setAttribute('d', d);
    this.tubePort.setAttribute('cx', px.toFixed(1));
    this.tubePort.setAttribute('cy', py.toFixed(1));
  }
}
