import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlIconStack } from './icon-stack.component';

/**
 * `ol-icon-stack` — chồng nhiều icon/logo, kèm số đếm "+N".
 *
 * Dựng qua component chủ để có nội dung chiếu thật: `<ng-content>` trần không
 * nhận gì khi tạo component trực tiếp, nên mọi khẳng định về ô con sẽ vô nghĩa.
 *
 * Lưu ý: spec khoá CHUỖI CLASS, không đo hình học. jsdom không tính bố cục nên
 * `getBoundingClientRect()` trả 0 cho mọi thứ; hiệu ứng chồng (margin âm, vòng
 * viền) phải nghiệm thu trên trình duyệt.
 */
@Component({
  standalone: true,
  imports: [OlIconStack],
  template: `
    <ol-icon-stack
      [size]="size()"
      [counter]="counter()"
      [reverse]="reverse()"
      [rounded]="rounded()"
    >
      <span id="o-1">A</span>
      <span id="o-2">B</span>
      <span id="o-3">C</span>
    </ol-icon-stack>
  `,
})
class HostComponent {
  readonly size = signal<'sm' | 'base' | 'lg'>('base');
  readonly counter = signal<string | number | null>(null);
  readonly reverse = signal(false);
  readonly rounded = signal<'lg' | 'full'>('lg');
}

describe('OlIconStack', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;
  let el: HTMLElement;

  const render = (props: Record<string, unknown> = {}) => {
    for (const [k, v] of Object.entries(props)) {
      (host as unknown as Record<string, { set: (x: unknown) => void }>)[k].set(v);
    }
    fixture.detectChanges();
  };

  const root = () => el.querySelector('ol-icon-stack > div') as HTMLElement;

  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [HostComponent] });
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  /** Đối chứng dương: khối này đỏ thì mọi khẳng định bên dưới vô nghĩa. */
  it('nhận đủ ba ô con chiếu vào', () => {
    expect(el.querySelector('#o-1')).toBeTruthy();
    expect(el.querySelector('#o-3')).toBeTruthy();
  });

  /**
   * Vòng viền màu NỀN TRANG là thứ tạo ranh giới giữa hai ô chồng nhau. Bỏ nó
   * thì các ô dính thành một khối nhoè — lỗi chỉ thấy khi nhìn, nên khoá ở đây.
   */
  it('mỗi ô con có vòng viền màu nền trang', () => {
    expect(root().className).toContain('*:ring-2');
    expect(root().className).toContain('*:ring-buffer');
  });

  it('khoảng chồng đổi theo cỡ', () => {
    render({ size: 'sm' });
    expect(root().className).toContain('-space-x-1.5');

    render({ size: 'lg' });
    expect(root().className).toContain('-space-x-2.5');
    expect(root().className).not.toContain('-space-x-1.5');
  });

  it('cỡ ô con đổi theo cỡ', () => {
    render({ size: 'sm' });
    expect(root().className).toContain('*:size-6');

    render({ size: 'lg' });
    expect(root().className).toContain('*:size-10');
  });

  it('chưa truyền counter thì không vẽ ô đếm', () => {
    expect(root().querySelectorAll('span').length).toBe(3);
  });

  it('có counter thì vẽ thêm một ô, kèm nhãn trợ năng', () => {
    render({ counter: '+5' });
    const spans = [...root().querySelectorAll('span')];
    expect(spans.length).toBe(4);
    expect(spans[3].textContent?.trim()).toBe('+5');
    expect(spans[3].getAttribute('aria-label')).toBe('mục khác');
  });

  /**
   * Lật thứ tự bằng `flex-row-reverse`, KHÔNG bằng `z-index`: `z-index` cần
   * stacking context và hỏng khi nơi gọi đặt component vào phần tử có
   * `transform` hay `opacity`.
   */
  it('reverse lật chiều xếp, không đụng z-index', () => {
    expect(root().className).not.toContain('flex-row-reverse');

    render({ reverse: true });
    expect(root().className).toContain('flex-row-reverse');
    expect(root().className).not.toContain('z-');
  });

  it('rounded đổi bo góc của ô con', () => {
    expect(root().className).toContain('*:rounded-lg');

    render({ rounded: 'full' });
    expect(root().className).toContain('*:rounded-full');
    expect(root().className).not.toContain('*:rounded-lg');
  });
});
