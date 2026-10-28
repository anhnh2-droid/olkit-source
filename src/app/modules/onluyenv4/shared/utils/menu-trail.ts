import type { AppNavGroup, AppNavItem } from '@edmicro/olkit/app-nav';

/** Mục có `route` khớp `url`: trùng hẳn, hoặc là tiền tố theo đoạn (`/a` khớp `/a/b`, không khớp `/ab`). */
function matches(route: string | undefined, url: string): boolean {
  return !!route && (url === route || url.startsWith(`${route}/`));
}

/**
 * Đường dẫn trong cây menu tới mục khớp `url` SÂU và DÀI nhất — cha › con ›
 * cháu. Rỗng khi không mục nào khớp.
 *
 * Chọn theo `route` dài nhất (không theo thứ tự khai): `/onluyenv4` là tiền tố
 * của mọi mục, so theo thứ tự sẽ luôn khớp nhầm "Trang chủ".
 */
export function menuTrail(groups: readonly AppNavGroup[], url: string): AppNavItem[] {
  const path = url.split(/[?#]/)[0];
  let best: AppNavItem[] = [];
  let bestLength = -1;
  const walk = (items: readonly AppNavItem[], trail: AppNavItem[]) => {
    for (const item of items) {
      const next = [...trail, item];
      if (matches(item.route, path) && item.route!.length > bestLength) {
        best = next;
        bestLength = item.route!.length;
      }
      if (item.children?.length) walk(item.children, next);
    }
  };
  for (const group of groups) walk(group.items, []);
  return best;
}
