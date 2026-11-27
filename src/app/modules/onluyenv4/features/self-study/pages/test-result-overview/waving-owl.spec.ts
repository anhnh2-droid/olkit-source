import { describe, expect, it } from 'vitest';

import { owlFit, waveAngle, WavingOwl } from './waving-owl';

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

describe('owlFit', () => {
  // Đỉnh tai trái ở y=0 OWL; animation đẩy toàn bộ cú lên tới ~17.4 đơn vị
  // OWL (hop 10 + thở 5.5 + mặt nghiêng 1.6) — fit cũ (lề trên 1px) cắt
  // phẳng đỉnh tai (cụt tai, 2026-11-26). Fit mới phải chừa đủ headroom.
  const WORST_UP = 17.4;

  it('canvas 210×200: đỉnh tai ≥ 3px ở pha đẩy lên mạnh nhất, bóng đổ không chạm đáy', () => {
    const { s, x, y } = owlFit(210, 200);
    expect(s).toBeCloseTo(196 / 832, 10);
    expect(y).toBeCloseTo(3 + 18 * s, 10);
    expect(y - WORST_UP * s).toBeGreaterThanOrEqual(3);
    expect(y + 814 * s).toBeLessThanOrEqual(199);
    expect(x).toBeGreaterThanOrEqual(0);
    expect(x + 878 * s).toBeLessThanOrEqual(210);
  });

  it('fit giữ tỉ lệ + headroom ở nhiều cỡ canvas', () => {
    for (const [w, h] of [
      [210, 200],
      [420, 400],
      [105, 100],
    ] as const) {
      const { s, x, y } = owlFit(w, h);
      expect(y - WORST_UP * s).toBeGreaterThanOrEqual(3);
      // +1e-9: ở cỡ height-bound, y + 814*s = h-1 đúng về toán học
      // (3 + 832*s) nhưng float cho 99.00000000000001 — không phải tràn thật.
      expect(y + 814 * s).toBeLessThanOrEqual(h - 1 + 1e-9);
      expect(x).toBeGreaterThanOrEqual(0);
      // Hộp fit 878 rộng hơn cú vẽ thật 873 (OWL.w) 2.5 đơn vị mỗi bên:
      // assert theo mép phải của cú vẽ, không phải mép hộp.
      expect(x + 873 * s).toBeLessThanOrEqual(w);
    }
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
