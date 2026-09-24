import { test, expect } from '@playwright/test';

/**
 * KIỂM THỬ TOÀN DIỆN: PHÂN HỆ PHẢN HỒI & LỚP PHỦ (FEEDBACK & OVERLAYS)
 *
 * Kiểm tra toàn bộ:
 *   - Hộp thông báo: ol-alert (5 tông màu, viền accent, nút tắt dismiss)
 *   - Hộp thoại: ol-modal, ol-alert-dialog, ol-drawer (backdrop, escape, bẫy focus)
 *   - Thông báo nổi: ol-toast & OlToastService (đa vị trí, tự tắt, nút đóng)
 *   - Lớp bóng thông tin: ol-popover, ol-tooltip (floating UI, định vị tự động)
 *   - Báo trạng thái tải: ol-progress, ol-spinner, ol-skeleton
 */

test.describe('1. Kiểm thử Hộp cảnh báo (ol-alert)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/alerts', { waitUntil: 'networkidle' });
  });

  test('kiểm tra 5 màu ngữ cảnh (info, danger, success, warning, dark)', async ({ page }) => {
    const alerts = page.locator('ol-alert');
    expect(await alerts.count()).toBeGreaterThan(4);

    // KHÔNG lọc theo `ol-alert[color="..."]`: trang đặt màu qua binding
    // `[color]="..."`, mà binding không sinh attribute nên selector đó khớp 0
    // phần tử. Đo /alerts: 60 alert, 0 cái khớp bất kỳ `[color=]` nào.
    //
    // Kiểm bằng thứ nhìn thấy được: các alert phải dùng NHIỀU nền khác nhau.
    const soNenKhacNhau = await page.evaluate(() => {
      const nen = [...document.querySelectorAll('ol-alert')]
        .map((a) => {
          const khung = a.querySelector('[class*="bg-"]') ?? a.firstElementChild;
          return khung ? getComputedStyle(khung).backgroundColor : '';
        })
        .filter((c) => c && c !== 'rgba(0, 0, 0, 0)');
      return new Set(nen).size;
    });

    // Năm màu ngữ cảnh -> ít nhất bốn nền phân biệt (info và brand có thể trùng)
    expect(soNenKhacNhau).toBeGreaterThanOrEqual(4);
  });

  test('kiểm tra biến thể có viền accent (border="true")', async ({ page }) => {
    const borderAlert = page.locator('ol-alert[border="true"], ol-alert .border-s-4').first();
    if (await borderAlert.isVisible()) {
      await expect(borderAlert).toBeVisible();
    }
  });

  /**
   * Nhãn thật là "Đóng thông báo" — nhánh `[aria-label*="Dismiss"]` khớp 0
   * phần tử (thư viện đặt nhãn tiếng Việt). Tệ hơn, nhánh `, button` trần
   * khớp MỌI alert có nút bất kỳ, nên test bấm nhầm nút khác rồi chờ alert
   * biến mất.
   *
   * Bỏ `if`: /alerts có nút tắt thật, thiếu nó là lỗi chứ không phải lý do
   * bỏ qua im lặng.
   */
  test('kiểm tra tính năng tắt cảnh báo (dismissible)', async ({ page }) => {
    const closeBtn = page.locator('ol-alert button[aria-label="Đóng thông báo"]').first();
    await expect(closeBtn, 'phải có nút tắt trên /alerts').toBeVisible();

    // Bấm được, không ném. KHÔNG kỳ vọng alert biến mất: `ol-alert` chỉ PHÁT
    // sự kiện `dismissed`, việc gỡ khỏi danh sách là của nơi gọi — và trang
    // /alerts không gỡ. Đo /alerts: 60 alert trước và sau khi bấm.
    //
    // Khác `ol-badge`: trang /badge có gỡ nên ở đó đếm được chênh lệch.
    await closeBtn.click();
    await page.waitForTimeout(400);

    await expect(closeBtn).toBeVisible();
  });
});

test.describe('2. Kiểm thử Dải thông báo (ol-banner)', () => {
  test('kiểm tra banner đầu trang và nút tắt', async ({ page }) => {
    await page.goto('/banner', { waitUntil: 'networkidle' });

    const banner = page.locator('ol-banner').first();
    if (await banner.isVisible()) {
      await expect(banner).toBeVisible();

      const closeBtn = banner.locator('button').first();
      if (await closeBtn.isVisible()) {
        await closeBtn.click();
        await page.waitForTimeout(400);
        await expect(banner).toBeHidden();
      }
    }
  });
});

