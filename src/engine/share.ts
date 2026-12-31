/** 用离屏 Canvas 真正绘制「戒断鉴定诊断书」并导出 PNG。 */
import { catToSvgString, INK } from './catArt';
import { BASE_NAME, CASE_NO, type Diagnosis, type LevelRecord } from './diagnosis';
import { getCatBreedInfo, type CatBreedInfo } from './types';

const W = 1080;
const RED = '#C93B2B';
const BLUE = '#1E3A5F';
const PAPER = '#F6EFE0';
const KRAFT = '#D8C7A0';
const SANS = '"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC",sans-serif';
const SERIF = '"Songti SC","STSong","SimSun","Noto Serif SC",serif';
const HAND = '"Kaiti SC","STKaiti","KaiTi","BiauKai","Xingkai SC",cursive';

function loadSvg(svg: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('cat svg load failed'));
    };
    img.src = url;
  });
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('cat png load failed'));
    img.src = new URL(url, document.baseURI).href;
  });
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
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

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function stamp(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  text: string,
  color: string,
  fontSize: number,
  rot: number,
  /** 左边缘 x（传入时忽略 cx 的居中语义，改为以左边缘对齐，返回宽高） */
  leftX?: number,
): { w: number; h: number } {
  ctx.save();
  ctx.font = `900 ${fontSize}px ${SANS}`;
  const tw = ctx.measureText(text).width;
  const pw = tw + fontSize * 0.9;
  const ph = fontSize * 1.5;
  ctx.translate(leftX !== undefined ? leftX + pw / 2 : cx, cy);
  ctx.rotate((rot * Math.PI) / 180);
  ctx.globalAlpha = 0.9;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(4, fontSize * 0.09);
  roundRect(ctx, -pw / 2, -ph / 2, pw, ph, fontSize * 0.2);
  ctx.stroke();
  ctx.lineWidth = Math.max(2, fontSize * 0.04);
  roundRect(ctx, -pw / 2 + fontSize * 0.14, -ph / 2 + fontSize * 0.14, pw - fontSize * 0.28, ph - fontSize * 0.28, fontSize * 0.12);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, fontSize * 0.04);
  ctx.restore();
  return { w: pw, h: ph };
}

export interface DiagnosisSheetData {
  diagnosis: Diagnosis;
  records: LevelRecord[];
  speed: number;
  /** 玩家选中的致瘾猫（缺省为白猫） */
  breed?: CatBreedInfo;
}

