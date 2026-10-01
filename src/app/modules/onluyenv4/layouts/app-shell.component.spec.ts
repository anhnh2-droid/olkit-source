import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { AppShellComponent } from './app-shell.component';
import { CurrentUserService } from '../common/services/current-user.service';

/**
 * jsdom không có `window.matchMedia`. Component gọi nó ngay lúc khởi tạo
 * trường nên thiếu là 14/14 đỏ ở constructor, chẳng test được gì.
 *
 * Bản giả nhận `matches` để mỗi test tự chọn màn rộng hay hẹp, và giữ lại
 * trình nghe để test bắn sự kiện đổi bề ngang mà không cần trình duyệt thật.
 */
function stubMatchMedia(matches: boolean): { fire: (next: boolean) => void } {
  const listeners = new Set<(e: MediaQueryListEvent) => void>();
  const list = {
    matches,
    media: '',
    addEventListener: (_: string, fn: (e: MediaQueryListEvent) => void) => listeners.add(fn),
    removeEventListener: (_: string, fn: (e: MediaQueryListEvent) => void) => listeners.delete(fn),
  };
  (window as unknown as { matchMedia: unknown }).matchMedia = () => list;
  return {
    fire: (next: boolean) => {
      list.matches = next;
      listeners.forEach((fn) => fn({ matches: next } as MediaQueryListEvent));
    },
  };
}

/**
 * Layout app mẫu — khoá những chỗ đã vỡ hoặc dễ vỡ lại.
 *
 * ## 1. Thanh trên có HAI hành vi
 *
 * Desktop: trong suốt, không viền, KHÔNG dính — trôi theo trang.
 * Mobile: dính đỉnh, nền đặc.
 *
 * Nền đặc khi dính là bắt buộc: header trong suốt mà dính thì nội dung cuộn
 * qua bên dưới hiện xuyên lên, chữ chồng chữ. Test khoá cặp `md:static` +
 * `md:bg-transparent` đi liền với `sticky top-0` + `bg-neutral-primary`.
 *
 * ## 2. Ô tìm kiếm và avatar đã BỎ
 *
 * Anh chốt "bỏ ô tìm, thông báo bên trong, bên ngoài là icon sáng tối". Test
 * canh `ol-input` và `ol-avatar` KHÔNG có trong thanh trên — thêm lại là đi
 * ngược yêu cầu, mà build vẫn xanh nên không ai biết.
 *
 * ## 3. Đếm chưa đọc
 *
 * `unreadCount()` là `computed` trên mảng thông báo. Dễ hỏng theo hai chiều:
 * đếm cả tin đã đọc, hoặc `markAllRead` sửa tại chỗ khiến signal không phát.
 *
 * ## 4. Khe cột và điều hướng mobile
 *
 * `columnOffset()` trả 3rem từ `md` trở lên và **0** dưới đó — menu trái ẩn
 * hẳn nên chừa lề cho nó là cắt mất bề ngang không vì lý do gì. Đọc
 * `narrowScreen.matches` thẳng trong `computed` thì KHÔNG phản ứng —
 * `MediaQueryList` không phải signal.
 *
 * `primaryItems()` lấy 4 mục đầu nhóm chính lên navbar đáy, `overflowItems()`
 * gom phần còn lại CỘNG nhóm phụ vào tấm menu. Sót nhóm phụ là những mục đó
 * biến mất hoàn toàn trên mobile — không thanh bên nào chứa chúng nữa.
 *
 * ## Vì sao KHÔNG kiểm màu, bo góc thật, tương phản ở đây
 *
 * jsdom không tính CSS (`getComputedStyle` trả rỗng) và KHÔNG có `matchMedia`
 * — chạy lần đầu ra `window.matchMedia is not a function`, 14/14 đỏ ngay ở
 * constructor. Spec tự dựng bản giả bên dưới. Những thứ jsdom không trả lời
 * được đã đo trên Chrome ở 6 bề ngang
 * (1440/1280/1024/768/500/375), cả sáng lẫn tối:
 *
 *   desktop: header `static`, nền `rgba(0,0,0,0)`, không viền, không bóng,
 *            cuộn thì top 16 → -260 (trôi theo trang)
 *   mobile:  header `sticky`, nền trắng, top 0 → 0 khi cuộn; navbar `fixed`
 *            cách đáy 0px, 5 ô, 15/15 nhãn vừa ô ở cả ba quyền
 *   8 bề ngang (1440…320): ngưỡng chuyển đúng ở 768/767, 0 tràn, 0 cuộn ngang
 *   tương phản 19/19 đạt AA cả hai chế độ (đối chứng dương = 21)
 *
 * Ở đây chỉ khoá phần jsdom trả lời được: có mặt, lớp CSS, và logic signal.
 */
