import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlModal } from './modal.component';
import { OlModalFooter } from './modal-footer.component';

/**
 * `ol-modal-footer` và slot `[footer]` của `ol-modal` KHÔNG ghép được với nhau.
 *
 * `ol-modal` chiếu `[footer]` vào bên trong một khung nó tự dựng sẵn
 * (`p-5 border-t bg-neutral-secondary`), mà `ol-modal-footer` dựng đúng khung
 * y hệt — nên lắp vào là LỒNG HAI KHUNG. Đo /modal (2026-09-16): đệm cộng dồn
 * 20 + 20 = 40px, hai viền trên 1px chồng nhau, nền lặp hai lần.
 *
 * Đối chiếu: `ol-drawer` chỉ có `<ng-content />` TRẦN nên `ol-drawer-footer`
 * ghép vừa khít — dùng 9 lượt trong docs, còn `ol-modal-footer` 0 lượt.
 *
 * Spec này khoá RÀNG BUỘC, không khoá hành vi sai: nếu ai đó bỏ khung bọc sẵn
 * của `ol-modal` (làm cho hai component ghép được) thì test dưới đây đỏ và
 * người sửa phải cập nhật cả chú thích lẫn tài liệu.
 */
@Component({
  standalone: true,
  imports: [OlModal],
  template: `
    <ol-modal [isOpen]="true" title="Tiêu đề">
      <p>Thân</p>
      <div footer><button type="button">Lưu</button></div>
    </ol-modal>
  `,
})
class HostModal {}

@Component({
  standalone: true,
  imports: [OlModalFooter],
  template: `<ol-modal-footer><button type="button">Lưu</button></ol-modal-footer>`,
})
class HostFooter {}

describe('OlModalFooter — ràng buộc ghép với OlModal', () => {
  const render = <T>(t: new () => T): ComponentFixture<T> => {
    TestBed.configureTestingModule({ imports: [t as never] });
    const f = TestBed.createComponent(t);
    f.detectChanges();
    return f;
  };

  afterEach(() => TestBed.resetTestingModule());

  it('ol-modal TỰ dựng khung chân quanh slot [footer]', () => {
    const el = render(HostModal).nativeElement as HTMLElement;
    const frames = [...el.querySelectorAll('div')].filter(
      (d) => d.classList.contains('border-t') && d.classList.contains('p-5'),
    );
    expect(frames.length).toBe(1);
    expect(frames[0].classList.contains('bg-neutral-secondary')).toBe(true);
    // nút của người dùng nằm BÊN TRONG khung đó
    expect(frames[0].querySelector('button')?.textContent).toContain('Lưu');
  });

  it('ol-modal-footer dựng khung y hệt — nên lắp vào slot là lồng hai lớp', () => {
    const el = render(HostFooter).nativeElement as HTMLElement;
    const inner = el.querySelector('ol-modal-footer')!.firstElementChild as HTMLElement;
    for (const c of ['p-5', 'border-t', 'bg-neutral-secondary']) {
      expect([...inner.classList]).toContain(c);
    }
  });

  /**
   * Angular GỘP `class` tĩnh với `[class]` chuỗi, không ghi đè — đã đo để chắc,
   * vì nếu ghi đè thì `p-5`/`bg-neutral-secondary` biến mất và khung chân mất
   * nền lẫn đệm mà build vẫn xanh.
   */
  it('class tĩnh KHÔNG bị [class] bố cục ghi đè', () => {
    const el = render(HostFooter).nativeElement as HTMLElement;
    const cls = [
      ...(el.querySelector('ol-modal-footer')!.firstElementChild as HTMLElement).classList,
    ];
    expect(cls).toContain('p-5');
    expect(cls).toContain('justify-end');
  });
});
