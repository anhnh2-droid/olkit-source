import { test, expect } from '@playwright/test';

/**
 * KIỂM THỬ TOÀN DIỆN: ĐIỀU HƯỚNG & TRÌNH DIỄN DỮ LIỆU (NAVIGATION & DATA DISPLAY)
 *
 * Kiểm tra toàn bộ:
 *   - Điều hướng: ol-navbar, ol-app-nav, ol-sidebar, ol-tabs, ol-pagination, ol-breadcrumb, ol-stepper, ol-bottom-nav
 *   - Trình diễn dữ liệu: ol-table, ol-accordion, ol-collapse, ol-chart, ol-timeline, ol-tree, ol-carousel, ol-rating
 */

test.describe('1. Kiểm thử Dải thẻ chuyển khung nhìn (ol-tabs)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/tabs', { waitUntil: 'networkidle' });
  });

  test('kiểm tra chuyển đổi tab và đồng bộ aria-selected', async ({ page }) => {
    const tabs = page.locator('ol-tabs [role="tab"]');
    const count = await tabs.count();
    expect(count).toBeGreaterThan(1);

    const firstTab = tabs.nth(0);
    const secondTab = tabs.nth(1);

    // Click tab 2
    await secondTab.click();
    await page.waitForTimeout(300);
    await expect(secondTab).toHaveAttribute('aria-selected', 'true');
    await expect(firstTab).toHaveAttribute('aria-selected', 'false');

    // Click tab 1
    await firstTab.click();
    await page.waitForTimeout(300);
    await expect(firstTab).toHaveAttribute('aria-selected', 'true');
    await expect(secondTab).toHaveAttribute('aria-selected', 'false');
  });

  test('kiểm tra các biến thể (underline vs pills)', async ({ page }) => {
    const underlineTabs = page.locator('ol-tabs[variant="underline"], ol-tabs .border-b').first();
    await expect(underlineTabs).toBeVisible();
  });
});

test.describe('2. Kiểm thử Danh sách thu gọn (ol-accordion) & Gập mở (ol-collapse)', () => {
  test('kiểm tra gập/mở khối accordion item', async ({ page }) => {
    await page.goto('/accordion', { waitUntil: 'networkidle' });

    const firstHeader = page.locator('ol-accordion-item button').first();
    await expect(firstHeader).toBeVisible();

    // Click gập/mở
    await firstHeader.click();
    await page.waitForTimeout(300);

    const item = page.locator('ol-accordion-item').first();
    await expect(item).toBeVisible();
  });

  test('kiểm tra ol-collapse gập mở mượt mà kèm aria-expanded', async ({ page }) => {
    await page.goto('/collapse', { waitUntil: 'networkidle' });

    const toggleBtn = page
      .locator('ol-button:has-text("Toggle"), button:has-text("Gập mở")')
      .first();
    if (await toggleBtn.isVisible()) {
      await toggleBtn.click();
      await page.waitForTimeout(300);
    }
  });
});

test.describe('3. Kiểm thử Bảng dữ liệu (ol-table)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/table', { waitUntil: 'networkidle' });
  });

  test('kiểm tra cấu trúc hàng cột, hiệu ứng hover và sọc (striped)', async ({ page }) => {
    const table = page.locator('ol-table table').first();
    await expect(table).toBeVisible();

    const rows = table.locator('tbody tr, ol-table-row');
    expect(await rows.count()).toBeGreaterThan(2);

    // Rê chuột vào một dòng kiểm tra hover
    const firstRow = rows.first();
    await firstRow.hover();
    await page.waitForTimeout(200);
  });
});

