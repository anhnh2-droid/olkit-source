import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Headerbar } from './headerbar';
import { AuthService } from '../../../core/services/auth.service';
import { HeaderSlotStore } from '../../../core/services/header-slot.store';
import { HeaderActionsDirective } from '../../../shared/directives/header-actions.directive';
import { HeaderContentDirective } from '../../../shared/directives/header-content.directive';

/** Một "màn" giả đưa nút riêng + ruột custom lên header qua hai directive. */
@Component({
  standalone: true,
  imports: [HeaderActionsDirective, HeaderContentDirective],
  template: `<ng-template appHeaderActions
      ><button class="page-action">Xuất file</button></ng-template
    >
    <ng-template appHeaderContent><div class="page-content">00:42:15</div></ng-template>`,
})
class FakePage {}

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
 * Chrome — xem chú thích đầu `main-layout.spec.ts`.
 */
describe('Headerbar', () => {
  let fixture: ComponentFixture<Headerbar>;
  let component: Headerbar;
  let currentUser: AuthService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Headerbar],
      providers: [provideRouter([{ path: '**', children: [] }])],
    }).compileComponents();

    currentUser = TestBed.inject(AuthService);
    currentUser.setRole('student');

    fixture = TestBed.createComponent(Headerbar);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('activeLabel', 'Tự học');
    // Ô ID chỉ ở trang chủ: route trang chủ khai `header: { search: true }`
    fixture.componentRef.setInput('config', { search: true });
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

  it('route khai header.hideTitle: ẩn CẢ khối tiêu đề (không h1, không dòng vai)', () => {
    const header = fixture.nativeElement.querySelector('header') as HTMLElement;
    fixture.componentRef.setInput('breadcrumbs', [{ label: 'Hồ sơ' }]);
    fixture.componentRef.setInput('config', { hideTitle: true });
    fixture.detectChanges();
    expect(header.querySelector('h1')).toBeNull();
    expect([...header.querySelectorAll('p')].some((p) => p.textContent?.includes('Học sinh'))).toBe(
      false,
    );
  });

  it('không khai hideTitle: tiêu đề + dòng vai vẫn hiện (đối chứng)', () => {
    const header = fixture.nativeElement.querySelector('header') as HTMLElement;
    fixture.componentRef.setInput('breadcrumbs', [{ label: 'Hồ sơ' }]);
    fixture.componentRef.setInput('config', {});
    fixture.detectChanges();
    expect(header.querySelector('h1')!.textContent!.trim()).toBe('Hồ sơ');
    expect(header.querySelector('p')!.textContent).toContain('Học sinh');
  });

  it('ô ID: rỗng thì Enter không đi đâu, có ID thì sang học liệu, không tải lại trang', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const form = fixture.nativeElement.querySelector(
      'header form[role="search"]',
    ) as HTMLFormElement;
    const submit = () => {
      fixture.detectChanges(); // contentId → [(searchValue)] của ol-app-header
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

  it('không còn nút sáng/tối — đã chuyển vào menu tài khoản (2026-10-06)', () => {
    const header = fixture.nativeElement.querySelector('header') as HTMLElement;
    expect(
      header.querySelector('[aria-label*="chế độ sáng"], [aria-label*="chế độ tối"]'),
    ).toBeNull();
  });

  describe('thanh trên: hai hành vi theo bề ngang', () => {
    it('desktop trong suốt, không viền, KHÔNG dính (ol-app-header variant plain)', () => {
      const header = fixture.nativeElement.querySelector('header') as HTMLElement;
      const tokens = header.className.split(/\s+/);

      expect(tokens).toContain('bg-transparent');
      // dính / nền / viền chỉ có ở mobile (tiền tố max-md:), desktop không
      expect(tokens).not.toContain('sticky');
      expect(tokens).not.toContain('border-b');
      const cls = header.className;

      // Thẻ nổi cũ: bo góc + bóng. Không còn.
      expect(cls).not.toContain('rounded-2xl');
      expect(cls).not.toContain('shadow-sm');
    });

    it('mobile dính đỉnh VÀ có nền đặc — dính mà trong suốt là chữ chồng chữ', () => {
      const header = fixture.nativeElement.querySelector('header') as HTMLElement;
      const cls = header.className;

      expect(cls).toContain('max-md:sticky');
      expect(cls).toContain('max-md:top-0');
      expect(cls).toContain('max-md:bg-neutral-primary');
      expect(cls).toContain('max-md:border-b');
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

      const input = header.querySelector('form[role="search"] ol-input input');
      expect(input).toBeTruthy();
      // Nhãn trợ năng phải nói rõ là ID, không phải "tìm kiếm".
      expect(input!.getAttribute('aria-label') ?? '').toContain('ID');
    });

    /**
     * Ô ID nằm giữa hàng, co theo chỗ, từ 1280px (`xl`); dưới đó là nút kính
     * lúp mở ô (người dùng 2026-10-07) — cụm phải có chip + chuông chiếm chỗ.
     */
    it('ô truy cập ID: giữa hàng từ xl (flex-1), dưới xl là nút kính lúp', () => {
      const form = fixture.nativeElement.querySelector('header form[role="search"]') as HTMLElement;
      expect(form.className).toContain('hidden');
      expect(form.className).toContain('xl:block');
      expect(form.className).toContain('flex-1');
      const toggle = fixture.nativeElement.querySelector('header ol-dropdown.xl\\:hidden');
      expect(toggle?.querySelector('button[aria-label*="ID"]')).toBeTruthy();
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

  it('breadcrumb ≥ 2 mục: thay dòng vai, tiêu đề là mục cuối', () => {
    fixture.componentRef.setInput('breadcrumbs', [
      { label: 'Trang chủ', link: '/onluyenv4' },
      { label: 'Tự học' },
      { label: 'Kiểm tra', link: '/onluyenv4/self-study/tests' },
    ]);
    fixture.detectChanges();
    const header = fixture.nativeElement.querySelector('header') as HTMLElement;
    expect(header.querySelector('ol-breadcrumb')).toBeTruthy();
    expect(header.querySelector('h1')!.textContent!.trim()).toBe('Kiểm tra');
    expect(header.textContent).not.toContain('Học sinh · Ôn Luyện');
  });

  it('breadcrumb 1 mục (route ẩn breadcrumb): không vẽ dòng breadcrumb, tiêu đề vẫn là mục đó', () => {
    fixture.componentRef.setInput('breadcrumbs', [{ label: 'Hồ sơ' }]);
    fixture.detectChanges();
    const header = fixture.nativeElement.querySelector('header') as HTMLElement;
    expect(header.querySelector('ol-breadcrumb')).toBeNull();
    expect(header.querySelector('h1')!.textContent!.trim()).toBe('Hồ sơ');
    expect(header.textContent).toContain('Học sinh · Ôn Luyện');
  });

  describe('chip chuỗi ngày (chỉ học sinh)', () => {
    const chip = () =>
      fixture.nativeElement.querySelector('button[aria-label^="Chuỗi"]') as HTMLElement | null;

    // Tên icon trong template dùng gạch dưới (khớp `provideOlIcons`) — bản cũ
    // ghi dạng hai chấm nên test này đỏ sẵn từ trước khi sửa panel thông báo.
    it('học sinh: chip bo tròn nền cam nhạt, lửa DUOTONE solar_fire_bold_duotone', () => {
      expect(chip()).toBeTruthy();
      expect(chip()!.className).toContain('rounded-full');
      expect(chip()!.className).toContain('bg-warning-soft');
      expect(chip()!.querySelector('ol-icon')!.getAttribute('name')).toBe(
        'solar_fire_bold_duotone',
      );
    });

    it('màn khai header.streak = false: học sinh cũng không có chip', () => {
      fixture.componentRef.setInput('config', { streak: false });
      fixture.detectChanges();
      expect(chip()).toBeNull();
      expect(fixture.nativeElement.querySelector('button[aria-label="Thông báo"]')).toBeTruthy();
    });

    it('giáo viên / quản trị: không có chip, chuông vẫn còn', () => {
      for (const role of ['teacher', 'school-admin'] as const) {
        currentUser.setRole(role);
        fixture.detectChanges();
        expect(chip()).toBeNull();
        expect(fixture.nativeElement.querySelector('button[aria-label="Thông báo"]')).toBeTruthy();
      }
    });
  });

  describe('header theo màn (route data.header + khe của màn)', () => {
    const header = () => fixture.nativeElement.querySelector('header') as HTMLElement;

    it('route không khai search (mọi trang trừ trang chủ) — không có ô ID, không có nút kính lúp', () => {
      fixture.componentRef.setInput('config', {});
      fixture.detectChanges();
      expect(header().querySelector('form[role="search"]')).toBeNull();
      expect(header().querySelector('button[aria-label*="ID"]')).toBeNull();
    });

    it('khe appHeaderActions: nút riêng của màn hiện ở cụm phải', () => {
      const page = TestBed.createComponent(FakePage);
      page.detectChanges();
      fixture.detectChanges();
      expect(header().querySelector('.page-action')).toBeTruthy();
      page.destroy();
      fixture.detectChanges();
      expect(header().querySelector('.page-action')).toBeNull();
    });

    it('custom: ruột là template của màn, khung giữ + dính cả desktop; chưa có template thì về ruột full', () => {
      fixture.componentRef.setInput('config', { variant: 'custom' });
      fixture.detectChanges();
      // chưa có màn đăng ký → ruột full (tiêu đề còn)
      expect(header().querySelector('h1')).toBeTruthy();

      const page = TestBed.createComponent(FakePage);
      page.detectChanges();
      fixture.detectChanges();
      expect(header().querySelector('.page-content')!.textContent).toBe('00:42:15');
      expect(header().querySelector('h1')).toBeNull();
      expect(header().querySelector('button[aria-label="Thông báo"]')).toBeNull();
      expect(header().className.split(/\s+/)).toContain('sticky');
      page.destroy();
    });

    it('nút ←: màn khai (setBack) thắng route; route back điều hướng; không khai thì không có', () => {
      const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
      const back = () =>
        header().querySelector('button[aria-label^="Quay lại"]') as HTMLButtonElement | null;
      expect(back()).toBeNull();

      fixture.componentRef.setInput('config', {
        back: '/onluyenv4/self-study/tests',
        backLabel: 'Danh sách đề',
      });
      fixture.detectChanges();
      expect(back()!.getAttribute('aria-label')).toBe('Quay lại Danh sách đề');
      back()!.click();
      expect(navigate).toHaveBeenCalledWith('/onluyenv4/self-study/tests');

      const onBack = vi.fn();
      const destroyFns: (() => void)[] = [];
      TestBed.inject(HeaderSlotStore).setBack({ label: 'Danh sách học sinh', onBack }, {
        onDestroy: (fn: () => void) => (destroyFns.push(fn), () => {}),
      } as never);
      fixture.detectChanges();
      expect(back()!.getAttribute('aria-label')).toBe('Quay lại Danh sách học sinh');
      back()!.click();
      expect(onBack).toHaveBeenCalledTimes(1);
      destroyFns.forEach((f) => f());
    });

    it("back: 'history' ở trang ĐẦU TIÊN mở thì về trang chủ, không thoát khỏi app", () => {
      const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
      fixture.componentRef.setInput('config', { back: 'history' });
      fixture.detectChanges();
      (header().querySelector('button[aria-label^="Quay lại"]') as HTMLButtonElement).click();
      expect(navigate).toHaveBeenCalledWith('/onluyenv4');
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

  describe('panel thông báo theo ảnh thiết kế', () => {
    /**
     * Menu dropdown gắn vào body (`appendTo="body"` mặc định) nên tìm panel
     * từ `document.body`, không phải `fixture.nativeElement`. Menu luôn vẽ
     * sẵn, chỉ thêm class `hidden` khi đóng.
     */
    const panel = () => {
      const title = [...document.body.querySelectorAll('h2')].find(
        (h) => h.textContent?.trim() === 'Thông báo',
      );
      return title?.parentElement ?? null;
    };
    const menuOf = () => panel()?.closest('div.z-dropdown') ?? null;

    it('có tiêu đề lớn, hai nhóm HÔM NAY / TRƯỚC ĐÓ và đủ 5 tin', () => {
      const el = panel();
      expect(el).toBeTruthy();
      const headers = [...el!.querySelectorAll('p')].map((e) => e.textContent?.trim());
      expect(headers).toEqual(['HÔM NAY', 'TRƯỚC ĐÓ']);
      expect(el!.querySelectorAll('li').length).toBe(5);
    });

    it('tin có dòng chi tiết, hạn nộp, thời gian và 3 chấm chưa đọc', () => {
      const el = panel()!;
      expect(el.textContent).toContain(
        'Lớp: 11-CP - TIẾNG ANH Bài tập: Test rive 2 Kết quả: 0 điểm',
      );
      expect(el.textContent).toContain('Hạn nộp: 04/09/2026 16:15');
      expect(el.textContent).toContain('Vecto và hệ trục tọa độ trong không gian');
      // Chấm xanh (#3444E3) chỉ ở tin chưa đọc — tin đã đọc chỉ có khoảng
      // trống giữ chỗ, không bo tròn nên không tính.
      expect(el.querySelectorAll('span.rounded-full').length).toBe(3);
    });

    it('nút "Xem tất cả thông báo" đóng panel lại', () => {
      const bell = fixture.nativeElement.querySelector(
        'button[aria-label="Thông báo"]',
      ) as HTMLButtonElement;
      bell.click();
      fixture.detectChanges();
      expect(menuOf()?.classList.contains('hidden')).toBe(false);

      const viewAll = [...panel()!.querySelectorAll('button')].find(
        (b) => b.textContent?.trim() === 'Xem tất cả thông báo',
      ) as HTMLButtonElement;
      expect(viewAll).toBeTruthy();
      viewAll.click();
      fixture.detectChanges();
      expect(menuOf()?.classList.contains('hidden')).toBe(true);
    });
  });
});
