import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { OlCollapse } from './collapse.component';
import { OlButton } from '../button/button.component';

/**
 * Trợ năng cho `ol-collapse` và nút điều khiển nó.
 *
 * Hai lỗi bị khoá ở đây, cả hai đều **im lặng** — nhìn mã tưởng đã đúng:
 *
 *  1. Vùng ĐANG GẬP chỉ có `hidden`, không `aria-hidden` lẫn `inert`. Trình
 *     đọc màn hình vẫn đọc nội dung người dùng KHÔNG nhìn thấy, và Tab lọt vào
 *     trong đó. Đo `/collapse`: vùng gập `docDuocKhiGap: true`.
 *  2. `[attr.aria-expanded]` đặt thẳng lên `<ol-button>` **dừng ở thẻ bọc**,
 *     không tới `<button>` bên trong — mà trình đọc màn hình đọc `<button>`.
 *     Đo: host có `aria-expanded`, `<button>` bên trong không có gì.
 */
@Component({
  standalone: true,
  imports: [OlCollapse, OlButton],
  template: `
    <ol-button
      [ariaExpanded]="!gap()"
      [ariaControls]="noiDung.contentId()"
      (btnClick)="gap.set(!gap())"
    >
      Bật tắt
    </ol-button>
    <ol-collapse #noiDung [collapsed]="gap()">
      <a href="#x" id="lien-ket-ben-trong">Liên kết</a>
    </ol-collapse>
  `,
})
class Host {
  // SIGNAL, không phải thuộc tính thường: host chạy OnPush nên gán thuộc tính
  // thường sau khi dựng KHÔNG xuống tới component con, và test đổ tội nhầm
  // cho mã sản phẩm.
  readonly gap = signal(true);
}

describe('ol-collapse — trợ năng', () => {
  const dung = async (gap = true) => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    const f = TestBed.createComponent(Host);
    f.componentInstance.gap.set(gap);
    f.detectChanges();
    return f;
  };

  afterEach(() => TestBed.resetTestingModule());

  const vung = (f: { nativeElement: unknown }) =>
    (f.nativeElement as HTMLElement).querySelector('ol-collapse')!.firstElementChild!;

  describe('vùng nội dung', () => {
    it('ĐANG GẬP: có aria-hidden và inert', () => {
      return dung(true).then((f) => {
        const v = vung(f);
        expect(v.classList.contains('hidden')).toBe(true);
        expect(v.getAttribute('aria-hidden')).toBe('true');
        expect(v.hasAttribute('inert')).toBe(true);
      });
    });

    /**
     * ĐỐI CHỨNG: mở ra thì PHẢI gỡ cả hai. Giữ `inert` khi mở là nội dung hiện
     * ra mà không bấm được — lỗi nặng hơn lỗi gốc.
     */
    it('ĐANG MỞ: KHÔNG có aria-hidden, KHÔNG inert', async () => {
      const f = await dung(false);
      const v = vung(f);
      expect(v.classList.contains('hidden')).toBe(false);
      expect(v.hasAttribute('aria-hidden')).toBe(false);
      expect(v.hasAttribute('inert')).toBe(false);
    });

    it('đổi trạng thái thì thuộc tính đổi theo', async () => {
      const f = await dung(true);
      expect(vung(f).hasAttribute('inert')).toBe(true);

      f.componentInstance.gap.set(false);
      f.detectChanges();
      expect(vung(f).hasAttribute('inert')).toBe(false);
    });

    it('có id ổn định để nút trỏ tới', async () => {
      const f = await dung();
      expect(vung(f).id).toBeTruthy();
      expect(vung(f).id).toMatch(/^ol-collapse-\d+$/);
    });
  });

  /**
   * Lỗi 2 — đây là chỗ dễ tưởng đã làm đúng nhất.
   */
  describe('ol-button chuyển tiếp aria xuống <button> thật', () => {
    const nut = (f: { nativeElement: unknown }) =>
      (f.nativeElement as HTMLElement).querySelector('ol-button button')!;

    it('aria-expanded tới được <button>, không dừng ở thẻ bọc', async () => {
      const f = await dung(true);
      expect(nut(f).getAttribute('aria-expanded')).toBe('false');

      f.componentInstance.gap.set(false);
      f.detectChanges();
      expect(nut(f).getAttribute('aria-expanded')).toBe('true');
    });

    it('aria-controls trỏ đúng id của vùng nội dung', async () => {
      const f = await dung();
      const id = nut(f).getAttribute('aria-controls');
      expect(id).toBeTruthy();
      expect(vung(f).id).toBe(id);
    });

    /**
     * ĐỐI CHỨNG: không truyền thì KHÔNG được sinh thuộc tính rỗng.
     * `aria-expanded=""` hay `aria-controls=""` là ARIA hỏng, tệ hơn không có.
     */
    it('không truyền thì không sinh thuộc tính rỗng', async () => {
      @Component({ standalone: true, imports: [OlButton], template: `<ol-button>X</ol-button>` })
      class Tran {}

      await TestBed.configureTestingModule({ imports: [Tran] }).compileComponents();
      const f = TestBed.createComponent(Tran);
      f.detectChanges();

      const b = (f.nativeElement as HTMLElement).querySelector('button')!;
      expect(b.hasAttribute('aria-expanded')).toBe(false);
      expect(b.hasAttribute('aria-controls')).toBe(false);
      expect(b.hasAttribute('aria-pressed')).toBe(false);
    });

    it('aria-pressed cho nút công tắc', async () => {
      @Component({
        standalone: true,
        imports: [OlButton],
        template: `<ol-button [ariaPressed]="bat">X</ol-button>`,
      })
      class CongTac {
        bat = true;
      }

      await TestBed.configureTestingModule({ imports: [CongTac] }).compileComponents();
      const f = TestBed.createComponent(CongTac);
      f.detectChanges();

      expect(
        (f.nativeElement as HTMLElement).querySelector('button')!.getAttribute('aria-pressed'),
      ).toBe('true');
    });
  });
});
