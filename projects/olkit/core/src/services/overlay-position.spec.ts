import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { trackOverlayPosition } from './overlay-position';

/**
 * `trackOverlayPosition` với tuỳ chọn `topEdgeEl`.
 *
 * Ô neo là ô có viền (BUG-039) nên panel đổ xuống sát đáy ô; nhưng khi lật lên
 * thì phải nằm TRÊN nhãn của ô, không đè lên nhãn. `topEdgeEl` chỉ đổi mép trên
 * của ô neo — đổ xuống phải giữ nguyên.
 *
 * jsdom không dựng bố cục: spec giả `getBoundingClientRect` cho ô và nhãn,
 * giả `offsetWidth/offsetHeight` cho panel (Floating UI đo panel qua đó), và
 * cho khung nhìn 1280×800 — để 0×0 thì `flip`/`shift` đẩy panel lung tung.
 *
 * Số dùng chung: viewport 1280×800, `padding` 12, `offset` 6, panel 400×200.
 */
function stubRect(el: Element, x: number, y: number, width: number, height: number): void {
  vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({
    x,
    y,
    width,
    height,
    top: y,
    left: x,
    right: x + width,
    bottom: y + height,
    toJSON: () => ({}),
  } as DOMRect);
}

/** `computePosition` bất đồng bộ — chờ nó ghi toạ độ vào panel. */
const settle = () => new Promise((r) => setTimeout(r));

describe('trackOverlayPosition — tuỳ chọn topEdgeEl', () => {
  let anchor: HTMLElement;
  let label: HTMLElement;
  let panel: HTMLElement;
  let stop: (() => void) | undefined;

  beforeEach(() => {
    vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(1280);
    vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(800);
    label = document.createElement('label');
    anchor = document.createElement('div');
    panel = document.createElement('div');
    Object.defineProperty(panel, 'offsetWidth', { configurable: true, value: 400 });
    Object.defineProperty(panel, 'offsetHeight', { configurable: true, value: 200 });
    document.body.append(label, anchor, panel);
  });

  afterEach(() => {
    stop?.();
    stop = undefined;
    vi.restoreAllMocks();
    label.remove();
    anchor.remove();
    panel.remove();
  });

  const maxHeight = () => panel.style.getPropertyValue('--ol-overlay-max-height');

  describe('không truyền topEdgeEl: giữ nguyên hành vi cũ', () => {
    it('đủ chỗ dưới: panel = đáy ô + offset', async () => {
      stubRect(label, 100, 100, 400, 20);
      stubRect(anchor, 100, 124, 400, 40);

      stop = trackOverlayPosition(anchor, panel, { matchWidth: true });
      await settle();

      expect(panel.style.top).toBe('170px');
      expect(panel.style.left).toBe('100px');
      expect(panel.style.width).toBe('400px');
      expect(panel.dataset['placement']).toBe('bottom-start');
      expect(maxHeight()).toBe('618px');
    });

    it('hết chỗ dưới: lật lên sát mép trên Ô (đè nhãn)', async () => {
      stubRect(label, 100, 616, 400, 20);
      stubRect(anchor, 100, 640, 400, 40);

      stop = trackOverlayPosition(anchor, panel);
      await settle();

      expect(panel.dataset['placement']).toBe('top-start');
      // 640 − 6 − 200
      expect(panel.style.top).toBe('434px');
    });
  });

  describe('có topEdgeEl', () => {
    it('đủ chỗ dưới: y hệt không truyền — đáy ô + offset, trái/rộng theo ô', async () => {
      stubRect(label, 100, 100, 400, 20);
      stubRect(anchor, 100, 124, 400, 40);

      stop = trackOverlayPosition(anchor, panel, { matchWidth: true, topEdgeEl: label });
      await settle();

      expect(panel.dataset['placement']).toBe('bottom-start');
      expect(panel.style.top).toBe('170px');
      expect(panel.style.left).toBe('100px');
      expect(panel.style.width).toBe('400px');
      // Chỗ trống dưới đo từ đáy Ô: 800 − 12 − 164 − 6.
      expect(maxHeight()).toBe('618px');
    });

    it('hết chỗ dưới: lật lên, đáy panel = mép trên nhãn − offset', async () => {
      // Nhãn rộng hơn ô để chắc trái/rộng lấy từ ô, không từ nhãn.
      stubRect(label, 80, 616, 600, 20);
      stubRect(anchor, 100, 640, 400, 40);

      stop = trackOverlayPosition(anchor, panel, { matchWidth: true, topEdgeEl: label });
      await settle();

      expect(panel.dataset['placement']).toBe('top-start');
      // 616 − 6 − 200 → đáy panel 610 = 616 − 6.
      expect(panel.style.top).toBe('410px');
      expect(panel.style.left).toBe('100px');
      expect(panel.style.width).toBe('400px');
      // Chỗ trống trên đo từ mép trên NHÃN: 616 − 6 − 12.
      expect(maxHeight()).toBe('598px');
    });

    it('nhãn bên trái thấp hơn mép trên ô: mép trên lấy của ô, không đè ô', async () => {
      // Nhãn trái căn giữa dọc theo ô 40px.
      stubRect(label, 0, 650, 88, 20);
      stubRect(anchor, 100, 640, 400, 40);

      stop = trackOverlayPosition(anchor, panel, { topEdgeEl: label });
      await settle();

      expect(panel.dataset['placement']).toBe('top-start');
      expect(panel.style.top).toBe('434px');
    });

    it('cuộn trang: autoUpdate vẫn theo ô neo và đo lại mép trên nhãn', async () => {
      stubRect(label, 100, 100, 400, 20);
      stubRect(anchor, 100, 124, 400, 40);
      stop = trackOverlayPosition(anchor, panel, { topEdgeEl: label });
      await settle();
      expect(panel.style.top).toBe('170px');

      stubRect(label, 100, 616, 400, 20);
      stubRect(anchor, 100, 640, 400, 40);
      window.dispatchEvent(new Event('scroll'));
      await settle();

      expect(panel.dataset['placement']).toBe('top-start');
      expect(panel.style.top).toBe('410px');
    });
  });
});
