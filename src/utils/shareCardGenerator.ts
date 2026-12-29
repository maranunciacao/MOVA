import { ENABLE_PREMIUM_PAYWALL } from '../config/appConfig';
import { isNativeApp, shareNativeFile } from '../lib/native';
import { getCompletedGoalsCount, getGoalsByCategory, formatDatePtBr } from '../services/storage';
import { GOAL_CATEGORIES } from '../types/mova';
import type { BoardItem, Goal, MovaDatabase, VisionBoard } from '../types/mova';
import {
  SCRAPBOOK_PAPER_BG,
  getScrapbookVariant,
  getScrapbookVariantIndex,
  traceScrapbookPath,
} from './scrapbookFrames';

export type ShareMode = 'vision_board' | 'progress' | 'achievement';
export type ShareFormat = 'stories' | 'feed';
export type ShareSealStyle = 'discrete' | 'minimal';

export const SHARE_FORMAT_SPECS: Record<
  ShareFormat,
  { width: number; height: number; label: string; ratioLabel: string; suffix: string }
> = {
  stories: {
    width: 1080,
    height: 1920,
    label: 'Stories',
    ratioLabel: '9:16',
    suffix: 'stories',
  },
  feed: {
    width: 1080,
    height: 1350,
    label: 'Feed / Wallpaper',
    ratioLabel: '4:5',
    suffix: 'feed',
  },
};

export const DEFAULT_SHARE_HANDLE = 'mova.app';
const SHARE_HANDLE_STORAGE_KEY = 'mova_share_handle_v1';

export function loadSavedShareHandle(): string {
  if (typeof window === 'undefined') return DEFAULT_SHARE_HANDLE;
  try {
    const saved = window.localStorage.getItem(SHARE_HANDLE_STORAGE_KEY);
    return saved && saved.trim() ? saved.trim() : DEFAULT_SHARE_HANDLE;
  } catch {
    return DEFAULT_SHARE_HANDLE;
  }
}

export function saveShareHandle(handle: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SHARE_HANDLE_STORAGE_KEY, handle.trim() || DEFAULT_SHARE_HANDLE);
  } catch {
    // ignore storage errors
  }
}

export interface ShareCardOptions {
  mode: ShareMode;
  format: ShareFormat;
  db: MovaDatabase;
  board?: VisionBoard | null;
  boardItems?: BoardItem[];
  goal?: Goal | null;
  handleOrUrl: string;
  isPremium: boolean;
  sealStyle: ShareSealStyle;
  highDefinition: boolean;
}

/* ---------- Canvas Primitives ---------- */

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const cleaned = text.trim();
  if (!cleaned) return [];
  const words = cleaned.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    }
  }

  if (current && lines.length < maxLines) {
    lines.push(current);
  } else if (lines.length === maxLines && current) {
    const last = lines[maxLines - 1];
    lines[maxLines - 1] = last.length > 3 ? `${last.slice(0, -1).trim()}…` : last;
  }

  return lines;
}

function loadSingleImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    if (!src.startsWith('data:') && !src.startsWith('/')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function loadImageWithFallback(
  src: string,
  fallbackUrl?: string | null,
): Promise<HTMLImageElement | null> {
  const primary = await loadSingleImage(src);
  if (primary) return primary;
  if (fallbackUrl && fallbackUrl !== src) {
    return loadSingleImage(fallbackUrl);
  }
  return null;
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (imgRatio > boxRatio) {
    sw = img.height * boxRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / boxRatio;
    sy = (img.height - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function drawPadlockIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  ctx.save();
  ctx.strokeStyle = '#80636A';
  ctx.lineWidth = Math.max(2, size * 0.09);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const bodyW = size * 0.68;
  const bodyH = size * 0.5;
  const bodyX = cx - bodyW / 2;
  const bodyY = cy - bodyH * 0.1;

  drawRoundedRect(ctx, bodyX, bodyY, bodyW, bodyH, size * 0.12);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, bodyY, size * 0.21, Math.PI, 0, false);
  ctx.stroke();
  ctx.restore();
}

function drawAchievementSeal(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.save();
  // Soft blush halo
  ctx.fillStyle = 'rgba(232, 213, 208, 0.55)';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.18, 0, Math.PI * 2);
  ctx.fill();

  // Outer ring
  ctx.strokeStyle = 'rgba(185, 130, 131, 0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  // Inner ring fill
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.84, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(185, 130, 131, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.84, 0, Math.PI * 2);
  ctx.stroke();

  // Clean checkmark
  ctx.strokeStyle = '#B98283';
  ctx.lineWidth = Math.max(4, r * 0.11);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.3, cy + r * 0.02);
  ctx.lineTo(cx - r * 0.07, cy + r * 0.24);
  ctx.lineTo(cx + r * 0.34, cy - r * 0.2);
  ctx.stroke();
  ctx.restore();
}

