import { Injector, provideZonelessChangeDetection, runInInjectionContext } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { AuthService } from '../services/auth.service';
import { ROLE_GUARD_ENABLED, isRoleAllowed, roleGuard } from './role.guard';

/**
 * Đối chiếu menu ↔ route (vai của từng mục menu) nằm ở
 * `layouts/main-layout/sidebars/menus/nav-menus.spec.ts`, cạnh dữ liệu menu.
 */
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
