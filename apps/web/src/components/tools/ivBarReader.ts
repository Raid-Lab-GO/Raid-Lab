// Deterministic client-side pixel sampler for Pokémon GO appraisal IV bars (0-15).
// Runs 100% locally in the browser Canvas API: screenshots never leave the device.

export interface IvVisionReading {
  atkIV: number;
  defIV: number;
  staIV: number;
  confidence: 'high' | 'medium' | 'low';
}

function isFilledBarPixel(r: number, g: number, b: number): boolean {
  // Standard filled orange bar (~#EE9218 / #F0931E) or 15/15 pink-red bar (~#E27A74 / #DF6962).
  const isOrange = r > 200 && g > 105 && g < 185 && b < 80;
  const isPinkMax = r > 195 && g > 85 && g < 155 && b > 85 && b < 155 && r - g > 55;
  return isOrange || isPinkMax;
}

function isEmptyBarPixel(r: number, g: number, b: number): boolean {
  // Unfilled light-gray bar track (~#E3E3E3 / #D8D8D8) inside the white appraisal card.
  return r > 195 && r < 235 && Math.abs(r - g) < 12 && Math.abs(r - b) < 12;
}

/**
 * Scans an RGBA image buffer of a Pokémon GO appraisal screenshot and estimates
 * the three IV bars (Attack, Defense, HP) from 0 to 15.
 */
export function readIvBarsFromImageData(
  data: Uint8ClampedArray,
  width: number,
  height: number
): IvVisionReading | null {
  if (width < 120 || height < 200) return null;

  // Appraisal card lives in the lower half (roughly 58%..92% Y) and left-center (8%..58% X).
  const yStart = Math.floor(height * 0.56);
  const yEnd = Math.floor(height * 0.93);
  const xStart = Math.floor(width * 0.08);
  const xEnd = Math.floor(width * 0.6);

  const rowScores: { y: number; left: number; right: number; filled: number; total: number }[] = [];

  for (let y = yStart; y < yEnd; y++) {
    let left = -1;
    let right = -1;
    let filled = 0;
    let total = 0;
    for (let x = xStart; x < xEnd; x++) {
      const idx = (y * width + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const isFilled = isFilledBarPixel(r, g, b);
      const isEmpty = !isFilled && isEmptyBarPixel(r, g, b);
      if (isFilled || isEmpty) {
        if (left === -1) left = x;
        right = x;
        total++;
        if (isFilled) filled++;
      }
    }
    const minBarWidth = Math.floor(width * 0.18);
    if (total >= minBarWidth && right - left >= minBarWidth) {
      rowScores.push({ y, left, right, filled, total });
    }
  }

  // Group contiguous horizontal bar bands (expecting 3 bars: Attack, Defense, HP).
  const bands: (typeof rowScores)[] = [];
  for (const row of rowScores) {
    const lastBand = bands[bands.length - 1];
    if (lastBand && row.y - lastBand[lastBand.length - 1].y <= 4) {
      lastBand.push(row);
    } else {
      bands.push([row]);
    }
  }

  const validBands = bands.filter((b) => b.length >= 3).slice(0, 3);
  if (validBands.length < 3) return null;

  const ratios = validBands.map((band) => {
    const mid = band[Math.floor(band.length / 2)];
    const span = Math.max(1, mid.right - mid.left + 1);
    return Math.min(1, mid.filled / span);
  });

  const toIv = (ratio: number) => Math.max(0, Math.min(15, Math.round(ratio * 15)));
  const [atkIV, defIV, staIV] = ratios.map(toIv);
  const avgHeight = validBands.reduce((acc, b) => acc + b.length, 0) / 3;
  const confidence: IvVisionReading['confidence'] = avgHeight >= 8 ? 'high' : avgHeight >= 5 ? 'medium' : 'low';

  return { atkIV, defIV, staIV, confidence };
}

export const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
const MAX_CANVAS_DIMENSION = 2048;

/** Loads a local image File into an offscreen Canvas (downscaling huge images safely) and runs the IV bar sampler. */
export async function scanAppraisalScreenshot(file: File): Promise<IvVisionReading | null> {
  if (file.size > MAX_IMAGE_BYTES) {
    throw new RangeError('Image exceeds maximum allowed size');
  }
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, MAX_CANVAS_DIMENSION / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(bitmap, 0, 0, width, height);
    const img = ctx.getImageData(0, 0, width, height);
    return readIvBarsFromImageData(img.data, img.width, img.height);
  } finally {
    bitmap.close();
  }
}
