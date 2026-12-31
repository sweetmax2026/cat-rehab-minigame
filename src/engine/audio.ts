/**
 * 真猫原声（CC0 .m4a）＋ 极简物理拟真音效引擎。
 *
 * iOS Safari / 微信 WebView 声音必响保障：
 * 1. 设置 navigator.audioSession.type = 'playback'（iOS 17+ 穿透侧边静音键）。
 * 2. 5 个真实小猫 .m4a 采样直接使用原生 HTMLAudioElement 播放（穿透 iPhone 物理静音键、
 *    Apple 硬件解码零失败），在首次用户手势里预热解锁。
 * 3. WebAudio 仅用于极轻柔的纸张/棉花/木章物理点缀，且保留监听以自动恢复 iOS 'interrupted' 状态。
 */

interface ToneOpts {
  freq: number;
  endFreq?: number;
  dur: number;
  type?: OscillatorType;
  vol?: number;
  delay?: number;
  attack?: number;
  jitter?: number;
  detune?: number;
}

interface NoiseOpts {
  dur: number;
  vol?: number;
  delay?: number;
  filter?: BiquadFilterType;
  freq?: number;
  endFreq?: number;
  q?: number;
  attack?: number;
}

const LS_MUTED = 'catrehab.muted';
const LS_VOLUME = 'catrehab.volume';

