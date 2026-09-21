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
      [ariaExpanded]="!collapsed()"
      [ariaControls]="panelRef.contentId()"
      (btnClick)="collapsed.set(!collapsed())"
    >
      Bật tắt
    </ol-button>
    <ol-collapse #panelRef [collapsed]="collapsed()">
      <a href="#x" id="inner-link">Liên kết</a>
    </ol-collapse>
  `,
})
class Host {
  // SIGNAL, không phải thuộc tính thường: host chạy OnPush nên gán thuộc tính
  // thường sau khi dựng KHÔNG xuống tới component con, và test đổ tội nhầm
  // cho mã sản phẩm.
  readonly collapsed = signal(true);
}

describe('ol-collapse — trợ năng', () => {
  const build = async (collapsed = true) => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    const f = TestBed.createComponent(Host);
    f.componentInstance.collapsed.set(collapsed);
    f.detectChanges();
    return f;
  };

  afterEach(() => TestBed.resetTestingModule());

  const panelEl = (f: { nativeElement: unknown }) =>
    (f.nativeElement as HTMLElement).querySelector('ol-collapse')!.firstElementChild!;

  describe('vùng nội dung', () => {
    it('ĐANG GẬP: có aria-hidden và inert', () => {
      return build(true).then((f) => {
        const v = panelEl(f);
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
      const f = await build(false);
      const v = panelEl(f);
      expect(v.classList.contains('hidden')).toBe(false);
      expect(v.hasAttribute('aria-hidden')).toBe(false);
      expect(v.hasAttribute('inert')).toBe(false);
    });

    it('đổi trạng thái thì thuộc tính đổi theo', async () => {
      const f = await build(true);
      expect(panelEl(f).hasAttribute('inert')).toBe(true);

      f.componentInstance.collapsed.set(false);
      f.detectChanges();
      expect(panelEl(f).hasAttribute('inert')).toBe(false);
    });

    it('có id ổn định để nút trỏ tới', async () => {
      const f = await build();
      expect(panelEl(f).id).toBeTruthy();
      expect(panelEl(f).id).toMatch(/^ol-collapse-\d+$/);
    });
  });

  /**
   * Lỗi 2 — đây là chỗ dễ tưởng đã làm đúng nhất.
   */
  describe('ol-button chuyển tiếp aria xuống <button> thật', () => {
    const triggerBtn = (f: { nativeElement: unknown }) =>
      (f.nativeElement as HTMLElement).querySelector('ol-button button')!;

    it('aria-expanded tới được <button>, không dừng ở thẻ bọc', async () => {
      const f = await build(true);
      expect(triggerBtn(f).getAttribute('aria-expanded')).toBe('false');

      f.componentInstance.collapsed.set(false);
      f.detectChanges();
      expect(triggerBtn(f).getAttribute('aria-expanded')).toBe('true');
    });

    it('aria-controls trỏ đúng id của vùng nội dung', async () => {
      const f = await build();
      const id = triggerBtn(f).getAttribute('aria-controls');
      expect(id).toBeTruthy();
      expect(panelEl(f).id).toBe(id);
    });

    /**
     * ĐỐI CHỨNG: không truyền thì KHÔNG được sinh thuộc tính rỗng.
     * `aria-expanded=""` hay `aria-controls=""` là ARIA hỏng, tệ hơn không có.
     */
    it('không truyền thì không sinh thuộc tính rỗng', async () => {
      @Component({ standalone: true, imports: [OlButton], template: `<ol-button>X</ol-button>` })
      class PlainButtonHost {}

      await TestBed.configureTestingModule({ imports: [PlainButtonHost] }).compileComponents();
      const f = TestBed.createComponent(PlainButtonHost);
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
        template: `<ol-button [ariaPressed]="pressed">X</ol-button>`,
      })
      class ToggleHost {
        pressed = true;
      }

      await TestBed.configureTestingModule({ imports: [ToggleHost] }).compileComponents();
      const f = TestBed.createComponent(ToggleHost);
      f.detectChanges();

      expect(
        (f.nativeElement as HTMLElement).querySelector('button')!.getAttribute('aria-pressed'),
      ).toBe('true');
    });
  });
});
