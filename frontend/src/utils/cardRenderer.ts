/**
 * BTV Media - 9:16 Luxury News Card Canvas Rendering Engine
 * Faithfully ported from BTV Media Studio (dashboard.js)
 */

export interface CardTheme {
  name: string;
  titleColor: string;
  highlightColor: string;
  textColor: string;
  accentColor: string;
  cardBg: string;
  headerGradient: [string, string, string];
  headerBorder: string;
  footerGradient: [string, string, string];
  footerBorder: string;
  imageBorder: string;
  shapesColor: string;
  fallbackGradient: [string, string];
}

export const CARD_THEMES: Record<string, CardTheme> = {
  'royal-red': {
    name: 'Royal Red',
    titleColor: '#F3C74A',
    highlightColor: '#A10D1F',
    textColor: '#F5F1F3',
    accentColor: '#3F0A19',
    cardBg: '#1F070E',
    headerGradient: ['#7C0A20', '#A10D1F', '#B4152A'],
    headerBorder: '#E5122E',
    footerGradient: ['#860D20', '#700918', '#4A050F'],
    footerBorder: '#E5122E',
    imageBorder: 'rgba(240, 128, 80, 0.9)',
    shapesColor: 'rgba(229, 18, 46, 0.08)',
    fallbackGradient: ['#3E1129', '#1C0A14'],
  },
  'deep-blue': {
    name: 'Deep Blue',
    titleColor: '#93C5FD',
    highlightColor: '#1D4ED8',
    textColor: '#E0EDFD',
    accentColor: '#0F275E',
    cardBg: '#060E24',
    headerGradient: ['#0C2569', '#1D4ED8', '#2563EB'],
    headerBorder: '#3B82F6',
    footerGradient: ['#1E40AF', '#172554', '#0A1538'],
    footerBorder: '#3B82F6',
    imageBorder: 'rgba(96, 165, 250, 0.9)',
    shapesColor: 'rgba(59, 130, 246, 0.09)',
    fallbackGradient: ['#102A6B', '#091536'],
  },
  nature: {
    name: 'Nature',
    titleColor: '#86EFAC',
    highlightColor: '#15803D',
    textColor: '#ECFDF5',
    accentColor: '#064E3B',
    cardBg: '#051A10',
    headerGradient: ['#14532D', '#15803D', '#16A34A'],
    headerBorder: '#22C55E',
    footerGradient: ['#166534', '#14532D', '#052E16'],
    footerBorder: '#22C55E',
    imageBorder: 'rgba(74, 222, 128, 0.9)',
    shapesColor: 'rgba(34, 197, 94, 0.08)',
    fallbackGradient: ['#0F3D24', '#072013'],
  },
  summer: {
    name: 'Summer',
    titleColor: '#FDE047',
    highlightColor: '#EA580C',
    textColor: '#FFF7ED',
    accentColor: '#7C2D12',
    cardBg: '#210E05',
    headerGradient: ['#C2410C', '#EA580C', '#F97316'],
    headerBorder: '#FB923C',
    footerGradient: ['#9A3412', '#7C2D12', '#431407'],
    footerBorder: '#FB923C',
    imageBorder: 'rgba(251, 146, 60, 0.9)',
    shapesColor: 'rgba(249, 115, 22, 0.08)',
    fallbackGradient: ['#4A1D0B', '#240C03'],
  },
  purple: {
    name: 'Purple',
    titleColor: '#E879F9',
    highlightColor: '#7E22CE',
    textColor: '#FAF5FF',
    accentColor: '#3B0764',
    cardBg: '#160826',
    headerGradient: ['#581C87', '#7E22CE', '#9333EA'],
    headerBorder: '#A855F7',
    footerGradient: ['#6B21A8', '#581C87', '#2E1065'],
    footerBorder: '#A855F7',
    imageBorder: 'rgba(192, 132, 252, 0.9)',
    shapesColor: 'rgba(168, 85, 247, 0.09)',
    fallbackGradient: ['#3B125C', '#1B062C'],
  },
  pastel: {
    name: 'Pastel',
    titleColor: '#FDE68A',
    highlightColor: '#DB2777',
    textColor: '#FDF2F8',
    accentColor: '#4C1D3D',
    cardBg: '#1A101C',
    headerGradient: ['#831843', '#9D174D', '#BE185D'],
    headerBorder: '#F472B6',
    footerGradient: ['#9D174D', '#701A40', '#3B0E23'],
    footerBorder: '#F472B6',
    imageBorder: 'rgba(244, 114, 182, 0.9)',
    shapesColor: 'rgba(244, 114, 182, 0.08)',
    fallbackGradient: ['#421A33', '#1F0B18'],
  },
  gold: {
    name: 'Gold',
    titleColor: '#FACC15',
    highlightColor: '#B45309',
    textColor: '#FEFCE8',
    accentColor: '#451A03',
    cardBg: '#181204',
    headerGradient: ['#78350F', '#92400E', '#B45309'],
    headerBorder: '#F59E0B',
    footerGradient: ['#92400E', '#78350F', '#3B1704'],
    footerBorder: '#F59E0B',
    imageBorder: 'rgba(250, 204, 21, 0.9)',
    shapesColor: 'rgba(245, 158, 11, 0.09)',
    fallbackGradient: ['#45290A', '#1F1203'],
  },
  dark: {
    name: 'Dark',
    titleColor: '#F8FAFC',
    highlightColor: '#334155',
    textColor: '#CBD5E1',
    accentColor: '#0F172A',
    cardBg: '#0B0E14',
    headerGradient: ['#1E293B', '#334155', '#475569'],
    headerBorder: '#64748B',
    footerGradient: ['#334155', '#1E293B', '#0F172A'],
    footerBorder: '#64748B',
    imageBorder: 'rgba(148, 163, 184, 0.85)',
    shapesColor: 'rgba(255, 255, 255, 0.05)',
    fallbackGradient: ['#242D3D', '#0F141C'],
  },
  cyan: {
    name: 'Cyan',
    titleColor: '#22D3EE',
    highlightColor: '#0891B2',
    textColor: '#ECFEFF',
    accentColor: '#164E63',
    cardBg: '#05151D',
    headerGradient: ['#0E4E63', '#0891B2', '#06B6D4'],
    headerBorder: '#22D3EE',
    footerGradient: ['#0E4E63', '#155E75', '#083344'],
    footerBorder: '#22D3EE',
    imageBorder: 'rgba(34, 211, 238, 0.9)',
    shapesColor: 'rgba(34, 211, 238, 0.09)',
    fallbackGradient: ['#0D3A4B', '#061D26'],
  },
};

