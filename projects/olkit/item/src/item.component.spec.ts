import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlItem } from './item.component';

/**
 * `ol-item` — một dòng nội dung: dẫn đầu · tiêu đề + mô tả · hành động.
 *
 * Dựng qua component chủ để kiểm được KHE CẮM: `<ng-content select="[lead]">`
 * chỉ nhận nội dung khi nơi gọi truyền vào, nên `TestBed.createComponent(OlItem)`
 * trần không bao giờ chạm tới hai nhánh đó.
 */
@Component({
  standalone: true,
  imports: [OlItem],
  template: `
    <ol-item
      [title]="title()"
      [description]="description()"
      [icon]="icon()"
      [href]="href()"
      [interactive]="interactive()"
      [disabled]="disabled()"
      (itemClick)="clicks.set(clicks() + 1)"
    >
      @if (showLead()) {
        <span lead id="lead-slot">L</span>
      }
      @if (showActions()) {
        <button actions id="action-slot" type="button">Sửa</button>
      }
    </ol-item>
  `,
})
class HostComponent {
  // Signal chứ không thuộc tính thường: `ol-item` là `OnPush`, gán thuộc tính
  // thường không kích hoạt cập nhật và mọi ca đổi input đều đỏ — nhìn như lỗi
  // component trong khi lỗi ở spec.
  readonly title = signal('Bài kiểm tra giữa kì');
  readonly description = signal('Toán 12 · hạn 20/10');
  readonly icon = signal('');
  readonly href = signal<string | null>(null);
  readonly interactive = signal(false);
  readonly disabled = signal(false);
  readonly showLead = signal(false);
  readonly showActions = signal(false);
  readonly clicks = signal(0);
}

describe('OlItem', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;
  let el: HTMLElement;

  const render = (props: Record<string, unknown> = {}) => {
    for (const [k, v] of Object.entries(props)) {
      (host as unknown as Record<string, { set: (x: unknown) => void }>)[k].set(v);
    }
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
  it('hiện tiêu đề và mô tả', () => {
    expect(el.textContent).toContain('Bài kiểm tra giữa kì');
    expect(el.textContent).toContain('Toán 12 · hạn 20/10');
  });

  it('không có href thì KHÔNG dựng thẻ a', () => {
    expect(el.querySelector('a')).toBeNull();
    expect(el.querySelector('div')).toBeTruthy();
  });

  /**
   * Đổi THẺ chứ không chỉ đổi màu: để `<a>` cho dòng không dẫn đi đâu thì bàn
   * phím vẫn Tab vào và trình đọc màn hình vẫn đọc là "liên kết".
   */
  it('có href thì dựng thẻ a trỏ đúng đích', () => {
    render({ href: '/de-thi/12' });
    const a = el.querySelector('a');
    expect(a).toBeTruthy();
    expect(a?.getAttribute('href')).toBe('/de-thi/12');
  });

  it('disabled thì KHÔNG dựng thẻ a dù có href', () => {
    render({ href: '/de-thi/12', disabled: true });
    expect(el.querySelector('a')).toBeNull();
    expect(el.querySelector('[aria-disabled="true"]')).toBeTruthy();
  });

  it('khe [lead] và [actions] nhận được nội dung', () => {
    render({ showLead: true, showActions: true });
    expect(el.querySelector('#lead-slot')).toBeTruthy();
    expect(el.querySelector('#action-slot')).toBeTruthy();
  });

  it('lối tắt icon dựng ol-icon khi không truyền khe lead', () => {
    render({ icon: 'document' });
    expect(el.querySelector('ol-icon')).toBeTruthy();
  });

  /** `interactive` mới thêm vai trò nút và đường Tab — không thì chỉ là chữ. */
  it('interactive thêm role=button và tabindex', () => {
    expect(el.querySelector('[role="button"]')).toBeNull();
    render({ interactive: true });
    const button = el.querySelector('[role="button"]');
    expect(button).toBeTruthy();
    expect(button?.getAttribute('tabindex')).toBe('0');
  });

  it('interactive bấm thì phát itemClick', () => {
    render({ interactive: true });
    (el.querySelector('[role="button"]') as HTMLElement).click();
    expect(host.clicks()).toBe(1);
  });

  /** Dòng tĩnh không phát sự kiện — nếu không, mọi dòng chữ đều "bấm được". */
  it('KHÔNG interactive và KHÔNG href thì bấm không phát gì', () => {
    (el.querySelector('div') as HTMLElement).click();
    expect(host.clicks()).toBe(0);
  });

  it('disabled thì bấm không phát gì', () => {
    render({ interactive: true, disabled: true });
    (el.querySelector('div') as HTMLElement).click();
    expect(host.clicks()).toBe(0);
  });
});
