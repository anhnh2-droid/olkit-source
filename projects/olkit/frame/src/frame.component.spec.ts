import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlFrame } from './frame.component';

/**
 * `ol-frame` — khung bọc nhiều mảng nội dung, khoảng cách đều nhau.
 *
 * Spec khoá CHUỖI CLASS, không đo hình học: jsdom không tính bố cục nên
 * `getBoundingClientRect()` trả 0 cho mọi thứ. Khoảng cách và kẻ ngăn thật
 * nghiệm thu trên trình duyệt.
 */
@Component({
  standalone: true,
  imports: [OlFrame],
  template: `
    <ol-frame
      [spacing]="spacing()"
      [rounded]="rounded()"
      [variant]="variant()"
      [stacked]="stacked()"
      [horizontal]="horizontal()"
    >
      <div id="mang-1">A</div>
      <div id="mang-2">B</div>
    </ol-frame>
  `,
})
class HostComponent {
  readonly spacing = signal<'xs' | 'sm' | 'base' | 'lg'>('base');
  readonly rounded = signal<'sm' | 'md' | 'lg' | 'xl'>('lg');
  readonly variant = signal<'default' | 'ghost'>('default');
  readonly stacked = signal(false);
  readonly horizontal = signal(false);
}

describe('OlFrame', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;
  let el: HTMLElement;

  const render = (props: Record<string, unknown> = {}) => {
    for (const [k, v] of Object.entries(props)) {
      (host as unknown as Record<string, { set: (x: unknown) => void }>)[k].set(v);
    }
    fixture.detectChanges();
  };

  const frame = () => el.querySelector('ol-frame > div') as HTMLElement;

  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [HostComponent] });
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  /** Đối chứng dương: khối này đỏ thì mọi khẳng định bên dưới vô nghĩa. */
  it('nhận nội dung chiếu vào', () => {
    expect(el.querySelector('#mang-1')).toBeTruthy();
    expect(el.querySelector('#mang-2')).toBeTruthy();
  });

  it('mặc định xếp dọc, có khoảng cách', () => {
    expect(frame().className).toContain('flex-col');
    expect(frame().className).toContain('gap-y-4');
  });

  it('khoảng cách đổi theo spacing', () => {
    render({ spacing: 'xs' });
    expect(frame().className).toContain('gap-y-1');

    render({ spacing: 'lg' });
    expect(frame().className).toContain('gap-y-6');
    expect(frame().className).not.toContain('gap-y-1');
  });

  /** Xếp ngang đổi TRỤC của khoảng cách, không chỉ đổi chiều flex. */
  it('horizontal đổi cả chiều lẫn trục khoảng cách', () => {
    render({ horizontal: true });
    expect(frame().className).toContain('flex-row');
    expect(frame().className).toContain('gap-x-4');
    expect(frame().className).not.toContain('gap-y-4');
  });

  /**
   * Xếp chồng bỏ khoảng cách, thay bằng kẻ ngăn và một viền ngoài — nếu vẫn
   * giữ khoảng cách thì các mảng rời nhau mà lại có viền chung, trông hỏng.
   */
  it('stacked bỏ khoảng cách, thêm kẻ ngăn và viền ngoài', () => {
    render({ stacked: true });
    const c = frame().className;
    expect(c).toContain('divide-y');
    expect(c).toContain('border');
    expect(c).toContain('overflow-hidden');
    expect(c).not.toContain('gap-y-4');
  });

  it('stacked + horizontal dùng kẻ ngăn dọc', () => {
    render({ stacked: true, horizontal: true });
    expect(frame().className).toContain('divide-x');
    expect(frame().className).not.toContain('divide-y');
  });

  it('bo góc đổi theo rounded, chỉ khi stacked', () => {
    render({ stacked: true, rounded: 'sm' });
    expect(frame().className).toContain('rounded-sm');

    render({ rounded: 'xl' });
    expect(frame().className).toContain('rounded-xl');
  });

  /**
   * `ghost` bỏ nền và viền, GIỮ khoảng cách — dùng khi khung nằm trong thẻ đã
   * có viền, hai lớp viền lồng nhau trông như lỗi hiển thị.
   */
  it('ghost bỏ nền và viền nhưng giữ cách xếp', () => {
    render({ variant: 'ghost', stacked: true });
    const c = frame().className;
    expect(c).not.toContain('border ');
    expect(c).not.toContain('bg-neutral-primary');
    expect(c).toContain('divide-y');
  });

  /** Tách rời thì viền nằm ở TỪNG mảng, khung chỉ lo khoảng cách. */
  it('không stacked thì khung KHÔNG có viền riêng', () => {
    expect(frame().className).not.toContain('border');
    expect(frame().className).not.toContain('rounded');
  });
});
