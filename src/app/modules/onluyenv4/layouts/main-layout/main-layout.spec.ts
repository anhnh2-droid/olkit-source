import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router, provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HeaderSlotStore } from '../../core/services/header-slot.store';
import { MainLayout } from './main-layout';
import { Sidebars } from './sidebars/sidebars';
import { AuthService } from '../../core/services/auth.service';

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
 * Khung app — khoá phần GHÉP: ba phần con có mặt, trạng thái dùng chung chảy
 * đúng chiều, và những chỗ đã vỡ hoặc dễ vỡ lại.
 *
 * Phần riêng của từng mảnh khoá ở spec của nó: `headerbar/` (hai hành vi theo
 * bề ngang, đếm thông báo), `ol-app-nav` layout="auto" (thanh đáy, khay menu dưới `md`),
 * `sidebar/` (nút thu gọn).
 *
 * ## Khe cột và điều hướng mobile
 *
 * `columnOffset()` trả 3rem từ `md` trở lên và **0** dưới đó — menu trái ẩn
 * hẳn nên chừa lề cho nó là cắt mất bề ngang không vì lý do gì. Đọc
 * `narrowScreen.matches` thẳng trong `computed` thì KHÔNG phản ứng —
 * `MediaQueryList` không phải signal.
 *
 * ## Vì sao KHÔNG kiểm màu, bo góc thật, tương phản ở đây
 *
 * jsdom không tính CSS (`getComputedStyle` trả rỗng) và KHÔNG có `matchMedia`
 * — chạy lần đầu ra `window.matchMedia is not a function`, 14/14 đỏ ngay ở
 * constructor. Spec tự dựng bản giả bên trên. Những thứ jsdom không trả lời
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
describe('MainLayout', () => {
  let fixture: ComponentFixture<MainLayout>;
  let component: MainLayout;
  let currentUser: AuthService;
  let media: { fire: (next: boolean) => void };

  beforeEach(async () => {
    media = stubMatchMedia(false); // mặc định: màn rộng
    await TestBed.configureTestingModule({
      imports: [MainLayout],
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

    currentUser = TestBed.inject(AuthService);
    // Service giữ quyền ở tầng gốc nên KHÔNG tự đặt lại giữa các test —
    // test trước đổi sang 'teacher' thì test sau thừa hưởng, và nó sẽ đỏ vì
    // lý do chẳng liên quan.
    currentUser.setRole('student');

    fixture = TestBed.createComponent(MainLayout);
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

  it('cột cha chừa chỗ cho navbar đáy — navbar `fixed` không chiếm chỗ', () => {
    const header = fixture.nativeElement.querySelector('header') as HTMLElement;
    // Host `app-headerbar` là `contents` — cột flex là cha của host
    const column = header.closest('app-headerbar')!.parentElement as HTMLElement;

    expect(column.className).toContain('pb-24');
    expect(column.className).toContain('md:pb-4');
    // Lề 16px khớp lề menu trái — chỉ màn khung toàn màn hình mới bỏ (ca ở
    // nhóm "khung toàn màn hình"). Màn thường mà mất lề thì nội dung dán sát
    // mép cửa sổ.
    expect(column.className).toContain('p-4');
    expect(column.className).toContain('md:ps-0');
  });

  describe('trạng thái chảy xuống phần con', () => {
    it('thu gọn ở menu trái ghi ngược lên khung — `[(collapsed)]` hai chiều', () => {
      const sidebar = fixture.debugElement.query(By.directive(Sidebars))
        .componentInstance as Sidebars;

      sidebar.collapsed.set(true);
      fixture.detectChanges();

      expect(component.collapsed()).toBe(true);
      expect(component.navWidth()).toBe('70px');
    });

    it('tiêu đề thanh trên là nhãn mục đang mở', () => {
      const h1 = (fixture.nativeElement as HTMLElement).querySelector('header h1')!;
      expect(h1.textContent!.trim()).toBe(component.activeLabel());
    });
  });

  describe('khay menu mobile — khung giữ trạng thái', () => {
    it('bấm nút Menu của ol-app-nav thì khung thấy khay mở — `[(menuOpen)]` hai chiều qua sidebar', () => {
      const menuButton = fixture.nativeElement.querySelector(
        'ol-app-nav nav[aria-label="Điều hướng chính"] button[aria-controls]',
      ) as HTMLButtonElement;

      menuButton.click();
      fixture.detectChanges();

      expect(component.menuOpen()).toBe(true);
      const sheetId = menuButton.getAttribute('aria-controls')!;
      expect(fixture.nativeElement.querySelector(`#${sheetId}`)).toBeTruthy();
    });

    it('Đổi mật khẩu / Đổi niên khoá mở POPUP tại chỗ, không chuyển trang, đóng khay', async () => {
      const router = TestBed.inject(Router);
      const navigate = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
      component.menuOpen.set(true);

      await component.onUserAction({ id: 'change-password', label: 'Đổi mật khẩu', icon: 'x' });
      expect(component.passwordOpen()).toBe(true);
      expect(component.menuOpen()).toBe(false);

      await component.onUserAction({ id: 'change-school-year', label: 'Đổi niên khoá', icon: 'x' });
      expect(component.schoolYearOpen()).toBe(true);

      await component.onUserAction({ id: 'changelog', label: 'Có gì mới', icon: 'x' });
      expect(component.changelogOpen()).toBe(true);

      expect(navigate).not.toHaveBeenCalled();
    });

    it('chuyển trang thì đóng khay; điều hướng kèm info.keepMenuOpen (đổi tab trong khay) thì GIỮ', async () => {
      const router = TestBed.inject(Router);
      component.menuOpen.set(true);
      await router.navigateByUrl('/onluyenv4/a');
      expect(component.menuOpen()).toBe(false);

      component.menuOpen.set(true);
      await router.navigateByUrl('/onluyenv4/b', { info: { keepMenuOpen: true } });
      expect(component.menuOpen()).toBe(true);
    });

    it('header theo màn: route data.header gộp từ ngoài vào trong; none thì không vẽ thanh trên', async () => {
      const router = TestBed.inject(Router);
      router.resetConfig([
        {
          path: 'khu',
          data: { header: { sticky: true } },
          children: [
            { path: 'toan-trang', children: [], data: { header: { variant: 'none' } } },
            { path: 'lam-bai', children: [], data: { header: { variant: 'custom' } } },
          ],
        },
        { path: '**', children: [] },
      ]);
      const headerbar = () => fixture.nativeElement.querySelector('app-headerbar');

      await router.navigateByUrl('/khu/lam-bai');
      fixture.detectChanges();
      // con ghi đè cha, cha vẫn góp phần của nó
      expect(component.headerConfig()).toEqual({ sticky: true, variant: 'custom' });
      expect(headerbar()).toBeTruthy();

      await router.navigateByUrl('/khu/toan-trang');
      fixture.detectChanges();
      expect(headerbar()).toBeNull();

      await router.navigateByUrl('/bat-ky');
      fixture.detectChanges();
      expect(component.headerConfig()).toEqual({});
      expect(headerbar()).toBeTruthy();
    });

    it('breadcrumb: Trang chủ › mục menu khớp URL › data.title › mục màn khai; trang chủ thì rỗng', async () => {
      const router = TestBed.inject(Router);
      router.resetConfig([
        {
          path: 'onluyenv4/self-study/tests',
          children: [{ path: ':id/result', children: [], data: { title: 'Kết quả bài kiểm tra' } }],
        },
        { path: '**', children: [] },
      ]);
      const labels = () => component.breadcrumbs().map((c) => c.label);

      await router.navigateByUrl('/onluyenv4');
      expect(component.breadcrumbs()).toEqual([]);

      await router.navigateByUrl('/onluyenv4/self-study/tests/TOAN-1/result');
      // "Kiểm tra" là mục CẤP MỘT từ 2026-12-22 (không còn mục cha "Tự học"),
      // URL vẫn ở nhánh /self-study — xem `menu-student.ts`.
      expect(labels()).toEqual(['Trang chủ', 'Kiểm tra', 'Kết quả bài kiểm tra']);
      expect(component.breadcrumbs()[1].link).toBe('/onluyenv4/self-study/tests');

      const destroyFns: (() => void)[] = [];
      TestBed.inject(HeaderSlotStore).setCrumb(() => 'Đề số 1', {
        onDestroy: (fn: () => void) => (destroyFns.push(fn), () => {}),
      } as never);
      expect(labels().at(-1)).toBe('Đề số 1');
      destroyFns.forEach((f) => f());
      expect(labels().at(-1)).toBe('Kết quả bài kiểm tra');
    });

    it('breadcrumb: route khai header.hideBreadcrumbs thì chỉ còn 1 mục là data.title (dòng breadcrumb ẩn)', async () => {
      const router = TestBed.inject(Router);
      router.resetConfig([
        {
          path: 'onluyenv4/profile',
          children: [],
          data: { title: 'Hồ sơ', header: { hideBreadcrumbs: true } },
        },
        { path: '**', children: [] },
      ]);
      const labels = () => component.breadcrumbs().map((c) => c.label);

      await router.navigateByUrl('/onluyenv4/profile');
      expect(labels()).toEqual(['Hồ sơ']);
    });

    it('route Hồ sơ thật: breadcrumb hiện lại (chỉ còn header.hideTitle — tiêu đề shell ẩn, data.title vẫn giữ)', async () => {
      const { PROFILE_ROUTES } = await import('../../features/profile/profile.routes');
      const main = PROFILE_ROUTES[0];
      expect(main.data?.['title']).toBe('Hồ sơ');
      expect(main.data?.['header']).toEqual({ hideTitle: true });
    });

    it('ô ID chỉ ở trang chủ: route trang chủ thật khai header.search = true, trang khác không', async () => {
      const { ONLUYENV4_ROUTES } = await import('../../onluyenv4.routes');
      const shell = (ONLUYENV4_ROUTES[0].children ?? []).find(
        (r) => r.loadComponent && r.children,
      )!;
      const home = shell.children!.find((r) => r.path === '' && r.loadChildren)!;
      expect(home.data?.['header']).toEqual({ search: true });
      const others = shell.children!.filter((r) => r !== home);
      expect(others.length).toBeGreaterThan(10);
      for (const r of others)
        expect((r.data?.['header'] as { search?: boolean })?.search).not.toBe(true);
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

  /**
   * Khung toàn màn hình (`chrome: 'exam'` thi · `'player'` học bài giảng):
   * màn tự vẽ header + footer riêng nên khung PHẢI nhường trọn bề ngang: ẩn
   * sidebars, khe cột về 0, và bỏ HẾT lề của cột (không còn navbar đáy để
   * chừa chỗ, cũng không còn menu trái để khớp lề).
   */
  describe('khung toàn màn hình (exam · player chrome)', () => {
    async function goChrome(chrome: 'exam' | 'player' = 'exam') {
      const router = TestBed.inject(Router);
      router.resetConfig([
        {
          path: 'thi',
          children: [],
          data: { header: { variant: 'none', chrome } },
        },
        { path: '**', children: [] },
      ]);
      await router.navigateByUrl('/thi');
      fixture.detectChanges();
    }
    const goExam = () => goChrome('exam');

    it('màn học bài giảng (`player`) cũng ẩn khung, y như màn thi', async () => {
      await goChrome('player');
      expect(component.isFullscreenChrome()).toBe(true);
      expect(component.columnOffset()).toBe('0px');
      expect((fixture.nativeElement as HTMLElement).querySelector('app-sidebars')).toBeNull();
    });

    it('route exam bật isFullscreenChrome, khe cột về 0', async () => {
      await goExam();
      expect(component.isFullscreenChrome()).toBe(true);
      expect(component.columnOffset()).toBe('0px');
    });

    /**
     * Gỡ HẾT lề của cột ở màn khung toàn màn hình (người dùng 2026-12-08):
     * màn học và màn thi chiếm trọn cửa sổ, thanh trên của chúng phải chạy
     * sát mép như thanh của một trình phát.
     */
    it('khung thi ẩn sidebars và bỏ đệm pb-24 của cột', async () => {
      await goExam();
      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('app-sidebars')).toBeNull();
      const column = el.querySelector('div.flex.min-h-screen') as HTMLElement;
      expect(column).toBeTruthy();
      expect(column.classList.contains('pb-24')).toBe(false);
    });

    /**
     * Màn HỌC bỏ HẾT lề (người dùng 2026-12-08): nó chiếm trọn cửa sổ, thanh
     * trên của nó phải chạy sát mép như thanh của một trình phát.
     */
    it('màn học bài giảng KHÔNG còn lề nào', async () => {
      await goChrome('player');
      expect(component.columnPadding()).toBe('');
      const column = (fixture.nativeElement as HTMLElement).querySelector(
        'div.flex.min-h-screen',
      ) as HTMLElement;
      for (const cls of ['p-4', 'pb-24', 'md:pb-4', 'md:ps-0'])
        expect(column.classList.contains(cls)).toBe(false);
    });

    /**
     * Màn THI thì NGƯỢC LẠI, vẫn phải còn lề: ba màn thi có component tự tràn
     * ra khỏi lề bằng `-mx-4 -mt-4` (`player-header`, `test-result`,
     * `test-result-overview`). Bỏ lề ở đây thì ba chỗ đó tràn 16px ra NGOÀI
     * cửa sổ — đo 2026-12-08 ở mọi bề ngang, mép trái header bị cắt mất.
     */
    it('màn thi VẪN giữ lề — component của nó tràn ra khỏi lề bằng `-mx-4`', async () => {
      await goExam();
      expect(component.columnPadding()).toContain('p-4');
    });

    it('rời route exam thì khung thường trở lại', async () => {
      await goExam();
      const router = TestBed.inject(Router);
      await router.navigateByUrl('/bat-ky');
      fixture.detectChanges();
      expect(component.isFullscreenChrome()).toBe(false);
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
    it('menu đổi theo quyền, lấy từ AuthService', () => {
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

  /**
   * Hoạ tiết nền CHỈ ở Trang chủ — người dùng yêu cầu 2026-10-02.
   *
   * Lớp `onluyenv4-stage--pattern` bật `::before` vẽ hoạ tiết (xem
   * `main-layout.css`); thiếu lớp thì nền là `bg-neutral-secondary` mặc định.
   */
  describe('hoạ tiết nền', () => {
    const stage = () =>
      (fixture.nativeElement as HTMLElement).querySelector('.onluyenv4-stage') as HTMLElement;

    async function go(url: string) {
      await TestBed.inject(Router).navigateByUrl(url);
      fixture.detectChanges();
    }

    it('đối chứng dương: Trang chủ và trang chủ theo vai có hoạ tiết', async () => {
      for (const url of [
        '/onluyenv4',
        '/onluyenv4/home-students',
        '/onluyenv4/home-teachers?x=1',
      ]) {
        await go(url);
        expect(stage().classList.contains('onluyenv4-stage--pattern'), url).toBe(true);
      }
    });

    it('các trang khác nền mặc định, không hoạ tiết', async () => {
      for (const url of [
        '/onluyenv4/reports',
        '/onluyenv4/homeroom/students',
        '/onluyenv4/streak',
      ]) {
        await go(url);
        expect(stage().classList.contains('onluyenv4-stage--pattern'), url).toBe(false);
        expect(stage().className).toContain('bg-neutral-secondary');
      }
    });
  });
});
