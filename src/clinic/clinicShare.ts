/**
 * V4《全院总诊断书》：页面渲染与离屏 Canvas 导出共用同一份「四关评语」数据。
 * PNG：1080 宽、高度自适应、两遍排版（先量后画）→ 猫 / 评语 / 朱砂章各占独立区域，零重叠。
 * 美学：暖纸 #F6EFE0 · 柔墨棕 #5a4b3d · 柔樱粉 #e7849a · 朱砂 #c93b2b。
 */
import { BREED_DEFAULTS, getBreedPoseUrl, type CatBreed, type RoomCompleteData } from './roomTypes';

export const CASE_NO = 'CM-2026-1104';
export const BASE_NAME = '戒猫瘾基地';

export type ClinicRoomId = 'room1' | 'room2' | 'room3' | 'finale';
export type ClinicRoomResults = Partial<Record<ClinicRoomId, RoomCompleteData>>;

export interface ClinicReportRow {
  id: ClinicRoomId;
  time: string;
  title: string;
  summary: string;
  verdict: string;
  /** false = 没有真实战绩（直达 / 跳关），内容为自然兜底文案 */
  played: boolean;
}

export interface ClinicReportInput {
  catBreed: CatBreed;
  /** 昵称，如「糯米」；缺省取品种默认昵称 */
  catName?: string;
  roomResults: ClinicRoomResults;
}

const ROOM_META: Record<ClinicRoomId, { time: string; title: string; fallback: { summary: string; verdict: string } }> = {
  room1: {
    time: '09:00',
    title: '物理隔离课',
    fallback: { summary: '未到场 · 1 米线形同虚设', verdict: '你没来守线，它自己翻过来了，现在正坐在你枕头上。' },
  },
  room2: {
    time: '14:00',
    title: '悔过专注室',
    fallback: { summary: '悔过书 0 字 · 键盘已被占领', verdict: '检讨由猫代写，全文：「喵喵喵喵喵」，情真意切。' },
  },
  room3: {
    time: '19:00',
    title: '晚自习实操',
    fallback: { summary: '自习缺席 · 书桌被猫霸占', verdict: '教官背过身的那一刻，你的手比你的脑子诚实。' },
  },
  finale: {
    time: '21:00',
    title: '结业窗口',
    fallback: { summary: '毕业证未领 · 默认留院观察', verdict: '没领证，窗口直接盖章：建议长期留院，陪猫。' },
  },
};

export const ROOM_ORDER: ClinicRoomId[] = ['room1', 'room2', 'room3', 'finale'];

/** 四项考核战绩 + 冷幽默评语；没玩过 / 内容为空时用自然兜底，永不出现 undefined 或空白 */
export function buildReportRows(results: ClinicRoomResults): ClinicReportRow[] {
  return ROOM_ORDER.map((id) => {
    const meta = ROOM_META[id];
    const r = results[id];
    const summary = r?.summary?.trim();
    const verdict = r?.verdict?.trim();
    const played = !!(summary || verdict);
    return {
      id,
      time: meta.time,
      title: meta.title,
      summary: summary || meta.fallback.summary,
      verdict: verdict || meta.fallback.verdict,
      played,
    };
  });
}

