export interface ScrapbookVariant {
  id: string;
  /** Normalized polygon vertices (0..1) simulating hand-cut magazine paper */
  outerPoints: ReadonlyArray<readonly [number, number]>;
  /** Subtle inner photo clip vertices (0..1) for slightly organic photo edges */
  innerPoints: ReadonlyArray<readonly [number, number]>;
  /** Organic tilt angle in degrees (-2.5° to +2.5°) */
  tiltDeg: number;
}

/** Warm cream cardstock paper used on cut-out scrapbook frames */
export const SCRAPBOOK_PAPER_BG = '#FAF7F4';

/**
 * Five deterministic hand-cut scissor paper contour variations.
 * Each polygon has gentle asymmetric edge variations and tiny scissor offsets
 * without ever clipping meaningful parts of the photo inside.
 */
export const SCRAPBOOK_VARIANTS: readonly ScrapbookVariant[] = [
  {
    id: 'cut_a',
    tiltDeg: -2.1,
    outerPoints: [
      [0.012, 0.022],
      [0.19, 0.008],
      [0.37, 0.018],
      [0.54, 0.005],
      [0.73, 0.016],
      [0.91, 0.006],
      [0.988, 0.019],
      [0.996, 0.21],
      [0.986, 0.42],
      [0.995, 0.63],
      [0.984, 0.84],
      [0.992, 0.982],
      [0.82, 0.994],
      [0.64, 0.982],
      [0.45, 0.995],
      [0.26, 0.981],
      [0.09, 0.993],
      [0.008, 0.979],
      [0.017, 0.78],
      [0.006, 0.56],
      [0.016, 0.34],
      [0.005, 0.16],
    ],
    innerPoints: [
      [0.006, 0.01],
      [0.34, 0.004],
      [0.68, 0.011],
      [0.994, 0.006],
      [0.997, 0.45],
      [0.991, 0.992],
      [0.62, 0.996],
      [0.29, 0.989],
      [0.007, 0.994],
      [0.003, 0.52],
    ],
  },
  {
    id: 'cut_b',
    tiltDeg: 1.8,
    outerPoints: [
      [0.006, 0.014],
      [0.16, 0.021],
      [0.34, 0.006],
      [0.52, 0.017],
      [0.69, 0.005],
      [0.87, 0.019],
      [0.991, 0.008],
      [0.984, 0.24],
      [0.995, 0.47],
      [0.986, 0.71],
      [0.994, 0.976],
      [0.86, 0.988],
      [0.69, 0.996],
      [0.49, 0.983],
      [0.31, 0.995],
      [0.14, 0.984],
      [0.014, 0.993],
      [0.005, 0.81],
      [0.016, 0.6],
      [0.007, 0.38],
      [0.015, 0.18],
    ],
    innerPoints: [
      [0.004, 0.008],
      [0.48, 0.012],
      [0.992, 0.004],
      [0.996, 0.58],
      [0.99, 0.993],
      [0.51, 0.988],
      [0.006, 0.995],
      [0.009, 0.44],
    ],
  },
  {
    id: 'cut_c',
    tiltDeg: -1.1,
    outerPoints: [
      [0.018, 0.009],
      [0.22, 0.019],
      [0.41, 0.005],
      [0.61, 0.014],
      [0.78, 0.007],
      [0.982, 0.023],
      [0.995, 0.19],
      [0.985, 0.39],
      [0.994, 0.58],
      [0.982, 0.79],
      [0.991, 0.988],
      [0.79, 0.981],
      [0.59, 0.994],
      [0.39, 0.982],
      [0.2, 0.993],
      [0.012, 0.982],
      [0.006, 0.76],
      [0.015, 0.54],
      [0.005, 0.31],
      [0.014, 0.14],
    ],
    innerPoints: [
      [0.008, 0.006],
      [0.28, 0.012],
      [0.72, 0.005],
      [0.993, 0.011],
      [0.996, 0.5],
      [0.989, 0.991],
      [0.46, 0.996],
      [0.005, 0.99],
      [0.009, 0.36],
    ],
  },
  {
    id: 'cut_d',
    tiltDeg: 2.3,
    outerPoints: [
      [0.01, 0.017],
      [0.14, 0.005],
      [0.31, 0.016],
      [0.48, 0.008],
      [0.66, 0.02],
      [0.84, 0.006],
      [0.993, 0.014],
      [0.986, 0.22],
      [0.996, 0.44],
      [0.983, 0.67],
      [0.993, 0.89],
      [0.984, 0.992],
      [0.83, 0.981],
      [0.63, 0.995],
      [0.42, 0.985],
      [0.23, 0.996],
      [0.018, 0.984],
      [0.008, 0.84],
      [0.016, 0.64],
      [0.006, 0.41],
      [0.015, 0.21],
    ],
    innerPoints: [
      [0.005, 0.011],
      [0.56, 0.005],
      [0.995, 0.009],
      [0.992, 0.49],
      [0.996, 0.993],
      [0.38, 0.989],
      [0.008, 0.995],
      [0.004, 0.56],
    ],
  },
  {
    id: 'cut_e',
    tiltDeg: -2.4,
    outerPoints: [
      [0.007, 0.024],
      [0.18, 0.009],
      [0.38, 0.017],
      [0.57, 0.004],
      [0.75, 0.019],
      [0.92, 0.007],
      [0.992, 0.022],
      [0.985, 0.27],
      [0.996, 0.51],
      [0.984, 0.75],
      [0.993, 0.984],
      [0.85, 0.994],
      [0.66, 0.98],
      [0.47, 0.993],
      [0.28, 0.983],
      [0.11, 0.995],
      [0.009, 0.981],
      [0.018, 0.73],
      [0.007, 0.49],
      [0.016, 0.26],
    ],
    innerPoints: [
      [0.004, 0.011],
      [0.39, 0.005],
      [0.79, 0.011],
      [0.995, 0.006],
      [0.992, 0.62],
      [0.996, 0.992],
      [0.55, 0.996],
      [0.18, 0.989],
      [0.005, 0.994],
      [0.009, 0.43],
    ],
  },
];

