import { test, expect, type Locator, type Page } from '@playwright/test';

/**
 * Biểu mẫu trong ngăn kéo — lớp nổi con treo ra `<body>` (BUG-06 bản React).
 *
 * Spec Vitest `drawer-overlays.spec.ts` chứng minh CƠ CHẾ trên jsdom, nhưng
 * jsdom không dời focus khi nhấn Tab, không đo hình học và không có stacking
 * context. Ở đây chạy trên Chromium thật với ví dụ "6. Biểu mẫu trong ngăn
 * kéo" của trang `/drawer`:
 *
 *   · select nhiều giá trị: mở và chọn hai mục bằng ↓/Enter, bấm chuột vào
 *     panel → ngăn kéo vẫn mở, Esc → chỉ panel đóng, Esc → ngăn kéo đóng
 *   · datepicker: chọn ngày bằng chuột, Esc bóc từng lớp
 *   · dropdown ở chân ngăn kéo: Tab đi hết menu sang "Lưu" (bẫy focus không
 *     vòng về đầu), bấm mục, Esc bóc từng lớp
 *   · 375×812 và 1440×900, sáng và tối: không tràn ngang, panel con nằm trong
 *     màn, ngăn kéo không bị cắt mép, không lỗi console
 *
 * `SHOT_DIR` có giá trị thì chụp ngăn kéo đang mở select vào
 * `${SHOT_DIR}/g2-<viewport>-<light|dark>.png` (không ghi ảnh vào repo).
 */

const VIEWPORTS = [
  { name: '375x812', width: 375, height: 812 },
  { name: '1440x900', width: 1440, height: 900 },
] as const;

const THEMES = ['light', 'dark'] as const;

const DRAWER_NAME = 'Thêm học sinh vào lớp';

/** Phần tử nằm trọn trong màn hình hiện tại. */
async function expectInViewport(page: Page, locator: Locator, what: string): Promise<void> {
  const box = await locator.boundingBox();
  expect(box, `${what}: phải đo được khung`).not.toBeNull();
  const vp = page.viewportSize()!;
  expect(box!.x, `${what}: mép trái`).toBeGreaterThanOrEqual(-0.5);
  expect(box!.y, `${what}: mép trên`).toBeGreaterThanOrEqual(-0.5);
  expect(box!.x + box!.width, `${what}: mép phải`).toBeLessThanOrEqual(vp.width + 0.5);
  expect(box!.y + box!.height, `${what}: mép dưới`).toBeLessThanOrEqual(vp.height + 0.5);
}

async function expectNoHorizontalOverflow(page: Page): Promise<void> {
  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(scrollWidth, 'trang không tràn ngang').toBeLessThanOrEqual(innerWidth);
}

/** Phần tử đang focus nằm trong `selector` (theo DOM, kể cả panel ở body). */
async function focusInside(page: Page, selector: string): Promise<boolean> {
  return page.evaluate((sel) => !!document.activeElement?.closest(sel), selector);
}

