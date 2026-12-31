/**
 * 完整游戏闭环壳：标题页 → 过场拍屏 → 局内（微游戏 + HUD） → 单关盖章 → … → 终局诊断书。
 * 关卡只通过 MicrogameContext / MicrogameDefinition 与本壳交互（见 types.ts）。
 */
import { AudioEngine } from './audio';
import { createCat, createCatImage, createStampEl } from './catArt';
import { BASE_NAME, CASE_NO, diagnose, type Diagnosis, type LevelRecord } from './diagnosis';
import { JuiceEngine } from './juice';
import { downloadBlob, renderDiagnosisPng } from './share';
import {
  CAT_BREEDS,
  getCatBreedInfo,
  type CatBreed,
  type CatBreedInfo,
  type GamePhase,
  type GameStateSnapshot,
  type MicrogameContext,
  type MicrogameDefinition,
  type MicrogameResult,
} from './types';

const INTRO_MS = 1400;
const INTRO_MS_FAST = 1200;
const RESULT_MS = 1600;
const RESULT_SKIP_AFTER_MS = 450;
const FINISH_GRACE_MS = 2500;
const FAST_SPEED = 1.25;
const LS_BEST = 'catrehab.best';
const LS_BREED = 'cat-rehab-breed';

function isBreed(v: unknown): v is CatBreed {
  return CAT_BREEDS.some((b) => b.id === v);
}

interface BestRecord {
  willpower: number;
  title: string;
  breaks: number;
  fast: boolean;
}

function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  cls = '',
  html = '',
): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html) e.innerHTML = html;
  return e;
}

const ICON_SOUND_ON =
  '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const ICON_SOUND_OFF =
  '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const ICON_GEAR =
  '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2.5l1.6 2.6 3-.7.9 3 2.9 1.1-1 2.9 1 2.9-2.9 1.1-.9 3-3-.7L12 21.5l-1.6-2.6-3 .7-.9-3-2.9-1.1 1-2.9-1-2.9 2.9-1.1.9-3 3 .7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';

export class GameRunner {
  private root: HTMLElement;
  private games: MicrogameDefinition[];
  readonly audio: AudioEngine;
  readonly juice: JuiceEngine;

  // DOM
  private shell!: HTMLElement;
  private device!: HTMLElement;
  private screen!: HTMLElement;
  private stage!: HTMLElement;
  private container!: HTMLElement;
  private ovTitle!: HTMLElement;
  private ovIntro!: HTMLElement;
  private ovResult!: HTMLElement;
  private ovFinal!: HTMLElement;
  private hudLevel!: HTMLElement;
  private hudBreaks!: HTMLElement;
  private hudBreakChip!: HTMLElement;
  private hudHint!: HTMLElement;
  private fuseFill!: HTMLElement;
  private fuseSpark!: HTMLElement;
  private fuseTime!: HTMLElement;
  private fuse!: HTMLElement;
  private muteBtn!: HTMLButtonElement;
  private settingsPanel!: HTMLElement;

  // 状态
  private phase: GamePhase = 'title';
  private levelIndex = -1;
  private speed = 1;
  private records: LevelRecord[] = [];
  private totalBreaks = 0;
  private levelBreaks = 0;
  private levelStart = 0;
  private levelDuration = 0;
  private levelFinished = false;
  private cleanup: (() => void) | null = null;
  private rafId = 0;
  private lastSec = -1;
  private lastBeat = -1;
  private timers = new Set<number>();
  private resultAt = 0;
  private resultNext: (() => void) | null = null;
  private pendingResult: MicrogameResult | null = null;
  private diagnosis: Diagnosis | null = null;
  private breed: CatBreed = 'white';
  private levelState: Record<string, unknown> = {};
  private levelGen = 0;

