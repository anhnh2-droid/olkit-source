import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlResizable } from './resizable.component';

/**
 * `ol-resizable` — hai khung chia nhau một vùng, kéo vạch để đổi tỉ lệ.
 *
 * ## Vì sao spec KHÔNG kiểm việc kéo chuột
 *
 * jsdom không tính bố cục: `getBoundingClientRect()` trả 0 cho mọi thứ, nên
 * phép quy đổi toạ độ chuột sang phần trăm luôn ra 0 hoặc NaN. Bắn
 * `PointerEvent` giả rồi khẳng định tỉ lệ đổi chỉ chứng minh được rằng mã chạy,
 * không chứng minh nó tính đúng.
 *
 * Nên spec khoá hai thứ tính thuần số và không cần bố cục: phím bấm và ràng
 * buộc min/max. Việc kéo nghiệm thu trên trình duyệt, số đo ghi trong commit.
 */
@Component({
  standalone: true,
  imports: [OlResizable],
  template: `
    <ol-resizable
      [(ratio)]="ratio"
      [direction]="direction()"
      [minRatio]="minRatio()"
      [maxRatio]="maxRatio()"
      [disabled]="disabled()"
      (resizeEnd)="lastEnd.set($event)"
    >
      <div first id="khung-1">Trái</div>
      <div second id="khung-2">Phải</div>
    </ol-resizable>
  `,
})
class HostComponent {
  readonly ratio = signal(50);
  readonly direction = signal<'horizontal' | 'vertical'>('horizontal');
  readonly minRatio = signal(15);
  readonly maxRatio = signal(85);
  readonly disabled = signal(false);
  readonly lastEnd = signal<number | null>(null);
}

describe('OlResizable', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;
  let el: HTMLElement;

  const render = (props: Record<string, unknown> = {}) => {
    for (const [k, v] of Object.entries(props)) {
      (host as unknown as Record<string, { set: (x: unknown) => void }>)[k].set(v);
    }
    fixture.detectChanges();
  };

  const handle = () => el.querySelector('[role="separator"]') as HTMLElement;
  const press = (key: string) => {
    handle().dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    fixture.detectChanges();
  };

  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [HostComponent] });
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  /** Đối chứng dương: khối này đỏ thì mọi khẳng định bên dưới vô nghĩa. */
  it('nhận hai khe first và second', () => {
    expect(el.querySelector('#khung-1')).toBeTruthy();
    expect(el.querySelector('#khung-2')).toBeTruthy();
  });

  /**
   * `aria-orientation` NGƯỢC với hướng chia: khung chia ngang thì vạch đứng
   * dọc. Đảo hai giá trị này là nói sai với trình đọc màn hình.
   */
  it('vạch là separator với aria đầy đủ và hướng NGƯỢC chiều chia', () => {
    const h = handle();
    expect(h.getAttribute('aria-orientation')).toBe('vertical');
    expect(h.getAttribute('aria-valuenow')).toBe('50');
    expect(h.getAttribute('aria-valuemin')).toBe('15');
    expect(h.getAttribute('aria-valuemax')).toBe('85');

    render({ direction: 'vertical' });
    expect(handle().getAttribute('aria-orientation')).toBe('horizontal');
  });

  it('mũi tên đổi tỉ lệ theo bước và bắn resizeEnd', () => {
    press('ArrowRight');
    expect(host.ratio()).toBe(52);
    expect(host.lastEnd()).toBe(52);

    press('ArrowLeft');
    expect(host.ratio()).toBe(50);
  });

  /**
   * Mũi tên phải ĐÚNG chiều chia. Nhận cả bốn phím là mời người dùng bấm nhầm
   * chiều rồi tưởng vạch hỏng.
   */
  it('khung ngang bỏ qua mũi tên lên/xuống, và ngược lại', () => {
    press('ArrowDown');
    expect(host.ratio()).toBe(50);

    render({ direction: 'vertical' });
    press('ArrowRight');
    expect(host.ratio()).toBe(50);
    press('ArrowDown');
    expect(host.ratio()).toBe(52);
  });

  it('Home và End nhảy về hai biên', () => {
    press('End');
    expect(host.ratio()).toBe(85);
    press('Home');
    expect(host.ratio()).toBe(15);
  });

  /** Ràng buộc là thứ giữ cho một khung không biến mất hẳn. */
  it('không vượt quá min và max dù bấm liên tục', () => {
    for (let i = 0; i < 40; i++) press('ArrowRight');
    expect(host.ratio()).toBe(85);

    for (let i = 0; i < 80; i++) press('ArrowLeft');
    expect(host.ratio()).toBe(15);
  });

  it('disabled thì bỏ tabindex và không đổi tỉ lệ', () => {
    render({ disabled: true });
    expect(handle().getAttribute('tabindex')).toBeNull();
    expect(handle().getAttribute('aria-disabled')).toBe('true');

    press('ArrowRight');
    expect(host.ratio()).toBe(50);
  });

  it('khung đầu lấy flex-basis theo tỉ lệ', () => {
    const first = el.querySelector('#khung-1')?.parentElement as HTMLElement;
    expect(first.style.flexBasis).toBe('50%');

    press('End');
    expect(first.style.flexBasis).toBe('85%');
  });

  /**
   * Vùng bấm phải rộng 24px (WCAG 2.5.8) trong khi vạch nhìn thấy chỉ 6px.
   * Đo trên trình duyệt trước khi sửa ra `6×188px` — dưới ngưỡng. Ca này neo
   * vào CLASS chứ không vào px vì jsdom không dựng layout: `w-6` là 24px,
   * `w-1.5` là 6px. Kích thước thật đã nghiệm thu trên Chromium.
   */
  it('vùng bấm rộng 24px, phần màu mảnh 6px', () => {
    expect(handle().className).toContain('w-6');
    expect(handle().className).not.toContain('w-1.5');

    const bar = handle().querySelector('span') as HTMLElement;
    expect(bar).toBeTruthy();
    expect(bar.className).toContain('w-1.5');
  });

  it('chiều dọc đảo trục của cả vùng bấm và phần màu', () => {
    render({ direction: 'vertical' });
    expect(handle().className).toContain('h-6');

    const bar = handle().querySelector('span') as HTMLElement;
    expect(bar.className).toContain('h-1.5');
    expect(bar.className).toContain('w-full');
  });
});