for (const vp of VIEWPORTS) {
  for (const theme of THEMES) {
    test.describe(`Ngăn kéo biểu mẫu — ${vp.name} ${theme}`, () => {
      let consoleErrors: string[];

      test.beforeEach(async ({ page }) => {
        consoleErrors = [];
        page.on('console', (msg) => {
          if (msg.type() === 'error') consoleErrors.push(msg.text());
        });
        page.on('pageerror', (err) => consoleErrors.push(err.message));

        await page.setViewportSize({ width: vp.width, height: vp.height });
        // Cùng khoá mà nút đổi chế độ của header ghi (xem system-flows Luồng 1).
        await page.addInitScript((dark) => {
          localStorage.setItem('olkit-dark', String(dark));
        }, theme === 'dark');
        await page.goto('/drawer', { waitUntil: 'networkidle' });
        await page.evaluate((dark) => {
          document.documentElement.classList.toggle('dark', dark);
        }, theme === 'dark');
      });

      test.afterEach(() => {
        expect(consoleErrors, 'không lỗi console').toEqual([]);
      });

      const openDrawer = async (page: Page): Promise<Locator> => {
        await page.getByRole('button', { name: 'Thêm học sinh', exact: true }).click();
        const drawer = page.getByRole('dialog', { name: DRAWER_NAME });
        await expect(drawer).toBeVisible();
        // Hết hiệu ứng trượt rồi mới đo hình học.
        await page.waitForTimeout(350);
        await expectNoHorizontalOverflow(page);
        await expectInViewport(page, drawer, 'ngăn kéo');
        return drawer;
      };

      test('select nhiều giá trị: chọn bằng bàn phím, bấm panel không đóng, Esc bóc từng lớp', async ({
        page,
      }) => {
        const drawer = await openDrawer(page);
        const combobox = drawer.getByRole('combobox', { name: 'Môn đăng ký' });

        await combobox.focus();
        await page.keyboard.press('ArrowDown'); // mở
        const listbox = page.locator('.ol-overlay-container [role="listbox"]');
        await expect(listbox).toBeVisible();

        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('Enter');
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('Enter');

        await expect(listbox.locator('[role="option"][aria-selected="true"]')).toHaveCount(2);
        await expect(drawer).toBeVisible();
        expect(await focusInside(page, 'ol-select'), 'focus ở lại select').toBe(true);

        await expectInViewport(page, listbox, 'panel select');
        await expectNoHorizontalOverflow(page);

        const shotDir = process.env['SHOT_DIR'];
        if (shotDir) {
          await page.screenshot({ path: `${shotDir}/g2-${vp.name}-${theme}.png` });
        }

        // Bấm chuột vào panel (treo ở body, nằm TRÊN nền mờ).
        await listbox.getByRole('option', { name: 'Hoá học' }).click();
        await expect(listbox.locator('[role="option"][aria-selected="true"]')).toHaveCount(3);
        await expect(drawer).toBeVisible();

        await page.keyboard.press('Escape');
        await expect(listbox).toBeHidden();
        await expect(drawer).toBeVisible();

        await page.keyboard.press('Escape');
        await expect(drawer).toBeHidden();
      });

      test('datepicker: chọn ngày bằng chuột, ngăn kéo vẫn mở; Esc bóc từng lớp', async ({
        page,
      }) => {
        const drawer = await openDrawer(page);
        const input = drawer.locator('ol-datepicker input');
        const popup = page.locator('.ol-overlay-container ol-datepicker-popup');

        await input.click();
        await expect(popup).toBeVisible();
        await expectInViewport(page, popup, 'panel lịch');
        await expectNoHorizontalOverflow(page);

        await popup
          .locator('ol-day-view button', { hasText: /^\s*15\s*$/ })
          .first()
          .click();
        await expect(popup).toBeHidden();
        await expect(drawer).toBeVisible();
        await expect(input).toHaveValue(/^15\//);

        await input.click();
        await expect(popup).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(popup).toBeHidden();
        await expect(drawer).toBeVisible();

        await page.keyboard.press('Escape');
        await expect(drawer).toBeHidden();
      });

      /**
       * Dropdown "Thêm" ở chân ngăn kéo, đứng ngay trước nút "Lưu" — phần tử
       * CUỐI của bẫy focus. Tab rời mục cuối menu: dropdown tự đưa focus sang
       * "Lưu" rồi `preventDefault()`; bản cũ của bẫy focus (nghe ở `document`,
       * chạy sau) thấy focus ở phần tử cuối và vòng về đầu ngăn kéo lần nữa.
       */
      test('dropdown: Tab đi hết menu sang "Lưu", bấm mục không đóng ngăn kéo; Esc bóc từng lớp', async ({
        page,
      }) => {
        const drawer = await openDrawer(page);
        const trigger = drawer.getByRole('button', { name: 'Thêm', exact: true });
        const menu = page.locator('.ol-overlay-container [role="menu"]');

        await trigger.click();
        await expect(menu).toBeVisible();
        await expectInViewport(page, menu, 'menu dropdown');

        // Trigger → mục 1 → mục 2 → (rời mục cuối) nút "Lưu".
        await page.keyboard.press('Tab');
        expect(await focusInside(page, '.ol-overlay-container [role="menu"]')).toBe(true);
        await page.keyboard.press('Tab');
        await page.keyboard.press('Tab');
        await expect(menu).toBeHidden();
        await expect(drawer).toBeVisible();
        const focusedText = await page.evaluate(() => document.activeElement?.textContent?.trim());
        expect(focusedText, 'focus sang "Lưu", không vòng về đầu ngăn kéo').toBe('Lưu');

        await trigger.click();
        await expect(menu).toBeVisible();
        await menu.getByRole('menuitem', { name: 'Lưu nháp' }).click();
        await expect(menu).toBeHidden();
        await expect(drawer).toBeVisible();

        await trigger.click();
        await expect(menu).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(menu).toBeHidden();
        await expect(drawer).toBeVisible();

        await page.keyboard.press('Escape');
        await expect(drawer).toBeHidden();
        await expect(page.getByText('Đã lưu nháp')).toBeVisible();
      });
    });
  }
}
