import { Injector, provideZonelessChangeDetection, runInInjectionContext } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { Route } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import { ONLUYENV4_ROUTES } from '../../onluyenv4.routes';
import { NAV_MENUS } from '../../shared/models/nav-menus';
import { AuthService } from '../services/auth.service';
import type { UserRole } from '../../shared/models/user-role';
import { ROLE_GUARD_ENABLED, isRoleAllowed, roleGuard, type RoleGuardFn } from './role.guard';

/**
 * Các route con của khung app.
 *
 * Gốc của khu là một route `''` cấp `HttpClient` (`providers`); trong đó khung
 * `MainLayout` là route `''` có `loadComponent` và `children`.
 */
const shellChildren = (): Route[] =>
  (ONLUYENV4_ROUTES[0]?.children ?? []).find((r) => r.path === '' && r.loadComponent && r.children)
    ?.children ?? [];

/** Vai được vào một route, đọc từ guard gắn ở `canMatch`. `null` = không chặn. */
const rolesOf = (route: Route): readonly UserRole[] | null =>
  (route.canMatch?.[0] as RoleGuardFn | undefined)?.roles ?? null;

describe('roleGuard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
  });

  it('isRoleAllowed: đúng vai thì qua, sai vai thì chặn', () => {
    expect(isRoleAllowed(['teacher'], 'teacher')).toBe(true);
    expect(isRoleAllowed(['teacher'], 'student')).toBe(false);
    expect(isRoleAllowed(['student', 'parent'], 'parent')).toBe(true);
  });

  it('guard mang theo danh sách vai để đối chiếu', () => {
    expect(roleGuard(['student', 'teacher']).roles).toEqual(['student', 'teacher']);
  });

  it('đang TẮT: mọi vai đều qua — chưa có đăng nhập thật', () => {
    expect(ROLE_GUARD_ENABLED).toBe(false);
    const injector = TestBed.inject(Injector);
    TestBed.inject(AuthService).setRole('student');
    const result = runInInjectionContext(injector, () =>
      roleGuard(['teacher'])({}, [], {} as never),
    );
    expect(result).toBe(true);
  });
});

describe('menu ↔ route', () => {
  const children = shellChildren();

  it('đối chứng dương: đọc được route và vai từ file route', () => {
    expect(children.length).toBeGreaterThan(20);
    expect(rolesOf(children.find((r) => r.path === 'reports')!)).toEqual(['teacher']);
  });

  for (const role of ['student', 'teacher', 'parent'] as UserRole[]) {
    it(`mọi mục menu của ${role} trỏ tới route mà ${role} được vào`, () => {
      const items = NAV_MENUS[role].groups.flatMap((g) => g.items);
      expect(items.length).toBeGreaterThan(0);
      for (const item of items) {
        const path = (item.route ?? '').replace(/^\/onluyenv4\/?/, '').split('/')[0];
        const route = children.find((r) => r.path === path);
        expect(route, `menu ${role} › ${item.id}: không có route "${path}"`).toBeTruthy();
        const roles = rolesOf(route!);
        expect(roles, `route "${path}" chưa gắn roleGuard`).not.toBeNull();
        expect(roles, `route "${path}" không cho ${role}`).toContain(role);
      }
    });
  }

  it('id mục menu trùng slug URL', () => {
    for (const role of ['student', 'teacher', 'parent'] as UserRole[]) {
      for (const item of NAV_MENUS[role].groups.flatMap((g) => g.items)) {
        const slug = (item.route ?? '').replace(/^\/onluyenv4\/?/, '') || 'home';
        expect(item.id).toBe(slug);
      }
    }
  });
});
