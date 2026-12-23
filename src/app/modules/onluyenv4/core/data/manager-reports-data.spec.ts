import { describe, expect, it } from 'vitest';
import type { Route } from '@angular/router';
import { MANAGER_REPORT_GROUPS } from './manager-reports-data';
import { MANAGER_REPORTS_ROUTES } from '../../features/manager-reports/manager-reports.routes';
import { MANAGER_REPORT_ICONS } from '../../shared/models/manager-reports.icons';

/** Mọi thẻ trải phẳng, giữ thứ tự nhóm → thẻ. */
const CARDS = MANAGER_REPORT_GROUPS.flatMap((group) => group.cards);

/**
 * Route con CÓ đường dẫn — bỏ route `''` của chính màn mục lục.
 *
 * Khác `admin-reports.routes.ts` (khai phẳng): ở đây route con nằm trong
 * `children` của một route `''` mang `providers` đăng ký icon.
 */
const CHILD_ROUTES: Route[] = (MANAGER_REPORTS_ROUTES[0].children ?? []).filter(
  (route) => route.path !== '',
);

describe('MANAGER_REPORT_GROUPS', () => {
  it('đối chứng dương: có nhóm, có thẻ', () => {
    expect(MANAGER_REPORT_GROUPS.length).toBeGreaterThan(0);
    expect(CARDS.length).toBeGreaterThan(0);
  });

  it('mã thẻ không trùng nhau — mã thẻ cũng là đoạn URL', () => {
    const ids = CARDS.map((card) => card.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it('nhóm nào cũng có tiêu đề và mô tả; thẻ nào cũng có tên và icon', () => {
    for (const group of MANAGER_REPORT_GROUPS) {
      expect(group.title.length, group.id).toBeGreaterThan(0);
      expect(group.description.length, group.id).toBeGreaterThan(0);
    }
    for (const card of CARDS) {
      expect(card.title.length, card.id).toBeGreaterThan(0);
      expect(card.icon.length, card.id).toBeGreaterThan(0);
    }
  });

  it('icon của mọi thẻ đã đăng ký — tên lạ sẽ kéo nguyên bộ Solar 30 MB', () => {
    for (const card of CARDS) {
      expect(MANAGER_REPORT_ICONS[card.icon], card.id).toBeTypeOf('string');
    }
  });
});

/**
 * Hai nguồn phải khớp nhau: thẻ trên mục lục và route con. Lệch một bên là
 * một thẻ dẫn vào 404 (thiếu route) hoặc một màn không lối vào (thừa route) —
 * cả hai đều lọt qua build và qua mắt người đọc diff.
 */
describe('MANAGER_REPORT_GROUPS ↔ MANAGER_REPORTS_ROUTES', () => {
  it('mỗi thẻ có đúng một route con cùng tên', () => {
    expect(CHILD_ROUTES.map((route) => route.path).sort()).toEqual(
      CARDS.map((card) => card.id).sort(),
    );
  });

  it('tên màn của route = pageTitle ?? title của thẻ', () => {
    for (const card of CARDS) {
      const route = CHILD_ROUTES.find((candidate) => candidate.path === card.id);

      expect(route?.data?.['title'], card.id).toBe(card.pageTitle ?? card.title);
    }
  });

  it('đối chứng âm: route con không nhận tham số động', () => {
    expect(CHILD_ROUTES.some((route) => route.path?.includes(':'))).toBe(false);
  });

  /** Mục lục phải còn lối vào: mất route `''` thì `/manager-reports` ra 404. */
  it('vẫn có route `""` cho chính màn mục lục', () => {
    expect((MANAGER_REPORTS_ROUTES[0].children ?? []).some((route) => route.path === '')).toBe(
      true,
    );
  });
});
