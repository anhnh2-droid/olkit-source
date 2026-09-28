import { test, expect, devices } from '@playwright/test';

/**
 * ☰ của `ol-navbar` trên điện thoại. Báo 2026-09-28 "ở mobile bấm menu chưa
 * đc": 5/7 thanh trên /navbar và /blocks mở ra bảng trống — mục menu desktop
 * bị ẩn, còn panel chỉ chiếu slot di động mà nơi gọi không khai.
 *
 * Tiêu chí: sau khi chạm ☰, có ít nhất một mục bấm được nằm DƯỚI hàng ☰ và
 * không mục nào lòi ra ngoài thanh.
 */
test.use({ ...devices['iPhone 13'] });

for (const route of ['/navbar', '/blocks']) {
  test(`${route}: mọi ☰ mở ra mục menu bấm được, không tràn`, async ({ page }) => {
    await page.goto(route, { waitUntil: 'networkidle' });
    const navs = page.locator('ol-navbar');
    const count = await navs.count();
    let checked = 0;

    for (let i = 0; i < count; i++) {
      const nav = navs.nth(i);
      const toggle = nav.locator('button[aria-label="Đóng/Mở menu"]');
      await nav.scrollIntoViewIfNeeded();
      if (!(await toggle.isVisible())) continue;

      const measure = () =>
        nav.evaluate((host) => {
          const bar = host.querySelector('nav')!.getBoundingClientRect();
          const ham = host
            .querySelector('button[aria-label="Đóng/Mở menu"]')!
            .getBoundingClientRect();
          const items = [...host.querySelectorAll('a, button, input')].filter((x) => {
            const r = x.getBoundingClientRect();
            return r.height > 0 && r.top >= ham.bottom;
          });
          const overflow = items.filter((x) => {
            const r = x.getBoundingClientRect();
            return r.left < bar.left - 1 || r.right > bar.right + 1;
          });
          return { items: items.length, overflow: overflow.length };
        });

      // Đối chứng: đóng thì dưới hàng ☰ không có mục nào.
      expect((await measure()).items, `thanh #${i} đóng`).toBe(0);
      await toggle.tap();
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      const open = await measure();
      expect(open.items, `thanh #${i} mở`).toBeGreaterThan(0);
      expect(open.overflow, `thanh #${i} tràn`).toBe(0);
      await toggle.tap();
      checked++;
    }
    expect(checked).toBeGreaterThan(0);
  });
}

/** Báo 2026-09-28: "menu mobile phải đè lên nội dung chứ không đẩy nội dung xuống". */
test('/navbar ví dụ LMS: mở ☰ không đẩy nội dung bên dưới', async ({ page }) => {
  await page.goto('/navbar', { waitUntil: 'networkidle' });
  const lms = page.locator('ol-navbar').nth(1);
  const note = page.getByText('Đang xem:');
  await lms.scrollIntoViewIfNeeded();
  const before = (await note.boundingBox())!.y;
  await lms.locator('button[aria-label="Đóng/Mở menu"]').tap();
  await expect(lms.locator('[slot=mobile-footer]')).toBeVisible();
  expect((await note.boundingBox())!.y).toBe(before);
});