  constructor(root: HTMLElement, games: MicrogameDefinition[]) {
    this.root = root;
    this.games = [...games].sort((a, b) => a.order - b.order);
    this.buildDom();
    this.audio = new AudioEngine();
    this.juice = new JuiceEngine({
      shakeTarget: this.stage,
      fxCanvas: this.screen.querySelector('canvas.fx') as HTMLCanvasElement,
      flashEl: this.screen.querySelector('.flash') as HTMLElement,
      frameEl: this.device,
    });
    this.bindChrome();
    this.exposeState();
    this.fit();
    window.addEventListener('resize', () => this.fit());
    window.addEventListener('orientationchange', () => this.fit());
    this.syncMuteUi();
    this.syncReduceUi();

    const q = new URLSearchParams(location.search);
    this.breed = this.initialBreed(q.get('cat'));
    CAT_BREEDS.forEach((b) => {
      const pre = new Image();
      pre.src = b.image;
    });
    const lv = parseInt(q.get('level') ?? '', 10);
    const sp = parseFloat(q.get('speed') ?? '');
    if (lv >= 1 && lv <= this.games.length) {
      this.startRun(Number.isFinite(sp) && sp > 0 ? sp : q.get('fast') === '1' ? FAST_SPEED : 1, lv - 1);
    } else {
      this.showTitle();
    }
  }

  // ======================= DOM 搭建 =======================
  private buildDom(): void {
    this.root.innerHTML = '';
    this.shell = h('div', 'shell');
    this.device = h('div', 'device');
    const label = h(
      'div',
      'device-label',
      `<span class="led"></span><span>康复基地病历机 · MODEL CM-1104</span><span class="led led-off"></span>`,
    );
    const foot = h('div', 'device-foot', `<i></i><i></i><i></i><i></i><i></i><i></i><span class="dev-btn"></span>`);
    this.screen = h('div', 'screen');
    this.screen.innerHTML = `
      <div class="hud" aria-label="游戏状态">
        <div class="hud-row">
          <div class="chip chip-level">第 <b class="hud-level">1</b> 关</div>
          <div class="chip chip-break">破功 <b class="hud-breaks">0</b></div>
        </div>
        <div class="fuse" role="progressbar" aria-label="理智导火索">
          <div class="fuse-label">理智</div>
          <div class="fuse-track"><div class="fuse-fill"></div><div class="fuse-spark"></div></div>
          <div class="fuse-time">0</div>
        </div>
        <div class="hint" aria-live="polite"></div>
      </div>
      <div class="stage"><div class="stage-content"></div></div>
      <div class="overlay ov-title hidden"></div>
      <div class="overlay ov-intro hidden"></div>
      <div class="overlay ov-result hidden"></div>
      <div class="overlay ov-final hidden"></div>
      <canvas class="fx"></canvas>
      <div class="flash"></div>
      <div class="corner">
        <button class="icon-btn btn-mute" type="button" aria-label="静音开关" data-testid="mute-btn"></button>
        <button class="icon-btn btn-gear" type="button" aria-label="设置">${ICON_GEAR}</button>
      </div>
      <div class="settings hidden" role="dialog" aria-label="设置">
        <div class="settings-title">本院设置</div>
        <label class="set-row"><span>音量</span><input class="set-volume" type="range" min="0" max="100" step="5" /></label>
        <label class="set-row"><span>减弱晃动 / 闪光</span><input class="set-reduce switch" type="checkbox" /></label>
      </div>`;
    this.device.append(label, this.screen, foot);
    this.shell.append(this.device);
    this.root.append(this.shell);

    const q = <T extends HTMLElement>(s: string) => this.screen.querySelector(s) as T;
    this.stage = q('.stage');
    this.container = q('.stage-content');
    this.ovTitle = q('.ov-title');
    this.ovIntro = q('.ov-intro');
    this.ovResult = q('.ov-result');
    this.ovFinal = q('.ov-final');
    this.hudLevel = q('.hud-level');
    this.hudBreaks = q('.hud-breaks');
    this.hudBreakChip = q('.chip-break');
    this.hudHint = q('.hint');
    this.fuse = q('.fuse');
    this.fuseFill = q('.fuse-fill');
    this.fuseSpark = q('.fuse-spark');
    this.fuseTime = q('.fuse-time');
    this.muteBtn = q('.btn-mute');
    this.settingsPanel = q('.settings');
  }

