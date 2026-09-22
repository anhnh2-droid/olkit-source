import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { LayoutDemoComponent } from './layout-demo.component';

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
 * ## 1. Thanh trên là THẺ NỔI
 *
 * Bản đầu `border-b` + `top-0` + bo 0px — thứ duy nhất vuông góc giữa menu bo
 * 24px và thẻ nội dung bo 12px. Anh báo "header đang khác kiểu với giao diện".
 * Test khoá `rounded-2xl` và `sticky top-4`: ai đó đổi về `top-0` là lúc chưa
 * cuộn header ở 0px còn cuộn vào nhảy xuống 16px, thành cú giật.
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
 * ## 4. Khe cột co theo màn
 *
 * `columnOffset()` trả 3rem từ `md` trở lên (chỗ cho nút thu gọn) và 2rem
 * dưới đó (nút ẩn). Đọc `narrowScreen.matches` thẳng trong `computed` thì
 * KHÔNG phản ứng — `MediaQueryList` không phải signal. Test khoá chuỗi trả về
 * để lần sửa sau không âm thầm về lại một giá trị cứng.
 *
 * ## Vì sao KHÔNG kiểm màu, bo góc thật, tương phản ở đây
 *
 * jsdom không tính CSS (`getComputedStyle` trả rỗng) và KHÔNG có `matchMedia`
 * — chạy lần đầu ra `window.matchMedia is not a function`, 14/14 đỏ ngay ở
 * constructor. Spec tự dựng bản giả bên dưới. Những thứ jsdom không trả lời
 * được đã đo trên Chrome ở 6 bề ngang
 * (1440/1280/1024/768/500/375), cả sáng lẫn tối:
 *
 *   header bo 24px = menu bo 24px · cùng top 16px · lề phải 16px
 *   0 phần tử tràn · không cuộn ngang · header.top 16 → 16 khi cuộn
 *   tương phản 55/55 phần tử đạt AA ở cả hai chế độ (đối chứng dương = 21)
 *
 * Ở đây chỉ khoá phần jsdom trả lời được: có mặt, lớp CSS, và logic signal.
 */
describe('LayoutDemoComponent', () => {
  let fixture: ComponentFixture<LayoutDemoComponent>;
  let component: LayoutDemoComponent;
  let media: { fire: (next: boolean) => void };

  beforeEach(async () => {
    media = stubMatchMedia(false); // mặc định: màn rộng
    await TestBed.configureTestingModule({
      imports: [LayoutDemoComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(LayoutDemoComponent);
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

  describe('thanh trên là thẻ nổi', () => {
    it('bo góc và dính ở 16px, không phải dải chạm mép', () => {
      const header = fixture.nativeElement.querySelector('header') as HTMLElement;
      const cls = header.className;

      expect(cls).toContain('rounded-2xl');
      expect(cls).toContain('sticky');
      expect(cls).toContain('top-4');

      // Dải chạm mép cũ: bám đỉnh và có đường kẻ dưới thay vì bóng
      expect(cls).not.toContain('top-0');
      expect(cls).not.toContain('border-b');
    });

    it('cột cha có lề trên khớp `top-4`, nếu không header giật khi cuộn', () => {
      const header = fixture.nativeElement.querySelector('header') as HTMLElement;
      const column = header.parentElement as HTMLElement;
      expect(column.className).toContain('p-4');
    });

    it('không còn ô tìm kiếm và avatar', () => {
      const header = fixture.nativeElement.querySelector('header') as HTMLElement;
      expect(header.querySelector('ol-input')).toBeNull();
      expect(header.querySelector('ol-avatar')).toBeNull();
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
      const unread = component.notifications().filter((n) => !n.read).length;

      expect(component.unreadCount()).toBe(unread);
      expect(component.unreadCount()).toBeLessThan(total); // dữ liệu mẫu có tin đã đọc
    });

    it('đánh dấu một tin thì số giảm đúng một', () => {
      const before = component.unreadCount();
      const unread = component.notifications().find((n) => !n.read)!;

      component.markRead(unread.id);

      expect(component.unreadCount()).toBe(before - 1);
      expect(component.notifications().find((n) => n.id === unread.id)!.read).toBe(true);
    });

    it('đánh dấu một tin ĐÃ đọc không làm số âm đi', () => {
      const alreadyRead = component.notifications().find((n) => n.read)!;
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

  describe('khe cột co theo bề ngang màn', () => {
    it('màn rộng: khe 3rem, chừa chỗ cho nút thu gọn', () => {
      expect(component.columnOffset()).toBe('calc(var(--sidebar-width) + 3rem)');
    });

    it('vượt ngưỡng sang màn hẹp: khe co về 2rem vì nút thu gọn ẩn', () => {
      media.fire(true);

      expect(component.columnOffset()).toBe('calc(var(--sidebar-width) + 2rem)');
      // cùng lúc menu phải tự thu — ở 375px menu 270px chỉ chừa 241px nội dung
      expect(component.collapsed()).toBe(true);
    });

    it('quay lại màn rộng thì khe giãn ra, không kẹt ở 2rem', () => {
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
    it('nhảy về mục đầu của nhóm chính, không giữ mục của quyền cũ', () => {
      component.setRole('teacher');

      const firstItem = component.config().groups.find((g) => g.section === 'main')!.items[0];
      expect(component.activeId()).toBe(firstItem.id);
      expect(component.roleLabel()).toBeTruthy();
    });
  });
});