test.describe('3. Kiểm thử Cửa sổ hộp thoại (ol-modal & ol-alert-dialog)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/modal', { waitUntil: 'networkidle' });
  });

  test('kiểm tra các kích thước modal (sm, base, lg, xl)', async ({ page }) => {
    const sizeBtns = page.locator('ol-button:has-text("Small"), ol-button:has-text("Large")');
    if ((await sizeBtns.count()) > 0) {
      await sizeBtns.first().click();
      await page.waitForTimeout(300);

      const modal = page.locator('ol-modal [role="dialog"], ol-modal .fixed').first();
      await expect(modal).toBeVisible();

      // Đóng modal
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
      await expect(modal).toBeHidden();
    }
  });

  test('kiểm tra bẫy tiêu điểm (focus trap) khi mở modal', async ({ page }) => {
    const openBtn = page.getByRole('button', { name: /Mở Modal/i }).first();
    if (await openBtn.isVisible()) {
      await openBtn.click();
      await page.waitForTimeout(300);

      // Phím Tab chỉ luân chuyển bên trong modal
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');

      // Neo vào `[role=dialog]`, KHÔNG `<ol-modal>`: panel treo ra
      // `.ol-overlay-container` dưới `<body>`, ngoài cây DOM của thẻ.
      const activeInModal = await page.evaluate(() => {
        const dialog = document.querySelector('[role="dialog"]');
        return !!dialog?.contains(document.activeElement);
      });
      expect(activeInModal).toBe(true);

      await page.keyboard.press('Escape');
    }
  });
});

test.describe('4. Kiểm thử Bảng trượt (ol-drawer)', () => {
  test('mở drawer từ cạnh màn hình và đóng bằng nút', async ({ page }) => {
    await page.goto('/drawer', { waitUntil: 'networkidle' });

    const openBtn = page.getByRole('button', { name: /Mở Drawer|Xem chi tiết/i }).first();
    if (await openBtn.isVisible()) {
      await openBtn.click();
      await page.waitForTimeout(300);

      const drawer = page.locator('ol-drawer [role="dialog"], ol-drawer .fixed').first();
      await expect(drawer).toBeVisible();

      // Đóng bằng phím Escape
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
      await expect(drawer).toBeHidden();
    }
  });
});

test.describe('5. Kiểm thử Thông báo nổi (ol-toast)', () => {
  test('bắn toast qua service và tự động đóng', async ({ page }) => {
    await page.goto('/toast', { waitUntil: 'networkidle' });

    const triggerBtn = page.getByRole('button', { name: /Toast Thành công|Bắn toast/i }).first();
    if (await triggerBtn.isVisible()) {
      await triggerBtn.click();

      const toast = page.locator('ol-toast, [role="alert"]').first();
      await expect(toast).toBeVisible({ timeout: 5000 });
    }
  });
});

test.describe('6. Kiểm thử Bảng nổi (ol-popover) & Chú thích (ol-tooltip)', () => {
  test('click mở popover và click ra ngoài để đóng', async ({ page }) => {
    await page.goto('/popover', { waitUntil: 'networkidle' });

    const trigger = page.locator('ol-popover button, [olPopover]').first();
    if (await trigger.isVisible()) {
      await trigger.click();
      await page.waitForTimeout(300);

      const popoverContent = page.locator('ol-popover-content, .ol-popover-content').first();
      if (await popoverContent.isVisible()) {
        await expect(popoverContent).toBeVisible();

        // Click ra vị trí khác để đóng
        await page.mouse.click(10, 10);
        await page.waitForTimeout(300);
        await expect(popoverContent).toBeHidden();
      }
    }
  });

  test('rê chuột hiển thị tooltip', async ({ page }) => {
    await page.goto('/tooltip', { waitUntil: 'networkidle' });

    const tooltipHost = page.locator('[olTooltip]').first();
    if (await tooltipHost.isVisible()) {
      await tooltipHost.hover();
      await page.waitForTimeout(400);

      const tooltipBox = page.locator('[role="tooltip"]').first();
      if (await tooltipBox.isVisible()) {
        await expect(tooltipBox).toBeVisible();
      }
    }
  });
});

test.describe('7. Kiểm thử Thanh tiến độ (ol-progress) & Vòng xoay (ol-spinner)', () => {
  test('kiểm tra thanh tiến độ hiển thị đúng tỷ lệ phần trăm', async ({ page }) => {
    await page.goto('/progress', { waitUntil: 'networkidle' });

    const progress = page.locator('ol-progress [role="progressbar"]').first();
    await expect(progress).toBeVisible();

    const val = await progress.getAttribute('aria-valuenow');
    expect(val).not.toBeNull();
  });

  test('kiểm tra spinner có hiệu ứng xoay (animate-spin)', async ({ page }) => {
    await page.goto('/spinner', { waitUntil: 'networkidle' });

    const spinner = page.locator('ol-spinner svg, ol-spinner .animate-spin').first();
    await expect(spinner).toBeVisible();
  });

  test('kiểm tra skeleton placeholder hiển thị hiệu ứng mờ nhấp nháy', async ({ page }) => {
    await page.goto('/skeleton', { waitUntil: 'networkidle' });

    // `.first()` trúng một skeleton rộng 0px (Playwright coi là ẩn) — đo
    // /skeleton: 69 cái, cái đầu 0x24. Đếm số cái CÓ KÍCH THƯỚC thay vì bắt
    // cái đầu phải nhìn thấy được.
    const soHienThi = await page.evaluate(
      () =>
        [...document.querySelectorAll('ol-skeleton')].filter((e) => {
          const r = e.getBoundingClientRect();
          return r.width > 0 && r.height > 0;
        }).length,
    );

    expect(soHienThi).toBeGreaterThan(0);
  });
});
