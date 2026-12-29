import { isNativeApp, shareNativeFile } from '../lib/native';
import type { BoardExportPreset, BoardItem, VisionBoard } from '../types/mova';
import {
  SCRAPBOOK_PAPER_BG,
  getScrapbookVariantIndex,
  traceScrapbookPath,
} from './scrapbookFrames';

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
  if (!text.trim()) return [];
  const words = text.trim().split(/\s+/);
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

function drawPrivateLockIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  ctx.save();
  ctx.strokeStyle = '#80636A';
  ctx.lineWidth = Math.max(2, size * 0.1);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const bodyW = size * 0.72;
  const bodyH = size * 0.52;
  const bodyX = cx - bodyW / 2;
  const bodyY = cy - bodyH * 0.15;

  drawRoundedRect(ctx, bodyX, bodyY, bodyW, bodyH, size * 0.12);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, bodyY, size * 0.22, Math.PI, 0, false);
  ctx.stroke();
  ctx.restore();
}

export interface ExportBoardOptions {
  highDefinition: boolean;
  includeWatermark: boolean;
  preset?: BoardExportPreset;
  hidePrivate?: boolean;
}

const PRESET_DIMENSIONS: Record<BoardExportPreset, { width: number; height: number; suffix: string }> = {
  board: { width: 1600, height: 1040, suffix: '' },
  wallpaper: { width: 1080, height: 2340, suffix: '-wallpaper' },
  stories: { width: 1080, height: 1920, suffix: '-stories' },
};

