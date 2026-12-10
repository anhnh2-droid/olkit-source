import { Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { clearOverlayContainer, queryOverlay } from '../../core/src/testing/overlay-query';
import { OlCascadeSelect, type CascadeOption, type CascadeSide } from './cascade-select.component';

/**
 * Đa chọn, chip xuống nhiều dòng làm khung cao lên: panel phải nằm ngay dưới
 * ĐÁY KHUNG, không lọt vào trong khung — cùng nhóm lỗi BUG-039 của `ol-select`.
 *
 * Cascade không mắc lỗi đó vì neo vào TRIGGER từng bên chứ không vào host, và
 * khung `items-stretch` kéo cả hai trigger cao bằng khung. Đo trên Chrome (khung
 * 230px, 3 chip xuống 2 dòng): khung cao 53px, cả hai trigger cao 51px (trừ
 * viền 1px trên + dưới), panel cha và con đều ở đáy khung + 3px (offset 4 tính
 * từ đáy trigger, nằm trong viền 1px). Host bị hàng flex kéo cao 160px: panel
 * vẫn đáy khung + 3px.
 *
 * jsdom không dựng bố cục, nên spec GÁN toạ độ bằng cách giả
 * `getBoundingClientRect` — đúng những số đo ở trên — rồi đọc toạ độ Floating
 * UI ghi vào panel. Thêm một ca khoá class: trigger mà mất `stretch` (vd. khung
 * đổi sang `items-center`) thì panel lại lọt vào trong khung.
 */
const GRADES: CascadeOption[] = [{ label: 'Khối 12', value: 12 }];
const CLASSES: CascadeOption[] = [
  { label: '12A1', value: 121, grade: 12 },
  { label: '12A2', value: 122, grade: 12 },
  { label: '12D1', value: 123, grade: 12 },
];

@Component({
  standalone: true,
  imports: [OlCascadeSelect],
  template: `
    <div style="display: flex; height: 200px">
      <ol-cascade-select
        label="Giao đề cho các lớp"
        parentKey="grade"
        [multiple]="true"
        [parentOptions]="grades"
        [options]="classes"
        [parentValue]="12"
        [value]="value()"
        [helperText]="helperText()"
      />
    </div>
  `,
})
class Host {
  readonly grades = GRADES;
  readonly classes = CLASSES;
  readonly value = signal<number[]>([121, 122, 123]);
  readonly helperText = signal('');
  readonly cascade = viewChild.required(OlCascadeSelect);
}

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

describe('OlCascadeSelect — panel dưới đáy khung khi chip xuống nhiều dòng', () => {
  let f: ComponentFixture<Host>;
  let host: HTMLElement;

  beforeEach(async () => {
    // jsdom: khung nhìn 0×0 → `flip`/`shift` đẩy panel lung tung. Cho nó cỡ thật.
    vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(1280);
    vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(800);
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    f = TestBed.createComponent(Host);
    document.body.appendChild(f.nativeElement);
    f.detectChanges();
    host = f.nativeElement.querySelector('ol-cascade-select');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    f.nativeElement.remove();
    clearOverlayContainer();
  });

  const frame = () => host.querySelector<HTMLElement>('[role=group]')!;
  const trigger = (side: CascadeSide) =>
    host.querySelectorAll<HTMLElement>('[role=combobox]')[side === 'parent' ? 0 : 1];
  const panel = () => queryOverlay<HTMLElement>(host, '.z-dropdown')!;

  /**
   * Toạ độ đo trên Chrome: khung 230×53 tại (320, 494), viền 1px; trigger cha
   * rộng 76px, vạch ngăn 1px, trigger con phần còn lại. Host cao `hostHeight`
   * (nhãn 22px phía trên khung).
   */
  function stubWrappedLayout(hostHeight = 75): void {
    stubRect(host, 320, 472, 230, hostHeight);
    stubRect(frame(), 320, 494, 230, 53);
    stubRect(trigger('parent'), 321, 495, 76, 51);
    stubRect(trigger('child'), 398, 495, 151, 51);
  }

  /** Mở rồi chờ `computePosition` (bất đồng bộ) ghi toạ độ vào panel. */
  async function openPanel(side: CascadeSide): Promise<HTMLElement> {
    f.componentInstance.cascade().open(side);
    f.detectChanges();
    await f.whenStable();
    await new Promise((r) => setTimeout(r));
    return panel();
  }

  it('khung để hai trigger giãn hết chiều cao — trigger không tự căn giữa', () => {
    expect(host.querySelectorAll('.h-6').length).toBe(3);
    expect(frame().classList).toContain('items-stretch');
    for (const side of ['parent', 'child'] as const) {
      const selfAlign = [...trigger(side).classList].filter((c) => c.startsWith('self-'));
      expect({ side, selfAlign }).toEqual({ side, selfAlign: [] });
    }
  });

  it('bên con: panel ngay dưới đáy khung, mép phải và bề rộng theo trigger con', async () => {
    stubWrappedLayout();

    const p = await openPanel('child');

    // Đáy trigger 546 + 4 = 550 = đáy khung 547 + 3 — không lọt vào trong khung.
    expect(p.style.top).toBe('550px');
    expect(p.style.left).toBe('398px');
    expect(p.style.width).toBe('151px');
  });

  it('bên cha: panel ngay dưới đáy khung, mép trái theo trigger cha, co theo nội dung', async () => {
    stubWrappedLayout();

    const p = await openPanel('parent');

    expect(p.style.top).toBe('550px');
    expect(p.style.left).toBe('321px');
    // Cha không ép rộng bằng trigger (`min-w-48`, co theo nội dung).
    expect(p.style.width).toBe('');
  });

  it('host bị hàng flex kéo cao và có helperText: panel vẫn dưới khung, không dưới đáy host', async () => {
    f.componentInstance.helperText.set('Chọn các lớp được giao đề');
    f.detectChanges();
    stubWrappedLayout(160);

    for (const side of ['parent', 'child'] as const) {
      const p = await openPanel(side);
      expect({ side, top: p.style.top }).toEqual({ side, top: '550px' });
      f.componentInstance.cascade().close();
      f.detectChanges();
    }
  });
});