/* ---------- Caption Generator ---------- */

export function generateShareCaption(params: {
  mode: ShareMode;
  db: MovaDatabase;
  board?: VisionBoard | null;
  goal?: Goal | null;
  handleOrUrl: string;
}): string {
  const { mode, db, board, goal, handleOrUrl } = params;
  const cleanHandle = handleOrUrl.trim() || DEFAULT_SHARE_HANDLE;
  const year = board?.year ?? db.users[0]?.focus_year ?? 2027;
  const totalCompleted = getCompletedGoalsCount(db);
  const totalGoals = db.goals.length;

  if (mode === 'vision_board') {
    const title = board?.title || `Vision Board ${year}`;
    return [
      `Meu ${title} ganhou forma — um espaço calmo para visualizar o que realmente importa.`,
      `Um passo de cada vez. Uma vida com intenção.`,
      ``,
      `Feito no mova. (${cleanHandle}) #MOVA #VisionBoard #VidaComIntencao`,
    ].join('\n');
  }

  if (mode === 'progress') {
    const goalsText =
      totalCompleted === 0
        ? `Organizando meus primeiros passos rumo a ${year}.`
        : totalCompleted === 1
          ? `1 meta concluída até aqui (${totalGoals} em acompanhamento).`
          : `${totalCompleted} metas concluídas até aqui (${totalGoals} em acompanhamento).`;

    return [
      `Um registro real da minha jornada: ${goalsText}`,
      `Constância leve, sem pressa e com propósito.`,
      ``,
      `Acompanhando minha evolução no mova. (${cleanHandle}) #MOVA #Metas #Evolucao`,
    ].join('\n');
  }

  const goalTitle = goal?.title || 'uma meta importante';
  const category = goal?.category ? ` em ${goal.category}` : '';
  return [
    `Conquista desbloqueada${category}: "${goalTitle}".`,
    `Celebrando cada etapa cumprida com presença e gratidão.`,
    ``,
    `Planejado e realizado no mova. (${cleanHandle}) #MOVA #Conquista #Proposito`,
  ].join('\n');
}

/* ---------- Template Renderers ---------- */

function drawEditorialShell(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  bgColor: string,
  kickerText: string,
) {
  // Background canvas
  ctx.fillStyle = bgColor || '#F5EFE9';
  ctx.fillRect(0, 0, w, h);

  // Subtle organic blush ambient glow top-right and bottom-left
  const topGlow = ctx.createRadialGradient(w * 0.88, h * 0.08, 20, w * 0.88, h * 0.08, w * 0.65);
  topGlow.addColorStop(0, 'rgba(232, 213, 208, 0.5)');
  topGlow.addColorStop(1, 'rgba(245, 239, 233, 0)');
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, w, h);

  const bottomGlow = ctx.createRadialGradient(w * 0.12, h * 0.94, 20, w * 0.12, h * 0.94, w * 0.58);
  bottomGlow.addColorStop(0, 'rgba(232, 213, 208, 0.42)');
  bottomGlow.addColorStop(1, 'rgba(245, 239, 233, 0)');
  ctx.fillStyle = bottomGlow;
  ctx.fillRect(0, 0, w, h);

  // Editorial hairline double border
  ctx.strokeStyle = 'rgba(128, 99, 106, 0.2)';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, 36, 36, w - 72, h - 72, 28);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(185, 130, 131, 0.12)';
  ctx.lineWidth = 1;
  drawRoundedRect(ctx, 48, 48, w - 96, h - 96, 22);
  ctx.stroke();

  // Top header row inside frame
  const topY = 112;
  ctx.fillStyle = '#383331';
  ctx.font = 'italic 600 42px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('mova.', 84, topY);

  ctx.fillStyle = '#80636A';
  ctx.font = '600 18px "DM Sans", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(kickerText, w - 84, topY - 8);

  // Hairline rule below brand row
  ctx.strokeStyle = 'rgba(185, 130, 131, 0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(84, topY + 28);
  ctx.lineTo(w - 84, topY + 28);
  ctx.stroke();

  ctx.textAlign = 'left';
}

