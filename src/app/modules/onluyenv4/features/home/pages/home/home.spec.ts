import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, type Route } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import type { RoleGuardFn } from '../../../../core/guards/role.guard';
import { AuthService } from '../../../../core/services/auth.service';
import type { UserRole } from '../../../../shared/models/user-role';
import { Home } from './home';
import { HOME_ROUTES, HOME_SLUGS } from '../../home.routes';

/**
 * Trang chủ — màn cha `Home` + chọn trang chủ theo vai.
 *
 * Khoá ba điều:
 *
 * - màn cha chỉ là chỗ cắm (`<router-outlet>`), không tự vẽ gì
 * - vào `/onluyenv4` thì chuyển sang ĐÚNG trang chủ của vai hiện tại
 * - mỗi trang chủ con chỉ mở cho đúng vai của nó (`canMatch`) — lệch là khi
 *   bật `ROLE_GUARD_ENABLED`, vai đó vào trang chủ thì rơi `forbidden`
 */
describe('Home', () => {
  let currentUser: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(HOME_ROUTES)],
    });
    currentUser = TestBed.inject(AuthService);
    // Vai giữ ở service gốc, không tự đặt lại giữa các test
    currentUser.setRole('student');
  });

  it('đối chứng dương: màn cha chỉ có router-outlet', () => {
    const fixture = TestBed.createComponent(Home);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('router-outlet')).toBeTruthy();
    expect(host.textContent?.trim()).toBe('');
  });

  it.each<[UserRole, string]>([
    ['student', '/home-students'],
    ['teacher', '/home-teachers'],
    ['parent', '/home-parents'],
  ])('vai %s vào trang chủ thì sang %s', async (role, url) => {
    currentUser.setRole(role);
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/');

    expect(TestBed.inject(Router).url).toBe(url);
  });

  it('học sinh thấy trang chủ học sinh, giáo viên thấy trang chủ giáo viên', async () => {
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/');
    expect(harness.routeNativeElement?.querySelector('app-home-student')).toBeTruthy();

    currentUser.setRole('teacher');
    await harness.navigateByUrl('/');
    expect(harness.routeNativeElement?.querySelector('app-home-teacher')).toBeTruthy();
    expect(harness.routeNativeElement?.textContent).toContain('Xin chào thầy/cô');
  });

  it('mỗi trang chủ con mở cho ĐÚNG một vai, khớp HOME_SLUGS', () => {
    const children = HOME_ROUTES[0].children ?? [];

    for (const [role, slug] of Object.entries(HOME_SLUGS) as [UserRole, string][]) {
      const route = children.find((r: Route) => r.path === slug);
      expect(route, `thiếu route ${slug}`).toBeTruthy();
      expect((route!.canMatch?.[0] as RoleGuardFn).roles).toEqual([role]);
    }
  });
});