export interface CardRenderOptions {
  title: string;
  description: string;
  titleFont?: string;
  descriptionFont?: string;
  titleSize?: number;
  descriptionSize?: number;
  gap?: number;
  theme?: string;
  titleColor?: string;
  highlightColor?: string;
  textColor?: string;
  accentColor?: string;
  reporterName?: string;
  reporterDesignation?: string;
  imageUrl?: string | null;
  crop?: { zoom: number; x: number; y: number };
  language?: 'te' | 'en';
  publishedDate?: string | Date;
}

let cachedLogoImage: HTMLImageElement | null = null;

export async function loadBtvLogo(): Promise<HTMLImageElement | null> {
  if (cachedLogoImage && cachedLogoImage.complete && cachedLogoImage.naturalWidth > 0) {
    return cachedLogoImage;
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      cachedLogoImage = img;
      resolve(img);
    };
    img.onerror = () => {
      // Fallback to /btvlogo.png if /assets/btv-logo.png fails
      if (img.src.includes('assets')) {
        img.src = '/btvlogo.png';
      } else {
        resolve(null);
      }
    };
    img.src = '/assets/btv-logo.png';
  });
}

export function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const normalized = String(text || '').replace(/\s+/g, ' ').trim();
  if (!normalized) return [''];

  const words = normalized.split(' ');
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const candidate = currentLine ? `${currentLine} ${word}` : word;
    const measuredWidth = ctx.measureText(candidate).width;

    if (measuredWidth <= maxWidth || !currentLine) {
      if (measuredWidth > maxWidth && !currentLine) {
        // Individual word exceeds max width — break down by characters
        let partial = '';
        for (const char of word) {
          if (ctx.measureText(partial + char).width > maxWidth) {
            if (partial) lines.push(partial);
            partial = char;
          } else {
            partial += char;
          }
        }
        currentLine = partial;
      } else {
        currentLine = candidate;
      }
    } else {
      lines.push(currentLine);
      currentLine = word;
    }
  }

  if (currentLine) {
    lines.push(currentLine);
  }
  return lines;
}

