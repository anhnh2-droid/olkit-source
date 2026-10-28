import { describe, expect, it } from 'vitest';
import { IDENTITY, MAX_ZOOM, clampOffset, panBy, zoomAt } from './image-zoom';

const W = 400;
const H = 300;

describe('image-zoom', () => {
  it('đối chứng: phóng quanh TÂM thì không dịch', () => {
    expect(zoomAt(IDENTITY, 2, 0, 0, W, H)).toEqual({ scale: 2, x: 0, y: 0 });
  });

  /** Điểm bấm phải đứng yên dưới ngón tay: q = t + s·p trước và sau như nhau. */
  it('phóng quanh điểm bấm: điểm đó giữ nguyên vị trí trên màn', () => {
    const q = { x: 100, y: -60 };
    const z = zoomAt(IDENTITY, 2, q.x, q.y, W, H);
    const p = { x: q.x, y: q.y }; // ở scale 1, t = 0 nên p = q
    expect(z.x + z.scale * p.x).toBe(q.x);
    expect(z.y + z.scale * p.y).toBe(q.y);
    expect(z).toEqual({ scale: 2, x: -100, y: 60 });
  });

  it('phóng tiếp khi đã phóng và đã kéo: điểm dưới con trỏ vẫn đứng yên', () => {
    const start = { scale: 2, x: -50, y: 20 };
    const q = { x: 30, y: 10 };
    const p = { x: (q.x - start.x) / start.scale, y: (q.y - start.y) / start.scale };
    const z = zoomAt(start, 3, q.x, q.y, W, H);
    expect(z.x + z.scale * p.x).toBeCloseTo(q.x);
    expect(z.y + z.scale * p.y).toBeCloseTo(q.y);
  });

  it('kẹp mức phóng trong [1, 4]', () => {
    expect(zoomAt(IDENTITY, 10, 0, 0, W, H).scale).toBe(MAX_ZOOM);
    expect(zoomAt({ scale: 2, x: 0, y: 0 }, 0.2, 0, 0, W, H).scale).toBe(1);
  });

  it('về scale 1 thì offset về 0 — không còn lệch', () => {
    expect(zoomAt({ scale: 2, x: -150, y: 90 }, 1, 50, 50, W, H)).toEqual(IDENTITY);
  });

  it('kéo bị chặn ở mép: scale 2 thì tối đa ±W/2, ±H/2', () => {
    const z = panBy({ scale: 2, x: 0, y: 0 }, 9999, -9999, W, H);
    expect(z).toEqual({ scale: 2, x: 200, y: -150 });
  });

  it('scale 1 không kéo được', () => {
    expect(panBy(IDENTITY, 40, 40, W, H)).toEqual(IDENTITY);
    expect(clampOffset({ scale: 1, x: 5, y: -5 }, W, H)).toEqual(IDENTITY);
  });
});
