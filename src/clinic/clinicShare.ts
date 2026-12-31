/** 离屏 Canvas 导出《全院总诊断书》（3 间诊室 + 毕业翻牌）高清 PNG（1080 宽，自适应高度，两遍排版 → 图文零重叠）。 */

export const CASE_NO = 'CM-2026-1104';
export const BASE_NAME = '国家一级戒猫瘾康复基地（非正规）';

export interface ClinicStats {
  purrSec: number;
  squishCount: number;
  sniffSec: number;
  sniffCount: number;
  pokeCount: number;
}

export interface ClinicVerdict {
  /** 房间名，如「2 号写检讨」 */
  title: string;
  /** 一行战绩 */
  summary: string;
  /** 一句幽默医嘱 */
  verdict: string;
  /** false = 玩家跳关，内容为默认兜底 */
  played: boolean;
}
export interface ClinicVerdicts {
  room1: ClinicVerdict;
  room2: ClinicVerdict;
  room3: ClinicVerdict;
  finale: ClinicVerdict;
}

const W = 1080;
const RED = '#C93B2B';
const BLUE = '#1E3A5F';
const PAPER = '#F6EFE0';
const PAPER3 = '#FFFBF0';
const KRAFT = '#D8C7A0';
const GREEN = '#1D3B32';
const PINK = '#FF6B8B';
const INK = '#23201D';
const SANS = '"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC",sans-serif';
const SERIF = '"Songti SC","STSong","SimSun","Noto Serif SC",serif';
const HAND = '"Kaiti SC","STKaiti","KaiTi","BiauKai","Xingkai SC",cursive';

const POSE_BELLY = './cats/poses/white-belly.png';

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

/** 朱砂方章：双线框 + 一行主文字 + 可选副文字；以左上角 (x,y) 定位，返回宽高 */
function rectStamp(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  main: string,
  sub: string,
  fs: number,
  rot: number,
  fixedW?: number,
): { w: number; h: number } {
  ctx.save();
  ctx.font = `900 ${fs}px ${SANS}`;
  const tw = ctx.measureText(main).width;
  const subFs = Math.round(fs * 0.36);
  ctx.font = `800 ${subFs}px ${SANS}`;
  const sw = sub ? ctx.measureText(sub).width + sub.length * subFs * 0.25 : 0;
  const w = fixedW ?? Math.max(tw, sw) + fs * 0.9;
  const h = fs * 1.32 + (sub ? subFs * 1.5 : 0) + fs * 0.1;
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate((rot * Math.PI) / 180);
  ctx.globalAlpha = 0.92;
  ctx.strokeStyle = RED;
  ctx.fillStyle = RED;
  ctx.lineWidth = Math.max(5, fs * 0.09);
  rr(ctx, -w / 2, -h / 2, w, h, fs * 0.16);
  ctx.stroke();
  ctx.lineWidth = Math.max(2, fs * 0.04);
  rr(ctx, -w / 2 + fs * 0.14, -h / 2 + fs * 0.14, w - fs * 0.28, h - fs * 0.28, fs * 0.1);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 ${fs}px ${SANS}`;
  const my = sub ? -subFs * 0.75 : 0;
  ctx.fillText(main, 0, my + fs * 0.04);
  if (sub) {
    ctx.font = `800 ${subFs}px ${SANS}`;
    ctx.fillText(sub.split('').join(' '), 0, h / 2 - fs * 0.14 - subFs * 1.0);
  }
  ctx.restore();
  return { w, h };
}

function roundSeal(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, text: string, rot: number): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((rot * Math.PI) / 180);
  ctx.globalAlpha = 0.88;
  ctx.strokeStyle = RED;
  ctx.fillStyle = RED;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, r - 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = `900 ${Math.round(r * 0.52)}px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 0);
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

function defaultVerdicts(): ClinicVerdicts {
  return {
    room1: { title: '1 号体检室', summary: '体检跳过 · 猫已自行完成', verdict: '医生没来，猫替你查完了：一切正常，就是太可爱。', played: false },
    room2: { title: '2 号写检讨', summary: '检讨 0 字 · 键盘已被猫占领', verdict: '未到场，检讨由猫代写：「喵喵喵喵喵」。', played: false },
    room3: { title: '3 号自习室', summary: '自习缺席 · 书桌被猫霸占', verdict: '未到场，猫已替你坐稳书桌，请勿打扰。', played: false },
    finale: { title: '毕业翻牌', summary: '翻牌未抽 · 默认留院', verdict: '没翻牌，护士直接盖章：不予毕业，终身陪猫。', played: false },
  };
}