export async function exportVisionBoardToPng(
  board: VisionBoard,
  items: BoardItem[],
  options: ExportBoardOptions = {
    highDefinition: false,
    includeWatermark: true,
    preset: 'board',
    hidePrivate: true,
  },
): Promise<boolean> {
  if (typeof document === 'undefined') return false;

  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    const preset: BoardExportPreset = options.preset ?? 'board';
    const isPortrait = preset === 'wallpaper' || preset === 'stories';
    const dims = PRESET_DIMENSIONS[preset];
    const baseWidth = dims.width;
    const baseHeight = dims.height;
    const hidePrivate = options.hidePrivate !== false;

    const scale = isPortrait
      ? options.highDefinition
        ? 1
        : 0.75
      : options.highDefinition
        ? 1.5
        : 0.8;

    const headerH = isPortrait ? (preset === 'wallpaper' ? 280 : 210) : 128;
    const footerH = isPortrait ? 130 : 48;
    const innerPad = isPortrait ? 56 : 32;

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(baseWidth * scale);
    canvas.height = Math.round(baseHeight * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    ctx.scale(scale, scale);

    // Background fill
    ctx.fillStyle = board.background_color || '#F5EFE9';
    ctx.fillRect(0, 0, baseWidth, baseHeight);

    // Subtle editorial border frame
    ctx.strokeStyle = 'rgba(128, 99, 106, 0.16)';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, 20, 20, baseWidth - 40, baseHeight - 40, 20);
    ctx.stroke();

    // Header
    if (isPortrait) {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#80636A';
      ctx.font = '600 18px "DM Sans", sans-serif';
      ctx.fillText(`MOVA  ·  ${board.year}`, baseWidth / 2, preset === 'wallpaper' ? 140 : 94);

      ctx.fillStyle = '#383331';
      ctx.font = '500 62px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(
        board.title || `Vision Board ${board.year}`,
        baseWidth / 2,
        preset === 'wallpaper' ? 208 : 156,
        baseWidth - 112,
      );

      ctx.fillStyle = '#80636A';
      ctx.font = '400 22px "DM Sans", sans-serif';
      ctx.fillText(
        board.subtitle || 'Um passo de cada vez. Uma vida com intenção.',
        baseWidth / 2,
        preset === 'wallpaper' ? 250 : 192,
        baseWidth - 120,
      );
      ctx.textAlign = 'left';
    } else {
      ctx.fillStyle = '#80636A';
      ctx.font = '600 16px "DM Sans", sans-serif';
      ctx.fillText(`MOVA  ·  ${board.year}`, 56, 62);

      ctx.fillStyle = '#383331';
      ctx.font = '500 48px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(board.title || `Vision Board ${board.year}`, 56, 110);

      ctx.fillStyle = '#80636A';
      ctx.font = '400 18px "DM Sans", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(
        board.subtitle || 'Um passo de cada vez. Uma vida com intenção.',
        baseWidth - 56,
        106,
      );
      ctx.textAlign = 'left';
    }

    // Divider line
    ctx.strokeStyle = 'rgba(185, 130, 131, 0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(56, headerH);
    ctx.lineTo(baseWidth - 56, headerH);
    ctx.stroke();

    // Canvas workspace coordinates
    const stageX = innerPad;
    const stageY = headerH + (isPortrait ? 40 : 16);
    const stageW = baseWidth - innerPad * 2;
    const stageH = baseHeight - stageY - footerH;

    const sortedItems = [...items].sort((a, b) => (a.z_index || 1) - (b.z_index || 1));

    const imageMap = new Map<string, HTMLImageElement>();
    await Promise.all(
      sortedItems.map(async (item) => {
        if (item.is_private && hidePrivate) return;
        if (item.type === 'image' && item.image_url) {
          const loaded = await loadImageWithFallback(item.image_url, item.fallback_url);
          if (loaded) imageMap.set(item.id, loaded);
        }
      }),
    );

    if (sortedItems.length === 0) {
      ctx.fillStyle = '#80636A';
      ctx.font = 'italic 30px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        'Um espaço calmo pronto para receber suas inspirações.',
        baseWidth / 2,
        stageY + stageH / 2,
      );
      ctx.textAlign = 'left';
    }

    // Adaptive calm 2-column vertical collage layout for wallpaper/stories
    const portraitSlots = (() => {
      const n = sortedItems.length;
      const cols = n === 1 ? 1 : 2;
      const rows = Math.max(1, Math.ceil(n / cols));
      const gapX = 36;
      const gapY = 40;
      const cardW = (stageW - gapX * (cols - 1)) / cols;
      const maxCardH = preset === 'wallpaper' ? 540 : 480;
      const cardH = Math.min(maxCardH, (stageH - gapY * (rows - 1)) / rows);
      const totalH = rows * cardH + (rows - 1) * gapY;
      const offsetY = stageY + Math.max(0, (stageH - totalH) / 2);

      return sortedItems.map((_, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const isLastSingle = cols === 2 && idx === n - 1 && n % 2 === 1;
        const ix = isLastSingle ? stageX + (stageW - cardW) / 2 : stageX + col * (cardW + gapX);
        const iy = offsetY + row * (cardH + gapY);
        const tilt = ((idx % 3) - 1) * 1.8;
        return { ix, iy, iw: cardW, ih: cardH, rot: tilt };
      });
    })();

    for (let idx = 0; idx < sortedItems.length; idx++) {
      const item = sortedItems[idx];
      const box = isPortrait
        ? portraitSlots[idx]
        : {
            ix: stageX + (item.x / 100) * stageW,
            iy: stageY + (item.y / 100) * stageH,
            iw: (item.w / 100) * stageW,
            ih: (item.h / 100) * stageH,
            rot: item.rotation || 0,
          };

      const { ix, iy, iw, ih } = box;
      const rotationRad = (box.rot * Math.PI) / 180;
      const cx = ix + iw / 2;
      const cy = iy + ih / 2;
      const lx = -iw / 2;
      const ly = -ih / 2;

      const isCollageStyle =
        board.template === 'scrapbook' || board.template === 'freeform';
      const isPolaroid =
        item.type === 'image' && (item.frame === 'polaroid' || isCollageStyle);
      const isScrapbookCut = isCollageStyle && item.type === 'image';
      const variantIdx = getScrapbookVariantIndex(item.id || item.title);
      const isSticker = item.type === 'sticker' || item.frame === 'sticker';
      const isBlurredPrivate = Boolean(item.is_private && hidePrivate);

      const traceCardContour = () => {
        if (isScrapbookCut) {
          traceScrapbookPath(ctx, lx, ly, iw, ih, variantIdx);
        } else {
          drawRoundedRect(ctx, lx, ly, iw, ih, isSticker ? 16 : isPolaroid ? 8 : 18);
        }
      };

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rotationRad);

      ctx.save();
      ctx.shadowColor = isScrapbookCut
        ? 'rgba(56, 51, 49, 0.16)'
        : 'rgba(56, 51, 49, 0.13)';
      ctx.shadowBlur = isScrapbookCut ? 22 : isPolaroid ? 28 : 20;
      ctx.shadowOffsetY = isScrapbookCut ? 8 : isPolaroid ? 10 : 6;
      ctx.fillStyle = isBlurredPrivate
        ? '#F3ECE9'
        : isPolaroid
          ? SCRAPBOOK_PAPER_BG
          : item.card_bg || '#FFFFFF';
      traceCardContour();
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = isSticker
        ? 'rgba(185, 130, 131, 0.45)'
        : isScrapbookCut
          ? 'rgba(218, 206, 200, 0.7)'
          : 'rgba(229, 216, 211, 0.9)';
      ctx.lineWidth = isSticker ? 2 : isScrapbookCut ? 1 : 1.5;
      traceCardContour();
      ctx.stroke();

      ctx.save();
      traceCardContour();
      ctx.clip();

      if (isBlurredPrivate) {
        const grad = ctx.createLinearGradient(lx, ly, lx + iw, ly + ih);
        grad.addColorStop(0, '#F5ECE8');
        grad.addColorStop(1, '#E8D8D4');
        ctx.fillStyle = grad;
        ctx.fillRect(lx, ly, iw, ih);

        drawPrivateLockIcon(ctx, 0, -18, Math.min(48, Math.min(iw, ih) * 0.22));

        ctx.textAlign = 'center';
        ctx.fillStyle = '#383331';
        ctx.font = 'italic 500 22px "Cormorant Garamond", Georgia, serif';
        ctx.fillText('Conteúdo privado', 0, 26, iw - 36);

        ctx.fillStyle = '#80636A';
        ctx.font = '400 13px "DM Sans", sans-serif';
        ctx.fillText(item.category, 0, 50, iw - 36);
        ctx.textAlign = 'left';
      } else if (item.type === 'image') {
        const img = imageMap.get(item.id);
        const sidePad = isPolaroid ? Math.min(22, iw * 0.05) : 0;
        const topPad = isPolaroid ? sidePad : 0;
        const captionH = item.title
          ? Math.min(isPolaroid ? 78 : 64, ih * 0.25)
          : isPolaroid
            ? 24
            : 0;
        const imgX = lx + sidePad;
        const imgY = ly + topPad;
        const imgW = iw - sidePad * 2;
        const imgH = ih - topPad - captionH;

        ctx.save();
        if (isScrapbookCut) {
          traceScrapbookPath(ctx, imgX, imgY, imgW, imgH, variantIdx, true);
          ctx.clip();
        }
        if (img) {
          drawCoverImage(ctx, img, imgX, imgY, imgW, imgH);
        } else {
          ctx.fillStyle = '#E8D5D0';
          ctx.fillRect(imgX, imgY, imgW, imgH);
          ctx.fillStyle = '#80636A';
          ctx.font = 'italic 22px "Cormorant Garamond", Georgia, serif';
          ctx.textAlign = 'center';
          ctx.fillText(item.title || 'Imagem', 0, imgY + imgH / 2);
          ctx.textAlign = 'left';
        }
        ctx.restore();

        if (item.title && captionH > 0) {
          ctx.fillStyle = isPolaroid ? SCRAPBOOK_PAPER_BG : item.card_bg || '#FFFFFF';
          ctx.fillRect(lx, imgY + imgH, iw, captionH);
          ctx.fillStyle = '#383331';
          ctx.font = `${isPolaroid ? 'italic ' : ''}500 22px "Cormorant Garamond", Georgia, serif`;
          if (isPolaroid) {
            ctx.textAlign = 'center';
            ctx.fillText(item.title, 0, imgY + imgH + captionH / 2 + 6, iw - 32);
            ctx.textAlign = 'left';
          } else {
            ctx.fillText(item.title, lx + 18, imgY + imgH + captionH / 2 + 7, iw - 36);
          }
        }
      } else if (isSticker) {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#965F61';
        ctx.font = '600 12px "DM Sans", sans-serif';
        ctx.fillText(item.category.toUpperCase(), 0, -24, iw - 28);

        ctx.fillStyle = '#383331';
        const stickerSize = Math.max(22, Math.min(34, iw * 0.082));
        ctx.font = `italic 600 ${stickerSize}px "Cormorant Garamond", Georgia, serif`;
        const lines = wrapText(ctx, item.title, iw - 36, 2);
        let sy = lines.length > 1 ? 2 : 10;
        for (const line of lines) {
          ctx.fillText(line, 0, sy);
          sy += stickerSize * 1.1;
        }

        if (item.content) {
          ctx.fillStyle = '#80636A';
          ctx.font = '400 15px "DM Sans", sans-serif';
          ctx.fillText(item.content, 0, sy + 14, iw - 32);
        }
        ctx.textAlign = 'left';
      } else {
        const pad = 26;
        const maxTextW = Math.max(80, iw - pad * 2);

        ctx.fillStyle = '#B98283';
        ctx.font = '600 13px "DM Sans", sans-serif';
        ctx.fillText(
          `${item.category.toUpperCase()}  ·  ${
            item.type === 'affirmation' ? 'AFIRMAÇÃO' : 'INTENÇÃO'
          }`,
          lx + pad,
          ly + pad + 10,
          maxTextW,
        );

        ctx.fillStyle = '#383331';
        const titleSize = Math.max(22, Math.min(34, iw * 0.068));
        ctx.font = `500 ${titleSize}px "Cormorant Garamond", Georgia, serif`;
        const titleLines = wrapText(ctx, item.title, maxTextW, 3);
        let cursorY = ly + pad + 48;
        for (const line of titleLines) {
          ctx.fillText(line, lx + pad, cursorY);
          cursorY += titleSize * 1.15;
        }

        if (item.content) {
          ctx.fillStyle = '#80636A';
          const bodySize = Math.max(15, Math.min(20, iw * 0.036));
          ctx.font = `${item.type === 'affirmation' ? 'italic ' : ''}400 ${bodySize}px "DM Sans", sans-serif`;
          const remainingH = ly + ih - pad - cursorY;
          const maxBodyLines = Math.max(1, Math.floor(remainingH / (bodySize * 1.42)));
          const bodyLines = wrapText(ctx, item.content, maxTextW, maxBodyLines);
          cursorY += 12;
          for (const line of bodyLines) {
            if (cursorY > ly + ih - pad) break;
            ctx.fillText(line, lx + pad, cursorY);
            cursorY += bodySize * 1.42;
          }
        }
      }

      ctx.restore();

      // Subtle translucent tape strip at top of polaroid/sticker cards
      if (isPolaroid || isSticker) {
        ctx.save();
        ctx.fillStyle = 'rgba(232, 213, 208, 0.58)';
        ctx.fillRect(-34, ly - 9, 68, 18);
        ctx.restore();
      }

      ctx.restore();
    }

    // Footer & Watermark
    if (options.includeWatermark) {
      ctx.save();
      ctx.fillStyle = 'rgba(56, 51, 49, 0.72)';
      const badgeW = 290;
      const badgeH = 38;
      const bx = isPortrait ? (baseWidth - badgeW) / 2 : baseWidth - badgeW - 44;
      const by = isPortrait ? baseHeight - badgeH - 72 : baseHeight - badgeH - 36;
      drawRoundedRect(ctx, bx, by, badgeW, badgeH, 19);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '500 14px "DM Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Criado com MOVA · Plano Gratuito', bx + badgeW / 2, by + 24);
      ctx.restore();

      ctx.fillStyle = '#80636A';
      ctx.font = '400 14px "DM Sans", sans-serif';
      ctx.textAlign = isPortrait ? 'center' : 'left';
      ctx.fillText(
        'MOVA — Um passo de cada vez. Uma vida com intenção.',
        isPortrait ? baseWidth / 2 : 56,
        isPortrait ? baseHeight - 36 : baseHeight - 26,
      );
    } else {
      ctx.fillStyle = '#80636A';
      ctx.font = '400 14px "DM Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        'MOVA — Um passo de cada vez. Uma vida com intenção.',
        baseWidth / 2,
        isPortrait ? baseHeight - 48 : baseHeight - 26,
      );
    }

    const hdSuffix = options.highDefinition ? '-hd' : '';
    const dataUrl = canvas.toDataURL('image/png');
    const filename = `mova-vision-board-${board.year}${dims.suffix}${hdSuffix}.png`;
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

export function compressImageFileToDataUrl(file: File, maxDimension = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Não foi possível ler o arquivo.'));
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('Formato de imagem inválido.'));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('Não foi possível processar a imagem.'));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }

        ctx.drawImage(img, 0, 0, targetW, targetH);
        try {
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        } catch {
          resolve(result);
        }
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}
