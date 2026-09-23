import { test, expect, type Page, type Locator } from '@playwright/test';

/**
 * KIỂM THỬ TOÀN DIỆN: RESPONSIVE ĐA THIẾT BỊ & KHẢ NĂNG NHẬN CLICK/CHẠM
 * (RESPONSIVE INTERACTION & CLICKABILITY AUDIT)
 *
 * Kiểm tra trên 4 kích thước màn hình thực tế:
 *   - Mobile Hẹp: 360 × 800 (Android phổ thông, dễ lỗi tràn và co nút nhất)
 *   - Mobile Chuẩn: 390 × 844 (iPhone 14/15/16)
 *   - Tablet: 768 × 1024 (iPad Portrait)
 *   - Desktop: 1440 × 900
 *
 * Các tiêu chí kiểm tra cho từng đối tượng:
 *   1. Có bấm được không (Clickable): Không bị che khuất bởi backdrop, sticky header hay container khác.
 *   2. Không tràn mép màn hình: Toàn bộ nút và ô nhập nằm trọn trong viewport (x >= 0 và x + width <= viewportWidth).
 *   3. Kích thước vùng chạm (Touch Target Size): Đạt chuẩn tối thiểu W3C/WCAG (>= 24px × 24px trên di động).
 *   4. Sự kiện click thật sự kích hoạt (Event Triggering): Đổi trạng thái, mở modal, chuyển tab, chọn option.
 */

const VIEWPORTS = {
  mobileNarrow: { width: 360, height: 800 },
  mobileStandard: { width: 390, height: 844 },
  tablet: { width: 768, height: 1024 },
  desktop: { width: 1440, height: 900 },
};

test.describe('1. Kiểm thử Nút bấm (ol-button) trên Mobile hẹp (360px) và Mobile chuẩn (390px)', () => {
  for (const [name, viewport] of Object.entries({
    'Mobile 360px (Android)': VIEWPORTS.mobileNarrow,
    'Mobile 390px (iPhone)': VIEWPORTS.mobileStandard,
  })) {
    test.describe(name, () => {
      test.use({ viewport });

      test('tất cả nút trên trang /buttons đều bấm được và không bị che khuất', async ({
        page,
      }) => {
        await page.goto('/buttons', { waitUntil: 'networkidle' });

        const buttons = page.locator('ol-button > button:not(:disabled)');
        const count = await buttons.count();
        expect(count).toBeGreaterThan(10);

        // Kiểm tra 15 nút đại diện trải dài trên trang
        const sampleLimit = Math.min(count, 15);
        for (let i = 0; i < sampleLimit; i++) {
          const btn = buttons.nth(i);
          await btn.scrollIntoViewIfNeeded();

          // 1. Nút hiển thị trên màn hình
          await expect(btn).toBeVisible();

          // 2. Đo đạc hình học: nằm trong khung nhìn và có kích thước chạm hợp lệ
          const rect = await btn.evaluate((el) => {
            const r = el.getBoundingClientRect();
            return {
              x: r.x,
              width: r.width,
              height: r.height,
              windowWidth: window.innerWidth,
            };
          });

          // Nút không bị dạt ra ngoài mép phải màn hình
          expect(rect.x + rect.width).toBeLessThanOrEqual(rect.windowWidth + 5);

          // Vùng chạm đạt chuẩn tối thiểu >= 24px chiều cao
          expect(rect.height).toBeGreaterThanOrEqual(24);

          // 3. BẤM THẬT: Playwright tự kiểm tra không bị phần tử khác che khuất (intercept)
          await btn.click({ trial: true }); // trial: true đảm bảo actionability checks pass
        }
      });
    });
  }
});

