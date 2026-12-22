import { describe, expect, it } from 'vitest';
import type { Route } from '@angular/router';
import { ADMIN_REPORT_GROUPS } from './admin-reports-data';
import { ADMIN_REPORTS_ROUTES } from '../../features/admin-reports/admin-reports.routes';
import { ADMIN_REPORT_ICONS } from '../../shared/models/admin-reports.icons';

/** 12 thẻ trải phẳng, giữ thứ tự nhóm → thẻ. */
const CARDS = ADMIN_REPORT_GROUPS.flatMap((group) => group.cards);

/** Route con có đường dẫn (bỏ route `''` của chính màn mục lục). */
const CHILD_ROUTES: Route[] = ADMIN_REPORTS_ROUTES.filter((route) => route.path !== '');

describe('ADMIN_REPORT_GROUPS', () => {
  it('đối chứng dương: ba nhóm, mỗi nhóm bốn thẻ', () => {
    expect(ADMIN_REPORT_GROUPS).toHaveLength(3);
    expect(ADMIN_REPORT_GROUPS.map((group) => group.cards.length)).toEqual([4, 4, 4]);
  });

  it('mã thẻ không trùng nhau — mã thẻ cũng là đoạn URL', () => {
    const ids = CARDS.map((card) => card.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it('nhóm nào cũng có tiêu đề và mô tả; thẻ nào cũng có tên và icon', () => {
    for (const group of ADMIN_REPORT_GROUPS) {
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
      expect(ADMIN_REPORT_ICONS[card.icon], card.id).toBeTypeOf('string');
    }
  });
});

/**
 * Hai nguồn phải khớp nhau: thẻ trên mục lục và route con. Lệch một bên là
 * một thẻ dẫn vào 404 (thiếu route) hoặc một màn chờ không lối vào (thừa
 * route) — cả hai đều lọt qua build và qua mắt người đọc diff.
 */
describe('ADMIN_REPORT_GROUPS ↔ ADMIN_REPORTS_ROUTES', () => {
  it('mỗi thẻ có đúng một route con cùng tên', () => {
    expect(CHILD_ROUTES.map((route) => route.path).sort()).toEqual(
      CARDS.map((card) => card.id).sort(),
    );
  });

  it('tên màn chờ của route = pageTitle ?? title của thẻ', () => {
    for (const card of CARDS) {
      const route = CHILD_ROUTES.find((candidate) => candidate.path === card.id);

      expect(route?.data?.['title'], card.id).toBe(card.pageTitle ?? card.title);
    }
  });

  it('đối chứng âm: route con không nhận tham số động', () => {
    expect(CHILD_ROUTES.some((route) => route.path?.includes(':'))).toBe(false);
  });
});
