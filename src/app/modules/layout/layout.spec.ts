import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LayoutComponent } from './layout';

/**
 * Spec đầu tiên cho sidebar. Ba lỗi bị khoá lại ở đây đều KHÔNG được build hay
 * test nào chặn trước đó — chúng chỉ lộ ra khi đo DOM thật:
 *
 *  1. Mười badge mang mã node Figma (3279, 3284, 3304…) hiện y nguyên cho người
 *     dùng cạnh tên mục, lẫn lộn với badge `New` vốn có nghĩa khác hẳn.
 *  2. Mười ba trường `icon` khai trong dữ liệu mà template chỉ render cho đúng
 *     một nhóm — mười ba icon kia không bao giờ hiện.
 *  3. Sáu khối HTML lặp nhau, thêm một nhóm phải sửa ba chỗ.
 */
describe('LayoutComponent — sidebar', () => {
  let fixture: ComponentFixture<LayoutComponent>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LayoutComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(LayoutComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('dựng hai nhóm phẳng, số đếm khớp danh sách', () => {
    const nhom = fixture.componentInstance.sidebarGroups;
    expect(nhom.length).toBe(2);
    expect(nhom.map((n) => n.label)).toEqual(['NỀN TẢNG', 'COMPONENT']);
    // 51 sau khi thêm mục `select` (2026-09-18). Con số này là MỐC ĐO, không
    // phải ràng buộc thiết kế: thêm trang docs thì cập nhật, và nó tồn tại để
    // bắt trường hợp mục biến mất khỏi sidebar mà không ai để ý.
    expect(nhom.map((n) => n.items.length)).toEqual([10, 51]);
  });

  /** Blocks tách khỏi CƠ BẢN thành mục cấp cao riêng, đặt trên mọi nhóm. */
  it('Blocks là mục cấp cao riêng, không nằm trong nhóm nào', () => {
    const moiMuc = fixture.componentInstance.sidebarGroups.flatMap((n) => n.items);
    expect(moiMuc.some((m) => m.id === 'blocks')).toBe(false);
    expect(fixture.componentInstance.topLevel.map((m) => m.id)).toContain('blocks');
  });

  /**
   * Badge chỉ còn dùng cho nhãn có nghĩa với người đọc. Mã node Figma là dữ
   * liệu nội bộ của người thiết kế, không phải thứ để hiện trên giao diện.
   */
  it('không mục nào mang badge là con số', () => {
    const soHieu = [
      ...fixture.componentInstance.sidebarGroups.flatMap((n) => n.items),
      ...fixture.componentInstance.topLevel,
    ].filter((m) => m.badge && /^\d+$/.test(m.badge));
    expect(soHieu.map((m) => `${m.id}=${m.badge}`)).toEqual([]);
  });

  it('badge còn lại đều là nhãn chữ', () => {
    const badge = fixture.componentInstance.sidebarGroups
      .flatMap((n) => n.items)
      .filter((m) => m.badge)
      .map((m) => m.badge);
    expect(badge.length).toBeGreaterThan(0);
    expect(badge.every((b) => /^[A-Za-zÀ-ỹ]/.test(b!))).toBe(true);
  });

  /**
   * Mọi mục PHẢI khai icon, và template phải render icon cho MỌI nhóm. Bản
   * trước khai 13 icon rồi chỉ render nhóm đầu — đo DOM ra 0 icon trong sidebar
   * sau khi mở hết 50 link.
   */
  it('mọi mục đều khai icon', () => {
    const thieu = [
      ...fixture.componentInstance.sidebarGroups.flatMap((n) => n.items),
      ...fixture.componentInstance.topLevel,
    ].filter((m) => !m.icon);
    expect(thieu.map((m) => m.id)).toEqual([]);
  });

  it('mở hết nhóm thì mỗi link đều có icon', () => {
    // Angular biến [routerLink] thành href — trên DOM KHÔNG còn thuộc tính
    // routerLink nào để neo vào.
    const link = [...el.querySelectorAll('aside a[href]')];
    expect(link.length).toBeGreaterThan(50);
    const khongIcon = link.filter((a) => !a.querySelector('ol-icon'));
    expect(khongIcon.length).toBe(0);
  });

  /**
   * COMPONENT xếp A→Z theo TÊN TIẾNG VIỆT. Khoá sắp xếp phải thay `đ` -> `d`
   * bằng tay: `đ` không phải `d` cộng dấu phụ nên `NFD` không tách được, để
   * nguyên thì "Đánh giá sao" nhảy lên trước "Autocomplete".
   */
  it('nhóm COMPONENT xếp A→Z theo tên tiếng Việt', () => {
    const comp = fixture.componentInstance.componentList.map((m) => m.name);
    const khoa = (t: string) =>
      t
        .toLowerCase()
        .replace(/đ/g, 'd')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
    const lech = comp.filter((x, i) => i > 0 && khoa(comp[i - 1]) > khoa(x));
    expect(lech).toEqual([]);

    // ĐỐI CHỨNG DƯƠNG: phép kiểm thấy được thứ tự sai.
    const xau = ['Zebra', 'Alpha'];
    expect(xau.filter((x, i) => i > 0 && khoa(xau[i - 1]) > khoa(x))).toEqual(['Alpha']);
  });

  it('đường dẫn không trùng nhau trên toàn sidebar', () => {
    const path = [
      ...fixture.componentInstance.sidebarGroups.flatMap((n) => n.items),
      ...fixture.componentInstance.topLevel,
    ].map((m) => m.path);
    expect(path.length).toBe(new Set(path).size);
  });

  it('bảng lệnh dựng từ cùng nguồn dữ liệu với sidebar', () => {
    const c = fixture.componentInstance;
    const g = c.commandGroups();
    expect(g.map((x) => x.label)).toEqual(['Nền tảng', 'Component']);
    // một nguồn, hai chỗ hiển thị: số mục phải khớp sidebar
    expect(g.map((x) => x.items.length)).toEqual(c.sidebarGroups.map((n) => n.items.length));
  });

  /**
   * Mũi tên `↳` từng đứng đầu 49 tên mục. Nó là ký tự trang trí giả làm phân
   * cấp — phân cấp thật đã có sẵn nhờ nhóm, nên mũi tên chỉ gây nhiễu khi đọc
   * và khi tìm trong bảng lệnh. Khoá ở NGUỒN chứ không ở chỗ hiển thị.
   */
  it('không mục nào mang ký tự mũi tên trang trí', () => {
    const c = fixture.componentInstance;
    const moiMuc = c.sidebarGroups.flatMap((n) => n.items).concat(c.topLevel);
    expect(moiMuc.length).toBeGreaterThan(50);
    expect(moiMuc.filter((m) => /[↳→⤷]/.test(m.name))).toEqual([]);
  });

  /**
   * Sidebar không còn nút gập: sáu nhóm gập cũ bắt người đọc nhớ component nằm
   * nhóm nào mới tìm được, và mỗi lần điều hướng lại đóng năm nhóm còn lại.
   */
  it('mọi mục hiện sẵn, không có nút gập', () => {
    const c = fixture.componentInstance;
    expect(c.sidebarGroups.length).toBe(2);
    expect(el.querySelectorAll('aside button[aria-expanded]').length).toBe(0);

    const tong = c.sidebarGroups.reduce((a, n) => a + n.items.length, 0) + c.topLevel.length;
    expect(el.querySelectorAll('aside a[href]').length).toBe(tong);
  });

  /**
   * Sidebar ẩn bằng `-translate-x-full` — nó chỉ DỊCH HÌNH ẢNH, không gỡ khỏi
   * luồng tiêu điểm. Đo khung hẹp trước khi sửa (2026-09-16): 62 liên kết nằm
   * ngoài mép trái (tâm x = -150) vẫn `visibility: visible` và vẫn nhận
   * `.focus()` thật — người dùng bàn phím phải Tab qua 62 mục vô hình mới tới
   * được nội dung. Không build hay test nào chặn được.
   *
   * KHÔNG khoá theo `!sidebarOpen()` đơn thuần: ở bậc `md:` sidebar LUÔN hiện
   * nhờ `md:translate-x-0` dù cờ đó là `false`, nên làm vậy sẽ chặn nhầm
   * sidebar trên desktop — đo thật: desktop phải ra `inert: false`.
   */
  describe('sidebar ẩn phải được gỡ khỏi luồng tiêu điểm', () => {
    const aside = () => el.querySelector('aside') as HTMLElement;
    const dat = (desktop: boolean, mo: boolean) => {
      fixture.componentInstance.desktop.set(desktop);
      fixture.componentInstance.sidebarOpen.set(mo);
      fixture.detectChanges();
    };

    it('khung hẹp + đóng: có inert và aria-hidden', () => {
      dat(false, false);
      expect(fixture.componentInstance.sidebarInert()).toBe(true);
      expect(aside().hasAttribute('inert')).toBe(true);
      expect(aside().getAttribute('aria-hidden')).toBe('true');
    });

    it('khung hẹp + MỞ: gỡ inert, nếu không người dùng không bấm được gì', () => {
      dat(false, true);
      expect(fixture.componentInstance.sidebarInert()).toBe(false);
      expect(aside().hasAttribute('inert')).toBe(false);
      expect(aside().getAttribute('aria-hidden')).toBeNull();
    });

    it('DESKTOP + cờ đóng: KHÔNG inert — sidebar vẫn hiện nhờ md:translate-x-0', () => {
      dat(true, false);
      expect(fixture.componentInstance.sidebarInert()).toBe(false);
      expect(aside().hasAttribute('inert')).toBe(false);
    });

    it('desktop + mở: không inert', () => {
      dat(true, true);
      expect(fixture.componentInstance.sidebarInert()).toBe(false);
    });
  });
});