const W = 1080;
const RED = '#c93b2b';
const PAPER = '#F6EFE0';
const INK = '#5a4b3d';
const INK_SOFT = '#8a7560';
const PINK = '#e7849a';
const KRAFT = '#D8C7A0';
const SANS = '"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC",sans-serif';
const SERIF = '"Songti SC","STSong","SimSun","Noto Serif SC",serif';
const HAND = '"Kaiti SC","STKaiti","KaiTi","BiauKai","Xingkai SC",cursive';

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('cat png load failed'));
    img.src = new URL(url, document.baseURI).href;
  });
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const lines: string[] = [];
  let cur = '';
  for (const ch of text) {
    if (ctx.measureText(cur + ch).width > maxW && cur) {
      lines.push(cur);
      cur = ch;
    } else cur += ch;
  }
  if (cur) lines.push(cur);
  return lines;
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** 朱砂双线方章：以框左上角 (x,y) 定位，(w,h) 为未旋转尺寸；返回旋转后外接盒高度，供排版预留 */
function stampBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  rotDeg: number,
  lines: { text: string; size: number; weight?: number; gap?: number }[],
): void {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate((rotDeg * Math.PI) / 180);
  ctx.globalAlpha = 0.9;
  ctx.strokeStyle = RED;
  ctx.fillStyle = RED;
  ctx.lineWidth = 7;
  rr(ctx, -w / 2, -h / 2, w, h, 12);
  ctx.stroke();
  ctx.lineWidth = 2.5;
  rr(ctx, -w / 2 + 12, -h / 2 + 12, w - 24, h - 24, 7);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const total = lines.reduce((a, l) => a + l.size + (l.gap ?? 0), 0) - (lines[lines.length - 1].gap ?? 0);
  let cy = -total / 2;
  for (const l of lines) {
    ctx.font = `${l.weight ?? 900} ${l.size}px ${SERIF}`;
    ctx.fillText(l.text, 0, cy + l.size / 2);
    cy += l.size + (l.gap ?? 0);
  }
  ctx.restore();
}

function heart(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number, color: string): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s / 24, s / 24);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 9);
  ctx.bezierCurveTo(-14, -2, -8, -12, 0, -5);
  ctx.bezierCurveTo(8, -12, 14, -2, 0, 9);
  ctx.fill();
  ctx.restore();
}