function drawFooterSignature(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  handleOrUrl: string,
  isPremium: boolean,
  sealStyle: ShareSealStyle,
) {
  const cleanHandle = handleOrUrl.trim() || DEFAULT_SHARE_HANDLE;
  const lineY = h - 148;

  // Hairline divider
  ctx.strokeStyle = 'rgba(185, 130, 131, 0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(84, lineY);
  ctx.lineTo(w - 84, lineY);
  ctx.stroke();

  const showFreeBadge = ENABLE_PREMIUM_PAYWALL && !isPremium;
  const showDiscreteSeal = ENABLE_PREMIUM_PAYWALL && isPremium && sealStyle === 'discrete';

  if (showFreeBadge) {
    // Discreet free plan watermark badge above footer row
    const badgeW = 360;
    const badgeH = 42;
    const bx = (w - badgeW) / 2;
    const by = lineY - 62;
    ctx.save();
    ctx.fillStyle = 'rgba(56, 51, 49, 0.78)';
    drawRoundedRect(ctx, bx, by, badgeW, badgeH, 21);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '500 16px "DM Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Criado com mova. · Plano Gratuito', w / 2, by + 27);
    ctx.restore();
  } else if (showDiscreteSeal) {
    // Subtle minimalist badge for Premium discrete mode
    const badgeW = 248;
    const badgeH = 38;
    const bx = (w - badgeW) / 2;
    const by = lineY - 58;
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.strokeStyle = 'rgba(185, 130, 131, 0.45)';
    ctx.lineWidth = 1.25;
    drawRoundedRect(ctx, bx, by, badgeW, badgeH, 19);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#80636A';
    ctx.font = '500 15px "DM Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('mova. · Edição Premium', w / 2, by + 24);
    ctx.restore();
  }

  // Left: signature brand + motto
  ctx.textAlign = 'left';
  ctx.fillStyle = '#383331';
  ctx.font = 'italic 600 34px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('mova.', 84, h - 98);

  ctx.fillStyle = '#80636A';
  ctx.font = '400 17px "DM Sans", sans-serif';
  ctx.fillText('Um passo de cada vez.', 84, h - 70);

  // Right: configurable handle / URL
  ctx.textAlign = 'right';
  ctx.fillStyle = '#383331';
  ctx.font = '500 20px "DM Sans", sans-serif';
  ctx.fillText(cleanHandle, w - 84, h - 92);

  ctx.fillStyle = '#80636A';
  ctx.font = '400 15px "DM Sans", sans-serif';
  ctx.fillText('Planeje com intenção', w - 84, h - 68);
  ctx.textAlign = 'left';
}