interface DescriptionLine {
  text: string;
  words: string[];
  isLastInParagraph: boolean;
}

function wrapDescriptionLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): DescriptionLine[] {
  let cleanText = String(text || '').replace(/\u00ad/g, '');
  cleanText = cleanText.replace(/([\p{L}\p{M}]+)-[\t ]*\r?\n[\t ]*([\p{L}\p{M}]+)/gu, '$1$2');
  const normalized = cleanText.trim();
  if (!normalized) {
    return [{ text: '', words: [], isLastInParagraph: true }];
  }

  const paragraphs = normalized.split(/\r?\n+/);
  const resultLines: DescriptionLine[] = [];

  for (const p of paragraphs) {
    const pLines = wrapText(ctx, p, maxWidth);
    pLines.forEach((lineStr, idx) => {
      const isLast = idx === pLines.length - 1;
      resultLines.push({
        text: lineStr,
        words: lineStr.split(/\s+/).filter(Boolean),
        isLastInParagraph: isLast,
      });
    });
  }

  return resultLines;
}

function renderJustifiedLine(
  ctx: CanvasRenderingContext2D,
  lineItem: DescriptionLine,
  x: number,
  y: number,
  maxWidth: number
) {
  const words = lineItem.words;
  if (!words || !words.length) return;

  if (lineItem.isLastInParagraph || words.length <= 1) {
    ctx.textAlign = 'left';
    ctx.fillText(lineItem.text, x, y);
    return;
  }

  let totalWordsWidth = 0;
  for (const w of words) {
    totalWordsWidth += ctx.measureText(w).width;
  }

  const spaceCount = words.length - 1;
  const availableSpace = maxWidth - totalWordsWidth;
  const standardSpaceWidth = ctx.measureText(' ').width;
  const targetSpaceWidth = spaceCount > 0 ? availableSpace / spaceCount : standardSpaceWidth;

  // Don't expand spaces ridiculously if line is short
  if (targetSpaceWidth > standardSpaceWidth * 2.8) {
    ctx.textAlign = 'left';
    ctx.fillText(lineItem.text, x, y);
    return;
  }

  let curX = x;
  ctx.textAlign = 'left';
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    ctx.fillText(word, curX, y);
    curX += ctx.measureText(word).width;
    if (i < spaceCount) {
      curX += targetSpaceWidth;
    }
  }
}

function formatTeluguDate(dateInput?: string | Date): string {
  const d = dateInput ? new Date(dateInput) : new Date();
  const monthsTe = [
    'జనవరి', 'ఫిబ్రవరి', 'మార్చి', 'ఏప్రిల్', 'మే', 'జూన్',
    'జూలై', 'ఆగస్టు', 'సెప్టెంబర్', 'అక్టోబర్', 'నవంబర్', 'డిసెంబర్'
  ];
  return `${d.getDate()} ${monthsTe[d.getMonth()]}, ${d.getFullYear()}`;
}