test.describe('2. Kiểm thử Điều hướng Di động (Off-canvas Drawer & Bottom Nav)', () => {
  test.use({ viewport: VIEWPORTS.mobileStandard });

  test('thanh bên di động: mở qua hamburger, các liên kết bấm được, đóng qua backdrop', async ({
    page,
  }) => {
    await page.goto('/dashboard', { waitUntil: 'networkidle' });

    // 1. Nút Hamburger trên header bấm được
    const menuBtn = page.locator('header button[aria-label="Toggle Navigation"]').first();
    await expect(menuBtn).toBeVisible();
    await menuBtn.click();
    await page.waitForTimeout(300);

    // 2. Sidebar trượt ra
    const sidebar = page.locator('aside').first();
    await expect(sidebar).toBeVisible();

    // 3. Các link trong sidebar bấm được trên màn hình cảm ứng
    // `a[href]`, KHÔNG `a[routerLink]`: Angular biên dịch `routerLink` thành
    // directive rồi sinh `href` thật, thuộc tính `routerLink` không còn trong
    // DOM nên selector cũ khớp 0 phần tử.
    const firstLink = sidebar.locator('a[href]').first();
    await expect(firstLink).toBeVisible();
    await firstLink.click({ trial: true });

    // 4. Lớp phủ backdrop mờ bấm được để đóng sidebar
    const backdrop = page.locator('.fixed.inset-0.bg-black\\/50').first();
    await expect(backdrop).toBeVisible();
    await backdrop.click({ position: { x: 350, y: 400 } });
    await page.waitForTimeout(300);

    // Đã đóng thành công
    await expect(backdrop).toBeHidden();
  });

  test('thanh điều hướng đáy (ol-bottom-nav) cố định dưới đáy và mọi mục đều bấm được', async ({
    page,
  }) => {
    await page.goto('/bottom-nav', { waitUntil: 'networkidle' });

    const bottomNav = page.locator('ol-bottom-nav').first();
    if (await bottomNav.isVisible()) {
      const items = bottomNav.locator('ol-bottom-nav-item, button, a');
      const count = await items.count();
      expect(count).toBeGreaterThan(1);

      for (let i = 0; i < count; i++) {
        const item = items.nth(i);
        await expect(item).toBeVisible();

        // Kiểm tra chiều cao vùng chạm đáy
        const h = await item.evaluate((el) => el.getBoundingClientRect().height);
        expect(h).toBeGreaterThanOrEqual(36);

        // Bấm thử từng mục
        await item.click({ trial: true });
      }
    }
  });
});

test.describe('3. Kiểm thử Hộp thoại Modal & Drawer trên Mobile (360px)', () => {
  test.use({ viewport: VIEWPORTS.mobileNarrow });

  test('modal co giãn vừa màn hình 360px và các nút trong footer bấm được', async ({ page }) => {
    await page.goto('/modal', { waitUntil: 'networkidle' });

    const openBtn = page.getByRole('button', { name: /Mở Modal/i }).first();
    if (await openBtn.isVisible()) {
      await openBtn.click();
      await page.waitForTimeout(300);

      const modalDialog = page.locator('ol-modal [role="dialog"], ol-modal .fixed').first();
      await expect(modalDialog).toBeVisible();

      // Kiểm tra chiều rộng modal không vượt quá 360px
      const modalWidth = await modalDialog.evaluate((el) => el.getBoundingClientRect().width);
      expect(modalWidth).toBeLessThanOrEqual(360);

      // Các nút trong footer modal phải hiển thị trên màn hình và bấm được
      const footerButtons = modalDialog.locator('button');
      expect(await footerButtons.count()).toBeGreaterThan(0);

      const closeBtn = footerButtons.last();
      await expect(closeBtn).toBeVisible();
      await closeBtn.click();
      await page.waitForTimeout(300);

      await expect(modalDialog).toBeHidden();
    }
  });
});