async function renderVisionBoardTemplate(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opts: ShareCardOptions,
) {
  const isStories = opts.format === 'stories';
  const board = opts.board ?? opts.db.vision_boards[0];
  const allItems = opts.boardItems ?? [];
  const sortedItems = [...allItems].sort((a, b) => (a.z_index || 1) - (b.z_index || 1));
  const year = board?.year ?? 2027;
  const bg = board?.background_color || '#F5EFE9';

  drawEditorialShell(ctx, w, h, bg, `VISION BOARD  ·  ${year}`);

  // Centered editorial headline
  const titleY = isStories ? 236 : 220;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#383331';
  ctx.font = `500 ${isStories ? 76 : 64}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(board?.title || `Vision Board ${year}`, w / 2, titleY, w - 160);

  ctx.fillStyle = '#80636A';
  ctx.font = `400 ${isStories ? 24 : 21}px "DM Sans", sans-serif`;
  ctx.fillText(
    board?.subtitle || 'Um passo de cada vez. Uma vida com intenção.',
    w / 2,
    titleY + (isStories ? 48 : 42),
    w - 170,
  );
  ctx.textAlign = 'left';

  const privateCount = sortedItems.filter((item) => Boolean(item.is_private)).length;

  // Stage bounds
  const stageX = 84;
  const stageY = titleY + (isStories ? 94 : 78);
  const stageW = w - 168;
  const footerReserve = !opts.isPremium || opts.sealStyle === 'discrete' ? 236 : 190;
  const stageH = h - stageY - footerReserve - (privateCount > 0 ? 44 : 0);

  // Select up to 6 cards for crisp editorial composition
  const displayItems = sortedItems.slice(0, 6);

  // Strict privacy: never load image assets for private items
  const imageMap = new Map<string, HTMLImageElement>();
  await Promise.all(
    displayItems.map(async (item) => {
      if (item.is_private) return;
      if (item.type === 'image' && item.image_url) {
        const img = await loadImageWithFallback(item.image_url, item.fallback_url);
        if (img) imageMap.set(item.id, img);
      }
    }),
  );

  if (displayItems.length === 0) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = 'rgba(229, 216, 211, 0.9)';
    ctx.lineWidth = 1.5;
    drawRoundedRect(ctx, stageX + 30, stageY + stageH * 0.25, stageW - 60, stageH * 0.45, 24);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#80636A';
    ctx.font = 'italic 34px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Um quadro pronto para receber', w / 2, stageY + stageH * 0.45);
    ctx.fillText('suas próximas intenções.', w / 2, stageY + stageH * 0.45 + 44);
    ctx.restore();
  } else {
    const n = displayItems.length;
    const cols = n === 1 ? 1 : 2;
    const rows = Math.max(1, Math.ceil(n / cols));
    const gapX = 34;
    const gapY = isStories ? 38 : 28;
    const cardW = (stageW - gapX * (cols - 1)) / cols;
    const maxCardH = isStories ? (rows === 1 ? 760 : rows === 2 ? 520 : 400) : rows === 1 ? 580 : rows === 2 ? 380 : 252;
    const cardH = Math.min(maxCardH, (stageH - gapY * (rows - 1)) / rows);
    const totalGridH = rows * cardH + (rows - 1) * gapY;
    const offsetY = stageY + Math.max(0, (stageH - totalGridH) / 2);

    for (let idx = 0; idx < displayItems.length; idx++) {
      const item = displayItems[idx];
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const isLastOdd = cols === 2 && n % 2 === 1 && idx === n - 1;
      const ix = isLastOdd ? stageX + (stageW - cardW) / 2 : stageX + col * (cardW + gapX);
      const iy = offsetY + row * (cardH + gapY);
      const variantIdx = getScrapbookVariantIndex(item.id || item.title);
      const cutVariant = getScrapbookVariant(item.id || item.title);
      const isCutPaper = item.type === 'image' && !item.is_private;
      const rot = n === 1 ? 0 : cutVariant.tiltDeg;
      const cx = ix + cardW / 2;
      const cy = iy + cardH / 2;
      const lx = -cardW / 2;
      const ly = -cardH / 2;

      const traceShareCardContour = () => {
        if (isCutPaper) {
          traceScrapbookPath(ctx, lx, ly, cardW, cardH, variantIdx);
        } else {
          drawRoundedRect(ctx, lx, ly, cardW, cardH, 12);
        }
      };

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((rot * Math.PI) / 180);

      // Card shadow & frame
      ctx.save();
      ctx.shadowColor = isCutPaper ? 'rgba(56, 51, 49, 0.16)' : 'rgba(56, 51, 49, 0.12)';
      ctx.shadowBlur = isCutPaper ? 22 : 26;
      ctx.shadowOffsetY = isCutPaper ? 8 : 10;
      ctx.fillStyle = item.is_private
        ? '#F1EAE6'
        : item.type === 'image'
          ? SCRAPBOOK_PAPER_BG
          : item.card_bg || '#FFFFFF';
      traceShareCardContour();
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = item.is_private
        ? 'rgba(128, 99, 106, 0.28)'
        : isCutPaper
          ? 'rgba(218, 206, 200, 0.72)'
          : 'rgba(229, 216, 211, 0.95)';
      ctx.lineWidth = isCutPaper ? 1 : 1.5;
      if (item.is_private) {
        ctx.setLineDash([8, 6]);
      }
      traceShareCardContour();
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.save();
      traceShareCardContour();
      ctx.clip();

      if (item.is_private) {
        // STRICT PRIVACY: Neutral frame with zero image or title exposure
        const grad = ctx.createLinearGradient(lx, ly, lx + cardW, ly + cardH);
        grad.addColorStop(0, '#F5EFE9');
        grad.addColorStop(1, '#E8DCD7');
        ctx.fillStyle = grad;
        ctx.fillRect(lx, ly, cardW, cardH);

        const iconSize = Math.min(48, Math.min(cardW, cardH) * 0.2);
        drawPadlockIcon(ctx, 0, -18, iconSize);

        ctx.textAlign = 'center';
        ctx.fillStyle = '#383331';
        ctx.font = `italic 500 ${Math.min(26, cardW * 0.068)}px "Cormorant Garamond", Georgia, serif`;
        ctx.fillText('Espaço reservado', 0, 26, cardW - 36);

        ctx.fillStyle = '#80636A';
        ctx.font = '400 14px "DM Sans", sans-serif';
        ctx.fillText('Item privado ocultado', 0, 52, cardW - 36);
        ctx.textAlign = 'left';
      } else if (item.type === 'image') {
        const img = imageMap.get(item.id);
        const pad = Math.min(22, cardW * 0.05);
        const captionH = item.title ? Math.min(68, cardH * 0.24) : pad;
        const imgW = cardW - pad * 2;
        const imgH = Math.max(40, cardH - pad - captionH);

        ctx.save();
        traceScrapbookPath(ctx, lx + pad, ly + pad, imgW, imgH, variantIdx, true);
        ctx.clip();
        if (img) {
          drawCoverImage(ctx, img, lx + pad, ly + pad, imgW, imgH);
        } else {
          ctx.fillStyle = '#E8D5D0';
          ctx.fillRect(lx + pad, ly + pad, imgW, imgH);
          ctx.fillStyle = '#80636A';
          ctx.font = 'italic 24px "Cormorant Garamond", Georgia, serif';
          ctx.textAlign = 'center';
          ctx.fillText(item.category, 0, ly + pad + imgH / 2 + 6);
          ctx.textAlign = 'left';
        }
        ctx.restore();

        if (item.title) {
          ctx.fillStyle = '#383331';
          ctx.font = `italic 500 ${Math.min(26, cardW * 0.065)}px "Cormorant Garamond", Georgia, serif`;
          ctx.textAlign = 'center';
          ctx.fillText(item.title, 0, ly + pad + imgH + captionH / 2 + 6, cardW - 34);
          ctx.textAlign = 'left';
        }
      } else {
        const pad = 28;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#B98283';
        ctx.font = '600 13px "DM Sans", sans-serif';
        ctx.fillText(item.category.toUpperCase(), 0, ly + pad + 18, cardW - pad * 2);

        ctx.fillStyle = '#383331';
        const titleSize = Math.min(34, Math.max(22, cardW * 0.075));
        ctx.font = `italic 500 ${titleSize}px "Cormorant Garamond", Georgia, serif`;
        const titleLines = wrapText(ctx, item.title || item.content, cardW - pad * 2, 3);
        let ty = -(titleLines.length - 1) * (titleSize * 0.55) + 8;
        for (const line of titleLines) {
          ctx.fillText(line, 0, ty);
          ty += titleSize * 1.15;
        }
        ctx.textAlign = 'left';
      }

      ctx.restore();

      // Delicate translucent tape strip
      if (!item.is_private) {
        ctx.fillStyle = 'rgba(232, 213, 208, 0.62)';
        ctx.fillRect(-32, ly - 8, 64, 16);
      }

      ctx.restore();
    }
  }

  // Discrete privacy disclosure line when items were hidden
  if (privateCount > 0) {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#80636A';
    ctx.font = '400 16px "DM Sans", sans-serif';
    ctx.fillText(
      privateCount === 1
        ? '1 item privado foi ocultado automaticamente nesta arte.'
        : `${privateCount} itens privados foram ocultados automaticamente nesta arte.`,
      w / 2,
      h - footerReserve - 8,
    );
    ctx.textAlign = 'left';
  }

  drawFooterSignature(ctx, w, h, opts.handleOrUrl, opts.isPremium, opts.sealStyle);
}

async function renderProgressTemplate(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opts: ShareCardOptions,
) {
  const isStories = opts.format === 'stories';
  const { db } = opts;
  const user = db.users.find((u) => u.id === db.active_user_id) ?? db.users[0];
  const year = user?.focus_year ?? 2027;

  const totalGoals = db.goals.length;
  const completedGoals = getCompletedGoalsCount(db);
  const totalSteps = db.goal_steps.length;
  const completedSteps = db.goal_steps.filter((s) => s.is_completed).length;
  const diaryEntries = db.journal_entries.length;
  const overallPercent =
    totalGoals > 0
      ? Math.round(
          ((completedGoals / totalGoals) * 0.5 +
            (totalSteps > 0 ? completedSteps / totalSteps : 0) * 0.5) *
            100,
        )
      : 0;

  drawEditorialShell(ctx, w, h, '#F5EFE9', `MARCO DE EVOLUÇÃO  ·  ${year}`);

  // Headline
  const titleY = isStories ? 260 : 228;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#B98283';
  ctx.font = '600 18px "DM Sans", sans-serif';
  ctx.fillText('MINHA JORNADA COM INTENÇÃO', w / 2, titleY - 36);

  ctx.fillStyle = '#383331';
  ctx.font = `500 ${isStories ? 76 : 64}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText('Um passo de cada vez.', w / 2, titleY + 26, w - 160);

  ctx.fillStyle = '#80636A';
  ctx.font = `400 ${isStories ? 24 : 21}px "DM Sans", sans-serif`;
  ctx.fillText(
    `Resumo de progresso · ${user?.name || 'Minha jornada'}`,
    w / 2,
    titleY + 74,
    w - 160,
  );

  // Focal Metric Card
  const cardX = 84;
  const cardW = w - 168;
  const heroY = titleY + (isStories ? 128 : 112);
  const heroH = isStories ? 360 : 260;

  ctx.save();
  ctx.shadowColor = 'rgba(56, 51, 49, 0.08)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, cardX, heroY, cardW, heroH, 24);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(229, 216, 211, 0.9)';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, cardX, heroY, cardW, heroH, 24);
  ctx.stroke();

  // Giant serif metric
  ctx.textAlign = 'center';
  ctx.fillStyle = '#B98283';
  ctx.font = `500 ${isStories ? 156 : 124}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(String(completedGoals), w / 2, heroY + (isStories ? 168 : 128));

  ctx.fillStyle = '#383331';
  ctx.font = `500 ${isStories ? 34 : 28}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(
    completedGoals === 1 ? 'meta concluída' : 'metas concluídas',
    w / 2,
    heroY + (isStories ? 222 : 172),
  );

  // Sub-stats strip inside hero card
  ctx.strokeStyle = 'rgba(236, 226, 221, 0.9)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cardX + 56, heroY + (isStories ? 262 : 198));
  ctx.lineTo(cardX + cardW - 56, heroY + (isStories ? 262 : 198));
  ctx.stroke();

  const statsY = heroY + (isStories ? 314 : 236);
  const colPositions = [cardX + cardW * 0.2, cardX + cardW * 0.5, cardX + cardW * 0.8];
  const statPairs = [
    { val: `${completedSteps}/${totalSteps}`, label: 'passos feitos' },
    { val: `${overallPercent}%`, label: 'avanço geral' },
    { val: String(diaryEntries), label: 'no diário' },
  ];

  statPairs.forEach((pair, idx) => {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#383331';
    ctx.font = `600 ${isStories ? 26 : 22}px "DM Sans", sans-serif`;
    ctx.fillText(pair.val, colPositions[idx], statsY - 6);
    ctx.fillStyle = '#80636A';
    ctx.font = '400 15px "DM Sans", sans-serif';
    ctx.fillText(pair.label, colPositions[idx], statsY + 18);
  });

  // Progress by Category Card
  const catCardY = heroY + heroH + (isStories ? 46 : 32);
  const footerReserve = !opts.isPremium || opts.sealStyle === 'discrete' ? 236 : 190;
  const maxCatCount = isStories ? 6 : 5;

  // Prioritize categories with goals first
  const catStats = GOAL_CATEGORIES.map((category) => {
    const goalsInCat = getGoalsByCategory(db, category);
    const doneInCat = getCompletedGoalsCount(db, category);
    const pct = goalsInCat.length > 0 ? Math.round((doneInCat / goalsInCat.length) * 100) : 0;
    return { category, total: goalsInCat.length, done: doneInCat, pct };
  })
    .sort((a, b) => b.total - a.total || b.done - a.done)
    .slice(0, maxCatCount);

  const availCatH = h - footerReserve - catCardY - (isStories ? 40 : 12);
  const catCardH = Math.min(isStories ? 760 : 480, Math.max(320, availCatH));

  ctx.save();
  ctx.shadowColor = 'rgba(56, 51, 49, 0.06)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, cardX, catCardY, cardW, catCardH, 24);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(229, 216, 211, 0.9)';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, cardX, catCardY, cardW, catCardH, 24);
  ctx.stroke();

  const innerPadX = 56;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#383331';
  ctx.font = `500 ${isStories ? 38 : 32}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText('Progresso por área', cardX + innerPadX, catCardY + (isStories ? 68 : 54));

  const listTopY = catCardY + (isStories ? 122 : 96);
  const rowStep = (catCardH - (isStories ? 168 : 128)) / catStats.length;
  const barW = cardW - innerPadX * 2;

  catStats.forEach((entry, idx) => {
    const ry = listTopY + idx * rowStep;

    ctx.textAlign = 'left';
    ctx.fillStyle = '#383331';
    ctx.font = `500 ${isStories ? 28 : 24}px "Cormorant Garamond", Georgia, serif`;
    ctx.fillText(entry.category, cardX + innerPadX, ry);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#80636A';
    ctx.font = `500 ${isStories ? 19 : 16}px "DM Sans", sans-serif`;
    const metaLabel =
      entry.total === 0
        ? 'sem metas'
        : `${entry.done}/${entry.total} · ${entry.pct}%`;
    ctx.fillText(metaLabel, cardX + cardW - innerPadX, ry - 2);

    const trackY = ry + (isStories ? 20 : 16);
    const trackH = isStories ? 12 : 10;
    ctx.fillStyle = 'rgba(232, 213, 208, 0.68)';
    drawRoundedRect(ctx, cardX + innerPadX, trackY, barW, trackH, trackH / 2);
    ctx.fill();

    if (entry.pct > 0) {
      const fillW = Math.max(trackH * 1.4, (barW * Math.min(100, entry.pct)) / 100);
      ctx.fillStyle = '#B98283';
      drawRoundedRect(ctx, cardX + innerPadX, trackY, fillW, trackH, trackH / 2);
      ctx.fill();
    }
  });

  ctx.textAlign = 'left';
  drawFooterSignature(ctx, w, h, opts.handleOrUrl, opts.isPremium, opts.sealStyle);
}

async function renderAchievementTemplate(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opts: ShareCardOptions,
) {
  const isStories = opts.format === 'stories';
  const goal = opts.goal;
  const linkedItem =
    goal?.board_item_id
      ? opts.db.board_items.find((i) => i.id === goal.board_item_id) ?? null
      : null;

  // STRICT PRIVACY: never expose linked item's photo if flagged private
  const isLinkedPrivate = Boolean(linkedItem?.is_private);
  const canShowPhoto = Boolean(
    linkedItem && !isLinkedPrivate && linkedItem.type === 'image' && linkedItem.image_url,
  );

  let loadedPhoto: HTMLImageElement | null = null;
  if (canShowPhoto && linkedItem?.image_url) {
    loadedPhoto = await loadImageWithFallback(linkedItem.image_url, linkedItem.fallback_url);
  }

  drawEditorialShell(ctx, w, h, '#F5EFE9', 'CONQUISTA DESBLOQUEADA');

  const cardX = 84;
  const cardW = w - 168;
  const footerReserve = !opts.isPremium || opts.sealStyle === 'discrete' ? 236 : 190;
  const cardY = isStories ? 226 : 196;
  const cardH = h - cardY - footerReserve - (isStories ? 56 : 36);

  // Main certificate-style card
  ctx.save();
  ctx.shadowColor = 'rgba(56, 51, 49, 0.09)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 28);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(229, 216, 211, 0.9)';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 28);
  ctx.stroke();

  // Inner soft hairline frame
  ctx.strokeStyle = 'rgba(185, 130, 131, 0.22)';
  ctx.lineWidth = 1;
  drawRoundedRect(ctx, cardX + 26, cardY + 26, cardW - 52, cardH - 52, 20);
  ctx.stroke();

  const innerCenterX = w / 2;
  let cursorY = cardY + (isStories ? 120 : 88);

  if (loadedPhoto) {
    // Refined polaroid-style framed photo for non-private linked item
    const photoBoxW = isStories ? 520 : 410;
    const photoBoxH = isStories ? 420 : 300;
    const px = innerCenterX - photoBoxW / 2;
    const py = cardY + (isStories ? 90 : 64);

    ctx.save();
    ctx.shadowColor = 'rgba(56, 51, 49, 0.14)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#FFFDF9';
    drawRoundedRect(ctx, px - 14, py - 14, photoBoxW + 28, photoBoxH + 28, 12);
    ctx.fill();
    ctx.restore();

    ctx.save();
    drawRoundedRect(ctx, px, py, photoBoxW, photoBoxH, 6);
    ctx.clip();
    drawCoverImage(ctx, loadedPhoto, px, py, photoBoxW, photoBoxH);
    ctx.restore();

    // Overlapping delicate seal on bottom center of photo
    drawAchievementSeal(ctx, innerCenterX, py + photoBoxH + 8, isStories ? 42 : 36);
    cursorY = py + photoBoxH + (isStories ? 104 : 84);
  } else {
    // Typographic editorial seal
    const sealR = isStories ? 72 : 58;
    drawAchievementSeal(ctx, innerCenterX, cursorY + sealR * 0.65, sealR);
    cursorY += sealR * 2 + (isStories ? 64 : 44);
  }

  // Category kicker
  ctx.textAlign = 'center';
  ctx.fillStyle = '#B98283';
  ctx.font = '600 18px "DM Sans", sans-serif';
  ctx.fillText(
    (goal?.category || 'CONQUISTA').toUpperCase(),
    innerCenterX,
    cursorY,
    cardW - 120,
  );
  cursorY += isStories ? 74 : 60;

  // Goal Title
  ctx.fillStyle = '#383331';
  const titleText = goal?.title || 'Meta concluída com intenção';
  const titleFontSize = isStories ? 68 : 56;
  ctx.font = `500 ${titleFontSize}px "Cormorant Garamond", Georgia, serif`;
  const titleLines = wrapText(ctx, titleText, cardW - 130, 4);
  for (const line of titleLines) {
    ctx.fillText(line, innerCenterX, cursorY);
    cursorY += titleFontSize * 1.12;
  }

  // Description if present
  if (goal?.description) {
    cursorY += 16;
    ctx.fillStyle = '#80636A';
    const descSize = isStories ? 25 : 22;
    ctx.font = `400 ${descSize}px "DM Sans", sans-serif`;
    const descLines = wrapText(ctx, goal.description, cardW - 150, 3);
    for (const line of descLines) {
      ctx.fillText(line, innerCenterX, cursorY);
      cursorY += descSize * 1.48;
    }
  }

  // Bottom details divider inside certificate card
  const detailLineY = cardY + cardH - (isStories ? 180 : 140);
  ctx.strokeStyle = 'rgba(236, 226, 221, 0.9)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cardX + 90, detailLineY);
  ctx.lineTo(cardX + cardW - 90, detailLineY);
  ctx.stroke();

  const completedDateLabel = goal?.completed_at
    ? `Conquistada em ${formatDatePtBr(goal.completed_at)}`
    : 'Realização registrada no mova.';

  const stepsForGoal = goal ? opts.db.goal_steps.filter((s) => s.goal_id === goal.id) : [];
  const subDetail =
    goal?.progress_mode === 'numeric' && goal.target_value
      ? `Meta atingida: ${new Intl.NumberFormat('pt-BR').format(goal.target_value)}${goal.value_unit ? ` ${goal.value_unit}` : ''}`
      : stepsForGoal.length > 0
        ? `${stepsForGoal.filter((s) => s.is_completed).length} de ${stepsForGoal.length} etapas realizadas`
        : 'Um passo de cada vez. Uma vida com intenção.';

  ctx.fillStyle = '#383331';
  ctx.font = `italic 500 ${isStories ? 32 : 27}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(completedDateLabel, innerCenterX, detailLineY + (isStories ? 64 : 52));

  ctx.fillStyle = '#80636A';
  ctx.font = `400 ${isStories ? 19 : 17}px "DM Sans", sans-serif`;
  ctx.fillText(subDetail, innerCenterX, detailLineY + (isStories ? 104 : 86), cardW - 120);

  // Discrete note if linked board item was private and therefore omitted
  if (isLinkedPrivate) {
    ctx.fillStyle = '#80636A';
    ctx.font = '400 15px "DM Sans", sans-serif';
    ctx.fillText('Foto vinculada mantida privada', innerCenterX, cardY + cardH - 40);
  }

  ctx.textAlign = 'left';
  drawFooterSignature(ctx, w, h, opts.handleOrUrl, opts.isPremium, opts.sealStyle);
}

