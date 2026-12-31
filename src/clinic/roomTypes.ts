import type { AudioEngine } from '../engine/audio';
import type { JuiceEngine } from '../engine/juice';

export interface RoomCompleteData {
  /** 简短战绩标签，如「三请三回 · 猫饼压境」 */
  summary: string;
  /** 写入总诊断书的一句幽默医嘱 */
  verdict: string;
  /** 供总诊断书与测试使用的数值指标 */
  metrics: Record<string, number | string>;
}

export interface ClinicRoomContext {
  /** 满屏舞台容器（位于 .screen 内，position:relative; width:100%; height:100%; overflow:hidden; touch-action:none） */
  root: HTMLElement;
  audio: AudioEngine;
  juice: JuiceEngine;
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
  id: 'room2' | 'room3' | 'finale';
  title: string;
  mount(ctx: ClinicRoomContext): () => void;
}
