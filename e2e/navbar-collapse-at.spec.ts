import { test, expect, Page } from '@playwright/test';

/**
 * `ol-navbar` collapseAt + compactItems, đo trên trình duyệt thật: jsdom không
 * có container query, spec chỉ kiểm được class chứ không kiểm được Tailwind có
 * sinh CSS cho ba bộ class `@3xl` / `@5xl` / `@[78rem]` hay không.
 */
const state = (page: Page, nav: import('@playwright/test').Locator) =>
  nav.evaluate((n) => {
    const hamburger =
      n.querySelector('button[aria-label="Đóng/Mở menu"]')!.getBoundingClientRect().width > 0;
    // Mục MENU — bỏ qua dropdown của nhóm nút bên phải (năm học, chuông, tài khoản).
    const items = [...n.querySelectorAll('ol-navbar-item, ol-nav-dropdown')].filter(
      (x) => !x.closest('[slot=actions]') && x.getBoundingClientRect().width > 0,
    ).length;
    const labels = [...n.querySelectorAll('.ol-nav-label')].filter((l) => l.textContent!.trim());
    const labelsVisible = labels.filter((l) => getComputedStyle(l).position !== 'absolute').length;
    return { hamburger, items, labels: labels.length, labelsVisible };
  });

test('LMS ở màn 1247px (thanh ~789px): menu vẫn trên thanh, dạng icon, không ☰', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1247, height: 900 });
  await page.goto('/navbar', { waitUntil: 'networkidle' });
  const s = await state(page, page.locator('ol-navbar').nth(1));
  expect(s.hamburger).toBe(false);
  expect(s.items).toBe(5);
  expect(s.labels).toBeGreaterThan(0); // đối chứng: có nhãn để ẩn
  expect(s.labelsVisible).toBe(0);
});

test('LMS ở màn 1920px: đủ chữ', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 900 });
  await page.goto('/navbar', { waitUntil: 'networkidle' });
  const s = await state(page, page.locator('ol-navbar').nth(1));
  expect(s.items).toBe(5);
  expect(s.labelsVisible).toBe(s.labels);
});

test('ví dụ 1b: ba mốc md / lg / xl gập đúng theo bề rộng khung', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 900 });
  await page.goto('/navbar', { waitUntil: 'networkidle' });
  const example = page.locator('app-doc-example', { hasText: '1b. Mốc gập menu' });
  // [bề rộng khung, md, lg, xl]: '☰' = gập · 'icon' = menu dạng icon · 'chữ' = đủ chữ
  const table: [string, string, string, string][] = [
    ['640px', '☰', '☰', '☰'],
    ['900px', 'icon', '☰', '☰'],
    ['1100px', 'icon', 'icon', '☰'],
    ['1300px', 'chữ', 'chữ', 'chữ'],
  ];
  for (const [width, ...expected] of table) {
    await example.getByRole('radio', { name: width }).click();
    const navs = example.locator('ol-navbar');
    // Chờ Angular vẽ lại theo bề rộng mới — đọc ngay sau khi bấm là đọc trạng thái cũ.
    await expect(navs.first().locator('..')).toHaveCSS('width', width);
    for (let i = 0; i < 3; i++) {
      await expect
        .poll(
          async () => {
            const s = await state(page, navs.nth(i));
            return s.hamburger ? '☰' : s.labelsVisible ? 'chữ' : 'icon';
          },
          { message: `khung ${width}, mốc ${['md', 'lg', 'xl'][i]}` },
        )
        .toBe(expected[i]);
    }
  }
});