function readLS(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function writeLS(key: string, v: string): void {
  try {
    localStorage.setItem(key, v);
  } catch {
    /* 隐私模式忽略 */
  }
}

const SAMPLE_FILES = {
  meow: './audio/meow.m4a',
  mew: './audio/mew.m4a',
  mrow: './audio/mrow.m4a',
  purrKitten: './audio/purr-kitten.m4a',
  purrSoft: './audio/purr-soft.m4a',
} as const;
type SampleKey = keyof typeof SAMPLE_FILES;

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private htmlPool: Partial<Record<SampleKey, HTMLAudioElement>> = {};
  private htmlUnlocked = false;
  private _muted: boolean;
  private _volume: number;
  private listeners = new Set<() => void>();
  private unlockHandler = () => this.unlock();
  private unlockEvents = ['touchstart', 'touchend', 'pointerdown', 'mousedown', 'keydown', 'click'] as const;

  // 当前播放中的呼噜控制
  private activePurrEl: HTMLAudioElement | null = null;
  private purrFadeTimer = 0;
  private purrStopTimer = 0;
  private synthPurrStop: ((fadeSec: number) => void) | null = null;
  private purrSession = 0;
  private lastMeow: SampleKey | null = null;
  private playingUntil: Partial<Record<SampleKey, number>> = {};

  constructor() {
    this._muted = readLS(LS_MUTED) === '1';
    const v = parseFloat(readLS(LS_VOLUME) ?? '');
    this._volume = Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0.9;
    this.initHtmlPool();
    for (const ev of this.unlockEvents) {
      document.addEventListener(ev, this.unlockHandler, { passive: true, capture: true });
    }
  }

  private initHtmlPool(): void {
    if (typeof Audio === 'undefined') return;
    (Object.keys(SAMPLE_FILES) as SampleKey[]).forEach((key) => {
      const el = new Audio(SAMPLE_FILES[key]);
      el.preload = 'auto';
      el.setAttribute('playsinline', '');
      el.setAttribute('webkit-playsinline', '');
      el.loop = false;
      this.htmlPool[key] = el;
    });
  }

  get muted(): boolean {
    return this._muted;
  }
  get volume(): number {
    return this._volume;
  }
  get unlocked(): boolean {
    return this.htmlUnlocked || (!!this.ctx && this.ctx.state === 'running');
  }
  get samplesReady(): number {
    return Object.keys(this.htmlPool).length;
  }

  onChange(cb: () => void): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }
  private emitChange(): void {
    this.listeners.forEach((cb) => cb());
  }

  setMuted(m: boolean): void {
    this._muted = m;
    writeLS(LS_MUTED, m ? '1' : '0');
    this.applyGain();
    if (m) {
      this.stopPurrLoop(0.05);
      (Object.values(this.htmlPool) as HTMLAudioElement[]).forEach((el) => {
        try {
          el.pause();
        } catch {
          /* ignore */
        }
      });
    }
    this.emitChange();
  }
  toggleMute(): boolean {
    this.setMuted(!this._muted);
    return this._muted;
  }
  setVolume(v: number): void {
    this._volume = Math.min(1, Math.max(0, v));
    writeLS(LS_VOLUME, String(this._volume));
    this.applyGain();
    this.emitChange();
  }
  private applyGain(): void {
    if (this.master && this.ctx) {
      const target = this._muted ? 0 : this._volume;
      this.master.gain.cancelScheduledValues(this.ctx.currentTime);
      this.master.gain.setTargetAtTime(target, this.ctx.currentTime, 0.015);
    }
    if (this.activePurrEl) {
      this.activePurrEl.volume = this._muted ? 0 : Math.min(1, this._volume * 0.92);
    }
  }

  /** 在用户手势内调用：解锁 iOS AudioSession、HTMLAudio 池与 WebAudio Context。 */
  unlock(): void {
    // 1. iOS 17+ AudioSession：切到 playback 穿透物理静音键
    try {
      const nav = navigator as unknown as { audioSession?: { type: string } };
      if (nav.audioSession && nav.audioSession.type !== 'playback') {
        nav.audioSession.type = 'playback';
      }
    } catch {
      /* 非支持浏览器忽略 */
    }

    // 2. 预热原生 HTMLAudio 元素（必须在首次手势同步栈内 play()->pause()）
    if (!this.htmlUnlocked) {
      this.htmlUnlocked = true;
      (Object.keys(this.htmlPool) as SampleKey[]).forEach((key) => {
        const el = this.htmlPool[key]!;
        // 避免打断正在主动播放或刚触发播放的音频
        if (el === this.activePurrEl || performance.now() < (this.playingUntil[key] ?? 0)) return;
        if (!el.paused && el.currentTime > 0) return;
        const prevMuted = el.muted;
        el.muted = true;
        const p = el.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            if (el !== this.activePurrEl && performance.now() >= (this.playingUntil[key] ?? 0)) {
              el.pause();
              try {
                el.currentTime = 0;
              } catch {
                /* ignore */
              }
            }
            el.muted = prevMuted;
          }).catch(() => {
            el.muted = prevMuted;
            this.htmlUnlocked = false;
          });
        } else {
          el.muted = prevMuted;
        }
      });
    }

    // 3. 初始化并唤醒 WebAudio（保留监听，自动应对 iOS 'interrupted' 挂起）
    if (!this.ctx) {
      const Ctor: typeof AudioContext | undefined =
        window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      this.ctx = new Ctor();
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -12;
      comp.ratio.value = 3;
      this.master = this.ctx.createGain();
      this.master.gain.value = this._muted ? 0 : this._volume;
      this.master.connect(comp);
      comp.connect(this.ctx.destination);
      const b = this.ctx.createBuffer(1, 1, 22050);
      const s = this.ctx.createBufferSource();
      s.buffer = b;
      s.connect(this.ctx.destination);
      s.start(0);
    }
    if (this.ctx.state !== 'running') {
      void this.ctx.resume().catch(() => undefined);
    }
  }

  // ---------- HTMLAudio 播放原语（穿透 iOS 静音键） ----------
  private playHtml(key: SampleKey, vol = 0.9, rate = 1): boolean {
    if (this._muted || this._volume <= 0) return false;
    const el = this.htmlPool[key];
    if (!el) return false;
    // 正在循环的呼噜元素不抢播，避免一次性音效把 loop 关掉串台
    if (el === this.activePurrEl && el.loop && !el.paused) return false;
    try {
      this.playingUntil[key] = performance.now() + 1200;
      el.loop = false;
      el.muted = false;
      el.volume = Math.min(1, Math.max(0, vol * this._volume));
      el.playbackRate = rate;
      try {
        el.currentTime = 0;
      } catch {
        /* 尚未加载元数据时忽略 */
      }
      const p = el.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          /* 若自动播放受阻，不抛未捕获异常 */
        });
      }
      return true;
    } catch {
      return false;
    }
  }

  // ---------- WebAudio 极轻辅助原语 ----------
  private ensureWebAudio(): boolean {
    if (this._muted || this._volume <= 0) return false;
    if (!this.ctx || !this.master) {
      this.unlock();
    }
    if (!this.ctx || !this.master) return false;
    if (this.ctx.state !== 'running') {
      void this.ctx.resume().catch(() => undefined);
    }
    return true;
  }

  private tone(o: ToneOpts): void {
    const ctx = this.ctx!;
    const t0 = ctx.currentTime + (o.delay ?? 0);
    const j = 1 + (Math.random() * 2 - 1) * (o.jitter ?? 0.04);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = o.type ?? 'sine';
    osc.frequency.setValueAtTime(o.freq * j, t0);
    if (o.endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.endFreq * j), t0 + o.dur);
    }
    if (o.detune) osc.detune.value = o.detune;
    const vol = o.vol ?? 0.2;
    const atk = o.attack ?? 0.006;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur);
    osc.connect(g);
    g.connect(this.master!);
    osc.start(t0);
    osc.stop(t0 + o.dur + 0.03);
  }

  private noise(o: NoiseOpts): void {
    const ctx = this.ctx!;
    if (!this.noiseBuf) {
      const len = ctx.sampleRate * 1;
      this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    const t0 = ctx.currentTime + (o.delay ?? 0);
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = o.filter ?? 'bandpass';
    f.Q.value = o.q ?? 1;
    f.frequency.setValueAtTime(o.freq ?? 2000, t0);
    if (o.endFreq !== undefined) f.frequency.exponentialRampToValueAtTime(Math.max(40, o.endFreq), t0 + o.dur);
    const g = ctx.createGain();
    const vol = o.vol ?? 0.2;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + (o.attack ?? 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur);
    src.connect(f);
    f.connect(g);
    g.connect(this.master!);
    src.start(t0, Math.random() * 0.5);
    src.stop(t0 + o.dur + 0.03);
  }

  // ---------- 对外音效 ----------
  /** 极轻的木扣 / 纸页微触声 */
  click(): void {
    if (!this.ensureWebAudio()) return;
    this.noise({ dur: 0.014, vol: 0.16, filter: 'lowpass', freq: 1100, endFreq: 420, q: 0.5, attack: 0.001 });
    this.tone({ freq: 230, endFreq: 170, dur: 0.015, type: 'sine', vol: 0.08, attack: 0.001, jitter: 0.03 });
  }

  tick(): void {
    if (!this.ensureWebAudio()) return;
    this.noise({ dur: 0.02, vol: 0.12, filter: 'lowpass', freq: 1500, endFreq: 600, q: 0.6, attack: 0.001 });
  }

  tickUrgent(): void {
    if (!this.ensureWebAudio()) return;
    this.tone({ freq: 110, endFreq: 48, dur: 0.11, type: 'sine', vol: 0.36, jitter: 0.02 });
    this.tone({ freq: 95, endFreq: 46, dur: 0.1, type: 'sine', vol: 0.24, delay: 0.13, jitter: 0.02 });
  }

  /** 真实小猫叫（HTMLAudio 原生播放，手机清晰响亮且穿透静音键） */
  meow(vol = 0.92, pool: SampleKey[] = ['meow', 'mew', 'mrow']): void {
    if (this._muted || this._volume <= 0) return;
    const cand = pool.length > 1 ? pool.filter((k) => k !== this.lastMeow) : pool;
    const key = cand[Math.floor(Math.random() * cand.length)];
    this.lastMeow = key;
    this.playHtml(key, vol, 0.97 + Math.random() * 0.07);
  }

  /** 轻柔撒娇叫（揉脸节奏穿插用） */
  softMeow(vol = 0.68): void {
    this.meow(vol, ['mew', 'mrow']);
  }

  /** 一次性呼噜 */
  purr(): void {
    if (this._muted || this._volume <= 0) return;
    this.playHtml('purrKitten', 0.95, 0.98 + Math.random() * 0.05);
  }

  /** 连续真猫呼噜循环（原生 HTMLAudio 穿透静音键 + 平滑淡入淡出） */
  startPurrLoop(warm = false): void {
    if (this._muted || this._volume <= 0) return;
    if (this.activePurrEl && !this.activePurrEl.paused) return;
    window.clearInterval(this.purrFadeTimer);
    this.purrFadeTimer = 0;
    window.clearInterval(this.purrStopTimer);
    this.purrStopTimer = 0;

    const session = ++this.purrSession;
    const key: SampleKey = warm ? 'purrKitten' : 'purrSoft';
    const el = this.htmlPool[key] ?? this.htmlPool.purrSoft ?? this.htmlPool.purrKitten;
    if (el) {
      this.activePurrEl = el;
      const targetVol = Math.min(1, this._volume * (warm ? 1.0 : 0.92));
      el.muted = false;
      el.loop = true;
      el.volume = Math.max(0.15, targetVol * 0.35);
      const p = el.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          if (session !== this.purrSession || this._muted) return;
          // 极端环境回退柔和合成呼噜
          this.activePurrEl = null;
          this.startSynthPurrLoop();
        });
      }
      // 180ms 平滑淡入到目标音量
      const startTs = performance.now();
      this.purrFadeTimer = window.setInterval(() => {
        if (session !== this.purrSession || this._muted) return;
        if (this.activePurrEl !== el) {
          window.clearInterval(this.purrFadeTimer);
          return;
        }
        const t = Math.min(1, (performance.now() - startTs) / 180);
        el.volume = Math.min(1, targetVol * (0.35 + 0.65 * t));
        if (t >= 1) {
          window.clearInterval(this.purrFadeTimer);
          this.purrFadeTimer = 0;
        }
      }, 30);
      return;
    }
    this.startSynthPurrLoop();
  }

  private startSynthPurrLoop(): void {
    if (this.synthPurrStop || !this.ensureWebAudio()) return;
    const ctx = this.ctx!;
    const t0 = ctx.currentTime;
    const carrier = ctx.createOscillator();
    carrier.type = 'triangle';
    carrier.frequency.value = 58;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 190;
    const amp = ctx.createGain();
    amp.gain.value = 0.55;
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 22;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.45;
    lfo.connect(lfoGain);
    lfoGain.connect(amp.gain);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(0.32, t0 + 0.2);
    carrier.connect(lp);
    lp.connect(amp);
    amp.connect(env);
    env.connect(this.master!);
    carrier.start(t0);
    lfo.start(t0);
    this.synthPurrStop = (fade: number) => {
      const t = ctx.currentTime;
      const f = Math.max(0.12, fade);
      env.gain.cancelScheduledValues(t);
      env.gain.setValueAtTime(Math.max(0.0001, env.gain.value), t);
      env.gain.exponentialRampToValueAtTime(0.0001, t + f);
      try {
        carrier.stop(t + f + 0.05);
        lfo.stop(t + f + 0.05);
      } catch {
        /* ignore */
      }
    };
  }

  stopPurrLoop(fadeSec = 0.14): void {
    this.purrSession++;
    window.clearInterval(this.purrFadeTimer);
    this.purrFadeTimer = 0;
    window.clearInterval(this.purrStopTimer);
    this.purrStopTimer = 0;
    this.activePurrEl = null;

    const els = [this.htmlPool.purrSoft, this.htmlPool.purrKitten].filter((el): el is HTMLAudioElement => !!el);
    const startVols = els.map((el) => el.volume);
    const fadeMs = Math.max(60, fadeSec * 1000);
    const startTs = performance.now();
    const halt = (el: HTMLAudioElement) => {
      try {
        el.pause();
      } catch {
        /* ignore */
      }
      el.loop = false;
    };
    this.purrStopTimer = window.setInterval(() => {
      const t = Math.min(1, (performance.now() - startTs) / fadeMs);
      els.forEach((el, i) => {
        el.volume = Math.max(0, startVols[i] * (1 - t));
      });
      if (t >= 1) {
        window.clearInterval(this.purrStopTimer);
        this.purrStopTimer = 0;
        els.forEach(halt);
      }
    }, 25);

    if (this.synthPurrStop) {
      this.synthPurrStop(fadeSec);
      this.synthPurrStop = null;
    }
  }

  /** 软棉花轻拍 / 轻捏闷音 */
  squish(pitch = 0.5): void {
    if (!this.ensureWebAudio()) return;
    const p = Math.min(1, Math.max(0, pitch));
    this.noise({ dur: 0.042, vol: 0.2, filter: 'lowpass', freq: 540 + p * 380, endFreq: 240, q: 0.4, attack: 0.004 });
    this.tone({ freq: 150 + p * 40, endFreq: 105, dur: 0.05, type: 'sine', vol: 0.08, attack: 0.006, jitter: 0.02 });
  }

  /** 厚实木质红章「咚」 */
  stamp(): void {
    if (!this.ensureWebAudio()) return;
    this.tone({ freq: 120, endFreq: 58, dur: 0.24, type: 'sine', vol: 0.55, attack: 0.004, jitter: 0.02 });
    this.noise({ dur: 0.07, vol: 0.2, filter: 'lowpass', freq: 650, endFreq: 160, q: 0.6, attack: 0.002 });
  }

  pop(): void {
    if (!this.ensureWebAudio()) return;
    this.tone({ freq: 310, endFreq: 230, dur: 0.06, type: 'sine', vol: 0.12, attack: 0.004, jitter: 0.05 });
  }

  failSlide(): void {
    this.playHtml('mrow', 0.88, 0.92);
  }

  /** 通关：真实小猫撒娇叫 */
  winChime(): void {
    this.meow(0.95, ['mew', 'mrow']);
  }

  paperFlip(): void {
    if (!this.ensureWebAudio()) return;
    this.noise({ dur: 0.12, vol: 0.18, filter: 'bandpass', freq: 3400, endFreq: 5200, q: 0.7 });
  }

  swipe(): void {
    if (!this.ensureWebAudio()) return;
    this.noise({ dur: 0.2, vol: 0.2, filter: 'bandpass', freq: 700, endFreq: 3800, q: 1.2, attack: 0.04 });
  }

  destroy(): void {
    this.stopPurrLoop(0.05);
    for (const ev of this.unlockEvents) {
      document.removeEventListener(ev, this.unlockHandler, { capture: true });
    }
    this.listeners.clear();
    void this.ctx?.close().catch(() => undefined);
    this.ctx = null;
  }
}
