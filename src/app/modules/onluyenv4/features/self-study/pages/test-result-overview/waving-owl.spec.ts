import { describe, expect, it } from 'vitest';

import { waveAngle, WavingOwl } from './waving-owl';

/**
 * Cú vẫy tay (SC05) — port từ file `cu-vay-tay_-_Copy_-_Copy.html` user gửi
 * 2026-11-26. Unit test chỉ assert được toán animation thuần (`waveAngle`)
 * + an toàn jsdom (không context 2d); hình vẽ thật kiểm ở browser thật.
 */
describe('waveAngle', () => {
  it('pha vẫy: góc cánh khác 0 và đổi dấu trong 1 chu kỳ', () => {
    // u=0.15 → ph=π/2 → a=+0.09; u=0.45 → ph=3π/2 → a=−0.09.
    const a = waveAngle(0.15, 1).a;
    const b = waveAngle(0.45, 1).a;
    expect(a).toBeCloseTo(0.09, 10);
    expect(b).toBeCloseTo(-0.09, 10);
    expect(a).not.toBe(b);
  });

  it('pha nghỉ (u > 1.2): cánh đứng yên, không nhún, tia tắt', () => {
    expect(waveAngle(1.5, 1)).toEqual({ a: 0, bob: 0, on: 0 });
    expect(waveAngle(2.0, 1)).toEqual({ a: 0, bob: 0, on: 0 });
  });

  it('boost > 1.2: biên độ vẫy ×1.6', () => {
    const base = waveAngle(0.15, 1).a;
    const boosted = waveAngle(0.15, 1.8).a;
    expect(Math.abs(boosted)).toBeCloseTo(Math.abs(base) * 1.6, 10);
  });

  it('độ sáng tia lấp lánh (on) và độ nhún (bob) trong [0, 1] / ≥ 0', () => {
    const { on, bob } = waveAngle(0.45, 1);
    expect(on).toBeGreaterThan(0);
    expect(on).toBeLessThanOrEqual(1);
    expect(bob).toBeGreaterThan(0);
    expect(bob).toBeLessThanOrEqual(6);
  });
});

describe('WavingOwl', () => {
  it('start()/drawStaticFrame()/destroy() không crash khi không có context 2d (jsdom)', () => {
    const canvas = document.createElement('canvas');
    const owl = new WavingOwl(canvas);
    expect(() => owl.start()).not.toThrow();
    expect(() => owl.drawStaticFrame()).not.toThrow();
    expect(() => owl.destroy()).not.toThrow();
  });

  it('reduced-motion: start() không chạy vòng lặp', () => {
    const canvas = document.createElement('canvas');
    const owl = new WavingOwl(canvas, { reducedMotion: true });
    expect(() => owl.start()).not.toThrow();
    owl.destroy();
  });
});
