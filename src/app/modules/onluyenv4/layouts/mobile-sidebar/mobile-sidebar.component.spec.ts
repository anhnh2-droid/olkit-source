import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { MobileSidebarComponent } from './mobile-sidebar.component';
import { CurrentUserService } from '../../common/services/current-user.service';

/**
 * Điều hướng mobile — navbar đáy + tấm menu.
 *
 * `primaryItems()` lấy 4 mục đầu nhóm chính lên navbar đáy, `overflowItems()`
 * gom phần còn lại CỘNG nhóm phụ vào tấm menu. Sót nhóm phụ là những mục đó
 * biến mất hoàn toàn trên mobile — không thanh bên nào chứa chúng nữa.
 *
 * `menuOpen` là `model()` do khung giữ; ở đây kiểm phần tấm tự làm (mở khi
 * bấm Menu, đóng khi chọn mục). Đóng khi chuyển trang / sang desktop kiểm ở
 * `layout.component.spec.ts`.
 */
describe('MobileSidebarComponent', () => {
  let fixture: ComponentFixture<MobileSidebarComponent>;
  let component: MobileSidebarComponent;
  let currentUser: CurrentUserService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MobileSidebarComponent],
      // Route BẮT HẾT, không phải mảng rỗng.
      //
      // Bên dưới có ca `row.click()` bấm vào một `<a routerLink>` của tấm menu
      // (trỏ `/onluyenv4/...`, xem `nav-menus.ts`). Cú bấm kích hoạt điều
      // hướng THẬT; với `provideRouter([])` thì không route nào khớp và phép
      // điều hướng thất bại BẤT ĐỒNG BỘ — tới nơi sau khi Vitest đã huỷ
      // TestBed, nên nổi lên thành `NG0205: Injector has already been
      // destroyed`, không quy được về test nào.
      //
      // Đã đo: chỉ DỰNG `[routerLink]` thì vô hại, kể cả route nhiều đoạn.
      // Chính cú BẤM mới là nguyên nhân. Test vẫn xanh 34/34 nên không ai
      // thấy, chỉ có dòng "Errors 1" kèm cảnh báo dương tính giả.
      // `check:spec-router` gác chuyện này.
      providers: [provideRouter([{ path: '**', children: [] }])],
    }).compileComponents();

    currentUser = TestBed.inject(CurrentUserService);
    // Service giữ quyền ở tầng gốc nên KHÔNG tự đặt lại giữa các test.
    currentUser.setRole('student');

    fixture = TestBed.createComponent(MobileSidebarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('mục đang mở tô màu brand và mang `aria-current`', () => {
    const first = component.primaryItems()[0];
    fixture.componentRef.setInput('activeId', first.id);
    fixture.detectChanges();

    const tab = (fixture.nativeElement as HTMLElement).querySelector(
      `nav a[aria-label="${first.label}"]`,
    ) as HTMLElement;
    expect(tab.getAttribute('aria-current')).toBe('page');
    expect(tab.className).toContain('text-fg-brand');
  });

  describe('navbar đáy — mobile', () => {
    const navbar = (f: ComponentFixture<MobileSidebarComponent>) =>
      (f.nativeElement as HTMLElement).querySelector(
        'nav[aria-label="Điều hướng chính"]',
      ) as HTMLElement;

    it('có 5 ô: 4 liên kết chức năng + nút Menu', () => {
      const bar = navbar(fixture);

      // Bốn mục là `<a routerLink>` chứ không `<button>`: điều hướng phải mở
      // được bằng chuột giữa và Ctrl+bấm, và trình đọc màn hình phải đọc
      // chúng là liên kết. `<button>` mất cả hai.
      expect(bar.querySelectorAll('a').length).toBe(4);
      // Nút Menu KHÔNG điều hướng, nó đóng/mở một vùng — nên vẫn là `<button>`
      expect(bar.querySelectorAll('button').length).toBe(1);
    });

    it('ẩn từ `md` trở lên, `fixed` bám đáy màn chứ không `sticky`', () => {
      const cls = navbar(fixture).className;

      expect(cls).toContain('md:hidden');
      expect(cls).toContain('fixed');
      expect(cls).toContain('bottom-0');
      // `sticky` cần nằm trong dòng chảy cuộn; navbar phải bám đáy MÀN HÌNH
      // kể cả khi nội dung ngắn hơn một màn.
      expect(cls).not.toContain('sticky');
    });

    it('4 mục lấy từ đầu nhóm chính, không phải cờ khai riêng', () => {
      const main = component.config().groups.find((g) => g.section === 'main')!.items;

      expect(component.primaryItems().length).toBe(4);
      expect(component.primaryItems().map((i) => i.id)).toEqual(main.slice(0, 4).map((i) => i.id));
    });

    it('đổi quyền thì 4 mục đổi theo, không cần sửa dữ liệu', () => {
      const beforeIds = component.primaryItems().map((i) => i.id);

      currentUser.setRole('teacher');
      fixture.detectChanges();

      expect(component.primaryItems().map((i) => i.id)).not.toEqual(beforeIds);
      expect(component.primaryItems().length).toBe(4);
    });

    it('hiện `shortLabel` nhưng `aria-label` giữ tên đầy đủ', () => {
      const longName = component.primaryItems().find((i) => i.shortLabel);
      expect(longName).toBeTruthy(); // đối chứng: dữ liệu mẫu phải có ít nhất một

      const tab = [...navbar(fixture).querySelectorAll('a')].find(
        (a) => a.getAttribute('aria-label') === longName!.label,
      );
      expect(tab).toBeTruthy();
      expect(tab!.textContent).toContain(longName!.shortLabel);
      expect(tab!.textContent).not.toContain(longName!.label);
    });
  });

  describe('tấm menu mobile', () => {
    it('mặc định đóng — không render gì, không chỉ ẩn bằng class', () => {
      // Ẩn bằng `hidden` thì các nút bên trong vẫn tab tới được dù không thấy
      expect(component.menuOpen()).toBe(false);
      expect(fixture.nativeElement.querySelector('#mobile-menu-sheet')).toBeNull();
    });

    it('bấm nút Menu thì mở', () => {
      const menuButton = fixture.nativeElement.querySelector(
        'button[aria-controls="mobile-menu-sheet"]',
      ) as HTMLButtonElement;

      menuButton.click();
      fixture.detectChanges();

      expect(component.menuOpen()).toBe(true);
      expect(fixture.nativeElement.querySelector('#mobile-menu-sheet')).toBeTruthy();
      expect(menuButton.getAttribute('aria-expanded')).toBe('true');
    });

    it('chứa NỐT nhóm phụ, không chỉ phần đuôi nhóm chính', () => {
      const footerItems = component
        .config()
        .groups.filter((g) => g.section !== 'main')
        .flatMap((g) => g.items);
      expect(footerItems.length).toBeGreaterThan(0); // đối chứng: dữ liệu mẫu có nhóm phụ

      const inSheet = component.overflowItems().map((i) => i.id);
      for (const item of footerItems) {
        // Sót nhóm phụ là những mục đó biến mất hẳn trên mobile
        expect(inSheet).toContain(item.id);
      }
    });

    it('primary và overflow không chồng nhau và phủ hết mọi mục', () => {
      const allIds = component
        .config()
        .groups.flatMap((g) => g.items)
        .map((i) => i.id);
      const split = [
        ...component.primaryItems().map((i) => i.id),
        ...component.overflowItems().map((i) => i.id),
      ];

      expect(split.length).toBe(allIds.length);
      expect(new Set(split).size).toBe(split.length); // không mục nào lặp
      expect([...split].sort()).toEqual([...allIds].sort());
    });

    it('chọn một mục thì đóng tấm lại', () => {
      component.menuOpen.set(true);
      fixture.detectChanges();

      const item = component.overflowItems()[0];
      const row = [...fixture.nativeElement.querySelectorAll('#mobile-menu-sheet a')].find(
        (a: HTMLElement) => a.textContent?.trim() === item.label,
      ) as HTMLAnchorElement;
      expect(row).toBeTruthy();

      // Đường dẫn phải khớp `route` trong dữ liệu menu — lệch thì bấm ra
      // trang trắng và không có gì báo lỗi.
      expect(row.getAttribute('href')).toBe(item.route);

      row.click();
      fixture.detectChanges();

      // `activeId` nay suy từ đường dẫn, mà router trong test không thật sự
      // điều hướng — nên chỉ kiểm phần thuộc về component: tấm menu đóng lại.
      expect(component.menuOpen()).toBe(false);
    });

    it('chữ cái tài khoản lấy HAI TỪ CUỐI — tên Việt đặt họ trước', () => {
      // "Nguyễn Nhật Linh" phải ra "NL", không phải "NN"
      expect(component.userInitials()).toBe('NL');
    });

    /**
     * Đổi quyền KHÔNG còn tự đóng tấm menu.
     *
     * Trước đây `setRole` nằm trên chính component nên nó tự đóng. Nay quyền
     * do `CurrentUserService` giữ, và component chỉ đọc — service không được
     * phép với tay vào trạng thái giao diện của một component cụ thể.
     *
     * Tấm menu đóng khi ĐIỀU HƯỚNG (`NavigationEnd`), đó mới là lúc người
     * dùng thực sự rời khỏi nó.
     */
    it('đổi quyền thì menu đổi nội dung, tấm vẫn do điều hướng đóng', () => {
      const beforeIds = component.overflowItems().map((item) => item.id);

      currentUser.setRole('parent');
      fixture.detectChanges();

      expect(component.overflowItems().map((item) => item.id)).not.toEqual(beforeIds);
    });
  });
});
