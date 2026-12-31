/** 终局「戒断鉴定诊断书」的称号 / 评分逻辑（runner 与分享图共用）。 */
import type { CatExpression, CatVariant } from './catArt';
import type { MicrogameResult } from './types';

export const CASE_NO = 'CM-2026-1104';
export const BASE_NAME = '国家一级戒猫瘾康复基地（非正规）';

export interface LevelRecord {
  id: string;
  order: number;
  title: string;
  result: MicrogameResult;
  /** 本关最终计入的破功次数 */
  breaks: number;
}

export interface Diagnosis {
  title: string;
  desc: string;
  willpower: number;
  totalBreaks: number;
  resistedCount: number;
  variant: CatVariant;
  expression: CatExpression;
  fast: boolean;
}

export function diagnose(records: LevelRecord[], speed: number): Diagnosis {
  const totalBreaks = records.reduce((s, r) => s + r.breaks, 0);
  const resistedCount = records.filter((r) => r.result.resisted).length;
  const willpower = Math.max(0, 100 - totalBreaks * 9);
  let title: string;
  let desc: string;
  let variant: CatVariant;
  let expression: CatExpression;
  if (totalBreaks === 0) {
    title = '疑似在逃猫咖老板';
    desc = '一次都没破功，本院怀疑你家里有一整个猫咖，根本不缺这一口。';
    variant = 'orange';
    expression = 'smug';
  } else if (totalBreaks <= 2) {
    title = '嘴硬型重度患者';
    desc = '嘴上说着「我已经戒了」，手却比病历号还诚实。';
    variant = 'calico';
    expression = 'innocent';
  } else if (totalBreaks <= 5) {
    title = '纯血哈基米';
    desc = '见猫必吸，基因里写的。本院建议你放弃治疗，直接入编。';
    variant = 'cow';
    expression = 'bliss';
  } else if (totalBreaks <= 9) {
    title = '教官都摁不住的猫奴';
    desc = '戒断教官表示：我拦不住，也不想拦了，顺便帮我摸一把。';
    variant = 'cow';
    expression = 'bliss';
  } else {
    title = '本院编外铲屎官';
    desc = '破功次数已超出本院系统量程，建议直接办理猫咖年卡。';
    variant = 'calico';
    expression = 'sleepy';
  }
  return { title, desc, willpower, totalBreaks, resistedCount, variant, expression, fast: speed > 1 };
}