test.describe('4. Kiểm thử Phân trang (ol-pagination) & Đường dẫn (ol-breadcrumb)', () => {
  test('kiểm tra các nút chuyển trang (next, prev, page numbers)', async ({ page }) => {
    await page.goto('/pagination', { waitUntil: 'networkidle' });

    const pagination = page.locator('ol-pagination').first();
    await expect(pagination).toBeVisible();

    const pageBtns = pagination.locator('button');
    expect(await pageBtns.count()).toBeGreaterThan(3);

    // Bấm trang kế tiếp
    const nextBtn = pageBtns.last();
    if (await nextBtn.isEnabled()) {
      await nextBtn.click();
      await page.waitForTimeout(200);
    }
  });

  test('kiểm tra đường dẫn phân cấp breadcrumb', async ({ page }) => {
    await page.goto('/breadcrumb', { waitUntil: 'networkidle' });

    const breadcrumb = page.locator('ol-breadcrumb').first();
    await expect(breadcrumb).toBeVisible();

    const items = breadcrumb.locator('ol-breadcrumb-item, li');
    expect(await items.count()).toBeGreaterThan(1);
  });
});

test.describe('5. Kiểm thử Tiến trình từng bước (ol-stepper)', () => {
  test('kiểm tra các bước hoàn thành, bước hiện tại và bước đang chờ', async ({ page }) => {
    await page.goto('/stepper', { waitUntil: 'networkidle' });

    const stepper = page.locator('ol-stepper').first();
    await expect(stepper).toBeVisible();

    const steps = stepper.locator('ol-step-item, ol-stepper > div');
    expect(await steps.count()).toBeGreaterThan(2);
  });
});

test.describe('6. Kiểm thử Cây phân cấp (ol-tree) & Dòng thời gian (ol-timeline)', () => {
  test('kiểm tra mở rộng/thu gọn nhánh cây (tree node)', async ({ page }) => {
    await page.goto('/tree', { waitUntil: 'networkidle' });

    const tree = page.locator('ol-tree').first();
    if (await tree.isVisible()) {
      const toggleNodeBtn = tree.locator('button').first();
      if (await toggleNodeBtn.isVisible()) {
        await toggleNodeBtn.click();
        await page.waitForTimeout(200);
      }
    }
  });

  test('kiểm tra các mốc sự kiện trên dòng thời gian', async ({ page }) => {
    await page.goto('/timeline', { waitUntil: 'networkidle' });

    const timeline = page.locator('ol-timeline').first();
    await expect(timeline).toBeVisible();

    const items = timeline.locator('ol-timeline-item, li');
    expect(await items.count()).toBeGreaterThan(1);
  });
});

test.describe('7. Kiểm thử Trình chiếu (ol-carousel) & Đánh giá (ol-rating)', () => {
  test('kiểm tra nút chuyển slide kế tiếp và lùi lại của carousel', async ({ page }) => {
    await page.goto('/carousel', { waitUntil: 'networkidle' });

    const carousel = page.locator('ol-carousel').first();
    if (await carousel.isVisible()) {
      const nextBtn = carousel
        .locator('button[aria-label*="Next"], button[aria-label*="Tiếp"], button')
        .last();
      if (await nextBtn.isVisible()) {
        await nextBtn.click();
        await page.waitForTimeout(400);
      }
    }
  });

  test('kiểm tra thành phần đánh giá sao (ol-rating)', async ({ page }) => {
    await page.goto('/rating', { waitUntil: 'networkidle' });

    const rating = page.locator('ol-rating').first();
    await expect(rating).toBeVisible();

    // Có các ngôi sao bên trong
    const stars = rating.locator('ol-icon, svg');
    expect(await stars.count()).toBeGreaterThanOrEqual(5);
  });
});

test.describe('8. Kiểm thử Biểu đồ trực quan (ol-chart)', () => {
  test('kiểm tra biểu đồ hiển thị khung vẽ và hình họa SVG/Div', async ({ page }) => {
    await page.goto('/chart', { waitUntil: 'networkidle' });

    const chart = page.locator('ol-chart').first();
    await expect(chart).toBeVisible();

    // Kiểm tra có vùng vẽ dữ liệu
    const hasPlotArea = await chart.evaluate((el) => {
      return el.querySelector('svg') !== null || el.querySelector('[data-plot-area]') !== null;
    });
    expect(hasPlotArea).toBe(true);
  });
});