  private bindChrome(): void {
    this.muteBtn.addEventListener('click', () => {
      this.audio.unlock();
      const m = this.audio.toggleMute();
      if (!m) this.audio.click();
    });
    this.audio.onChange(() => this.syncMuteUi());
    const gear = this.screen.querySelector('.btn-gear') as HTMLButtonElement;
    gear.addEventListener('click', () => {
      this.audio.click();
      this.settingsPanel.classList.toggle('hidden');
    });
    this.screen.addEventListener('pointerdown', (e) => {
      const t = e.target as HTMLElement;
      if (!this.settingsPanel.classList.contains('hidden') && !t.closest('.settings') && !t.closest('.btn-gear')) {
        this.settingsPanel.classList.add('hidden');
      }
    });
    const vol = this.settingsPanel.querySelector('.set-volume') as HTMLInputElement;
    vol.value = String(Math.round(this.audio.volume * 100));
    vol.addEventListener('input', () => {
      this.audio.setVolume(parseInt(vol.value, 10) / 100);
      if (this.audio.muted && this.audio.volume > 0) this.audio.setMuted(false);
    });
    vol.addEventListener('change', () => this.audio.click());
    const red = this.settingsPanel.querySelector('.set-reduce') as HTMLInputElement;
    red.addEventListener('change', () => {
      this.juice.setReduceMotion(red.checked);
      this.syncReduceUi();
    });
    // 防止长按菜单 / 选中 / 橡皮筋滚动
    this.screen.addEventListener('contextmenu', (e) => e.preventDefault());
    this.screen.addEventListener('dragstart', (e) => e.preventDefault());
  }

