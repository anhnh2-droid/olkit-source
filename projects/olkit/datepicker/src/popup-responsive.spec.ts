import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlDatepickerPopup } from './components/datepicker-popup/datepicker-popup.component';
import { OlDatepickerStateService } from './services/datepicker-state.service';
import { trackPopupMaxHeight } from './utils/popup-height';

/**
 * Spec cho phần hiển thị theo kích thước màn của popup lịch.
 *
 * Hai lỗi bị khoá ở đây đều ĐO ĐƯỢC trên trình duyệt và không build hay test
 * nào chặn trước đó:
 *
 *  1. Ở 375×812, range picker vẽ HAI lịch xếp dọc: popup cao 690px trong khi
 *     chỗ trống dưới ô nhập chỉ ~320px — 49/70 ô ngày và TOÀN BỘ footer chứa
 *     nút "Xác nhận" nằm ngoài màn, `overflow-y: visible` nên không cuộn tới
 *     được. Người dùng mobile không chốt nổi dải ngày.
 *  2. Popup không có trần chiều cao nào, nên luôn tràn khỏi đáy màn khi ô nhập
 *     nằm ở nửa dưới trang.
 */
describe('popup lịch — hiển thị theo kích thước màn', () => {
  let fixture: ComponentFixture<OlDatepickerPopup>;

  const setViewportWidth = (w: number): void => {
    Object.defineProperty(window, 'innerWidth', { value: w, configurable: true });
    window.dispatchEvent(new Event('resize'));
  };

  const originalWidth = window.innerWidth;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OlDatepickerPopup],
      providers: [OlDatepickerStateService],
    }).compileComponents();
  });

  afterEach(() => {
    Object.defineProperty(window, 'innerWidth', { value: originalWidth, configurable: true });
  });

  describe('showTwoMonths', () => {
    /**
     * `dualMonth` là Ý ĐỊNH của người dùng, `showTwoMonths` là thứ VẼ ĐƯỢC.
     * Không được sửa input của họ — chỉ quyết định cách vẽ.
     */
    it('màn rộng: tôn trọng dualMonth', () => {
      setViewportWidth(1440);
      fixture = TestBed.createComponent(OlDatepickerPopup);
      fixture.componentRef.setInput('dualMonth', true);
      fixture.detectChanges();

      expect(fixture.componentInstance.showTwoMonths()).toBe(true);
      // input của người dùng KHÔNG bị đổi
      expect(fixture.componentInstance.dualMonth()).toBe(true);
    });

    it('màn hẹp: thu về MỘT lịch dù dualMonth vẫn true', () => {
      setViewportWidth(375);
      fixture = TestBed.createComponent(OlDatepickerPopup);
      fixture.componentRef.setInput('dualMonth', true);
      fixture.detectChanges();

      expect(fixture.componentInstance.showTwoMonths()).toBe(false);
      expect(fixture.componentInstance.dualMonth()).toBe(true);
    });

    it('dualMonth false thì màn rộng mấy cũng một lịch', () => {
      setViewportWidth(1920);
      fixture = TestBed.createComponent(OlDatepickerPopup);
      fixture.componentRef.setInput('dualMonth', false);
      fixture.detectChanges();

      expect(fixture.componentInstance.showTwoMonths()).toBe(false);
    });

    /** Đổi cỡ cửa sổ phải cập nhật ngay, không đợi mở lại popup. */
    it('thu nhỏ cửa sổ đang mở thì tự về một lịch', () => {
      setViewportWidth(1440);
      fixture = TestBed.createComponent(OlDatepickerPopup);
      fixture.componentRef.setInput('dualMonth', true);
      fixture.detectChanges();
      expect(fixture.componentInstance.showTwoMonths()).toBe(true);

      setViewportWidth(375);
      fixture.detectChanges();
      expect(fixture.componentInstance.showTwoMonths()).toBe(false);

      // và nới ra thì quay lại hai lịch
      setViewportWidth(1440);
      fixture.detectChanges();
      expect(fixture.componentInstance.showTwoMonths()).toBe(true);
    });

    it('DOM: màn hẹp chỉ render một ol-day-view', () => {
      setViewportWidth(375);
      fixture = TestBed.createComponent(OlDatepickerPopup);
      fixture.componentRef.setInput('dualMonth', true);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelectorAll('ol-day-view').length).toBe(1);
    });

    it('DOM: màn rộng render hai ol-day-view', () => {
      setViewportWidth(1440);
      fixture = TestBed.createComponent(OlDatepickerPopup);
      fixture.componentRef.setInput('dualMonth', true);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelectorAll('ol-day-view').length).toBe(2);
    });
  });

  /**
   * Số hàng mỗi tháng khác nhau (4, 5 hoặc 6) nên hai lịch cạnh nhau cao lệch,
   * lịch bên phải thò xuống dưới. Đo cặp 7+8/2025 trên trình duyệt: tháng 7 cao
   * 224px (5 hàng), tháng 8 cao 264px (6 hàng) — lệch 40px, khung trông vỡ.
   *
   * Ghim chiều cao vùng lưới, KHÔNG đệm hàng rỗng — đệm hàng rỗng là tái diễn
   * đúng lỗi "dòng số mờ dưới đáy lịch" vừa sửa.
   */
  describe('hai lịch cạnh nhau phải cao bằng nhau', () => {
    it('chế độ hai tháng: cả hai ol-day-view đều ghim chiều cao', () => {
      setViewportWidth(1440);
      fixture = TestBed.createComponent(OlDatepickerPopup);
      fixture.componentRef.setInput('dualMonth', true);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const grids = el.querySelectorAll('ol-day-view .flex.flex-col.min-h-59');
      expect(el.querySelectorAll('ol-day-view').length).toBe(2);
      expect(grids.length).toBe(2);
    });

    /** Một lịch thì không ghim — ghim sẽ chừa khoảng trống thừa dưới đáy. */
    it('chế độ một tháng: KHÔNG ghim chiều cao', () => {
      setViewportWidth(1440);
      fixture = TestBed.createComponent(OlDatepickerPopup);
      fixture.componentRef.setInput('dualMonth', false);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelectorAll('ol-day-view').length).toBe(1);
      expect(el.querySelectorAll('ol-day-view .flex.flex-col.min-h-59').length).toBe(0);
    });

    it('màn hẹp thu về một lịch thì cũng không ghim', () => {
      setViewportWidth(375);
      fixture = TestBed.createComponent(OlDatepickerPopup);
      fixture.componentRef.setInput('dualMonth', true);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelectorAll('ol-day-view').length).toBe(1);
      expect(el.querySelectorAll('ol-day-view .flex.flex-col.min-h-59').length).toBe(0);
    });
  });

  /**
   * Lịch NHÚNG nằm trong luồng trang, không phải lớp nổi — trần chiều cao và
   * `overflow-y: auto` chỉ dành cho popup nổi.
   *
   * Đo ở 414×500 trước khi sửa: lịch nhúng ăn giá trị dự phòng `85svh` dù
   * KHÔNG ai đặt biến `--ol-dp-max-height`, nên **bị cắt 56px**, footer chứa
   * nút "Xác nhận" nằm ngoài khung, và nó mọc thanh cuộn riêng trong khi người
   * dùng đáng lẽ chỉ cần cuộn trang.
   */
  describe('inline — không áp trần chiều cao của popup nổi', () => {
    it('inline: wrapperClasses rỗng, không trần không cuộn', () => {
      setViewportWidth(1440);
      fixture = TestBed.createComponent(OlDatepickerPopup);
      fixture.componentRef.setInput('inline', true);
      fixture.detectChanges();

      expect(fixture.componentInstance.wrapperClasses()).toBe('');
    });

    it('NỔI: vẫn có trần và cuộn', () => {
      setViewportWidth(1440);
      fixture = TestBed.createComponent(OlDatepickerPopup);
      fixture.componentRef.setInput('inline', false);
      fixture.detectChanges();

      const cls = fixture.componentInstance.wrapperClasses();
      expect(cls).toContain('--ol-dp-max-height');
      expect(cls).toContain('overflow-y-auto');
    });

    it('mặc định là NỔI — inline phải khai rõ mới bật', () => {
      setViewportWidth(1440);
      fixture = TestBed.createComponent(OlDatepickerPopup);
      fixture.detectChanges();

      expect(fixture.componentInstance.inline()).toBe(false);
      expect(fixture.componentInstance.wrapperClasses()).toContain('overflow-y-auto');
    });

    /**
     * Class TĨNH (nền, viền, đệm) phải sống sót cạnh `[class]`. Angular gộp
     * `class="..."` tĩnh với `[class]` động, nhưng nếu ai đổi sang gán đè thì
     * khung lịch mất nền và viền mà build vẫn xanh.
     */
    it('DOM: class tĩnh còn nguyên cạnh [class] động', () => {
      setViewportWidth(1440);
      fixture = TestBed.createComponent(OlDatepickerPopup);
      fixture.componentRef.setInput('inline', true);
      fixture.detectChanges();

      const wrap = (fixture.nativeElement as HTMLElement).firstElementChild as HTMLElement;
      for (const c of ['bg-neutral-primary-medium', 'border', 'rounded-base', 'flex']) {
        expect(wrap.classList.contains(c), c).toBe(true);
      }
      expect(wrap.classList.contains('overflow-y-auto')).toBe(false);
    });
  });

  /**
   * `trackPopupMaxHeight` nay dùng Floating UI (`computePosition` + `flip` +
   * `size`), tức cần layout THẬT để tính. jsdom trả mọi `getBoundingClientRect`
   * bằng 0 nên không kiểm được con số ở đây — phần đó đo trên Chrome:
   *
   *   ô nhập sát đáy màn -> `data-placement="top-start"` ở 9/10 popup, popup
   *   nằm TRỌN trong màn (`top >= 0 && bottom <= innerHeight`) ở cả 10.
   *
   * Spec cũ ở chỗ này kiểm phép tính thủ công (`innerHeight - rect.bottom`) —
   * phép tính đó không còn tồn tại, giữ lại là khoá vào thứ đã bị thay.
   *
   * Còn khoá được ở mức unit: hàm phải trả hàm huỷ và huỷ phải gọi được nhiều
   * lần mà không ném.
   */
  describe('trackPopupMaxHeight — hợp đồng dọn dẹp', () => {
    let anchor: HTMLElement;
    let panel: HTMLElement;

    beforeEach(() => {
      anchor = document.createElement('div');
      panel = document.createElement('div');
      document.body.append(anchor, panel);
    });

    afterEach(() => {
      anchor.remove();
      panel.remove();
    });

    it('trả về hàm huỷ', () => {
      const dispose = trackPopupMaxHeight(anchor, panel);
      expect(typeof dispose).toBe('function');
      dispose();
    });

    it('gọi huỷ nhiều lần không ném lỗi', () => {
      const dispose = trackPopupMaxHeight(anchor, panel);
      expect(() => {
        dispose();
        dispose();
      }).not.toThrow();
    });
  });
});
