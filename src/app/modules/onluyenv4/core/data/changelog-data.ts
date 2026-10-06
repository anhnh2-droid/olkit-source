import type { Release } from '../../shared/models/changelog.types';

/**
 * Nhật ký thay đổi — nạp LƯỜI (`import()`): JSON ~100 KB vì mỗi mục kèm danh
 * sách file, chỉ cần khi mở popup "Có gì mới". Mới nhất đứng đầu.
 */
export async function loadReleases(): Promise<Release[]> {
  const data = await import('./changelog.json');
  return (data.default ?? data).releases as Release[];
}
