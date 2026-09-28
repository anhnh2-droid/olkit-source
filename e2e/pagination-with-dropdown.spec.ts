import { test, expect } from '@playwright/test';

/** /pagination ví dụ 7: [withDropdown] gắn vào mọi type, dùng chung pageSize. */
test.describe('ol-pagination [withDropdown]', () => {
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ]) {
    test(`${viewport.width}px: 4 type đều có ô chọn cỡ trang; đổi ở một thanh thì cả nhóm theo`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto('/pagination', { waitUntil: 'networkidle' });
      const example = page.locator('app-doc-example', { hasText: '7. withDropdown' });
      const selects = example.getByRole('combobox', { name: 'Số dòng mỗi trang' });
      await expect(selects).toHaveCount(4);

      await selects.nth(1).selectOption('50');
      for (let i = 0; i < 4; i++) await expect(selects.nth(i)).toHaveValue('50');
      await expect(example).toContainText('đang 50 dòng mỗi trang, trang 1');

      const pageOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      );
      expect(pageOverflow).toBe(false);
    });
  }
});