  private syncMuteUi(): void {
    this.muteBtn.innerHTML = this.audio.muted ? ICON_SOUND_OFF : ICON_SOUND_ON;
    this.muteBtn.classList.toggle('is-muted', this.audio.muted);
    this.muteBtn.setAttribute('aria-pressed', String(this.audio.muted));
    const vol = this.settingsPanel.querySelector('.set-volume') as HTMLInputElement;
    vol.value = String(Math.round(this.audio.volume * 100));
  }
  private syncReduceUi(): void {
    const red = this.settingsPanel.querySelector('.set-reduce') as HTMLInputElement;
    red.checked = this.juice.reduceMotion;
    this.device.classList.toggle('reduce-motion', this.juice.reduceMotion);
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

  private exposeState(): void {
    const self = this;
    const snap: GameStateSnapshot = {
      get phase() {
        return self.phase;
      },
      get levelIndex() {
        return self.levelIndex;
      },
      get levelId() {
        return self.games[self.levelIndex]?.id ?? '';
      },
      get selectedCat() {
        return self.breed;
      },
      get levelState() {
        return Object.freeze({ ...self.levelState });
      },
      get remainingMs() {
        return self.phase === 'playing' ? Math.round(self.remainingMs()) : 0;
      },
      get totalBreaks() {
        return self.totalBreaks;
      },
      get speedMultiplier() {
        return self.speed;
      },
      get muted() {
        return self.audio.muted;
      },
      get completedCount() {
        return self.records.length;
      },
    };
    Object.defineProperty(window, '__GAME_STATE__', { value: snap, configurable: true, enumerable: true });
  }

  private initialBreed(param: string | null): CatBreed {
    if (isBreed(param)) return param;
    try {
      const saved = localStorage.getItem(LS_BREED);
      if (isBreed(saved)) return saved;
    } catch {
      /* ignore */
    }
    return 'white';
  }
  private get breedInfo(): CatBreedInfo {
    return getCatBreedInfo(this.breed);
  }

  // ======================= 工具 =======================
  private later(fn: () => void, ms: number): void {
    const id = window.setTimeout(() => {
      this.timers.delete(id);
      fn();
    }, ms);
    this.timers.add(id);
  }
  private clearTimers(): void {
    this.timers.forEach((t) => window.clearTimeout(t));
    this.timers.clear();
  }
  private show(ov: HTMLElement): void {
    for (const o of [this.ovTitle, this.ovIntro, this.ovResult, this.ovFinal]) {
      if (o !== ov) o.classList.add('hidden');
    }
    ov.classList.remove('hidden');
  }
  private hideOverlays(): void {
    for (const o of [this.ovTitle, this.ovIntro, this.ovResult, this.ovFinal]) o.classList.add('hidden');
  }
  private remainingMs(): number {
    return Math.max(0, this.levelDuration - (performance.now() - this.levelStart));
  }
  private bestRecord(): BestRecord | null {
    try {
      const raw = localStorage.getItem(LS_BEST);
      return raw ? (JSON.parse(raw) as BestRecord) : null;
    } catch {
      return null;
    }
  }
  private abortLevel(): void {
    cancelAnimationFrame(this.rafId);
    this.rafId = 0;
    this.runCleanup();
    this.container.innerHTML = '';
    this.stage.classList.remove('frozen');
    this.juice.clear();
  }
  private runCleanup(): void {
    const c = this.cleanup;
    this.cleanup = null;
    if (c) {
      try {
        c();
      } catch (err) {
        console.error('[runner] microgame cleanup error', err);
      }
    }
  }

  // ======================= 标题页 =======================
  private showTitle(): void {
    this.clearTimers();
    this.abortLevel();
    this.phase = 'title';
    this.levelIndex = -1;
    this.totalBreaks = 0;
    this.records = [];
    this.speed = 1;
    this.levelState = {};
    this.levelGen++;
    this.hudBreaks.textContent = '0';
    const best = this.bestRecord();
    const ov = this.ovTitle;
    const picks = CAT_BREEDS.map(
      (b) => `<button type="button" class="cat-pick" data-testid="cat-pick-${b.id}" data-breed="${b.id}" aria-pressed="${
        b.id === this.breed
      }" aria-label="${b.name}（${b.tag}）"><img src="${b.image}" alt="" draggable="false" /><span class="cp-name">${
        b.name
      }</span><i class="cp-check" aria-hidden="true">✔</i></button>`,
    ).join('');
    ov.innerHTML = `
      <div class="reg-card">
        <div class="reg-punch" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
        <div class="reg-head">
          <div class="reg-org">国家一级戒猫瘾康复基地<small>（非正规）</small></div>
          <div class="reg-title">入 院 挂 号 单</div>
          <div class="reg-no">病历号 <b>${CASE_NO}</b> · 医嘱 <em>严禁吸猫</em></div>
        </div>
        <div class="reg-cat">
          <div class="reg-cat-float"><img class="reg-cat-img" data-testid="selected-cat-img" alt="" draggable="false" /></div>
          <div class="reg-cat-name" data-testid="selected-cat-name"></div>
        </div>
        <div class="reg-pick-label"><span>选择你的致瘾猫</span><small>6 选 1</small></div>
        <div class="cat-grid" role="group" aria-label="选择你的致瘾猫（6 选 1）">${picks}</div>
        <div class="reg-best">${
          best
            ? `最硬意志记录：<b>${best.willpower}</b> 分 · ${best.title}${best.fast ? '（加速）' : ''}`
            : '最硬意志记录：暂无（你还没敢入院）'
        }</div>
        <button class="btn-seal" type="button" data-testid="start-btn">立即入院戒猫</button>
        <div class="reg-foot">全程 5 关 · 每关不超过 15 秒 · 手最诚实</div>
      </div>`;
    const mainImg = ov.querySelector('.reg-cat-img') as HTMLImageElement;
    const mainName = ov.querySelector('.reg-cat-name') as HTMLElement;
    const items = Array.from(ov.querySelectorAll<HTMLButtonElement>('.cat-pick'));
    const renderMain = () => {
      const info = this.breedInfo;
      mainImg.src = info.image;
      mainImg.alt = `${info.name}（${info.tag}）`;
      mainImg.dataset.breed = info.id;
      mainName.innerHTML = `<b>${info.name}</b><span>${info.tag}</span>`;
      items.forEach((el) => el.setAttribute('aria-pressed', String(el.dataset.breed === info.id)));
    };
    renderMain();
    // 资源加载失败：就地降级为手绘 SVG 猫，不影响选猫流程
    mainImg.addEventListener('error', () => {
      const float = mainImg.parentElement;
      if (!float || float.querySelector('.cat-img-fallback')) return;
      mainImg.style.display = 'none';
      float.append(createCat({ variant: 'cow', expression: 'innocent', body: true, blush: 0.55, width: 170 }).el);
      float.lastElementChild?.classList.add('cat-img-fallback');
    });
    for (const el of items) {
      el.addEventListener('click', () => {
        const id = el.dataset.breed as CatBreed;
        this.audio.unlock();
        if (id === this.breed) {
          this.audio.meow();
          this.juice.squashPop(mainImg, { sx: 1.1, sy: 0.9, ms: 320 });
          return;
        }
        this.breed = id;
        try {
          localStorage.setItem(LS_BREED, id);
        } catch {
          /* ignore */
        }
        renderMain();
        this.audio.meow();
        this.juice.squashPop(mainImg, { sx: 1.16, sy: 0.84, ms: 380 });
        this.juice.squashPop(el, { sx: 1.12, sy: 0.88, ms: 300 });
      });
    }
    const btn = ov.querySelector('.btn-seal') as HTMLButtonElement;
    btn.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.stamp();
      this.juice.squashPop(btn);
      this.juice.addTrauma(0.3);
      this.juice.emitAtEl(btn, 'stampDust', 10);
      this.later(() => this.startRun(1, 0), 260);
    });
    this.show(ov);
  }

  // ======================= 一局 =======================
  private startRun(speed: number, startIndex: number): void {
    this.clearTimers();
    this.abortLevel();
    this.speed = speed;
    this.records = [];
    this.totalBreaks = 0;
    this.hudBreaks.textContent = '0';
    this.diagnosis = null;
    this.beginLevel(startIndex);
  }

  private beginLevel(i: number): void {
    const def = this.games[i];
    this.clearTimers();
    this.abortLevel();
    this.phase = 'intro';
    this.levelIndex = i;
    this.levelFinished = false;
    this.levelBreaks = 0;
    this.levelState = {};
    this.levelGen++;
    this.hudLevel.textContent = String(def.order);
    this.hudHint.textContent = '';
    this.fuse.classList.remove('urgent');
    this.fuseFill.style.transform = 'scaleX(1)';
    this.fuseSpark.style.left = '100%';
    this.fuseTime.textContent = String(Math.ceil(def.durationSec / this.speed));

    // 过场
    const ov = this.ovIntro;
    const seals = this.games
      .map((g, idx) => {
        const rec = this.records.find((r) => r.id === g.id);
        const done = idx < i;
        const cls = done ? (rec && rec.breaks > 0 ? 'seal done bad' : 'seal done') : idx === i ? 'seal now' : 'seal';
        const just = idx === i - 1 ? ' just' : '';
        return `<span class="${cls}${just}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg><i>${g.order}</i></span>`;
      })
      .join('');
    ov.innerHTML = `
      <div class="intro-progress">${seals}</div>
      <div class="intro-body">
        <div class="intro-count">第 ${def.order} / ${this.games.length} 关</div>
        <div class="intro-verb">${def.commandVerb}</div>
        <div class="intro-sub">${def.subtitle}</div>
        ${this.speed > 1 ? `<div class="intro-speed">${this.speed}x 强化戒断</div>` : ''}
      </div>
      <div class="intro-tape" aria-hidden="true"></div>`;
    ov.classList.toggle('intro-fast', this.speed > 1);
    this.show(ov);
    this.audio.swipe();
    this.later(() => this.audio.pop(), 140);
    this.later(() => this.playLevel(i), this.speed > 1 ? INTRO_MS_FAST : INTRO_MS);
  }

  private playLevel(i: number): void {
    const def = this.games[i];
    this.hideOverlays();
    this.phase = 'playing';
    this.container.innerHTML = '';
    this.stage.classList.remove('frozen');
    this.levelFinished = false;
    this.levelBreaks = 0;
    this.pendingResult = null;
    this.levelDuration = (def.durationSec * 1000) / this.speed;
    this.levelStart = performance.now();
    this.lastSec = Math.ceil(this.levelDuration / 1000);
    this.lastBeat = Math.floor(this.levelDuration / 500);
    const rect = this.container.getBoundingClientRect();
    const scale = this.container.offsetWidth ? rect.width / this.container.offsetWidth : 1;
    const gen = this.levelGen;
    const ctx: MicrogameContext = {
      container: this.container,
      width: Math.round(rect.width / (scale || 1)),
      height: Math.round(rect.height / (scale || 1)),
      speedMultiplier: this.speed,
      catBreed: this.breed,
      catImageUrl: this.breedInfo.image,
      audio: this.audio,
      juice: this.juice,
      getRemainingMs: () => this.remainingMs(),
      finish: (r) => this.onFinish(i, r),
      addBreakCount: (n = 1) => this.addBreaks(n),
      setHint: (t) => {
        this.hudHint.textContent = t;
      },
      setLevelState: (patch) => {
        if (gen !== this.levelGen) return; // 已切关 / 回标题：忽略迟到的上报
        Object.assign(this.levelState, patch);
      },
    };
    try {
      this.cleanup = def.mount(ctx);
    } catch (err) {
      console.error(`[runner] mount ${def.id} failed`, err);
      this.cleanup = null;
      this.later(
        () =>
          this.onFinish(i, {
            resisted: true,
            touches: 0,
            punchline: '本关设备故障，医生默认你勉强过关。',
            stampText: '勉强过关',
            detailTag: '设备故障（免责）',
          }),
        300,
      );
    }
    cancelAnimationFrame(this.rafId);
    this.rafId = requestAnimationFrame(this.hudLoop);
  }

  private addBreaks(n: number): void {
    if (this.levelFinished || n <= 0) return;
    this.levelBreaks += n;
    this.totalBreaks += n;
    this.hudBreaks.textContent = String(this.totalBreaks);
    this.hudBreakChip.classList.remove('bump');
    void this.hudBreakChip.offsetWidth;
    this.hudBreakChip.classList.add('bump');
  }

  private hudLoop = (): void => {
    if (this.phase !== 'playing') return;
    const rem = this.remainingMs();
    const ratio = this.levelDuration > 0 ? rem / this.levelDuration : 0;
    this.fuseFill.style.transform = `scaleX(${ratio.toFixed(4)})`;
    this.fuseSpark.style.left = `${(ratio * 100).toFixed(2)}%`;
    const sec = Math.ceil(rem / 1000);
    if (sec !== this.lastSec || Math.floor(rem / 500) !== this.lastBeat) {
      const beat = Math.floor(rem / 500);
      if (rem > 0) {
        if (rem <= 3000) {
          if (beat !== this.lastBeat) this.audio.tickUrgent();
        } else if (sec !== this.lastSec) {
          this.audio.tick();
        }
      }
      this.lastSec = sec;
      this.lastBeat = beat;
      this.fuseTime.textContent = String(sec);
      this.fuse.classList.toggle('urgent', rem <= 3000 && rem > 0);
    }
    if (rem <= 0 && !this.levelFinished) {
      const over = performance.now() - this.levelStart - this.levelDuration;
      if (over > FINISH_GRACE_MS) {
        this.onFinish(this.levelIndex, {
          resisted: true,
          touches: 0,
          punchline: '时间到，本关没人汇报战况，医生默认你勉强过关。',
          stampText: '勉强过关',
          detailTag: '勉强过关',
        });
        return;
      }
    }
    this.rafId = requestAnimationFrame(this.hudLoop);
  };

  private onFinish(i: number, result: MicrogameResult): void {
    if (this.levelFinished || this.phase !== 'playing' || i !== this.levelIndex) return;
    this.levelFinished = true;
    cancelAnimationFrame(this.rafId);
    this.rafId = 0;
    // 与 addBreakCount 对账：取较大者
    const lb = Math.max(this.levelBreaks, result.touches);
    this.totalBreaks += lb - this.levelBreaks;
    this.hudBreaks.textContent = String(this.totalBreaks);
    this.levelBreaks = lb;
    const def = this.games[i];
    const rec: LevelRecord = { id: def.id, order: def.order, title: def.title, result, breaks: lb };
    this.records.push(rec);
    this.pendingResult = result;
    this.phase = 'result';
    this.fuse.classList.remove('urgent');
    this.stage.classList.add('frozen');
    // 延后清理：允许关卡在 finish() 之后的同一调用栈里收尾，再统一拆除
    this.later(() => this.runCleanup(), 0);
    this.showResult(rec, i);
  }

  // ======================= 单关盖章 =======================
  private showResult(rec: LevelRecord, i: number): void {
    const r = rec.result;
    const red = !r.resisted || /破功|中计|精神吸猫/.test(r.stampText);
    const ov = this.ovResult;
    ov.innerHTML = `
      <div class="result-dim"></div>
      <div class="result-card">
        <div class="result-stamp-slot"></div>
        <div class="result-note">
          <div class="note-head">医嘱 · 第 ${rec.order} 关《${rec.title}》</div>
          <div class="note-text"></div>
          <div class="note-tag"></div>
        </div>
        <div class="result-next">点击继续 ▸</div>
      </div>`;
    (ov.querySelector('.note-text') as HTMLElement).textContent = r.punchline;
    (ov.querySelector('.note-tag') as HTMLElement).textContent = `${r.detailTag}${rec.breaks ? ` · 破功 ×${rec.breaks}` : ''}`;
    this.show(ov);
    this.resultAt = performance.now();
    const slot = ov.querySelector('.result-stamp-slot') as HTMLElement;
    this.later(() => {
      if (this.phase !== 'result') return;
      const st = createStampEl({
        text: r.stampText,
        sub: red ? '本院认定' : '勉强合格',
        color: red ? 'red' : 'blue',
        shape: 'rect',
        size: r.stampText.length > 4 ? 'lg' : 'xl',
        rotate: red ? -9 : -6,
      });
      st.classList.add('slam');
      slot.append(st);
      this.audio.stamp();
      this.juice.addTrauma(red ? 0.6 : 0.4);
      this.juice.hitStop(70);
      this.juice.emitAtEl(st, 'stampDust', 14);
      if (red && r.resisted) {
        // 「精神吸猫」反转：先笑后惨
        this.later(() => this.audio.failSlide(), 120);
      } else if (!red) {
        this.later(() => {
          this.audio.winChime();
          this.juice.emitAtEl(st, 'confetti', 18);
        }, 160);
      }
    }, 120);
    this.later(() => ov.classList.add('note-in'), 520);
    const next = () => {
      if (this.phase !== 'result') return;
      this.resultNext = null;
      this.afterResult(i);
    };
    this.resultNext = next;
    ov.onclick = () => {
      if (performance.now() - this.resultAt >= RESULT_SKIP_AFTER_MS && this.resultNext) {
        this.audio.paperFlip();
        this.resultNext();
      }
    };
    this.later(next, RESULT_MS);
  }

  private afterResult(i: number): void {
    this.clearTimers();
    this.ovResult.onclick = null;
    this.ovResult.classList.remove('note-in');
    this.abortLevel();
    if (i + 1 < this.games.length) this.beginLevel(i + 1);
    else this.showFinal();
  }

  // ======================= 终局 =======================
  private showFinal(): void {
    this.phase = 'final';
    const d = diagnose(this.records, this.speed);
    this.diagnosis = d;
    this.hudHint.textContent = '';
    const prev = this.bestRecord();
    const isBest = !prev || d.willpower > prev.willpower;
    if (isBest) {
      try {
        const b: BestRecord = { willpower: d.willpower, title: d.title, breaks: d.totalBreaks, fast: d.fast };
        localStorage.setItem(LS_BEST, JSON.stringify(b));
      } catch {
        /* ignore */
      }
    }
    const rows = this.records
      .map((r) => {
        const red = !r.result.resisted || /破功|中计|精神吸猫/.test(r.result.stampText);
        return `<li class="final-row"><span class="fr-no">${String(r.order).padStart(2, '0')}</span>
          <div class="fr-main"><b>${r.title}</b><small></small></div>
          <span class="fr-stamp ${red ? 'red' : 'blue'}">${r.result.stampText}</span></li>`;
      })
      .join('');
    const ov = this.ovFinal;
    ov.innerHTML = `
      <div class="final-scroll">
        <div class="final-sheet">
          <div class="final-org">${BASE_NAME}</div>
          <div class="final-title">戒断鉴定诊断书</div>
          <div class="final-no">病历号 ${CASE_NO} · ${d.fast ? `${this.speed}x 强化戒断` : '标准戒断'}</div>
          <div class="final-hero">
            <div class="final-cat"></div>
            <div class="final-verdict">
              <div class="fv-label">鉴定结论</div>
              <div class="fv-title">${d.title}</div>
              <div class="fv-source" data-testid="final-source">主治致瘾源：<b>${this.breedInfo.name}</b><small>（${this.breedInfo.tag}）</small></div>
            </div>
          </div>
          <div class="final-desc">${d.desc}</div>
          <div class="final-meter">
            <div class="fm-row"><span>意志力</span><b>${d.willpower}<small> / 100</small></b></div>
            <div class="fm-bar"><i style="width:${d.willpower}%"></i></div>
            <div class="fm-row sub"><span>总破功</span><b>${d.totalBreaks} 次</b><span>忍住</span><b>${d.resistedCount} / ${this.records.length}</b></div>
          </div>
          <ul class="final-list">${rows}</ul>
          <div class="final-foot">
            <div class="final-best">${isBest ? '★ 刷新本机最硬意志记录' : `本机最硬意志记录：${prev?.willpower ?? '-'} 分`}</div>
          </div>
          <div class="final-actions">
            <button class="btn-seal btn-save" type="button" data-testid="save-card-btn">保存战绩图</button>
            <button class="btn-paper btn-again" type="button" data-testid="replay-btn">再来一局</button>
            <button class="btn-paper btn-fast" type="button" data-testid="fast-replay-btn">挑战 ${FAST_SPEED}x 加速戒断</button>
          </div>
        </div>
      </div>`;
    const cat = {
      el: createCatImage({
        src: this.breedInfo.image,
        alt: `${this.breedInfo.name}（${this.breedInfo.tag}）`,
        className: 'final-cat-img',
        fallback: { variant: d.variant, expression: d.expression, body: false, blush: 0.85, width: 150 },
      }),
    };
    (ov.querySelector('.final-cat') as HTMLElement).append(cat.el);
    const smalls = ov.querySelectorAll('.final-row small');
    this.records.forEach((r, idx) => {
      smalls[idx].textContent = `${r.result.detailTag}${r.breaks ? ` · 破功×${r.breaks}` : ''}`;
    });
    const stamp = createStampEl({ text: '已鉴定', sub: '非正规', color: 'red', shape: 'round', size: 'sm', rotate: -14 });
    stamp.classList.add('final-seal', 'slam');
    (ov.querySelector('.final-foot') as HTMLElement).append(stamp);

    const btnSave = ov.querySelector('.btn-save') as HTMLButtonElement;
    btnSave.addEventListener('click', () => {
      this.audio.click();
      void this.saveImage(btnSave);
    });
    (ov.querySelector('.btn-again') as HTMLButtonElement).addEventListener('click', () => {
      this.audio.click();
      this.startRun(1, 0);
    });
    (ov.querySelector('.btn-fast') as HTMLButtonElement).addEventListener('click', () => {
      this.audio.click();
      this.startRun(FAST_SPEED, 0);
    });
    this.show(ov);
    this.audio.paperFlip();
    this.later(() => {
      this.audio.stamp();
      this.juice.addTrauma(0.45);
      this.juice.emitAtEl(stamp, 'stampDust', 12);
      this.juice.emitAtClient(
        this.screen.getBoundingClientRect().left + this.screen.getBoundingClientRect().width / 2,
        this.screen.getBoundingClientRect().top + 120,
        'confetti',
        d.totalBreaks <= 2 ? 40 : 18,
      );
    }, 500);
    cat.el.classList.add('final-cat-pop');
  }

  private async saveImage(btn: HTMLButtonElement): Promise<void> {
    if (!this.diagnosis) return;
    const old = btn.textContent;
    btn.disabled = true;
    btn.textContent = '正在盖章…';
    try {
      const blob = await renderDiagnosisPng({ diagnosis: this.diagnosis, records: this.records, speed: this.speed, breed: this.breedInfo });
      const url = downloadBlob(blob, `戒断鉴定诊断书-${CASE_NO}-${this.diagnosis.title}.png`);
      this.showPreview(url);
      btn.textContent = '已保存 ✓';
    } catch (err) {
      console.error('[runner] save image failed', err);
      btn.textContent = '保存失败，再试一次';
    } finally {
      btn.disabled = false;
      window.setTimeout(() => {
        btn.textContent = old;
      }, 2000);
    }
  }

  private showPreview(url: string): void {
    const m = h('div', 'png-preview');
    const img = h('img');
    img.src = url;
    img.alt = '戒断鉴定诊断书（长按图片也可保存）';
    const tip = h('div', 'png-tip', '已下载 PNG · 手机可长按图片保存');
    const close = h('button', 'btn-paper', '关闭');
    close.type = 'button';
    close.addEventListener('click', () => {
      m.remove();
      URL.revokeObjectURL(url);
    });
    m.append(img, tip, close);
    this.screen.append(m);
  }
}
