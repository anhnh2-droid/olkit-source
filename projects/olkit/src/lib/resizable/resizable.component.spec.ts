import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlResizable } from './resizable.component';

/**
 * `ol-resizable` — hai khung cạnh nhau, kéo thanh giữa để đổi tỉ lệ.
 *
 * ## Vì sao spec này KHÔNG kiểm việc kéo chuột
 *
 * jsdom không tính bố cục: `getBoundingClientRect()` trả 0 cho mọi thứ, nên
 * `offset / total * 100` luôn ra `NaN` hoặc 0. Giả lập `getBoundingClientRect`
 * rồi tự tính chỉ kiểm được đoạn mã mình vừa viết, không kiểm được trình duyệt
 * có báo đúng toạ độ không.
 *
 * Spec khoá phần BÀN PHÍM (không cần hình học) và phần dựng. Kéo chuột nghiệm
 * thu trên trình duyệt, số đo ghi trong commit.
 */
@Component({
  standalone: true,
  imports: [OlResizable],
  template: `
    <ol-resizable
      [direction]="direction()"
      [(size)]="size"
      [minSize]="minSize()"
      [maxSize]="maxSize()"
      [keyboardStep]="keyboardStep()"
      [disabled]="disabled()"
      (sizeChangeEnd)="lastEnd.set($event)"
    >
      <div first id="khung-1">Trái</div>
      <div second id="khung-2">Phải</div>
    </ol-resizable>
  `,
})
class HostComponent {
  readonly direction = signal<'horizontal' | 'vertical'>('horizontal');
  readonly size = signal(50);
  readonly minSize = signal(10);
  readonly maxSize = signal(90);
  readonly keyboardStep = signal(5);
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

  /** Bắn phím thật để đi qua đúng đường mã xử lý. */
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
  it('nhận hai khung qua khe [first] và [second]', () => {
    expect(el.querySelector('#khung-1')).toBeTruthy();
    expect(el.querySelector('#khung-2')).toBeTruthy();
  });

  /**
   * `role="separator"` + `tabindex` là cách WAI-ARIA quy định cho thanh chia
   * kéo được. Thiếu nó thì người dùng bàn phím không đổi được tỉ lệ, và đây là
   * thao tác không có đường thay thế nào khác.
   */
  it('thanh kéo có vai trò và thuộc tính ARIA đầy đủ', () => {
    const h = handle();
    expect(h.getAttribute('tabindex')).toBe('0');
    expect(h.getAttribute('aria-valuenow')).toBe('50');
    expect(h.getAttribute('aria-valuemin')).toBe('10');
    expect(h.getAttribute('aria-valuemax')).toBe('90');
    expect(h.getAttribute('aria-label')).toBeTruthy();
  });

  /** `aria-orientation` NGƯỢC với hướng chia: chia ngang thì thanh đứng dọc. */
  it('aria-orientation ngược với hướng chia', () => {
    expect(handle().getAttribute('aria-orientation')).toBe('vertical');
    render({ direction: 'vertical' });
    expect(handle().getAttribute('aria-orientation')).toBe('horizontal');
  });

  it('mũi tên trái/phải đổi tỉ lệ theo bước', () => {
    press('ArrowRight');
    expect(host.size()).toBe(55);
    press('ArrowLeft');
    press('ArrowLeft');
    expect(host.size()).toBe(45);
  });

  /** Hướng dọc dùng lên/xuống — trái/phải không được có tác dụng. */
  it('hướng dọc dùng mũi tên lên/xuống', () => {
    render({ direction: 'vertical' });
    press('ArrowDown');
    expect(host.size()).toBe(55);

    press('ArrowRight');
    expect(host.size()).toBe(55);
  });

  it('Home và End nhảy về hai chặn', () => {
    press('Home');
    expect(host.size()).toBe(10);
    press('End');
    expect(host.size()).toBe(90);
  });

  /** Kẹp ở chặn chứ không vượt — nếu không một khung có thể biến mất hẳn. */
  it('không vượt quá chặn dưới và chặn trên', () => {
    render({ size: 12 });
    press('ArrowLeft');
    expect(host.size()).toBe(10);

    render({ size: 88 });
    press('ArrowRight');
    expect(host.size()).toBe(90);
  });

  it('bước nhảy đổi được', () => {
    render({ keyboardStep: 25 });
    press('ArrowRight');
    expect(host.size()).toBe(75);
  });

  it('phát sizeChangeEnd sau mỗi lần đổi bằng bàn phím', () => {
    expect(host.lastEnd()).toBeNull();
    press('ArrowRight');
    expect(host.lastEnd()).toBe(55);
  });

  it('disabled thì bỏ tabindex và không đổi được', () => {
    render({ disabled: true });
    expect(handle().getAttribute('tabindex')).toBeNull();
    expect(handle().getAttribute('aria-disabled')).toBe('true');

    press('ArrowRight');
    expect(host.size()).toBe(50);
  });

  it('phím không liên quan thì không đổi gì', () => {
    press('Enter');
    press('a');
    expect(host.size()).toBe(50);
    expect(host.lastEnd()).toBeNull();
  });
});
