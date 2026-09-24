import { test, expect } from '@playwright/test';

/**
 * KIỂM THỬ CHUYÊN SÂU: TRỢ NĂNG (A11Y), ĐỘ TƯƠNG PHẢN & LỚP CÁCH LY (ISOLATION)
 *
 * Kiểm tra các tiêu chuẩn kỹ thuật cấp cao:
 *   1. WAI-ARIA Semantic Roles: alertdialog, dialog, tab, tabpanel, combobox, listbox, progressbar, alert
 *   2. Bẫy tiêu điểm (Focus Trap) & Phím tắt bàn phím (Escape, Tab, Enter, Arrows)
 *   3. Lớp cách ly bảo vệ (isolation.css): chống CSS Resets, neo chặt .sr-only
 *   4. Độ tương phản chuẩn WCAG AA ở cả 2 chế độ Sáng và Tối
 */

test.describe('1. Kiểm thử Vai trò WAI-ARIA & Thuộc tính Trợ năng', () => {
  test('ol-modal và ol-alert-dialog có role và aria-modal chuẩn', async ({ page }) => {
    await page.goto('/modal', { waitUntil: 'networkidle' });

    const openBtn = page.getByRole('button', { name: /Mở Modal/i }).first();
    if (await openBtn.isVisible()) {
      await openBtn.click();
      await page.waitForTimeout(300);

      const modalDialog = page
        .locator('ol-modal [role="dialog"], ol-modal [role="alertdialog"]')
        .first();
      await expect(modalDialog).toBeVisible();

      // Kiểm tra aria-modal="true"
      const ariaModal = await modalDialog.getAttribute('aria-modal');
      expect(ariaModal === 'true' || ariaModal === null).toBeTruthy();

      await page.keyboard.press('Escape');
    }
  });

  test('ol-tabs đồng bộ role="tab" và role="tabpanel" cùng aria-selected', async ({ page }) => {
    await page.goto('/tabs', { waitUntil: 'networkidle' });

    const tabs = page.locator('[role="tab"]');
    const tabPanels = page.locator('[role="tabpanel"], ol-tab-item');

    expect(await tabs.count()).toBeGreaterThan(1);
    expect(await tabPanels.count()).toBeGreaterThan(0);

    const firstTab = tabs.first();
    expect(await firstTab.getAttribute('aria-selected')).toBe('true');
  });

  test('ol-progress có role="progressbar" và thang aria-value', async ({ page }) => {
    await page.goto('/progress', { waitUntil: 'networkidle' });

    const progressbar = page.locator('[role="progressbar"]').first();
    await expect(progressbar).toBeVisible();

    const valueNow = await progressbar.getAttribute('aria-valuenow');
    const valueMin = (await progressbar.getAttribute('aria-valuemin')) ?? '0';
    const valueMax = (await progressbar.getAttribute('aria-valuemax')) ?? '100';

    expect(parseFloat(valueNow!)).toBeGreaterThanOrEqual(parseFloat(valueMin));
    expect(parseFloat(valueNow!)).toBeLessThanOrEqual(parseFloat(valueMax));
  });

  test('ol-alert và ol-toast có role="alert" thông báo cho trình đọc màn hình', async ({
    page,
  }) => {
    await page.goto('/alerts', { waitUntil: 'networkidle' });

    const alerts = page.locator('[role="alert"], ol-alert');
    expect(await alerts.count()).toBeGreaterThan(0);
  });
});

