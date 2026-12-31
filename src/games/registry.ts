/**
 * 关卡注册表。约定：每个关卡文件 `export default` 一个 MicrogameDefinition（同时具名导出 game）。
 * 后续替换 g02~g05 只需覆盖对应 gNN-slot.ts 单文件（保持 id / order 不变），本文件无需改动。
 */
import type { MicrogameDefinition } from '../engine/types';
import g01 from './g01-dont-touch';
import g02 from './g02-slot';
import g03 from './g03-slot';
import g04 from './g04-slot';
import g05 from './g05-slot';

export const GAMES: MicrogameDefinition[] = [g01, g02, g03, g04, g05];
