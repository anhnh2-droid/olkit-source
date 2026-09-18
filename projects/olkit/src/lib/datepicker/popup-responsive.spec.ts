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

  const datRongMan = (w: number): void => {
    Object.defineProperty(window, 'innerWidth', { value: w, configurable: true });
    window.dispatchEvent(new Event('resize'));
  };

  const rongManGoc = window.innerWidth;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OlDatepickerPopup],
      providers: [OlDatepickerStateService],
    }).compileComponents();
  });

  afterEach(() => {
    Object.defineProperty(window, 'innerWidth', { value: rongManGoc, configurable: true });
  });

  describe('showTwoMonths', () => {
    /**
     * `dualMonth` là Ý ĐỊNH của người dùng, `showTwoMonths` là thứ VẼ ĐƯỢC.
     * Không được sửa input của họ — chỉ quyết định cách vẽ.
     */
    it('màn rộng: tôn trọng dualMonth', () => {
      datRongMan(1440);
      fixture = TestBed.createComponent(OlDatepickerPopup);
      fixture.componentRef.setInput('dualMonth', true);
      fixture.detectChanges();

      expect(fixture.componentInstance.showTwoMonths()).toBe(true);
      // input của người dùng KHÔNG bị đổi
      expect(fixture.componentInstance.dualMonth()).toBe(true);
    });

    it('màn hẹp: thu về MỘT lịch dù dualMonth vẫn true', () => {
      datRongMan(375);
      fixture = TestBed.createComponent(OlDatepickerPopup);
      fixture.componentRef.setInput('dualMonth', true);
      fixture.detectChanges();

      expect(fixture.componentInstance.showTwoMonths()).toBe(false);
      expect(fixture.componentInstance.dualMonth()).toBe(true);
    });

    it('dualMonth false thì màn rộng mấy cũng một lịch', () => {
      datRongMan(1920);
      fixture = TestBed.createComponent(OlDatepickerPopup);
      fixture.componentRef.setInput('dualMonth', false);
      fixture.detectChanges();

      expect(fixture.componentInstance.showTwoMonths()).toBe(false);
    });

    /** Đổi cỡ cửa sổ phải cập nhật ngay, không đợi mở lại popup. */
    it('thu nhỏ cửa sổ đang mở thì tự về một lịch', () => {
      datRongMan(1440);
      fixture = TestBed.createComponent(OlDatepickerPopup);
      fixture.componentRef.setInput('dualMonth', true);
      fixture.detectChanges();
      expect(fixture.componentInstance.showTwoMonths()).toBe(true);

      datRongMan(375);
      fixture.detectChanges();
      expect(fixture.componentInstance.showTwoMonths()).toBe(false);

      // và nới ra thì quay lại hai lịch
      datRongMan(1440);
      fixture.detectChanges();
      expect(fixture.componentInstance.showTwoMonths()).toBe(true);
    });

    it('DOM: màn hẹp chỉ render một ol-day-view', () => {
      datRongMan(375);
      fixture = TestBed.createComponent(OlDatepickerPopup);
      fixture.componentRef.setInput('dualMonth', true);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelectorAll('ol-day-view').length).toBe(1);
    });

    it('DOM: màn rộng render hai ol-day-view', () => {
      datRongMan(1440);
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
      datRongMan(1440);
      fixture = TestBed.createComponent(OlDatepickerPopup);
      fixture.componentRef.setInput('dualMonth', true);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const luoi = el.querySelectorAll('ol-day-view .flex.flex-col.min-h-59');
      expect(el.querySelectorAll('ol-day-view').length).toBe(2);
      expect(luoi.length).toBe(2);
    });

    /** Một lịch thì không ghim — ghim sẽ chừa khoảng trống thừa dưới đáy. */
    it('chế độ một tháng: KHÔNG ghim chiều cao', () => {
      datRongMan(1440);
      fixture = TestBed.createComponent(OlDatepickerPopup);
      fixture.componentRef.setInput('dualMonth', false);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelectorAll('ol-day-view').length).toBe(1);
      expect(el.querySelectorAll('ol-day-view .flex.flex-col.min-h-59').length).toBe(0);
    });

    it('màn hẹp thu về một lịch thì cũng không ghim', () => {
      datRongMan(375);
      fixture = TestBed.createComponent(OlDatepickerPopup);
      fixture.componentRef.setInput('dualMonth', true);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelectorAll('ol-day-view').length).toBe(1);
      expect(el.querySelectorAll('ol-day-view .flex.flex-col.min-h-59').length).toBe(0);
    });
  });

  describe('trackPopupMaxHeight', () => {
    let neo: HTMLElement;
    let panel: HTMLElement;
    let go: (() => void) | null = null;

    beforeEach(() => {
      neo = document.createElement('div');
      panel = document.createElement('div');
      document.body.append(neo, panel);
    });

    afterEach(() => {
      go?.();
      go = null;
      neo.remove();
      panel.remove();
    });

    /** Neo ở giữa màn: trần phải là chỗ trống BÊN DƯỚI, không phải cả màn. */
    it('đặt trần theo chỗ trống dưới ô neo', () => {
      vi.spyOn(neo, 'getBoundingClientRect').mockReturnValue({
        top: 300,
        bottom: 340,
        left: 0,
        right: 100,
        width: 100,
        height: 40,
        x: 0,
        y: 300,
        toJSON: () => ({}),
      } as DOMRect);
      Object.defineProperty(window, 'innerHeight', { value: 812, configurable: true });

      go = trackPopupMaxHeight(neo, panel);

      // 812 - 340 - 12 (lề) = 460
      expect(panel.style.getPropertyValue('--ol-dp-max-height')).toBe('460px');
    });

    /** Neo sát đáy: chỗ dưới âm, phải lấy chỗ TRÊN chứ không trả số vô nghĩa. */
    it('ô neo sát đáy màn vẫn cho trần dùng được', () => {
      vi.spyOn(neo, 'getBoundingClientRect').mockReturnValue({
        top: 760,
        bottom: 800,
        left: 0,
        right: 100,
        width: 100,
        height: 40,
        x: 0,
        y: 760,
        toJSON: () => ({}),
      } as DOMRect);
      Object.defineProperty(window, 'innerHeight', { value: 812, configurable: true });

      go = trackPopupMaxHeight(neo, panel);

      const tran = parseInt(panel.style.getPropertyValue('--ol-dp-max-height'), 10);
      // chỗ dưới chỉ còn 0px -> phải rơi về chỗ trên (760-12=748), không âm
      expect(tran).toBeGreaterThan(0);
      expect(tran).toBeLessThanOrEqual(812);
    });

    it('không bao giờ trả trần nhỏ hơn mức tối thiểu', () => {
      vi.spyOn(neo, 'getBoundingClientRect').mockReturnValue({
        top: 5,
        bottom: 10,
        left: 0,
        right: 100,
        width: 100,
        height: 5,
        x: 0,
        y: 5,
        toJSON: () => ({}),
      } as DOMRect);
      Object.defineProperty(window, 'innerHeight', { value: 100, configurable: true });

      go = trackPopupMaxHeight(neo, panel);

      expect(parseInt(panel.style.getPropertyValue('--ol-dp-max-height'), 10)).toBe(240);
    });

    it('gỡ xong thì xoá biến và ngừng cập nhật', () => {
      go = trackPopupMaxHeight(neo, panel);
      expect(panel.style.getPropertyValue('--ol-dp-max-height')).not.toBe('');

      go();
      go = null;
      expect(panel.style.getPropertyValue('--ol-dp-max-height')).toBe('');

      // ĐỐI CHỨNG: sau khi gỡ, resize không được đặt lại biến
      window.dispatchEvent(new Event('resize'));
      expect(panel.style.getPropertyValue('--ol-dp-max-height')).toBe('');
    });

    it('cuộn trang thì cập nhật lại trần', () => {
      let bottom = 340;
      vi.spyOn(neo, 'getBoundingClientRect').mockImplementation(
        () =>
          ({
            top: bottom - 40,
            bottom,
            left: 0,
            right: 100,
            width: 100,
            height: 40,
            x: 0,
            y: bottom - 40,
            toJSON: () => ({}),
          }) as DOMRect,
      );
      Object.defineProperty(window, 'innerHeight', { value: 812, configurable: true });

      go = trackPopupMaxHeight(neo, panel);
      const truoc = panel.style.getPropertyValue('--ol-dp-max-height');

      bottom = 600;
      window.dispatchEvent(new Event('scroll'));
      const sau = panel.style.getPropertyValue('--ol-dp-max-height');

      expect(sau).not.toBe(truoc);
      // Chỗ dưới còn 812-600-12 = 200, nhưng chỗ TRÊN là 600-40-12 = 548 lớn
      // hơn, nên hàm lấy 548 — đúng luật "ô neo gần đáy thì dùng chỗ trên".
      expect(parseInt(sau, 10)).toBe(548);
    });
  });
});
