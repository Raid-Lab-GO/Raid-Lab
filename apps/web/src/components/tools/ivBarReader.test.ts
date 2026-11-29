import { describe, expect, it } from 'vitest';
import { readIvBarsFromImageData } from './ivBarReader';

function makeSyntheticAppraisal(ivs: [number, number, number]): {
  data: Uint8ClampedArray;
  width: number;
  height: number;
} {
  const width = 400;
  const height = 800;
  const data = new Uint8ClampedArray(width * height * 4);
  // White background.
  data.fill(255);

  const barLeft = 60;
  const barWidth = 150;
  const barYs = [520, 580, 640];
  const barHeight = 10;

  barYs.forEach((y0, idx) => {
    const iv = ivs[idx];
    const fillEnd = barLeft + Math.round((iv / 15) * barWidth);
    for (let y = y0; y < y0 + barHeight; y++) {
      for (let x = barLeft; x < barLeft + barWidth; x++) {
        const offset = (y * width + x) * 4;
        if (x < fillEnd) {
          // Orange filled pixel (or pink-red when 15).
          data[offset] = iv === 15 ? 226 : 238;
          data[offset + 1] = iv === 15 ? 120 : 146;
          data[offset + 2] = iv === 15 ? 116 : 24;
        } else {
          // Empty light-gray track pixel.
          data[offset] = 220;
          data[offset + 1] = 220;
          data[offset + 2] = 220;
        }
        data[offset + 3] = 255;
      }
    }
  });

  return { data, width, height };
}

describe('readIvBarsFromImageData', () => {
  it('reads 15/14/12 appraisal bars accurately from RGBA pixels', () => {
    const img = makeSyntheticAppraisal([15, 14, 12]);
    const reading = readIvBarsFromImageData(img.data, img.width, img.height);
    expect(reading).toEqual({ atkIV: 15, defIV: 14, staIV: 12, confidence: 'high' });
  });

  it('reads 0/15/15 low-attack PvP spreads accurately', () => {
    const img = makeSyntheticAppraisal([0, 15, 15]);
    const reading = readIvBarsFromImageData(img.data, img.width, img.height);
    expect(reading).toEqual({ atkIV: 0, defIV: 15, staIV: 15, confidence: 'high' });
  });

  it('returns null when image is too small or has no appraisal bars', () => {
    expect(readIvBarsFromImageData(new Uint8ClampedArray(100), 50, 50)).toBeNull();
    const blank = new Uint8ClampedArray(400 * 800 * 4).fill(255);
    expect(readIvBarsFromImageData(blank, 400, 800)).toBeNull();
  });
});
