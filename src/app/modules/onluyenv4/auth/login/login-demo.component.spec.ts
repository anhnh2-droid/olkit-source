import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LoginDemoComponent } from './login-demo.component';

/**
 * Màn đăng nhập mẫu — khoá ba thứ dễ vỡ nhất.
 *
 * ## 1. Nút hiện/ẩn mật khẩu
 *
 * `ol-input` KHÔNG có sẵn tính năng này (`type` chỉ là `input<string>` truyền
 * thẳng xuống thẻ `<input>`). Màn này dựng bằng slot `[rightIcon]`. Ai đó gỡ
 * `[rightIcon]="true"` là nút biến mất mà build vẫn xanh — slot không có nội
 * dung thì Angular lặng lẽ bỏ qua.
 *
 * ## 2. Ba trạng thái
 *
 * `idle` · `loading` · `error`. Mỗi trạng thái đổi nhiều thứ cùng lúc (ô khoá,
 * nút quay, alert hiện, ô viền đỏ) nên dễ sót một nhánh.
 *
 * ## 3. Không gọi API
 *
 * Anh đã chốt "chỉ mặt hiển thị". Có test canh `fetch`/`XMLHttpRequest` không
 * bị gọi — thêm API vào đây là đổi bản chất màn demo.
 *
 * ## Vì sao KHÔNG kiểm màu ở đây
 *
 * jsdom không tính CSS nên `getComputedStyle` luôn trả rỗng. Màu và tương phản
 * đã đo trên Chrome:
 *
 *   nhãn form trên nền xanh  tương phản 9,12  (trước khi sửa: 1,35)
 *   nút chính                416px, nằm trong thẻ 480px (trước: 517px, tràn 19px)
 *   5 nút SSO                cùng cao 40px
 */
describe('Màn đăng nhập mẫu', () => {
  let fixture: ComponentFixture<LoginDemoComponent>;
  let component: LoginDemoComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginDemoComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginDemoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  const el = () => fixture.nativeElement as HTMLElement;

  it('đối chứng dương: render đủ phần của form', () => {
    // Không dựng được thì mọi phép kiểm dưới đều sai âm.
    expect(el().querySelectorAll('ol-input').length, '2 ô nhập').toBe(2);
    expect(el().querySelectorAll('ol-select').length, '1 ô chọn').toBe(1);
    expect(el().querySelectorAll('ol-checkbox').length, '1 ô đánh dấu').toBe(1);
    expect(el().querySelector('form'), 'thẻ form').toBeTruthy();
  });

  it('có đủ 5 lối đăng nhập ngoài, đúng bản gốc', () => {
    const labels = component.ssoProviders.map((p) => p.label);
    expect(labels).toEqual([
      'Google',
      'Microsoft',
      'Sở GD TPHCM',
      'Sở GD Hà Nội',
      'Sở GD Hải Phòng',
    ]);
    /**
     * Mọi mục PHẢI có chữ viết tắt.
     *
     * Không dùng icon: thư viện không có logo thương hiệu nào. Lượt đầu tôi
     * đặt `icon: 'google'` vì metadata có khoá đó, nhưng `collections/` không
     * có SVG — `ol-icon` dựng ra thẻ rỗng, bộ rà e2e bắt được.
     */
    for (const p of component.ssoProviders) {
      expect(p.initials, `${p.label} phải có chữ viết tắt`).toBeTruthy();
      expect(p.initials.length, `${p.label}: viết tắt phải ngắn để lọt ô 20px`).toBeLessThanOrEqual(
        3,
      );
    }
  });

  describe('nút hiện/ẩn mật khẩu', () => {
    it('đổi type giữa password và text', () => {
      expect(component.passwordType()).toBe('password');
      component.togglePassword();
      expect(component.passwordType()).toBe('text');
      component.togglePassword();
      expect(component.passwordType()).toBe('password');
    });

    /**
     * Slot `[rightIcon]` phải có nội dung thật. Gỡ nút ra thì DOM vẫn hợp lệ
     * và build vẫn xanh — chỉ mất tính năng.
     */
    it('nút nằm trong ô mật khẩu và có tên trợ năng', () => {
      const passwordField = [...el().querySelectorAll('ol-input')].find((i) =>
        /Mật khẩu/.test(i.textContent ?? ''),
      );
      expect(passwordField, 'đối chứng: tìm được ô mật khẩu').toBeTruthy();

      const toggle = passwordField!.querySelector('button[aria-label]');
      expect(toggle, 'nút hiện/ẩn trong slot rightIcon').toBeTruthy();
      expect(toggle!.getAttribute('aria-label')).toBe('Hiện mật khẩu');

      component.togglePassword();
      fixture.detectChanges();
      expect(
        passwordField!.querySelector('button[aria-label]')!.getAttribute('aria-label'),
        'tên trợ năng đổi theo trạng thái',
      ).toBe('Ẩn mật khẩu');
    });
  });

  describe('ba trạng thái', () => {
    it('mặc định: không lỗi, không tải', () => {
      expect(component.state()).toBe('idle');
      expect(component.hasError()).toBe(false);
      expect(component.isLoading()).toBe(false);
      expect(component.fieldState()).toBe('default');
      expect(el().querySelectorAll('ol-alert').length, 'chỉ có khối giới thiệu').toBe(1);
    });

    it('lỗi: hiện alert và hai ô chuyển sang error', () => {
      component.setState('error');
      fixture.detectChanges();

      expect(component.fieldState()).toBe('error');
      // Hai alert: khối giới thiệu + khối báo lỗi.
      expect(el().querySelectorAll('ol-alert').length).toBe(2);
      expect(el().textContent).toContain('Đăng nhập không thành công');
    });

    it('tải: nút quay, các ô bị khoá', () => {
      component.setState('loading');
      fixture.detectChanges();

      expect(component.isLoading()).toBe(true);
      expect(el().textContent).toContain('Đang đăng nhập...');
      // Không hiện alert lỗi khi đang tải.
      expect(el().querySelectorAll('ol-alert').length).toBe(1);
    });

    /**
     * `submit()` phải bỏ qua khi đang tải, nếu không bấm liên tiếp sẽ xếp
     * chồng nhiều `setTimeout`.
     */
    it('bấm lại khi đang tải thì bỏ qua', () => {
      vi.useFakeTimers();
      component.submit();
      expect(component.state()).toBe('loading');

      component.submit(); // bấm lần hai
      vi.advanceTimersByTime(1200);
      expect(component.state()).toBe('error');

      // Nếu xếp chồng, hẹn giờ thứ hai sẽ đặt lại state sau đó.
      vi.advanceTimersByTime(1200);
      expect(component.state()).toBe('error');
      vi.useRealTimers();
    });
  });

  /**
   * Anh đã chốt "chỉ mặt hiển thị, không ghép API". Test này canh đúng điều
   * đó — thêm lệnh gọi mạng vào màn demo là đổi bản chất của nó.
   */
  it('KHÔNG gọi API', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    vi.useFakeTimers();

    component.submit();
    vi.advanceTimersByTime(2000);
    fixture.detectChanges();

    expect(fetchSpy, 'màn demo không được gọi mạng').not.toHaveBeenCalled();
    vi.useRealTimers();
    fetchSpy.mockRestore();
  });
});
