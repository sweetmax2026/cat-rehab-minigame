/**
 * 核心契约（第 2~5 关只需实现 MicrogameDefinition 并替换对应 gNN-slot.ts）。
 *
 * 约定：
 *  - 无论忍住还是破功，主流程都推进到下一关；这里只记录「意志力 / 破功次数 / 专属吐槽」。
 *  - 关卡时长 = durationSec * 1000 / speedMultiplier（二周目 1.25x 时更短）；
 *    请按「已用比例 p = 1 - getRemainingMs()/总时长」安排关内节奏，不要写死绝对毫秒。
 *  - 关卡要么自己调用 ctx.finish()，要么放任倒计时走完：runner 在归零后 2.5 秒内未收到 finish
 *    会兜底判「勉强过关」。finish 只会生效一次。
 *  - mount 必须返回 cleanup：清掉全部事件监听 / RAF / setTimeout / setInterval / WebAudio 持续音。
 *    runner 在关卡结束时调用 cleanup 并清空 container。
 */
import type { AudioEngine } from './audio';
import type { JuiceEngine } from './juice';

export interface MicrogameResult {
  /** 是否忍住 / 达成本关目标（只影响盖章配色与评价，不影响流程推进） */
  resisted: boolean;
  /** 本关破功次数（runner 会与 addBreakCount 累计值取较大者计入总数） */
  touches: number;
  /** 一句犀利幽默的医嘱吐槽（单关结算页展示） */
  punchline: string;
  /** 单关结算大印章文字，如「当场破功」「精神吸猫」「勉强过关」 */
  stampText: string;
  /** 终局诊断书逐关明细标签，如「精神吸猫（铁血版）」 */
  detailTag: string;
}

export type CatBreed = 'white' | 'black' | 'tuxedo' | 'orange' | 'tabby' | 'calico';

export interface CatBreedInfo {
  id: CatBreed;
  name: string;
  tag: string;
  image: string;
}

export const CAT_BREEDS: readonly CatBreedInfo[] = [
  { id: 'white', name: '白猫', tag: '糯米团子', image: './cats/cat-white.png' },
  { id: 'black', name: '黑猫', tag: '煤球金瞳', image: './cats/cat-black.png' },
  { id: 'tuxedo', name: '黑白猫', tag: '奶牛警长', image: './cats/cat-tuxedo.png' },
  { id: 'orange', name: '橘猫', tag: '十橘九胖', image: './cats/cat-orange.png' },
  { id: 'tabby', name: '狸花猫', tag: '中华虎斑', image: './cats/cat-tabby.png' },
  { id: 'calico', name: '三花猫', tag: '软糯甜妹', image: './cats/cat-calico.png' },
] as const;

export function getCatBreedInfo(breed?: CatBreed): CatBreedInfo {
  return CAT_BREEDS.find((b) => b.id === breed) ?? CAT_BREEDS[0];
}

export interface MicrogameContext {
  /** 关卡内容挂载容器（position:relative; overflow:hidden; touch-action:none） */
  container: HTMLElement;
  width: number;
  height: number;
  /** 二周目加速倍率，默认 1.0 */
  speedMultiplier: number;
  /** 玩家在挂号单选中的致瘾小猫品种（默认 white） */
  catBreed?: CatBreed;
  /** 选中品种对应的透明底 PNG 路径，如 /cats/cat-white.png */
  catImageUrl?: string;
  audio: AudioEngine;
  juice: JuiceEngine;
  getRemainingMs(): number;
  finish(result: MicrogameResult): void;
  addBreakCount(n?: number): void;
  /** 顶部 HUD 下方的一行提示（pointer-events:none，不遮挡交互区） */
  setHint(text: string): void;
  /** 上报单关内部观测状态，会合并进 window.__GAME_STATE__.levelState 供自动化验收使用 */
  setLevelState?(state: Record<string, unknown>): void;
}

export interface MicrogameDefinition {
  id: string;
  /** 1~5 */
  order: number;
  title: string;
  /** 过场超大口令，如「忍住别点！」 */
  commandVerb: string;
  subtitle: string;
  durationSec: number;
  mount(ctx: MicrogameContext): () => void;
}

export type GamePhase = 'title' | 'intro' | 'playing' | 'result' | 'final';

/** window.__GAME_STATE__（只读观测钩子，供自动化测试使用） */
export interface GameStateSnapshot {
  phase: GamePhase;
  /** 0 起算；标题页为 -1 */
  levelIndex: number;
  levelId: string;
  selectedCat?: CatBreed;
  remainingMs: number;
  totalBreaks: number;
  speedMultiplier: number;
  muted: boolean;
  completedCount: number;
  /** 当前关卡上报的内部只读状态 */
  levelState?: Readonly<Record<string, unknown>>;
}

declare global {
  interface Window {
    readonly __GAME_STATE__?: Readonly<GameStateSnapshot>;
  }
}