function formatEnglishDate(dateInput?: string | Date): string {
  const d = dateInput ? new Date(dateInput) : new Date();
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Main 9:16 Canvas Card Renderer (1080 x 1920)
 */
export async function renderCardToCanvas(
  targetCanvas: HTMLCanvasElement,
  options: CardRenderOptions
): Promise<void> {
  const width = 1080;
  const height = 1920;
  targetCanvas.width = width;
  targetCanvas.height = height;

  const ctx = targetCanvas.getContext('2d');
  if (!ctx) return;

  const themeKey = options.theme && CARD_THEMES[options.theme] ? options.theme : 'royal-red';
  const theme = CARD_THEMES[themeKey];

  const titleColor = options.titleColor || theme.titleColor;
  const textColor = options.textColor || theme.textColor;

  const isEnglishMode = options.language === 'en';
  const titleFontFamily = isEnglishMode ? 'Roboto' : 'Noto Sans Telugu';
  const descFontFamily = isEnglishMode ? 'Roboto' : 'Noto Sans Telugu';

  const titleFontSize = Math.max(28, Math.min(96, options.titleSize || 56));
  let descriptionFontSize = Math.max(16, Math.min(64, options.descriptionSize || 50));
  let effectiveGap = Math.max(4, Math.min(40, options.gap || 20));

  // Layout boundaries
  const titleAreaLeft = 78;
  const titleAreaWidth = width - 156; // 924px
  const headerHeight = 180;
  const imageY = 216;
  const imageH = 410;
  const titleAreaTop = imageY + imageH + 32; // 658px
  const footerHeight = 190;
  const footerStartY = height - footerHeight; // 1730px
  const contentAreaBottom = footerStartY - 28; // 1702px
  const availableContentHeight = contentAreaBottom - titleAreaTop; // 1044px

  const titlePaddingTop = Math.max(10, Math.round(titleFontSize * 0.10));
  const titleLineHeight = isEnglishMode
    ? Math.round(titleFontSize * 1.25)
    : Math.round(titleFontSize * 1.32);

  // Measure title
  ctx.font = `700 ${titleFontSize}px "${titleFontFamily}", sans-serif`;
  const titleLines = wrapText(ctx, options.title || 'Breaking update from the newsroom', titleAreaWidth);
  const titleTotalHeight = titlePaddingTop + titleLines.length * titleLineHeight;

  // Auto-fit loop for description
  let descLineHeight = Math.round(descriptionFontSize * 1.48);
  ctx.font = `400 ${descriptionFontSize}px "${descFontFamily}", sans-serif`;
  let descLines = wrapDescriptionLines(
    ctx,
    options.description || 'Your headline and description will appear here as the final published story.',
    titleAreaWidth
  );

  const minDescSize = 16;
  while (descriptionFontSize >= minDescSize) {
    descLineHeight = Math.round(descriptionFontSize * 1.48);
    ctx.font = `400 ${descriptionFontSize}px "${descFontFamily}", sans-serif`;
    descLines = wrapDescriptionLines(ctx, options.description || '', titleAreaWidth);
    const descTotalHeight = descLines.length * descLineHeight;
    const totalHeight = titleTotalHeight + effectiveGap + descTotalHeight;

    if (totalHeight <= availableContentHeight || descriptionFontSize <= minDescSize) {
      break;
    }

    if (effectiveGap > 12) {
      effectiveGap = Math.max(8, effectiveGap - 2);
    } else {
      descriptionFontSize -= 1;
    }
  }

  // Vertical space distribution
  const currentTotal = titleTotalHeight + effectiveGap + descLines.length * descLineHeight;
  const remaining = availableContentHeight - currentTotal;
  if (remaining > 20 && descLines.length > 0) {
    const maxLineHeight = Math.round(descriptionFontSize * 1.72);
    const extra = Math.min(
      maxLineHeight - descLineHeight,
      Math.floor((remaining * 0.55) / Math.max(1, descLines.length))
    );
    if (extra > 0) descLineHeight += extra;
    const extraGap = Math.min(14, Math.floor(remaining * 0.15));
    if (extraGap > 0) effectiveGap = Math.min(36, effectiveGap + extraGap);
  }

  const descriptionStartY = titleAreaTop + titleTotalHeight + effectiveGap;

  // 1. Fill Card Background
  ctx.fillStyle = theme.cardBg;
  ctx.fillRect(0, 0, width, height);

  // 2. Ambient decorative background circles
  ctx.fillStyle = theme.shapesColor;
  ctx.beginPath();
  ctx.arc(160, 290, 260, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(930, 820, 260, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(350, height - 300, 220, 0, Math.PI * 2);
  ctx.fill();

  // 3. TOP HEADER
  const headerRadius = 32;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, headerHeight);
  ctx.lineTo(0, headerRadius);
  ctx.quadraticCurveTo(0, 0, headerRadius, 0);
  ctx.lineTo(width - headerRadius, 0);
  ctx.quadraticCurveTo(width, 0, width, headerRadius);
  ctx.lineTo(width, headerHeight);
  ctx.closePath();

  const hGrad = ctx.createLinearGradient(0, 0, width, 0);
  hGrad.addColorStop(0, theme.headerGradient[0]);
  hGrad.addColorStop(0.5, theme.headerGradient[1]);
  hGrad.addColorStop(1, theme.headerGradient[2]);
  ctx.fillStyle = hGrad;
  ctx.fill();
  ctx.restore();

  // Header separator line
  ctx.fillStyle = theme.headerBorder;
  ctx.fillRect(0, headerHeight, width, 3);

  // Header content
  const headerPaddingX = 54;
  const headerCenterY = headerHeight / 2;

  // Date on right
  const dateStr = isEnglishMode
    ? formatEnglishDate(options.publishedDate)
    : formatTeluguDate(options.publishedDate);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = isEnglishMode
    ? '700 30px "Roboto", sans-serif'
    : '700 32px "Noto Sans Telugu", "Mandali", sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(dateStr, width - headerPaddingX, headerCenterY);

  // Left Tagline & Reporter
  const repName = (options.reporterName || '').trim();
  const repDesig = (options.reporterDesignation || '').trim();
  const btvTagline = 'BTV — TRUE NEWS FOR PEOPLE';

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  if (repName || repDesig) {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 40px "Roboto", "Noto Sans Telugu", sans-serif';
    ctx.fillText(btvTagline, headerPaddingX, 52);

    const reporterLabel = repName && repDesig ? `🎙 ${repName} — ${repDesig}` : `🎙 ${repName || repDesig}`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.font = '700 34px "Noto Sans Telugu", "Roboto", sans-serif';
    ctx.fillText(reporterLabel, headerPaddingX, 126);
  } else {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 42px "Roboto", "Noto Sans Telugu", sans-serif';
    ctx.fillText(btvTagline, headerPaddingX, headerCenterY);
  }

  // 4. NEWS MEDIA IMAGE
  const imageX = 70;
  const imageW = width - 140;

  if (options.imageUrl) {
    const newsImg = await loadImage(options.imageUrl);
    if (newsImg && newsImg.naturalWidth > 0) {
      ctx.save();
      roundRect(ctx, imageX, imageY, imageW, imageH, 26);
      ctx.clip();

      const cropZoom = Math.max(1, Number(options.crop?.zoom) || 1);
      const cropX = Number(options.crop?.x) ?? 50;
      const cropY = Number(options.crop?.y) ?? 50;

      const imgW = newsImg.naturalWidth;
      const imgH = newsImg.naturalHeight;
      const coverScale = Math.max(imageW / imgW, imageH / imgH);
      const drawWidth = imgW * coverScale * cropZoom;
      const drawHeight = imgH * coverScale * cropZoom;
      const maxPanX = Math.max(0, drawWidth - imageW);
      const maxPanY = Math.max(0, drawHeight - imageH);
      const offsetX = -maxPanX * (cropX / 100);
      const offsetY = -maxPanY * (cropY / 100);

      ctx.drawImage(newsImg, imageX + offsetX, imageY + offsetY, drawWidth, drawHeight);
      ctx.restore();

      ctx.strokeStyle = theme.imageBorder;
      ctx.lineWidth = 2.5;
      roundRect(ctx, imageX, imageY, imageW, imageH, 26);
      ctx.stroke();
    } else {
      // Fallback gradient
      drawFallbackImage(ctx, theme, imageX, imageY, imageW, imageH);
    }
  } else {
    drawFallbackImage(ctx, theme, imageX, imageY, imageW, imageH);
  }

  // 5. HEADLINE / TITLE RENDERING
  ctx.save();
  ctx.fillStyle = titleColor;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = `700 ${titleFontSize}px "${titleFontFamily}", sans-serif`;

  const titleStartY = titleAreaTop + titlePaddingTop;
  titleLines.forEach((line, idx) => {
    ctx.fillText(line, titleAreaLeft, titleStartY + idx * titleLineHeight);
  });
  ctx.restore();

  // 6. DESCRIPTION / STORY RENDERING
  ctx.save();
  ctx.fillStyle = textColor;
  ctx.textBaseline = 'top';
  ctx.font = `400 ${descriptionFontSize}px "${descFontFamily}", sans-serif`;

  descLines.forEach((lineItem, idx) => {
    const y = descriptionStartY + idx * descLineHeight;
    if (y + descLineHeight <= contentAreaBottom + 4) {
      renderJustifiedLine(ctx, lineItem, titleAreaLeft, y, titleAreaWidth);
    }
  });
  ctx.restore();

  // 7. BOTTOM FOOTER (3-Column Layout)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, footerStartY);
  ctx.lineTo(width, footerStartY);
  ctx.lineTo(width, height - 32);
  ctx.quadraticCurveTo(width, height, width - 32, height);
  ctx.lineTo(32, height);
  ctx.quadraticCurveTo(0, height, 0, height - 32);
  ctx.closePath();

  const fGrad = ctx.createLinearGradient(0, footerStartY, 0, height);
  fGrad.addColorStop(0, theme.footerGradient[0]);
  fGrad.addColorStop(0.4, theme.footerGradient[1]);
  fGrad.addColorStop(1, theme.footerGradient[2]);
  ctx.fillStyle = fGrad;
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = theme.footerBorder;
  ctx.fillRect(0, footerStartY, width, 3);

  const footerCenterY = footerStartY + footerHeight / 2;
  const sideMargin = 48;

  // Left: BTV Logo
  const logo = await loadBtvLogo();
  const maxLogoW = 180;
  const maxLogoH = 114;
  let footerLogoW = maxLogoW;
  let footerLogoH = maxLogoH;

  if (logo && logo.naturalWidth > 0 && logo.naturalHeight > 0) {
    const ratio = logo.naturalWidth / logo.naturalHeight;
    if (ratio > maxLogoW / maxLogoH) {
      footerLogoW = maxLogoW;
      footerLogoH = Math.round(maxLogoW / ratio);
    } else {
      footerLogoH = maxLogoH;
      footerLogoW = Math.round(maxLogoH * ratio);
    }
    const logoY = Math.round(footerCenterY - footerLogoH / 2);
    ctx.drawImage(logo, sideMargin, logoY, footerLogoW, footerLogoH);
  }

  // Far Right: Social Icons + "Follow Us"
  const iconRadius = 25;
  const iconGap = 14;
  const numIcons = 4;
  const iconsTotalWidth = numIcons * (iconRadius * 2) + (numIcons - 1) * iconGap;
  const rightSectionX = width - sideMargin - iconsTotalWidth;
  const rightCenterX = rightSectionX + iconsTotalWidth / 2;

  // "Follow Us" text
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 33px "Roboto", "Noto Sans Telugu", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Follow Us', rightCenterX, footerCenterY - 26);
  ctx.restore();

  const iconCenterY = footerCenterY + 25;
  const firstIconX = rightSectionX + iconRadius;

  // 1) YouTube
  drawSocialCircle(ctx, firstIconX, iconCenterY, iconRadius, '#FF0000');
  ctx.beginPath();
  ctx.moveTo(firstIconX - 6, iconCenterY - 9);
  ctx.lineTo(firstIconX + 9, iconCenterY);
  ctx.lineTo(firstIconX - 6, iconCenterY + 9);
  ctx.closePath();
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();

  // 2) Facebook
  const fbX = firstIconX + (iconRadius * 2 + iconGap);
  drawSocialCircle(ctx, fbX, iconCenterY, iconRadius, '#1877F2');
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 33px "Roboto", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('f', fbX + 1.5, iconCenterY + 2);

  // 3) X (Twitter)
  const xX = firstIconX + 2 * (iconRadius * 2 + iconGap);
  drawSocialCircle(ctx, xX, iconCenterY, iconRadius, '#000000');
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.translate(xX, iconCenterY);
  ctx.scale(1.14, 1.14);
  ctx.translate(-12, -12);
  const xPath = new Path2D(
    'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z'
  );
  ctx.fillStyle = '#FFFFFF';
  ctx.fill(xPath);
  ctx.restore();

  // 4) Instagram
  const igX = firstIconX + 3 * (iconRadius * 2 + iconGap);
  const igGrad = ctx.createLinearGradient(igX - iconRadius, iconCenterY + iconRadius, igX + iconRadius, iconCenterY - iconRadius);
  igGrad.addColorStop(0, '#f09433');
  igGrad.addColorStop(0.3, '#e6683c');
  igGrad.addColorStop(0.6, '#dc2743');
  igGrad.addColorStop(0.85, '#cc2366');
  igGrad.addColorStop(1, '#bc1888');
  drawSocialCircle(ctx, igX, iconCenterY, iconRadius, igGrad);

  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.4;
  roundRect(ctx, igX - 12, iconCenterY - 12, 24, 24, 6.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(igX, iconCenterY, 5.8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(igX + 6.2, iconCenterY - 6.2, 1.8, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();

  // Middle: Telugu/English tagline & URL
  const middleCenterX = width / 2;
  const maxMiddleWidth = rightSectionX - (sideMargin + footerLogoW) - 32;
  const footerMainText = isEnglishMode ? 'For True News' : 'నిజమైన వార్తలు కోసం';
  const footerMainFont = isEnglishMode ? '"Roboto", sans-serif' : '"Noto Sans Telugu", "Mandali", sans-serif';

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  let footerFontSize = isEnglishMode ? 36 : 34;
  ctx.font = `700 ${footerFontSize}px ${footerMainFont}`;
  while (ctx.measureText(footerMainText).width > maxMiddleWidth && footerFontSize > 18) {
    footerFontSize -= 1;
    ctx.font = `700 ${footerFontSize}px ${footerMainFont}`;
  }
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(footerMainText, middleCenterX, footerCenterY - 20);

  ctx.font = '500 23px "Roboto", "Noto Sans Telugu", sans-serif';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.fillText('BTV News · btvmedia.info', middleCenterX, footerCenterY + 18);
  ctx.restore();
}

function drawFallbackImage(
  ctx: CanvasRenderingContext2D,
  theme: CardTheme,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, theme.fallbackGradient[0]);
  grad.addColorStop(1, theme.fallbackGradient[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  ctx.strokeStyle = theme.imageBorder;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 26);
  ctx.stroke();
}

function drawSocialCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  fillStyle: string | CanvasGradient
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = fillStyle;
  ctx.fill();
  ctx.restore();
}

export function downloadCanvas(
  canvas: HTMLCanvasElement,
  filename: string,
  format: 'png' | 'jpeg' = 'png'
) {
  const mimeType = format === 'jpeg' ? 'image/jpeg' : 'image/png';
  const dataUrl = canvas.toDataURL(mimeType, 0.95);
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  link.click();
}