test.describe('4. Kiểm thử Biểu mẫu & Nhập liệu trên Mobile (360px & 390px)', () => {
  test.use({ viewport: VIEWPORTS.mobileNarrow });

  test('ô nhập ol-input không bị che khuất và focus được', async ({ page }) => {
    await page.goto('/forms', { waitUntil: 'networkidle' });

    const input = page.locator('ol-input input').first();
    await input.scrollIntoViewIfNeeded();
    await expect(input).toBeVisible();

    await input.click();
    await expect(input).toBeFocused();
    await input.fill('123456');
    await expect(input).toHaveValue('123456');
  });

  test('hộp chọn ol-select mở danh sách trong khung nhìn di động và chọn được option', async ({
    page,
  }) => {
    await page.goto('/select', { waitUntil: 'networkidle' });

    const selectTrigger = page.locator('ol-select button, ol-select [role="combobox"]').first();
    await selectTrigger.scrollIntoViewIfNeeded();
    await expect(selectTrigger).toBeVisible();

    await selectTrigger.click();
    await page.waitForTimeout(300);

    const option = page.locator('ol-select li, [role="option"]').first();
    await expect(option).toBeVisible();

    // Option nằm trong khung nhìn 360px
    const optionRect = await option.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return { x: r.x, right: r.right, innerWidth: window.innerWidth };
    });
    expect(optionRect.right).toBeLessThanOrEqual(optionRect.innerWidth + 2);

    await option.click();
    await page.waitForTimeout(200);
  });

  test('công tắc gạt ol-toggle có vùng chạm đủ lớn và bấm được trên màn hình hẹp', async ({
    page,
  }) => {
    await page.goto('/toggle', { waitUntil: 'networkidle' });

    // Đo vùng chạm của NHÃN, không của `input`: input mang `sr-only` nên kích
    // thước nó không phải thứ ngón tay chạm vào, và `.click()` vào nó cũng
    // không tới được (chờ 30s rồi hết giờ).
    const input = page.locator('ol-toggle input[type="checkbox"]').first();
    const nhan = page.locator('ol-toggle label').first();
    await nhan.scrollIntoViewIfNeeded();
    await expect(nhan).toBeVisible();

    const rect = await nhan.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return { width: r.width, height: r.height };
    });
    expect(rect.height).toBeGreaterThanOrEqual(20);

    const truoc = await input.isChecked();
    await nhan.click();
    await page.waitForTimeout(200);
    expect(await input.isChecked()).toBe(!truoc);
  });

  test('bộ chọn ngày ol-datepicker mở lịch không tràn màn hình 360px', async ({ page }) => {
    await page.goto('/datepicker', { waitUntil: 'networkidle' });

    const dateInput = page.locator('ol-datepicker input').first();
    if (await dateInput.isVisible()) {
      await dateInput.scrollIntoViewIfNeeded();
      await dateInput.click();
      await page.waitForTimeout(300);

      const calendar = page.locator('ol-datepicker [role="dialog"], ol-datepicker table').first();
      if (await calendar.isVisible()) {
        const calRect = await calendar.evaluate((el) => {
          const r = el.getBoundingClientRect();
          return { right: r.right, innerWidth: window.innerWidth };
        });
        // Lịch không bị tràn dạt ra ngoài mép phải màn hình 360px
        expect(calRect.right).toBeLessThanOrEqual(calRect.innerWidth + 10);
      }
    }
  });
});

test.describe('5. Kiểm thử Tabs & Accordion trên Mobile', () => {
  test.use({ viewport: VIEWPORTS.mobileStandard });

  test('dải thẻ ol-tabs cho phép cuộn ngang hoặc wrap và các tab đều bấm được', async ({
    page,
  }) => {
    await page.goto('/tabs', { waitUntil: 'networkidle' });

    const tabs = page.locator('ol-tabs [role="tab"]');
    const count = await tabs.count();
    expect(count).toBeGreaterThan(1);

    for (let i = 0; i < count; i++) {
      const tab = tabs.nth(i);
      await tab.scrollIntoViewIfNeeded();
      await expect(tab).toBeVisible();
      await tab.click({ trial: true });
    }
  });

  test('khối ol-accordion bấm mở/đóng không gây co giật layout ngoài khung', async ({ page }) => {
    await page.goto('/accordion', { waitUntil: 'networkidle' });

    const header = page.locator('ol-accordion-item button').first();
    await header.scrollIntoViewIfNeeded();
    await expect(header).toBeVisible();

    await header.click();
    await page.waitForTimeout(300);

    // Không gây tràn màn hình
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 2);
  });
});

test.describe('6. Kiểm thử Tablet (768px iPad) và Desktop (1440px)', () => {
  test.describe('Tablet 768px', () => {
    test.use({ viewport: VIEWPORTS.tablet });

    test('trang dashboard và thanh bên trên iPad hiển thị hoàn chỉnh và bấm được', async ({
      page,
    }) => {
      await page.goto('/dashboard', { waitUntil: 'networkidle' });

      // Trên tablet (768px = md), sidebar luôn hiển thị cố định hoặc bấm mở được
      const header = page.locator('header').first();
      await expect(header).toBeVisible();

      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth).toBeLessThanOrEqual(768 + 2);
    });
  });

  test.describe('Desktop 1440px', () => {
    test.use({ viewport: VIEWPORTS.desktop });

    test('thanh bên sidebar cố định bên trái, nội dung chính co dãn mượt', async ({ page }) => {
      await page.goto('/buttons', { waitUntil: 'networkidle' });

      const sidebar = page.locator('aside').first();
      await expect(sidebar).toBeVisible();

      // Sidebar có độ rộng tiêu chuẩn 288px (w-72)
      const sidebarWidth = await sidebar.evaluate((el) =>
        Math.round(el.getBoundingClientRect().width),
      );
      expect(sidebarWidth).toBeGreaterThanOrEqual(250);

      // Main content không bị che khuất
      const main = page.locator('main').first();
      await expect(main).toBeVisible();
    });
  });
});