/* ---------- Main Canvas Entrypoint ---------- */

export async function renderShareCardToCanvas(
  opts: ShareCardOptions,
): Promise<HTMLCanvasElement> {
  if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const spec = SHARE_FORMAT_SPECS[opts.format];
  const scale = opts.isPremium && opts.highDefinition ? 1.5 : 1;

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(spec.width * scale);
  canvas.height = Math.round(spec.height * scale);

  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.scale(scale, scale);

  if (opts.mode === 'vision_board') {
    await renderVisionBoardTemplate(ctx, spec.width, spec.height, opts);
  } else if (opts.mode === 'progress') {
    await renderProgressTemplate(ctx, spec.width, spec.height, opts);
  } else {
    await renderAchievementTemplate(ctx, spec.width, spec.height, opts);
  }

  return canvas;
}

export function buildShareFilename(opts: {
  mode: ShareMode;
  format: ShareFormat;
  isPremium: boolean;
  highDefinition: boolean;
}): string {
  const modeSlug =
    opts.mode === 'vision_board'
      ? 'vision-board'
      : opts.mode === 'progress'
        ? 'evolucao'
        : 'conquista';
  const hdSuffix = opts.isPremium && opts.highDefinition ? '-hd' : '';
  return `mova-${modeSlug}-${SHARE_FORMAT_SPECS[opts.format].suffix}${hdSuffix}.png`;
}

