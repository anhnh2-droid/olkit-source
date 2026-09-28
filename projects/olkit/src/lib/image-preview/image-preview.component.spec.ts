import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { OlImagePreview, OlPreviewImage } from './image-preview.component';

const IMAGES: OlPreviewImage[] = [
  { src: '/a.png', alt: 'Ảnh A' },
  { src: '/b.png', alt: 'Ảnh B' },
  { src: '/c.png', alt: 'Ảnh C' },
];

@Component({
  standalone: true,
  imports: [OlImagePreview],
  template: `<ol-image-preview
    [images]="images()"
    [(open)]="open"
    [(index)]="index"
    (closed)="closedCount = closedCount + 1"
  />`,
})
class Host {
  images = signal<OlPreviewImage[]>(IMAGES);
  open = signal(false);
  index = signal(1);
  closedCount = 0;
}

describe('OlImagePreview', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
  });

  const mount = async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const stable = () => fixture.whenStable();
    const dialog = () => el.querySelector<HTMLElement>('[role=dialog]');
    const src = () => dialog()?.querySelector('img')?.getAttribute('src');
    const btn = (label: string) =>
      el.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!;
    const key = async (k: string) => {
      dialog()!.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
      await stable();
    };
    return { host: fixture.componentInstance, el, stable, dialog, src, btn, key };
  };

  it('đối chứng: đóng thì không dựng gì; mở thì hiện ảnh theo index', async () => {
    const t = await mount();
    expect(t.dialog()).toBeNull();
    t.host.open.set(true);
    await t.stable();
    expect(t.src()).toBe('/b.png');
    expect(t.el.textContent).toContain('2 / 3');
    expect(t.el.textContent).toContain('Ảnh B');
  });

  it('nút ‹ › chuyển ảnh, vòng quanh hai đầu', async () => {
    const t = await mount();
    t.host.open.set(true);
    await t.stable();
    t.btn('Ảnh sau').click();
    await t.stable();
    expect(t.src()).toBe('/c.png');
    t.btn('Ảnh sau').click();
    await t.stable();
    expect(t.src()).toBe('/a.png');
    t.btn('Ảnh trước').click();
    await t.stable();
    expect(t.host.index()).toBe(2);
  });

  it('phím ← → chuyển ảnh', async () => {
    const t = await mount();
    t.host.open.set(true);
    await t.stable();
    await t.key('ArrowLeft');
    expect(t.src()).toBe('/a.png');
    await t.key('ArrowRight');
    expect(t.src()).toBe('/b.png');
  });

  it('một ảnh: không có nút ‹ › và không có số thứ tự', async () => {
    const t = await mount();
    t.host.images.set([IMAGES[0]]);
    t.host.index.set(0);
    t.host.open.set(true);
    await t.stable();
    expect(t.src()).toBe('/a.png');
    expect(t.el.querySelector('button[aria-label="Ảnh sau"]')).toBeNull();
    expect(t.el.textContent).not.toContain('1 / 1');
  });

  it('nút ✕ đóng và phát (closed)', async () => {
    const t = await mount();
    t.host.open.set(true);
    await t.stable();
    t.btn('Đóng xem ảnh').click();
    await t.stable();
    expect(t.host.open()).toBe(false);
    expect(t.dialog()).toBeNull();
    expect(t.host.closedCount).toBe(1);
  });

  it('Escape đóng', async () => {
    const t = await mount();
    t.host.open.set(true);
    await t.stable();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await t.stable();
    expect(t.host.open()).toBe(false);
  });

  it('bấm nền tối quanh ảnh thì đóng; bấm vào ảnh thì không', async () => {
    const t = await mount();
    t.host.open.set(true);
    await t.stable();
    t.dialog()!.querySelector('img')!.click();
    await t.stable();
    expect(t.host.open()).toBe(true);
    t.dialog()!.querySelector('img')!.parentElement!.click();
    await t.stable();
    expect(t.host.open()).toBe(false);
  });

  /** Xoá ảnh cuối trong lúc đang xem ảnh cuối — không được trỏ ra ngoài mảng. */
  it('danh sách ngắn lại thì kẹp chỉ số, vẫn hiện ảnh', async () => {
    const t = await mount();
    t.host.index.set(2);
    t.host.open.set(true);
    await t.stable();
    t.host.images.set(IMAGES.slice(0, 2));
    await t.stable();
    expect(t.src()).toBe('/b.png');
  });

  const thumbs = (el: HTMLElement) => [
    ...el.querySelectorAll<HTMLButtonElement>('[aria-label="Danh sách ảnh"] button'),
  ];

  it('nhiều ảnh: dải ảnh nhỏ đủ mọi ảnh, ảnh đang xem đánh dấu aria-current + viền', async () => {
    const t = await mount();
    t.host.open.set(true);
    await t.stable();
    const list = thumbs(t.el);
    expect(list.map((b) => b.querySelector('img')!.getAttribute('src'))).toEqual(
      IMAGES.map((i) => i.src),
    );
    expect(list.map((b) => b.getAttribute('aria-current'))).toEqual([null, 'true', null]);
    expect(list[1].classList).toContain('ring-2');
    expect(list[0].classList).not.toContain('ring-2');
  });

  it('bấm ảnh nhỏ nhảy tới đúng ảnh đó; lướt → thì dấu chọn đi theo', async () => {
    const t = await mount();
    t.host.open.set(true);
    await t.stable();
    thumbs(t.el)[2].click();
    await t.stable();
    expect(t.src()).toBe('/c.png');
    expect(t.el.textContent).toContain('3 / 3');
    await t.key('ArrowRight');
    expect(thumbs(t.el)[0].getAttribute('aria-current')).toBe('true');
  });

  it('một ảnh: không có dải ảnh nhỏ', async () => {
    const t = await mount();
    t.host.images.set([IMAGES[0]]);
    t.host.index.set(0);
    t.host.open.set(true);
    await t.stable();
    expect(thumbs(t.el)).toHaveLength(0);
  });

  // ── Phóng / thu ─────────────────────────────────────────────────────
  // Toán điểm-cố-định đã test từng px ở image-zoom.spec.ts. Ở đây kiểm việc
  // NỐI: bấm/nút/phím có đổi mức phóng, về gốc khi cần. jsdom không có layout
  // (kích thước 0) nên offset luôn bị kẹp về 0 — chỉ so `scale(...)`.
  const openAt = async (index = 1) => {
    const t = await mount();
    t.host.index.set(index);
    t.host.open.set(true);
    await t.stable();
    const main = () => t.dialog()!.querySelector<HTMLImageElement>('img')!;
    const scale = () => /scale\(([\d.]+)\)/.exec(main().style.transform)?.[1];
    return { ...t, main, scale };
  };

  it('đối chứng: mở ra ở cỡ gốc 100%', async () => {
    const t = await openAt();
    expect(t.scale()).toBe('1');
    expect(t.el.textContent).toContain('100%');
    expect(t.main().classList).toContain('cursor-zoom-in');
  });

  it('bấm ảnh phóng 2×, bấm lần nữa về cỡ gốc; bấm ảnh KHÔNG đóng trình xem', async () => {
    const t = await openAt();
    t.main().click();
    await t.stable();
    expect(t.scale()).toBe('2');
    expect(t.el.textContent).toContain('200%');
    expect(t.main().classList).toContain('cursor-grab');
    t.main().click();
    await t.stable();
    expect(t.scale()).toBe('1');
    expect(t.host.open()).toBe(true);
  });

  it('nút + / − đổi mức phóng, kẹp trong 100%–400% và khoá nút ở hai đầu', async () => {
    const t = await openAt();
    expect(t.btn('Thu nhỏ').disabled).toBe(true);
    t.btn('Phóng to').click();
    await t.stable();
    expect(t.scale()).toBe('1.5');
    for (let i = 0; i < 5; i++) t.btn('Phóng to').click();
    await t.stable();
    expect(t.scale()).toBe('4');
    expect(t.btn('Phóng to').disabled).toBe(true);
    t.btn('Về cỡ gốc').click();
    await t.stable();
    expect(t.scale()).toBe('1');
  });

  it('phím + − 0', async () => {
    const t = await openAt();
    await t.key('+');
    expect(t.scale()).toBe('1.5');
    await t.key('=');
    expect(t.scale()).toBe('2.25');
    await t.key('-');
    expect(t.scale()).toBe('1.5');
    await t.key('0');
    expect(t.scale()).toBe('1');
  });

  it('cuộn chuột lên phóng to, cuộn xuống thu nhỏ', async () => {
    const t = await openAt();
    t.main().dispatchEvent(
      new WheelEvent('wheel', { deltaY: -200, bubbles: true, cancelable: true }),
    );
    await t.stable();
    expect(Number(t.scale())).toBeGreaterThan(1);
    t.main().dispatchEvent(
      new WheelEvent('wheel', { deltaY: 2000, bubbles: true, cancelable: true }),
    );
    await t.stable();
    expect(t.scale()).toBe('1');
  });

  it('chuyển sang ảnh khác thì về cỡ gốc', async () => {
    const t = await openAt();
    t.main().click();
    await t.stable();
    expect(t.scale()).toBe('2');
    t.btn('Ảnh sau').click();
    await t.stable();
    expect(t.src()).toBe('/c.png');
    expect(t.scale()).toBe('1');
  });

  it('bàn phím: ảnh nhận Tab, Enter phóng 2× rồi về, Space cũng vậy', async () => {
    const t = await openAt();
    expect(t.main().tabIndex).toBe(0);
    t.main().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await t.stable();
    expect(t.scale()).toBe('2');
    t.main().dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    await t.stable();
    expect(t.scale()).toBe('1');
  });
});