export async function renderClinicPng(stats: ClinicStats, verdicts?: ClinicVerdicts): Promise<Blob> {
  let cat: HTMLImageElement | null = null;
  try {
    cat = await loadImage(POSE_BELLY);
  } catch {
    cat = null;
  }

  const fmt = (v: number) => v.toFixed(1);
  const rows: { label: string; value: string; unit: string }[] = [
    { label: '听肚皮呼噜时长', value: fmt(stats.purrSec), unit: '秒' },
    { label: '捏麻薯脸次数', value: String(stats.squishCount), unit: '次' },
    { label: '深吸猫脑门', value: String(stats.sniffCount), unit: `次 · ${fmt(stats.sniffSec)} 秒` },
    { label: '综合沦陷指数', value: '100', unit: '%' },
  ];
  const vd = verdicts ?? defaultVerdicts();
  const safe = (t: string | undefined, d: string) => (t && t.trim() ? t.trim() : d);
  const dv = defaultVerdicts();
  const notes: { t: string; sum: string; d: string; played: boolean }[] = (['room1', 'room2', 'room3', 'finale'] as const).map((k) => ({
    t: safe(vd[k]?.title, dv[k].title),
    sum: safe(vd[k]?.summary, dv[k].summary),
    d: safe(vd[k]?.verdict, dv[k].verdict),
    played: vd[k]?.played ?? false,
  }));

  // ---------- 第一遍：量版面 ----------
  const m = document.createElement('canvas').getContext('2d')!;
  const PAD = 70;
  const PHOTO = 470;
  const COL_X = PAD + PHOTO + 44;
  const COL_W = W - PAD - COL_X;
  const TOP = 340;
  const rowH = 92;
  const stampH = 150;
  const colH = rows.length * rowH + 28 + stampH;
  const heroH = Math.max(PHOTO, colH);
  const noteX = PAD + 76;
  const noteW = W - PAD - noteX;
  m.font = `800 29px ${SANS}`;
  const sumLines = notes.map((n) => wrap(m, n.sum, noteW));
  m.font = `500 31px ${HAND}`;
  const noteLines = notes.map((n) => wrap(m, n.d, noteW));
  const notesY = TOP + heroH + 56;
  const notesH = 64 + noteLines.reduce((a, l, i) => a + 52 + sumLines[i].length * 38 + l.length * 42 + 22, 0);
  const barY = notesY + notesH + 20;
  const footY = barY + 96;
  const H = footY + 250;

  // ---------- 第二遍：绘制 ----------
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.textBaseline = 'alphabetic';

  // 纸底 + 淡格线
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(180,160,120,0.16)';
  ctx.lineWidth = 2;
  for (let x = 0; x < W; x += 54) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y < H; y += 54) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  // 双线外框
  ctx.strokeStyle = BLUE;
  ctx.lineWidth = 8;
  rr(ctx, 28, 28, W - 56, H - 56, 22);
  ctx.stroke();
  ctx.lineWidth = 2.5;
  rr(ctx, 46, 46, W - 92, H - 92, 14);
  ctx.stroke();

  // 抬头
  ctx.textAlign = 'center';
  ctx.fillStyle = BLUE;
  ctx.font = `800 40px ${SERIF}`;
  ctx.fillText(BASE_NAME, W / 2, 130);
  ctx.fillStyle = INK;
  ctx.font = `900 84px ${SANS}`;
  ctx.fillText('全院总诊断书', W / 2, 232);
  ctx.fillStyle = '#6b604b';
  ctx.font = `700 28px ${SERIF}`;
  ctx.fillText(`病历号 ${CASE_NO}　·　3 间诊室 + 毕业翻牌`, W / 2, 276);

  // 照片区：淡绿格纹垫 + 猫
  const px = PAD;
  const py = TOP;
  ctx.save();
  rr(ctx, px, py, PHOTO, PHOTO, 26);
  ctx.clip();
  ctx.fillStyle = '#E3EEDC';
  ctx.fillRect(px, py, PHOTO, PHOTO);
  ctx.strokeStyle = 'rgba(110,160,120,0.22)';
  ctx.lineWidth = 8;
  for (let i = -PHOTO; i < PHOTO * 2; i += 46) {
    ctx.beginPath();
    ctx.moveTo(px + i, py);
    ctx.lineTo(px + i + PHOTO, py + PHOTO);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(px + i + PHOTO, py);
    ctx.lineTo(px + i, py + PHOTO);
    ctx.stroke();
  }
  if (cat) {
    ctx.drawImage(cat, px + 6, py + 20, PHOTO - 12, PHOTO - 12);
  } else {
    ctx.fillStyle = BLUE;
    ctx.font = `800 40px ${SANS}`;
    ctx.fillText('（白猫翻肚皮照）', px + PHOTO / 2, py + PHOTO / 2);
  }
  ctx.restore();
  ctx.strokeStyle = BLUE;
  ctx.lineWidth = 6;
  rr(ctx, px, py, PHOTO, PHOTO, 26);
  ctx.stroke();
  // 照片标签（在照片框外侧上沿，不压猫）
  ctx.textAlign = 'left';
  ctx.fillStyle = BLUE;
  ctx.font = `800 24px ${SANS}`;
  ctx.fillText('▲ 现场取证：白猫翻肚皮融化中', px + 6, py - 14);

  // 数据行
  ctx.textAlign = 'left';
  rows.forEach((r, i) => {
    const y = TOP + i * rowH;
    const hot = i === rows.length - 1;
    ctx.fillStyle = hot ? '#FFE9EE' : PAPER3;
    rr(ctx, COL_X, y, COL_W, rowH - 14, 16);
    ctx.fill();
    ctx.strokeStyle = hot ? PINK : KRAFT;
    ctx.lineWidth = 3;
    rr(ctx, COL_X, y, COL_W, rowH - 14, 16);
    ctx.stroke();
    ctx.fillStyle = '#6b604b';
    ctx.font = `700 25px ${SANS}`;
    ctx.fillText(r.label, COL_X + 22, y + 34);
    ctx.fillStyle = hot ? RED : BLUE;
    ctx.font = `900 40px ${SANS}`;
    ctx.fillText(r.value, COL_X + 22, y + 72);
    const vw = ctx.measureText(r.value).width;
    ctx.fillStyle = '#6b604b';
    ctx.font = `700 24px ${SANS}`;
    ctx.fillText(r.unit, COL_X + 22 + vw + 10, y + 72);
  });
  // 红章
  const stampTop = TOP + rows.length * rowH + 28;
  rectStamp(ctx, COL_X + 10, stampTop + 6, '彻底沦陷', '建议留院陪猫', 64, -6, COL_W - 28);

  // 评语
  ctx.textAlign = 'left';
  ctx.fillStyle = BLUE;
  ctx.font = `900 34px ${SANS}`;
  ctx.fillText('全院医师评语', PAD, notesY + 16);
  ctx.strokeStyle = KRAFT;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(PAD + 240, notesY + 6);
  ctx.lineTo(W - PAD, notesY + 6);
  ctx.stroke();
  ctx.setLineDash([]);
  let ny = notesY + 64;
  notes.forEach((n, i) => {
    ctx.fillStyle = n.played ? RED : '#c9a79f';
    ctx.beginPath();
    ctx.arc(PAD + 28, ny + 18, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff6e8';
    ctx.font = `900 32px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), PAD + 28, ny + 30);
    ctx.textAlign = 'left';
    ctx.fillStyle = INK;
    ctx.font = `900 32px ${SANS}`;
    ctx.fillText(n.t, noteX, ny + 24);
    ctx.fillStyle = n.played ? BLUE : '#8a7f6a';
    ctx.font = `800 29px ${SANS}`;
    sumLines[i].forEach((ln, j) => ctx.fillText(ln, noteX, ny + 24 + 48 + j * 38 - 10));
    const dy = ny + 24 + 48 + sumLines[i].length * 38 - 10 + 8;
    ctx.fillStyle = '#3a342d';
    ctx.font = `500 31px ${HAND}`;
    noteLines[i].forEach((ln, j) => ctx.fillText(ln, noteX, dy + j * 42));
    ny += 52 + sumLines[i].length * 38 + noteLines[i].length * 42 + 22;
  });

  // 沦陷指数进度条
  ctx.fillStyle = BLUE;
  ctx.font = `900 30px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText('综合沦陷指数', PAD, barY + 30);
  const bx = PAD + 250;
  const bw = W - PAD - bx - 110;
  ctx.fillStyle = GREEN;
  rr(ctx, bx, barY + 6, bw, 34, 17);
  ctx.fill();
  ctx.fillStyle = PINK;
  rr(ctx, bx + 4, barY + 10, bw - 8, 26, 13);
  ctx.fill();
  heart(ctx, bx + bw - 24, barY + 23, 22, '#fff6e8');
  ctx.fillStyle = RED;
  ctx.font = `900 38px ${SANS}`;
  ctx.textAlign = 'right';
  ctx.fillText('100%', W - PAD, barY + 36);

  // 页脚：签名 + 圆章（互不重叠）
  ctx.textAlign = 'left';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(PAD, footY + 70);
  ctx.lineTo(PAD + 420, footY + 70);
  ctx.stroke();
  ctx.fillStyle = '#6b604b';
  ctx.font = `600 26px ${SERIF}`;
  ctx.fillText('主治猫奴签字（已沦陷，不予执行）', PAD, footY + 112);
  m.font = `500 24px ${SERIF}`;
  ctx.font = `500 24px ${SERIF}`;
  const foot = wrap(m, '本诊断书纯属搞笑，请放心摸猫。戒猫瘾康复基地', 680);
  foot.forEach((ln, i) => ctx.fillText(ln, PAD, footY + 158 + i * 34));
  roundSeal(ctx, W - PAD - 100, footY + 92, 84, '已鉴定', -12);

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png');
  });
}