/** Deterministic hash so every item keeps its exact scissor-cut silhouette everywhere */
export function getScrapbookVariantIndex(seed: string): number {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash) % SCRAPBOOK_VARIANTS.length;
}

export function getScrapbookVariant(seed: string): ScrapbookVariant {
  return SCRAPBOOK_VARIANTS[getScrapbookVariantIndex(seed)];
}

export function toCssClipPath(points: ReadonlyArray<readonly [number, number]>): string {
  const coords = points.map(
    ([px, py]) => `${(px * 100).toFixed(2)}% ${(py * 100).toFixed(2)}%`,
  );
  return `polygon(${coords.join(', ')})`;
}

/**
 * Traces the exact same scissor-cut paper contour onto an HTML5 Canvas context
 * so exported and shared PNGs preserve the scrapbook aesthetic.
 */
export function traceScrapbookPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  variantIndex: number,
  useInner = false,
): void {
  const variant = SCRAPBOOK_VARIANTS[((variantIndex % SCRAPBOOK_VARIANTS.length) + SCRAPBOOK_VARIANTS.length) % SCRAPBOOK_VARIANTS.length];
  const points = useInner ? variant.innerPoints : variant.outerPoints;
  if (points.length === 0) return;

  ctx.beginPath();
  ctx.moveTo(x + points[0][0] * w, y + points[0][1] * h);
  for (let i = 1; i < points.length; i += 1) {
    ctx.lineTo(x + points[i][0] * w, y + points[i][1] * h);
  }
  ctx.closePath();
}

/** Subtle organic layered drop-shadow filter (won't be clipped by clip-path) */
export const SCRAPBOOK_DROP_SHADOW =
  'drop-shadow(0 5px 10px rgba(56, 51, 49, 0.14)) drop-shadow(0 1px 2px rgba(56, 51, 49, 0.10))';

export const SCRAPBOOK_DROP_SHADOW_SELECTED =
  'drop-shadow(0 12px 22px rgba(56, 51, 49, 0.22)) drop-shadow(0 0 0 rgba(185, 130, 131, 0.5)) drop-shadow(0 0 3px #B98283)';
