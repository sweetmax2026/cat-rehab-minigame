import type { AudioEngine } from '../engine/audio';
import type { JuiceEngine } from '../engine/juice';
import type { CatBreed } from '../engine/types';

export type { CatBreed };

export type CatPose =
  | 'idle'
  | 'paw'
  | 'belly'
  | 'squish'
  | 'sniff'
  | 'keyboard'
  | 'dangle'
  | 'peek';

export const BREED_DEFAULTS: Record<CatBreed, { name: string; nick: string; trait: string }> = {
  white: { name: '白猫', nick: '糯米', trait: '糯米团子' },
  black: { name: '黑猫', nick: '煤球', trait: '金瞳煤球' },
  tuxedo: { name: '黑白猫', nick: '警长', trait: '奶牛警长' },
  orange: { name: '橘猫', nick: '大橘', trait: '十橘九胖' },
  tabby: { name: '狸花猫', nick: '阿狸', trait: '中华虎斑' },
  calico: { name: '三花猫', nick: '花花', trait: '软糯三花' },
};

/** 统一返回 6 品种 × 8 姿态的相对路径（兼容 GitHub Pages 子路径） */
export function getBreedPoseUrl(breed: CatBreed, pose: CatPose): string {
  if (breed === 'white') return `./cats/poses/white-${pose}.png`;
  if (pose === 'idle') return `./cats/cat-${breed}.png`;
  const mapped: Exclude<CatPose, 'idle' | 'sniff'> = pose === 'sniff' ? 'squish' : pose;
  return `./cats/poses/${breed}-${mapped}.png`;
}

export interface RoomCompleteData {
  /** 简短战绩标签，如「守住4波 · 仍被钻怀里」 */
  summary: string;
  /** 写入总诊断书的一句冷幽默医嘱 */
  verdict: string;
  /** 供总诊断书与测试使用的数值指标 */
  metrics: Record<string, number | string>;
}

export interface ClinicRoomContext {
  /** 满屏舞台容器（位于 .screen 内，position:relative; width:100%; height:100%; overflow:hidden; touch-action:none） */
  root: HTMLElement;
  audio: AudioEngine;
  juice: JuiceEngine;
  /** 玩家开场选中的致瘾猫品种（默认 white） */
  catBreed?: CatBreed;
  /** 选中猫的昵称，如「糯米」「煤球」「大橘」 */
  catName?: string;
  /** 获取当前选中猫的任意姿态图路径 */
  poseUrl?(pose: CatPose): string;
  /** 房间核心目标达成时调用（可停留在房间继续玩，直到玩家点下一关再调 onNext） */
  onComplete(data: RoomCompleteData): void;
  /** 玩家点击「下一间诊室 / 领毕业证 / 看诊断书」时调用 */
  onNext(): void;
  /** 上报房间内部状态，合并进 window.__GAME_STATE__.roomState 供自动化验收 */
  setRoomState(patch: Record<string, unknown>): void;
  /** 在指定顶部右侧容器内挂载统一风格的低调静音按钮，返回清理函数 */
  mountMuteBtn(host: HTMLElement): () => void;
}

export interface ClinicRoomModule {
  id: 'room1' | 'room2' | 'room3' | 'finale';
  title: string;
  mount(ctx: ClinicRoomContext): () => void;
}
