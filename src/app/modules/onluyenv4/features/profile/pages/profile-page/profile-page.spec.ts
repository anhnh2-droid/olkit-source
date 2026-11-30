import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { ProfilePage, packageArrowState } from './profile-page';
import { ProfileStore } from '../../../../core/services/profile.store';
import { NotifyService } from '../../../../core/services/notify.service';
import { PROFILE_USER } from '../../../../shared/models/profile-data';

describe('ProfilePage', () => {
  let fixture: ComponentFixture<ProfilePage>;
  const notify = { success: vi.fn(), error: vi.fn(), info: vi.fn(), warning: vi.fn() };

  const el = () => fixture.nativeElement as HTMLElement;
  const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]');
  const button = (text: string) =>
    [...el().querySelectorAll('button')].find((b) => b.textContent?.trim() === text) as
      | HTMLButtonElement
      | undefined;
  const buttonContaining = (text: string) =>
    [...el().querySelectorAll('button')].find((b) => b.textContent?.includes(text)) as
      | HTMLButtonElement
      | undefined;
  const render = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };

  const track = () => el().querySelector<HTMLElement>('.profile-packages')!;
  const prevArrow = () =>
    el().querySelector<HTMLButtonElement>('button[aria-label="Xem gói trước"]');
  const nextArrow = () =>
    el().querySelector<HTMLButtonElement>('button[aria-label="Xem gói sau"]');
  /**
   * jsdom không đo `scrollWidth`/`clientWidth` thật (luôn 0) nên giả lập
   * kích thước track rồi phát sự kiện `scroll` để component đo lại.
   */
  const setTrackScroll = async (scrollLeft: number, scrollWidth: number, clientWidth: number) => {
    const t = track();
    Object.defineProperty(t, 'scrollLeft', { value: scrollLeft, configurable: true });
    Object.defineProperty(t, 'scrollWidth', { value: scrollWidth, configurable: true });
    Object.defineProperty(t, 'clientWidth', { value: clientWidth, configurable: true });
    t.dispatchEvent(new Event('scroll'));
    await render();
  };

  beforeEach(async () => {
    notify.success.mockReset();
    notify.error.mockReset();
    notify.info.mockReset();
    TestBed.configureTestingModule({
      imports: [ProfilePage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: NotifyService, useValue: notify },
      ],
    });
    TestBed.inject(ProfileStore).updateUser({ ...PROFILE_USER, avatarUrl: null });
    fixture = TestBed.createComponent(ProfilePage);
    await render();
  });

  afterEach(() => document.querySelector('.ol-overlay-container')?.remove());

  it('đối chứng dương: banner tên + pill lớp, 4 thẻ gói, 2 hàng — không còn h1 "Hồ sơ"', () => {
    expect(el().querySelector('h1')).toBeNull();
    expect(el().textContent).toContain('Nguyễn Minh Anh');
    expect(el().textContent).toContain('Lớp 12');
    for (const name of [
      'Free School',
      'IELTS - School',
      'Gói truy cập tính năng Lớp học trực tuyến',
      'Trường học - Đầy đủ tính năng',
    ]) {
      expect(el().textContent).toContain(name);
    }
    expect(el().textContent).toContain('Thanh toán học phí');
    expect(el().textContent).toContain('Đổi mật khẩu');
    expect(el().textContent).toContain('24/08/2026');
    expect(el().textContent).toContain('30/12/2026');
  });

  it('huy hiệu bút chì trên avatar: đỏ trơn, không còn viền navy (ring đã bỏ)', () => {
    const avatar = el().querySelector('button[aria-label="Xem hồ sơ chi tiết"]');
    const badge = avatar?.querySelector('span[aria-hidden="true"]');
    expect(badge).not.toBeNull();
    expect([...(badge?.classList ?? [])].some((c) => c.startsWith('ring'))).toBe(false);
  });

  it('nút mũi tên carousel: căn giữa dọc theo ảnh cú (top 68px)', async () => {
    // jsdom đo track = 0 nên mặc định cả 2 nút ẩn — giả lập dãy cuộn được
    // (đang ở đầu: chỉ nút › hiện) rồi mới đo vị trí nút.
    await setTrackScroll(0, 1000, 400);
    const arrow = nextArrow() as HTMLElement | null;
    expect(arrow).not.toBeNull();
    const cs = getComputedStyle(arrow!);
    expect(cs.top).toBe('68px');
    // Không còn transform căn giữa: jsdom trả '' còn browser thật trả 'none'
    // khi không đặt transform — cả hai đều không chứa translateY.
    expect(cs.transform).not.toContain('translateY');
  });

  it('packageArrowState: đầu dãy chỉ hiện ›, cuối dãy chỉ hiện ‹, vừa khung ẩn cả 2', () => {
    expect(packageArrowState(0, 1000, 400)).toEqual({ prev: false, next: true });
    expect(packageArrowState(300, 1000, 400)).toEqual({ prev: true, next: true });
    expect(packageArrowState(600, 1000, 400)).toEqual({ prev: true, next: false });
    expect(packageArrowState(0, 400, 400)).toEqual({ prev: false, next: false });
    // Ngưỡng làm tròn 2px: lệch 1px vẫn tính là đầu/cuối dãy.
    expect(packageArrowState(1, 1000, 400)).toEqual({ prev: false, next: true });
    expect(packageArrowState(599, 1000, 400)).toEqual({ prev: true, next: false });
  });

  it('nút mũi tên: ở đầu dãy chỉ hiện ›, cuộn tới cuối chỉ hiện ‹', async () => {
    await setTrackScroll(0, 1000, 400);
    expect(prevArrow()).toBeNull();
    expect(nextArrow()).not.toBeNull();
    await setTrackScroll(600, 1000, 400);
    expect(prevArrow()).not.toBeNull();
    expect(nextArrow()).toBeNull();
  });

  it('nút mũi tên: dãy vừa khung (không cuộn được) thì ẩn cả 2 nút', async () => {
    await setTrackScroll(0, 400, 400);
    expect(prevArrow()).toBeNull();
    expect(nextArrow()).toBeNull();
  });

  it('thẻ gói có affordance hover: class profile-package-card (phóng to + shadow + con trỏ)', () => {
    const card = buttonContaining('Free School');
    expect(card?.classList.contains('profile-package-card')).toBe(true);
  });

  it('bấm avatar: mở pop-up Hồ sơ chi tiết (không còn sang trang riêng)', async () => {
    const avatar = el().querySelector(
      'button[aria-label="Xem hồ sơ chi tiết"]',
    ) as HTMLButtonElement | null;
    avatar?.click();
    await render();
    expect(dialog()?.textContent).toContain('Hồ sơ chi tiết');
    expect(dialog()?.textContent).toContain('Tên hiển thị');
    expect(dialog()?.textContent).toContain('Lưu thay đổi');
  });

  it('bấm "Thanh toán học phí": báo "Tính năng đang được xây dựng", không chuyển trang', async () => {
    buttonContaining('Thanh toán học phí')?.click();
    await render();
    expect(notify.info).toHaveBeenCalledWith('Tính năng đang được xây dựng');
  });

  it('bấm thẻ gói: mở modal chi tiết đúng gói', async () => {
    buttonContaining('Free School')?.click();
    await render();
    expect(dialog()?.textContent).toContain('Thông tin chi tiết gói');
    expect(dialog()?.textContent).toContain('Free School');
    expect(dialog()?.textContent).toContain('Dùng thử 60 ngày đầy đủ tính năng:');
  });

  it('bấm "Đổi lớp học": mở pop-up đổi lớp, Lớp 12 đang chọn', async () => {
    button('Đổi lớp học')?.click();
    await render();
    expect(dialog()?.textContent).toContain('Học Lớp');
    expect(dialog()?.textContent).toContain('Mầm non 5 tuổi');
  });
});
