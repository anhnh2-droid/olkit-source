import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlModal } from './modal.component';
import { OlModalFooter } from './modal-footer.component';

/**
 * `ol-modal-footer` và slot `[footer]` của `ol-modal` KHÔNG ghép được với nhau.
 *
 * `ol-modal` chiếu `[footer]` vào bên trong một khung nó tự dựng sẵn, mà
 * `ol-modal-footer` dựng đúng khung y hệt — nên lắp vào là LỒNG HAI KHUNG.
 * Đo /modal (2026-09-16, khi cả hai còn `p-5 border-t bg-neutral-secondary`):
 * đệm cộng dồn 20 + 20 = 40px, hai viền trên chồng nhau, nền lặp hai lần.
 *
 * Từ 2026-09-23 hai khung đã PHẲNG (bỏ viền, bỏ nền) nên lỗi lồng khung khó
 * thấy hơn hẳn: chỉ còn đệm cộng dồn. Vì vậy spec này neo vào thuộc tính dấu
 * `footer-frame` chứ KHÔNG vào `p-5`/`border-t` như bản cũ — đổi con số đệm là
 * việc thiết kế bình thường, không nên làm đỏ một spec vốn gác chuyện khác.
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
    const frames = [...el.querySelectorAll('[footer-frame]')];
    expect(frames.length).toBe(1);
    // nút của người dùng nằm BÊN TRONG khung đó
    expect(frames[0].querySelector('button')?.textContent).toContain('Lưu');
  });

  it('ol-modal-footer dựng khung y hệt — nên lắp vào slot là lồng hai lớp', () => {
    const el = render(HostFooter).nativeElement as HTMLElement;
    const inner = el.querySelector('ol-modal-footer')!.firstElementChild as HTMLElement;
    expect(inner.hasAttribute('footer-frame')).toBe(true);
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
    expect(cls).toEqual(expect.arrayContaining(['p-3', 'px-[var(--ol-overlay-padding,0.75rem)]']));
    expect(cls).toContain('justify-end');
  });
});
