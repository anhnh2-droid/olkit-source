import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HeaderbarComponent } from './headerbar.component';
import { CurrentUserService } from '../../common/services/current-user.service';

/**
 * Thanh trên — khoá những chỗ đã vỡ hoặc dễ vỡ lại.
 *
 * ## 1. HAI hành vi theo bề ngang
 *
 * Desktop: trong suốt, không viền, KHÔNG dính — trôi theo trang.
 * Mobile: dính đỉnh, nền đặc.
 *
 * Nền đặc khi dính là bắt buộc: header trong suốt mà dính thì nội dung cuộn
 * qua bên dưới hiện xuyên lên, chữ chồng chữ. Test khoá cặp `md:static` +
 * `md:bg-transparent` đi liền với `sticky top-0` + `bg-neutral-primary`.
 *
 * ## 2. Ô ID có, avatar KHÔNG
 *
 * ## 3. Đếm chưa đọc
 *
 * `unreadCount()` là `computed` trên mảng thông báo. Dễ hỏng theo hai chiều:
 * đếm cả tin đã đọc, hoặc `markAllRead` sửa tại chỗ khiến signal không phát.
 *
 * Phần jsdom không trả lời được (màu, tương phản, vị trí khi cuộn) đo trên
 * Chrome — xem chú thích đầu `layout.component.spec.ts`.
 */
describe('HeaderbarComponent', () => {
  let fixture: ComponentFixture<HeaderbarComponent>;
  let component: HeaderbarComponent;
  let currentUser: CurrentUserService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HeaderbarComponent],
      providers: [provideRouter([{ path: '**', children: [] }])],
    }).compileComponents();

    currentUser = TestBed.inject(CurrentUserService);
    currentUser.setRole('student');

    fixture = TestBed.createComponent(HeaderbarComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('activeLabel', 'Tự học');
    fixture.detectChanges();
  });

  it('tiêu đề lấy từ input `activeLabel`, dòng trên là vai', () => {
    const header = fixture.nativeElement.querySelector('header') as HTMLElement;
    expect(header.querySelector('h1')!.textContent!.trim()).toBe('Tự học');
    expect(header.querySelector('p')!.textContent).toContain('Học sinh');

    currentUser.setRole('teacher');
    fixture.detectChanges();
    expect(component.roleLabel()).toBe('Giáo viên');
    expect(header.querySelector('p')!.textContent).toContain('Giáo viên');
  });

  it('ô ID: rỗng thì Enter không đi đâu, có ID thì sang học liệu, không tải lại trang', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const form = fixture.nativeElement.querySelector('header form') as HTMLFormElement;
    const submit = () => {
      const event = new Event('submit', { cancelable: true });
      form.dispatchEvent(event);
      return event;
    };

    // `preventDefault` luôn chạy — trình duyệt không được tải lại trang
    component.contentId.set('  ');
    expect(submit().defaultPrevented).toBe(true);
    expect(navigate).not.toHaveBeenCalled();

    component.contentId.set('TOAN-12');
    expect(submit().defaultPrevented).toBe(true);
    expect(navigate).toHaveBeenCalledWith('/onluyenv4/materials');
  });

  it('nút sáng/tối bật tắt class `dark` trên <html>', () => {
    const html = document.documentElement;
    const before = html.classList.contains('dark');

    component.toggleDark();
    expect(html.classList.contains('dark')).toBe(!before);
    expect(component.darkMode()).toBe(!before);

    component.toggleDark();
    expect(html.classList.contains('dark')).toBe(before);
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
});