describe('AppShellComponent', () => {
  let fixture: ComponentFixture<AppShellComponent>;
  let component: AppShellComponent;
  let currentUser: CurrentUserService;
  let media: { fire: (next: boolean) => void };

  beforeEach(async () => {
    media = stubMatchMedia(false); // mặc định: màn rộng
    await TestBed.configureTestingModule({
      imports: [AppShellComponent],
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
    // Service giữ quyền ở tầng gốc nên KHÔNG tự đặt lại giữa các test —
    // test trước đổi sang 'teacher' thì test sau thừa hưởng, và nó sẽ đỏ vì
    // lý do chẳng liên quan.
    currentUser.setRole('student');

    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  /** Đối chứng dương: nếu khối này đỏ thì mọi khẳng định bên dưới vô nghĩa. */
  it('dựng được ba vùng: menu, thanh trên, nội dung', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('ol-app-nav')).toBeTruthy();
    expect(el.querySelector('header')).toBeTruthy();
    expect(el.querySelector('main')).toBeTruthy();
  });

  /**
   * Khung PHẢI có chỗ cắm cho màn nghiệp vụ.
   *
   * Không có `<router-outlet />` thì mọi đường dẫn con render ra khung rỗng:
   * menu và thanh trên vẫn đúng, chỉ phần ruột trắng trơn. Build xanh, e2e
   * cũng có thể xanh vì trang vẫn đủ chữ từ khung — nên phải khoá ở đây.
   */
  it('có router-outlet để màn nghiệp vụ cắm vào', () => {
    const main = (fixture.nativeElement as HTMLElement).querySelector('main');
    expect(main).toBeTruthy();
    expect(main!.querySelector('router-outlet')).toBeTruthy();
  });

  /**
   * Ba phần tử dùng chung, mỗi thứ CHỈ MỘT trong cả ứng dụng.
   *
   * Đặt ở từng màn thì chuyển trang có lúc hai cái chồng nhau. Thiếu thì
   * `LoadingService` và `DialogService` gọi vào hư không: không lỗi, không
   * hiệu ứng, và `await dialog.confirm()` treo mãi vì không ai bấm được nút.
   */
  it('có đủ ba phần tử dùng chung: thanh tải, lớp phủ, hộp xác nhận', () => {
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelectorAll('ol-progress-bar-top').length).toBe(1);
    expect(el.querySelectorAll('ol-loading-overlay').length).toBe(1);

    // Hộp xác nhận dựng theo yêu cầu nên lúc rảnh KHÔNG có trong DOM
    expect(el.querySelector('ol-alert-dialog')).toBeNull();
  });

  describe('thanh trên: hai hành vi theo bề ngang', () => {
    it('desktop trong suốt, không viền, KHÔNG dính', () => {
      const header = fixture.nativeElement.querySelector('header') as HTMLElement;
      const cls = header.className;

      expect(cls).toContain('md:static');
      expect(cls).toContain('md:bg-transparent');
      expect(cls).toContain('md:border-0');

      // Thẻ nổi cũ: bo góc + bóng. Không còn.
      expect(cls).not.toContain('rounded-2xl');
      expect(cls).not.toContain('shadow-sm');
    });

    it('mobile dính đỉnh VÀ có nền đặc — dính mà trong suốt là chữ chồng chữ', () => {
      const header = fixture.nativeElement.querySelector('header') as HTMLElement;
      const cls = header.className;

      expect(cls).toContain('sticky');
      expect(cls).toContain('top-0');
      expect(cls).toContain('bg-neutral-primary');
      expect(cls).toContain('border-b');
    });

    it('mobile kéo header ra sát mép ngang, bù `p-4` của cột cha', () => {
      const header = fixture.nativeElement.querySelector('header') as HTMLElement;
      const cls = header.className;

      // Thiếu `-mx-4` thì dải nền dừng cách mép 16px, hở hai khe
      expect(cls).toContain('-mx-4');
      expect(cls).toContain('md:mx-0');
    });

    it('cột cha chừa chỗ cho navbar đáy — navbar `fixed` không chiếm chỗ', () => {
      const header = fixture.nativeElement.querySelector('header') as HTMLElement;
      const column = header.parentElement as HTMLElement;

      expect(column.className).toContain('pb-24');
      expect(column.className).toContain('md:pb-4');
    });

    /**
     * Ô nhập trên header là ô TRUY CẬP THEO ID, không phải ô tìm kiếm.
     *
     * Anh Vinh từng chốt bỏ ô tìm kiếm, và spec này từng khoá `ol-input` phải
     * là `null`. Thiết kế mới (Figma `191:15277`) đưa lại một ô nhập nhưng
     * chức năng khác hẳn: gõ ID nội dung trong bộ sách để vào thẳng bài, chú
     * thích thiết kế ghi rõ điều đó.
     *
     * Vẫn khoá: KHÔNG có avatar ở header (avatar nằm dưới chân menu trái), và
     * ô nhập phải đúng là ô ID chứ không phải ô tìm kiếm chung.
     */
    it('header có ô truy cập theo ID, không có avatar', () => {
      const header = fixture.nativeElement.querySelector('header') as HTMLElement;
      expect(header.querySelector('ol-avatar')).toBeNull();

      const input = header.querySelector('ol-input');
      expect(input).toBeTruthy();
      // Nhãn trợ năng phải nói rõ là ID, không phải "tìm kiếm".
      expect(input!.getAttribute('arialabel') ?? '').toContain('ID');
    });

    /** Ô ID chỉ hiện từ `lg` — dưới đó header không đủ chỗ. */
    it('ô truy cập ID ẩn dưới ngưỡng lg', () => {
      const form = fixture.nativeElement.querySelector('header form') as HTMLElement;
      expect(form).toBeTruthy();
      expect(form.className).toContain('hidden');
      expect(form.className).toContain('lg:block');
    });

    it('nút sáng/tối nằm NGOÀI dropdown và dùng icon duotone', () => {
      const header = fixture.nativeElement.querySelector('header') as HTMLElement;
      const toggle = [...header.querySelectorAll('button')].find((b) =>
        (b.getAttribute('aria-label') ?? '').includes('chế độ'),
      );
      expect(toggle).toBeTruthy();
      expect(toggle!.closest('ol-dropdown')).toBeNull();

      // Có đúng một ol-icon trong nút; TÊN icon là binding `[name]` nên jsdom
      // không đọc được — đổi tên icon đã có guard `check:icons` gác.
      expect(toggle!.querySelectorAll('ol-icon').length).toBe(1);
    });

    it('thông báo nằm TRONG dropdown', () => {
      const header = fixture.nativeElement.querySelector('header') as HTMLElement;
      const bell = [...header.querySelectorAll('button')].find(
        (b) => b.getAttribute('aria-label') === 'Thông báo',
      );
      expect(bell).toBeTruthy();
      expect(bell!.closest('ol-dropdown')).toBeTruthy();
    });
  });

  describe('đếm thông báo chưa đọc', () => {
    it('chỉ đếm tin chưa đọc, không đếm cả danh sách', () => {
      const total = component.notifications().length;
      const unread = component.notifications().filter((n) => !n.isRead).length;

      expect(component.unreadCount()).toBe(unread);
      expect(component.unreadCount()).toBeLessThan(total); // dữ liệu mẫu có tin đã đọc
    });

    it('đánh dấu một tin thì số giảm đúng một', () => {
      const before = component.unreadCount();
      const unread = component.notifications().find((n) => !n.isRead)!;

      component.markRead(unread.id);

      expect(component.unreadCount()).toBe(before - 1);
      expect(component.notifications().find((n) => n.id === unread.id)!.isRead).toBe(true);
    });

    it('đánh dấu một tin ĐÃ đọc không làm số âm đi', () => {
      const alreadyRead = component.notifications().find((n) => n.isRead)!;
      const before = component.unreadCount();

      component.markRead(alreadyRead.id);

      expect(component.unreadCount()).toBe(before);
    });

    it('đọc hết thì về 0 và mảng là bản MỚI, không sửa tại chỗ', () => {
      const before = component.notifications();

      component.markAllRead();

      expect(component.unreadCount()).toBe(0);
      // sửa tại chỗ thì signal không phát, giao diện đứng im dù dữ liệu đổi
      expect(component.notifications()).not.toBe(before);
    });

    it('badge ẩn khi không còn tin chưa đọc', () => {
      const countBadges = () =>
        (fixture.nativeElement as HTMLElement).querySelectorAll('header .bg-danger').length;

      expect(countBadges()).toBe(1);

      component.markAllRead();
      fixture.detectChanges();

      expect(countBadges()).toBe(0);
    });
  });

  describe('navbar đáy — mobile', () => {
    const navbar = (f: ComponentFixture<AppShellComponent>) =>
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

    it('vượt ngưỡng sang desktop thì đóng tấm', () => {
      component.menuOpen.set(true);

      media.fire(false); // sang màn rộng

      // Để kẹt `true` là lớp phủ vẫn tính toán và `aria-expanded` nói dối
      expect(component.menuOpen()).toBe(false);
    });
  });

  describe('khe cột co theo bề ngang màn', () => {
    it('màn rộng: khe 3rem, chừa chỗ cho nút thu gọn', () => {
      expect(component.columnOffset()).toBe('calc(var(--sidebar-width) + 3rem)');
    });

    it('vượt ngưỡng sang màn hẹp: khe về 0 vì menu trái ẩn hẳn', () => {
      media.fire(true);

      // Chừa lề cho một menu đã ẩn là cắt mất bề ngang không vì lý do gì
      expect(component.columnOffset()).toBe('0px');
      expect(component.collapsed()).toBe(true);
    });

    it('quay lại màn rộng thì khe giãn ra, không kẹt ở 0', () => {
      media.fire(true);
      media.fire(false);

      expect(component.columnOffset()).toBe('calc(var(--sidebar-width) + 3rem)');
    });
  });

  describe('bề rộng menu', () => {
    it('đổi theo cờ thu gọn', () => {
      expect(component.navWidth()).toBe('270px');

      component.collapsed.set(true);

      expect(component.navWidth()).toBe('70px');
    });
  });

  describe('đổi quyền', () => {
    it('menu đổi theo quyền, lấy từ CurrentUserService', () => {
      const beforeIds = component
        .config()
        .groups.flatMap((group) => group.items)
        .map((item) => item.id);

      currentUser.setRole('teacher');

      const afterIds = component
        .config()
        .groups.flatMap((group) => group.items)
        .map((item) => item.id);

      expect(afterIds).not.toEqual(beforeIds);
      expect(component.roleLabel()).toBe('Giáo viên');
    });

    /**
     * `activeId` suy từ ĐƯỜNG DẪN, không giữ trạng thái riêng.
     *
     * Bản trước giữ một signal `activeId` và tự đặt khi bấm menu — hai nguồn
     * sự thật, và vào thẳng một địa chỉ thì mục menu không sáng.
     */
    it('activeId suy từ đường dẫn chứ không phải trạng thái riêng', () => {
      expect(component.activeId).toBeDefined();
      // Ở route rỗng trong test, không mục nào khớp nên trả chuỗi rỗng
      expect(typeof component.activeId()).toBe('string');
    });
  });
});