export function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}

export async function downloadCanvasAsPng(
  canvas: HTMLCanvasElement,
  filename: string,
): Promise<boolean> {
  try {
    const dataUrl = canvas.toDataURL('image/png');
    if (isNativeApp) {
      return (await shareNativeFile({ filename, content: dataUrl })) !== 'error';
    }
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    return true;
  } catch {
    return false;
  }
}

export async function shareCanvasOrDownload(params: {
  canvas: HTMLCanvasElement;
  filename: string;
  caption: string;
  title: string;
}): Promise<'shared' | 'downloaded' | 'cancelled' | 'error'> {
  const { canvas, filename, caption, title } = params;
  try {
    if (isNativeApp) {
      return await shareNativeFile({
        filename,
        content: canvas.toDataURL('image/png'),
        title,
        text: caption,
      });
    }

    const blob = await canvasToPngBlob(canvas);
    if (blob && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      const file = new File([blob], filename, { type: 'image/png' });
      const canShareFiles =
        typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] });

      if (canShareFiles) {
        try {
          await navigator.share({
            files: [file],
            title,
            text: caption,
          });
          return 'shared';
        } catch (err) {
          if (err instanceof Error && err.name === 'AbortError') {
            return 'cancelled';
          }
          // Fall through to PNG download if share fails
        }
      }
    }

    const ok = await downloadCanvasAsPng(canvas, filename);
    return ok ? 'downloaded' : 'error';
  } catch {
    return 'error';
  }
}
