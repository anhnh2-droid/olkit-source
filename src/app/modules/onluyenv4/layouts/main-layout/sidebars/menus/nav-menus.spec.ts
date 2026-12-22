import type { Route } from '@angular/router';
import { describe, expect, it } from 'vitest';
import type { RoleGuardFn } from '../../../../core/guards/role.guard';
import { HOME_SLUGS } from '../../../../features/home/home.routes';
import { ONLUYENV4_ROUTES } from '../../../../onluyenv4.routes';
import { ALL_ROLES, type UserRole } from '../../../../shared/models/user-role';
import { NAV_MENUS, USER_ACTIONS } from './nav-menus';

/**
 * Menu sáu vai ↔ route — chuyển từ `core/guards/role.guard.spec.ts` khi menu
 * dời về cạnh sidebar (2026-10-06).
 *
 * Các route con của khung app: gốc của khu là một route `''` cấp `HttpClient`
 * (`providers`); trong đó khung `MainLayout` là route `''` có `loadComponent`
 * và `children`.
 */
const shellChildren = (): Route[] =>
  (ONLUYENV4_ROUTES[0]?.children ?? []).find((r) => r.path === '' && r.loadComponent && r.children)
    ?.children ?? [];

/** Vai được vào một route, đọc từ guard gắn ở `canMatch`. `null` = không chặn. */
const rolesOf = (route: Route): readonly UserRole[] | null =>
  (route.canMatch?.[0] as RoleGuardFn | undefined)?.roles ?? null;

describe('menu ↔ route', () => {
  const children = shellChildren();

  it('đối chứng dương: đọc được route và vai từ file route', () => {
    expect(children.length).toBeGreaterThan(20);
    expect(rolesOf(children.find((r) => r.path === 'reports')!)).toEqual(['teacher']);
  });

  /**
   * Trang chủ từng vai nằm trong `HOME_ROUTES` (route cấp một `''`), không phải
   * route cấp một riêng — `home.spec.ts` kiểm vai của chúng.
   */
  const HOME = new Set(Object.values(HOME_SLUGS));

  for (const role of ALL_ROLES) {
    it(`mọi mục menu của ${role} trỏ tới route mà ${role} được vào`, () => {
      const items = NAV_MENUS[role].groups.flatMap((g) => g.items);
      expect(items.length).toBeGreaterThan(0);
      for (const item of items) {
        const path = (item.route ?? '').replace(/^\/onluyenv4\/?/, '').split('/')[0];
        if (HOME.has(path)) continue;
        const route = children.find((r) => r.path === path);
        expect(route, `menu ${role} › ${item.id}: không có route "${path}"`).toBeTruthy();
        const roles = rolesOf(route!);
        expect(roles, `route "${path}" chưa gắn roleGuard`).not.toBeNull();
        expect(roles, `route "${path}" không cho ${role}`).toContain(role);
      }
    });
  }

  /**
   * `id` = đoạn đầu URL, HOẶC đoạn đầu URL + `-<đuôi>` khi nhiều mục gốc cùng
   * nằm một nhánh URL (học sinh: Bài giảng · Tự luyện · Kiểm tra đều ở
   * `/onluyenv4/self-study/…` từ 2026-12-22, không còn mục cha "Tự học").
   * Vẫn bắt được lỗi hay gặp: mục trỏ sang nhánh URL khác hẳn id của nó.
   */
  it('id mục menu gốc trùng đoạn đầu URL (hoặc mang nó làm tiền tố)', () => {
    for (const role of ALL_ROLES) {
      for (const item of NAV_MENUS[role].groups.flatMap((g) => g.items)) {
        const slug = (item.route ?? '').replace(/^\/onluyenv4\/?/, '').split('/')[0] || 'home';
        expect(
          item.id === slug || item.id.startsWith(`${slug}-`),
          `menu ${role} › "${item.id}" không khớp nhánh URL "${slug}"`,
        ).toBe(true);
      }
    }
  });

  it('menu con nằm CÙNG nhánh URL với mục cha — route cấp một của cha phục vụ được', () => {
    const check = (
      parentSlug: string,
      children: readonly { route?: string; id: string; children?: unknown[] }[],
    ) => {
      for (const child of children) {
        const slug = (child.route ?? '').replace(/^\/onluyenv4\/?/, '').split('/')[0];
        expect(slug, `con ${child.id}`).toBe(parentSlug);
        if (child.children) check(parentSlug, child.children as typeof children);
      }
    };
    for (const role of ALL_ROLES) {
      for (const item of NAV_MENUS[role].groups.flatMap((g) => g.items)) {
        if (item.children) check(item.id, item.children);
      }
    }
  });
});

describe('menu tài khoản theo vai', () => {
  it('giáo viên có "Đổi niên khoá", Phòng/Sở có "Theo dõi thanh toán"; vai khác dùng mặc định', () => {
    expect(USER_ACTIONS.teacher!.map((a) => a.id)).toContain('change-school-year');
    expect(USER_ACTIONS.manager!.map((a) => a.id)).toContain('payments');
    expect(USER_ACTIONS.student).toBeUndefined();
  });

  it('menu vai KHÔNG mang thẻ người dùng — tên ghép ở MainLayout từ AuthService', () => {
    for (const role of ALL_ROLES) expect(NAV_MENUS[role].user).toBeUndefined();
  });
});

describe('mobileBar — thanh đáy mobile khai riêng từng vai', () => {
  type Node = { id: string; route?: string; children?: Node[] };
  const flat = (items: readonly Node[]): Node[] =>
    items.flatMap((i) => [i, ...flat(i.children ?? [])]);

  for (const role of ALL_ROLES) {
    it(`${role}: có mobileBar, 1–4 mục, không trùng; mọi id có thật, có route, không phải mục cha`, () => {
      const bar = NAV_MENUS[role].mobileBar;
      expect(bar, `${role} chưa khai mobileBar`).toBeTruthy();
      expect(bar!.length).toBeGreaterThan(0);
      expect(bar!.length).toBeLessThanOrEqual(4);
      expect(new Set(bar).size).toBe(bar!.length);
      const all = flat(NAV_MENUS[role].groups.flatMap((g) => g.items));
      for (const id of bar!) {
        const item = all.find((i) => i.id === id);
        expect(item, `${role} › mobileBar "${id}": không có trong menu`).toBeTruthy();
        expect(item!.route, `${role} › "${id}" không có route`).toBeTruthy();
        expect(item!.children?.length ?? 0, `${role} › "${id}" là mục cha`).toBe(0);
      }
    });
  }
});