export async function renderDiagnosisPng(data: DiagnosisSheetData): Promise<Blob> {
  const { diagnosis: d, records, speed } = data;
  const breed = data.breed ?? getCatBreedInfo();
  const rowH = 128;

  // ---------- 第一遍：用临时画布量出版面（决定整张图高度） ----------
  const mctx = document.createElement('canvas').getContext('2d')!;
  const IMG_X = 90;
  const IMG_Y = 392;
  const IMG_S = 360;
  const COL_X = 540;
  const COL_W = 440;
  let fs = 66;
  mctx.font = `900 ${fs}px ${SANS}`;
  while (mctx.measureText(d.title).width > COL_W - 10 && fs > 36) {
    fs -= 4;
    mctx.font = `900 ${fs}px ${SANS}`;
  }
  const titleLines = wrapText(mctx, d.title, COL_W);
  mctx.font = `500 30px ${HAND}`;
  const descLines = wrapText(mctx, d.desc, COL_W);
  const titleY = 520;
  const descY = titleY + titleLines.length * (fs + 8) + 24;
  const srcY = descY + descLines.length * 42 + 30;
  const colBottom = srcY + 16;
  const heroBottom = Math.max(IMG_Y + IMG_S + 24, colBottom);
  // 数据行：意志力小章（左）+ 破功汇总（右），与上方正文拉开 ≥ 40px
  const statY = heroBottom + 70; // 行中线
  const ruleY = statY + 62;
  const detailY = ruleY + 38;
  // 页脚：医嘱 + 小字（限宽，避开右侧圆章），先量行数再定整图高度
  const FOOT_MAX_W = 640;
  mctx.font = `500 26px ${SERIF}`;
  const footLines = wrapText(mctx, '戒猫瘾基地 · 15 秒戒断挑战　扫一扫自己的手，看看它诚不诚实', FOOT_MAX_W);
  const H = detailY + 60 + records.length * rowH + 20 + 220 + Math.max(0, footLines.length - 1) * 36;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  // 纸底 + 噪点
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 5200; i++) {
    ctx.fillStyle = `rgba(120,95,50,${Math.random() * 0.07})`;
    ctx.fillRect(Math.random() * W, Math.random() * H, 2, 2);
  }
  // 边框
  ctx.strokeStyle = KRAFT;
  ctx.lineWidth = 6;
  ctx.strokeRect(34, 34, W - 68, H - 68);
  ctx.setLineDash([14, 10]);
  ctx.lineWidth = 3;
  ctx.strokeStyle = BLUE;
  ctx.strokeRect(58, 58, W - 116, H - 116);
  ctx.setLineDash([]);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = BLUE;
  ctx.font = `700 40px ${SERIF}`;
  ctx.fillText(BASE_NAME, W / 2, 140);
  ctx.fillStyle = INK;
  ctx.font = `900 100px ${SANS}`;
  ctx.fillText('戒断鉴定诊断书', W / 2, 262);
  ctx.font = `500 32px ${SERIF}`;
  ctx.fillStyle = BLUE;
  const d0 = new Date();
  const dateStr = `${d0.getFullYear()}-${String(d0.getMonth() + 1).padStart(2, '0')}-${String(d0.getDate()).padStart(2, '0')}`;
  ctx.fillText(`病历号 ${CASE_NO}　·　${dateStr}　·　${speed > 1 ? `${speed}x 强化戒断` : '标准戒断'}`, W / 2, 322);
  ctx.setLineDash([10, 8]);
  ctx.strokeStyle = KRAFT;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(100, 356);
  ctx.lineTo(W - 100, 356);
  ctx.stroke();
  ctx.setLineDash([]);

  // 猫：优先真实蜡笔 PNG，失败回退手绘 SVG，再失败仍导出文字版
  ctx.fillStyle = 'rgba(35,32,29,0.1)';
  ctx.beginPath();
  ctx.ellipse(IMG_X + IMG_S / 2, IMG_Y + IMG_S - 10, IMG_S * 0.34, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  try {
    const img = await loadImage(breed.image);
    ctx.drawImage(img, IMG_X, IMG_Y, IMG_S, IMG_S);
  } catch {
    try {
      const img = await loadSvg(catToSvgString({ variant: d.variant, expression: d.expression, body: false, blush: 0.8, width: IMG_S }));
      ctx.drawImage(img, IMG_X, IMG_Y + 30, IMG_S, IMG_S * 0.81);
    } catch {
      /* ignore */
    }
  }

  // 右栏：鉴定结论 / 称号 / 评语 / 主治致瘾源
  ctx.textAlign = 'left';
  ctx.fillStyle = BLUE;
  ctx.font = `600 32px ${SERIF}`;
  ctx.fillText('鉴定结论', COL_X, 450);
  ctx.fillStyle = INK;
  ctx.font = `900 ${fs}px ${SANS}`;
  titleLines.forEach((ln, i) => ctx.fillText(ln, COL_X, titleY + i * (fs + 8)));
  ctx.font = `500 30px ${HAND}`;
  ctx.fillStyle = '#4a3f39';
  descLines.forEach((ln, i) => ctx.fillText(ln, COL_X, descY + i * 42));
  ctx.font = `700 30px ${SERIF}`;
  ctx.fillStyle = RED;
  const srcLabel = '主治致瘾源：';
  ctx.fillText(srcLabel, COL_X, srcY);
  const lw = ctx.measureText(srcLabel).width;
  ctx.fillStyle = INK;
  ctx.font = `900 32px ${SANS}`;
  ctx.fillText(breed.name, COL_X + lw, srcY);
  const nw = ctx.measureText(breed.name).width;
  ctx.fillStyle = '#7a6d62';
  ctx.font = `500 26px ${SERIF}`;
  ctx.fillText(`（${breed.tag}）`, COL_X + lw + nw + 6, srcY);

  // 数据行：左 意志力小章，右 汇总文字（左右分区，互不相交）
  const stampBox = stamp(ctx, 0, statY, `意志力 ${d.willpower}`, d.willpower >= 60 ? BLUE : RED, 40, -4, 110);
  const textX = 110 + stampBox.w + 70;
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = `700 34px ${SANS}`;
  const sumTxt = `总破功 ${d.totalBreaks} 次　·　忍住 ${d.resistedCount} / ${records.length} 关`;
  let sf = 34;
  while (ctx.measureText(sumTxt).width > W - 100 - textX && sf > 24) {
    sf -= 2;
    ctx.font = `700 ${sf}px ${SANS}`;
  }
  ctx.textBaseline = 'middle';
  ctx.fillText(sumTxt, textX, statY + 2);
  ctx.textBaseline = 'alphabetic';
  ctx.setLineDash([10, 8]);
  ctx.strokeStyle = KRAFT;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(100, ruleY);
  ctx.lineTo(W - 100, ruleY);
  ctx.stroke();
  ctx.setLineDash([]);

  // 逐关明细
  let y = detailY;
  ctx.textAlign = 'left';
  ctx.fillStyle = BLUE;
  ctx.font = `700 30px ${SERIF}`;
  ctx.fillText('逐关明细', 100, y + 30);
  y += 60;
  for (const r of records) {
    ctx.fillStyle = 'rgba(30,58,95,.05)';
    roundRect(ctx, 96, y, W - 192, rowH - 16, 18);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.font = `900 46px ${SANS}`;
    ctx.fillText(String(r.order).padStart(2, '0'), 124, y + 70);
    ctx.font = `800 36px ${SANS}`;
    ctx.fillText(r.title, 210, y + 54);
    ctx.font = `500 26px ${SERIF}`;
    ctx.fillStyle = '#5a4d44';
    let tag = r.result.detailTag;
    while (ctx.measureText(tag).width > 480 && tag.length > 4) tag = tag.slice(0, -2) + '…';
    ctx.fillText(`${tag}${r.breaks ? `　破功×${r.breaks}` : ''}`, 210, y + 92);
    const red = /破功|中计|精神吸猫/.test(r.result.stampText) || !r.result.resisted;
    stamp(ctx, W - 270, y + 54, r.result.stampText, red ? RED : BLUE, 34, -5 + (r.order % 2) * 8);
    y += rowH;
  }

  // 页脚：医嘱 + 圆章
  y += 20;
  ctx.fillStyle = RED;
  ctx.font = `700 34px ${SERIF}`;
  ctx.textAlign = 'left';
  ctx.fillText('医嘱：严禁吸猫（但本院知道你做不到）', 100, y + 40);
  ctx.fillStyle = '#7a6d62';
  ctx.font = `500 26px ${SERIF}`;
  footLines.forEach((ln, i) => ctx.fillText(ln, 100, y + 92 + i * 36));
  // 圆章
  ctx.save();
  ctx.translate(W - 200, y + 56);
  ctx.rotate((-12 * Math.PI) / 180);
  ctx.globalAlpha = 0.88;
  ctx.strokeStyle = RED;
  ctx.fillStyle = RED;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(0, 0, 76, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 66, 0, Math.PI * 2);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 26px ${SANS}`;
  ctx.fillText('戒猫瘾基地', 0, -20);
  ctx.font = `900 40px ${SANS}`;
  ctx.fillText('已鉴定', 0, 18);
  ctx.font = `700 16px ${SANS}`;
  ctx.fillText('★ 非 正 规 ★', 0, 50);
  ctx.restore();

  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png');
  });
}

export function downloadBlob(blob: Blob, filename: string): string {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  return url;
}
