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

  const moMoiNhom = () => {
    for (const n of fixture.componentInstance.sidebarGroups) n.expanded.set(true);
    fixture.detectChanges();
  };

  it('dựng đủ sáu nhóm, mỗi nhóm có tên và số đếm khớp danh sách', () => {
    const nhom = fixture.componentInstance.sidebarGroups;
    expect(nhom.length).toBe(6);
    expect(nhom.map((n) => n.label)).toEqual([
      'NỀN TẢNG',
      'CƠ BẢN',
      'BIỂU MẪU',
      'ĐIỀU HƯỚNG',
      'HIỂN THỊ',
      'PHẢN HỒI',
    ]);
    expect(nhom.map((n) => n.items.length)).toEqual([10, 8, 8, 8, 13, 12]);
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
    moMoiNhom();
    // Angular biến [routerLink] thành href — trên DOM KHÔNG còn thuộc tính
    // routerLink nào để neo vào.
    const link = [...el.querySelectorAll('aside a[href]')];
    expect(link.length).toBeGreaterThan(50);
    const khongIcon = link.filter((a) => !a.querySelector('ol-icon'));
    expect(khongIcon.length).toBe(0);
  });

  it('nhóm gập lại thì không render mục nào của nhóm đó', () => {
    const nhom = fixture.componentInstance.sidebarGroups;
    moMoiNhom();
    const truoc = el.querySelectorAll('aside a[href]').length;

    nhom[0].expanded.set(false);
    fixture.detectChanges();
    expect(el.querySelectorAll('aside a[href]').length).toBe(truoc - nhom[0].items.length);
  });

  it('đường dẫn không trùng nhau trên toàn sidebar', () => {
    const path = [
      ...fixture.componentInstance.sidebarGroups.flatMap((n) => n.items),
      ...fixture.componentInstance.topLevel,
    ].map((m) => m.path);
    expect(path.length).toBe(new Set(path).size);
  });

  it('bảng lệnh vẫn dựng đủ nhóm từ cùng nguồn dữ liệu', () => {
    const g = fixture.componentInstance.commandGroups();
    expect(g.length).toBeGreaterThanOrEqual(6);
  });

  /**
   * Mũi tên `↳` từng đứng đầu 49 tên mục. Nó là ký tự trang trí giả làm phân
   * cấp — phân cấp thật đã có sẵn nhờ nhóm, nên mũi tên chỉ gây nhiễu khi đọc
   * và khi tìm trong bảng lệnh. Khoá ở NGUỒN chứ không ở chỗ hiển thị.
   */
  it('không mục nào trong sáu nhóm mang ký tự mũi tên trang trí', () => {
    const c = fixture.componentInstance;
    const moiMuc = c.sidebarGroups.flatMap((n) => n.items).concat(c.topLevel);
    expect(moiMuc.length).toBeGreaterThan(50);
    expect(moiMuc.filter((m) => /[↳→⤷]/.test(m.name))).toEqual([]);
  });

  /**
   * Sáu nhóm phải mở sẵn. Đóng hết thì sidebar chỉ hiện 9 liên kết trên tổng
   * 60 mục — đo DOM trước khi sửa.
   */
  it('sáu nhóm mở sẵn để thấy được phân cấp', () => {
    const c = fixture.componentInstance;
    expect(c.sidebarGroups.length).toBe(6);
    expect(c.sidebarGroups.filter((n) => !n.expanded())).toEqual([]);
  });
});