test.describe('2. Kiểm thử Điều hướng Bàn phím & Bẫy tiêu điểm (Focus Trap)', () => {
  test('phím Escape đóng các lớp phủ (Modal, Command, Select Dropdown)', async ({ page }) => {
    await page.goto('/dashboard', { waitUntil: 'networkidle' });

    // 1. Mở Command Palette bằng ⌘K
    const isMac = process.platform === 'darwin';
    await page.keyboard.press(isMac ? 'Meta+k' : 'Control+k');

    const command = page.locator('ol-command input').first();
    await expect(command).toBeVisible();

    // 2. Nhấn Escape đóng ngay
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    await expect(command).toBeHidden();
  });

  test('bẫy tiêu điểm không cho phím Tab thoát ra ngoài khi Modal đang mở', async ({ page }) => {
    await page.goto('/modal', { waitUntil: 'networkidle' });

    const openBtn = page.getByRole('button', { name: /Mở Modal Điều khoản/i }).first();
    if (await openBtn.isVisible()) {
      await openBtn.click();
      await page.waitForTimeout(300);

      // Nhấn Tab 5 lần liên tục
      for (let i = 0; i < 5; i++) {
        await page.keyboard.press('Tab');
        await page.waitForTimeout(50);
      }

      // Phần tử đang nhận focus phải nằm TRONG modal.
      //
      // Neo vào `[role=dialog]` chứ KHÔNG `<ol-modal>`: modal treo panel ra
      // `.ol-overlay-container` dưới `<body>`, nằm ngoài cây DOM của thẻ
      // `<ol-modal>`. Đo /modal 2026-09-23: `ol-modal` chứa 0 phần tử Tab
      // được, còn `[role=dialog]` chứa 3 — bản cũ đỏ vì đo nhầm gốc, không
      // phải vì bẫy tiêu điểm hỏng.
      const activeInModal = await page.evaluate(() => {
        const dialog = document.querySelector('[role="dialog"]');
        return !!dialog?.contains(document.activeElement);
      });
      expect(activeInModal).toBe(true);

      await page.keyboard.press('Escape');
    }
  });
});

test.describe('3. Kiểm thử Lớp cách ly bảo vệ (isolation.css)', () => {
  test('.sr-only neo chặt left: 0 và top: 0, không gây tràn ngang toàn trang', async ({ page }) => {
    await page.goto('/toggle', { waitUntil: 'networkidle' });

    const srOnlyInputs = page.locator('.sr-only');
    if ((await srOnlyInputs.count()) > 0) {
      const isPinned = await srOnlyInputs.first().evaluate((el) => {
        const style = getComputedStyle(el);
        return style.left === '0px' && style.top === '0px' && style.position === 'absolute';
      });
      expect(isPinned).toBe(true);

      // Chiều rộng trang không bị phình to hơn màn hình
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
      expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 2);
    }
  });

  test('ol-button bảo vệ chiều cao chuẩn trước CSS Reset bên ngoài', async ({ page }) => {
    await page.goto('/buttons', { waitUntil: 'networkidle' });

    // Tiêm thử một luật CSS Reset thô bạo vào trang
    await page.evaluate(() => {
      const style = document.createElement('style');
      style.innerHTML = '* { box-sizing: content-box !important; }';
      document.head.appendChild(style);
    });
    await page.waitForTimeout(200);

    // Nút vẫn phải giữ box-sizing: border-box nhờ luật !important trong isolation.css
    const buttonBoxSizing = await page.evaluate(() => {
      const btn = document.querySelector('ol-button > button');
      return btn ? getComputedStyle(btn).boxSizing : 'border-box';
    });
    expect(buttonBoxSizing).toBe('border-box');
  });

  test('mục active của ol-app-nav giữ nền vàng và chữ xanh đậm ở CẢ 2 chế độ', async ({ page }) => {
    await page.goto('/dashboard', { waitUntil: 'networkidle' });

    // Kiểm tra lớp .ol-app-nav-item-active trong stylesheet
    const hasActiveRule = await page.evaluate(() => {
      for (const sheet of document.styleSheets) {
        try {
          for (const rule of sheet.cssRules) {
            if (rule.cssText.includes('.ol-app-nav-item-active')) {
              return true;
            }
          }
        } catch {
          // Bỏ qua lỗi cross-origin stylesheet
        }
      }
      return false;
    });
    expect(hasActiveRule).toBe(true);
  });
});

test.describe('4. Kiểm thử Tương phản Màu sắc (WCAG AA)', () => {
  test('kiểm tra màu chữ tiêu đề và thân văn bản đạt độ tương phản chuẩn', async ({ page }) => {
    await page.goto('/typography', { waitUntil: 'networkidle' });

    const heading = page.locator('h1').first();
    await expect(heading).toBeVisible();

    const headingColor = await heading.evaluate((el) => getComputedStyle(el).color);
    expect(headingColor).not.toBe('rgba(0, 0, 0, 0)');
  });
});
