import { test, expect, Locator } from '@playwright/test';

/**
 * `ol-navbar` collapseAt + compactItems, đo trên trình duyệt thật: jsdom không
 * có container query và không đo được bề rộng, spec không kiểm được việc thanh
 * chọn đúng nấc hay Tailwind có sinh CSS cho các biến thể hay không.
 */
const state = (nav: Locator) =>
  nav.evaluate((n) => {
    const bar = n.querySelector('nav')!;
    const b = bar.getBoundingClientRect();
    const hamburger =
      n.querySelector('button[aria-label="Đóng/Mở menu"]')!.getBoundingClientRect().width > 0;
    // Mục MENU — bỏ qua dropdown của nhóm nút bên phải (năm học, chuông, tài khoản).
    const items = [...n.querySelectorAll('ol-navbar-item, ol-nav-dropdown')].filter(
      (x) => !x.closest('[slot=actions]') && x.getBoundingClientRect().width > 0,
    ).length;
    const labels = [...n.querySelectorAll('.ol-nav-label')].filter(
      (l) => l.textContent!.trim() && !l.closest('[slot=actions]'),
    );
    const labelsVisible = labels.filter((l) => getComputedStyle(l).position !== 'absolute').length;
    const icon = n.querySelector<HTMLElement>('.ol-nav-icon');
    const sub = [...n.querySelectorAll('span')].find(
      (x) => x.textContent!.trim() === 'Trường THPT Ôn Luyện',
    );
    const out = [...bar.querySelectorAll('nav > div button, nav > div a')].filter((x) => {
      const r = x.getBoundingClientRect();
      const c = r.left + r.width / 2;
      return r.width > 0 && (c < b.left || c > b.right);
    }).length;
    return {
      density: bar.dataset['density'],
      hamburger,
      items,
      labels: labels.length,
      labelsVisible,
      icons: !!icon && getComputedStyle(icon).display !== 'none',
      subtitle: !!sub && getComputedStyle(sub).display !== 'none',
      out,
    };
  });

/**
 * LMS [compactItems]: thanh đo chỗ trống, tự chọn nấc đầy đủ nhất còn vừa.
 * Bề rộng thanh trong docs = màn trừ sidebar + mục lục (màn 1640 → thanh 1182).
 * [màn, nấc, số mục hiện chữ, icon đầu mục còn không, dòng tên trường còn không]
 */
const LMS: [number, string, number, boolean, boolean][] = [
  [1920, 'full', 5, true, true],
  [1640, 'medium', 5, true, false], // cỡ trong ảnh báo lỗi: trước đây thành icon, trống giữa
  [1440, 'text', 5, false, false],
  // Trước đây 1247. Từ 2026-12-01 `src/styles.css` thu font gốc về 85% dưới
  // 1280px: sidebar, mục lục và chữ menu đều co, nên ở 1247 thanh rộng 857px
  // và nấc `text` vừa thật (đo 2026-12-08: mục cuối hết ở x=884, nhóm nút bắt
  // đầu ở x=950). Nấc compact bắt đầu dưới ~1190; 1160 → thanh 770px.
  [1160, 'compact', 0, true, false],
];
for (const [width, density, labels, icons, subtitle] of LMS) {
  test(`LMS màn ${width}px: nấc ${density}, không ☰, không tràn`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/navbar', { waitUntil: 'networkidle' });
    const s = await state(page.locator('ol-navbar').nth(1));
    expect(s.hamburger).toBe(false);
    expect(s.items).toBe(5);
    expect(s.labels).toBe(5); // đối chứng: đủ nhãn để ẩn/hiện
    expect(s.density).toBe(density);
    expect(s.labelsVisible).toBe(labels);
    expect(s.icons, 'icon đầu mục').toBe(icons);
    expect(s.subtitle, 'dòng tên trường').toBe(subtitle);
    expect(s.out, 'nút lòi ra ngoài thanh').toBe(0);
  });
}

test('ví dụ 1b: ba mốc md / lg / xl gập đúng theo bề rộng khung', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 900 });
  await page.goto('/navbar', { waitUntil: 'networkidle' });
  const example = page.locator('app-doc-example', { hasText: '1b. Mốc gập menu' });
  // [bề rộng khung, md, lg, xl]: '☰' = gập · 'menu' = menu nằm trên thanh
  const table: [string, string, string, string][] = [
    ['640px', '☰', '☰', '☰'],
    ['900px', 'menu', '☰', '☰'],
    ['1100px', 'menu', 'menu', '☰'],
    ['1300px', 'menu', 'menu', 'menu'],
  ];
  for (const [width, ...expected] of table) {
    await example.getByRole('radio', { name: width }).click();
    const navs = example.locator('ol-navbar');
    // Chờ Angular vẽ lại theo bề rộng mới — đọc ngay sau khi bấm là đọc trạng thái cũ.
    await expect(navs.first().locator('..')).toHaveCSS('width', width);
    for (let i = 0; i < 3; i++) {
      await expect
        .poll(async () => ((await state(navs.nth(i))).hamburger ? '☰' : 'menu'), {
          message: `khung ${width}, mốc ${['md', 'lg', 'xl'][i]}`,
        })
        .toBe(expected[i]);
    }
  }
});