export async function renderClinicPng(input: ClinicReportInput): Promise<Blob> {
  const def = BREED_DEFAULTS[input.catBreed] ?? BREED_DEFAULTS.white;
  const nick = input.catName?.trim() || def.nick;
  const rows = buildReportRows(input.roomResults);

  let cat: HTMLImageElement | null = null;
  try {
    cat = await loadImage(getBreedPoseUrl(input.catBreed, 'belly'));
  } catch {
    cat = null;
  }

  // ---------- 第一遍：量版面 ----------
  const m = document.createElement('canvas').getContext('2d')!;
  const PAD = 84;
  const TOP = 330;
  const PHOTO_W = 560;
  const PHOTO_H = 440;
  const COL_X = PAD + PHOTO_W + 30;
  const COL_W = W - PAD - COL_X;
  const noteX = PAD + 150;
  const noteW = W - PAD - noteX;
  m.font = `800 31px ${SANS}`;
  const sumLines = rows.map((r) => wrap(m, r.summary, noteW));
  m.font = `500 31px ${HAND}`;
  const verLines = rows.map((r) => wrap(m, r.verdict, noteW));
  const LIST_Y = TOP + PHOTO_H + 70;
  const rowHs = rows.map((_, i) => 46 + sumLines[i].length * 40 + verLines[i].length * 44 + 34);
  const listH = rowHs.reduce((a, b) => a + b, 0);
  const footY = LIST_Y + 60 + listH + 30;
  const H = footY + 190;

  // ---------- 第二遍：绘制 ----------
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(180,160,120,0.13)';
  ctx.lineWidth = 2;
  for (let y = 60; y < H; y += 54) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  // 柔墨棕双线外框
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  rr(ctx, 30, 30, W - 60, H - 60, 24);
  ctx.stroke();
  ctx.lineWidth = 2;
  rr(ctx, 46, 46, W - 92, H - 92, 16);
  ctx.stroke();

  // 抬头：朱砂标题章
  const titleText = '戒猫瘾基地 · 全院总诊断书';
  ctx.font = `900 54px ${SERIF}`;
  const tw = ctx.measureText(titleText).width;
  const sw = Math.min(W - 2 * PAD, tw + 84);
  stampBox(ctx, (W - sw) / 2, 96, sw, 112, -1.5, [{ text: titleText, size: 54 }]);
  ctx.textAlign = 'center';
  ctx.fillStyle = INK_SOFT;
  ctx.font = `600 27px ${SERIF}`;
  ctx.fillText(`病历号 ${CASE_NO}　·　猫咖营业中，欢迎随时复诊`, W / 2, 268);

  // 左：猫 belly 透明 PNG（不加底色，直接落在暖纸上）
  const px = PAD;
  const py = TOP;
  if (cat) {
    const k = Math.min(PHOTO_W / cat.naturalWidth, PHOTO_H / cat.naturalHeight);
    const dw = cat.naturalWidth * k;
    const dh = cat.naturalHeight * k;
    ctx.drawImage(cat, px + (PHOTO_W - dw) / 2, py + (PHOTO_H - dh) / 2, dw, dh);
  } else {
    ctx.fillStyle = INK;
    ctx.font = `800 36px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText(`（${def.name}翻肚皮）`, px + PHOTO_W / 2, py + PHOTO_H / 2);
  }

  // 右：主治致瘾源 + 朱砂大章（与猫分列，不重叠）
  ctx.textAlign = 'left';
  ctx.fillStyle = INK_SOFT;
  ctx.font = `700 28px ${SANS}`;
  ctx.fillText('主治致瘾源', COL_X + 8, TOP + 56);
  ctx.fillStyle = INK;
  ctx.font = `500 46px ${HAND}`;
  const srcLines = wrap(ctx, `${def.name} · ${nick}`, COL_W - 8);
  srcLines.forEach((ln, i) => ctx.fillText(ln, COL_X + 8, TOP + 118 + i * 58));
  const stampW = COL_W - 36;
  const stampH = 196;
  const stampY = TOP + PHOTO_H - stampH - 40;
  stampBox(ctx, COL_X + 18, stampY, stampW, stampH, -7, [
    { text: '无药可救', size: 66, gap: 14 },
    { text: '欢迎常来猫咖', size: 33, weight: 800 },
  ]);

  // 四项考核战绩
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = `900 36px ${SERIF}`;
  ctx.fillText('四项考核 · 全院评语', PAD, LIST_Y + 14);
  ctx.strokeStyle = KRAFT;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(PAD + 400, LIST_Y + 2);
  ctx.lineTo(W - PAD, LIST_Y + 2);
  ctx.stroke();
  ctx.setLineDash([]);

  let ry = LIST_Y + 60;
  rows.forEach((r, i) => {
    // 时间点
    ctx.fillStyle = r.played ? PINK : '#d9b9b0';
    ctx.beginPath();
    ctx.arc(PAD + 14, ry + 22, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = r.played ? RED : '#b99b92';
    ctx.font = `900 34px ${SANS}`;
    ctx.fillText(r.time, PAD + 38, ry + 34);
    // 考核名
    ctx.fillStyle = INK;
    ctx.font = `900 34px ${SANS}`;
    ctx.fillText(r.title, noteX, ry + 34);
    // 战绩
    ctx.fillStyle = r.played ? INK : INK_SOFT;
    ctx.font = `800 31px ${SANS}`;
    sumLines[i].forEach((ln, j) => ctx.fillText(ln, noteX, ry + 34 + 46 + j * 40 - 6));
    const vy = ry + 34 + 46 + sumLines[i].length * 40 - 6 + 4;
    ctx.fillStyle = r.played ? '#4a3d31' : INK_SOFT;
    ctx.font = `500 31px ${HAND}`;
    verLines[i].forEach((ln, j) => ctx.fillText(ln, noteX, vy + j * 44));
    ry += rowHs[i];
  });

  // 页脚：签名线 + 小字 + 小爱心
  const fy = footY;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(PAD, fy + 40);
  ctx.lineTo(PAD + 420, fy + 40);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = INK_SOFT;
  ctx.font = `600 25px ${SERIF}`;
  ctx.fillText('主治猫奴签字（已沦陷，不予执行）', PAD, fy + 82);
  ctx.font = `500 24px ${SERIF}`;
  ctx.fillText('本诊断书纯属搞笑，请放心摸猫。', PAD, fy + 122);
  heart(ctx, W - PAD - 40, fy + 70, 56, PINK);

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png');
  });
}

