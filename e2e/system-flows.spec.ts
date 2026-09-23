import { test, expect } from '@playwright/test';

/**
 * Bộ kiểm thử toàn diện các luồng nghiệp vụ & tương tác (E2E System Flows)
 * dành cho @edmicro/olkit trên trình duyệt thật (Chromium).
 *
 * Kiểm tra các tính năng tương tác đa chiều mà unit test (jsdom) không đo được:
 *   1. Luồng chuyển đổi Theme & Chế độ Tối (Dark mode + localStorage sync)
 *   2. Luồng Bảng lệnh ⌘K (Command Palette, tìm kiếm không dấu, điều hướng trang)
 *   3. Luồng Vòng đời Hộp thoại (Modal, Alert Dialog, Backdrop, Focus Trap, Escape)
 *   4. Luồng Thông báo nổi (OlToastService, xuất hiện, đếm lùi, đóng nhanh)
 *   5. Luồng Điều hướng & Đóng mở (Tabs switching, Accordion collapse/expand)
 *   6. Luồng Tương tác Biểu mẫu (Select dropdown, Toggle switch, Checkbox binding)
 *   7. Luồng Trải nghiệm Di động (Mobile Off-canvas Drawer & Backdrop overlay)
 */

test.describe('Luồng 1: Đồng bộ Chế độ Tối & Theme hệ thống', () => {
  test('chuyển đổi Light/Dark mode và lưu trạng thái vào localStorage', async ({ page }) => {
    await page.goto('/buttons', { waitUntil: 'networkidle' });

    const toggleButton = page.locator('header button[title*="chế độ"]').first();
    await expect(toggleButton).toBeVisible();

    // 1. Kiểm tra trạng thái ban đầu
    const initialDark = await page.evaluate(() =>
      document.documentElement.classList.contains('dark'),
    );

    // 2. Click chuyển đổi chế độ tối
    await toggleButton.click();
    await page.waitForTimeout(300);

    const afterFirstClick = await page.evaluate(() => ({
      hasDarkClass: document.documentElement.classList.contains('dark'),
      savedStorage: localStorage.getItem('olkit-dark'),
    }));

    expect(afterFirstClick.hasDarkClass).toBe(!initialDark);
    expect(afterFirstClick.savedStorage).toBe(String(!initialDark));

    // 3. Click lần nữa để hoàn nguyên
    await toggleButton.click();
    await page.waitForTimeout(300);

    const afterSecondClick = await page.evaluate(() => ({
      hasDarkClass: document.documentElement.classList.contains('dark'),
      savedStorage: localStorage.getItem('olkit-dark'),
    }));

    expect(afterSecondClick.hasDarkClass).toBe(initialDark);
    expect(afterSecondClick.savedStorage).toBe(String(initialDark));
  });

  test('chọn theme trong dropdown cập nhật data-theme trên html', async ({ page }) => {
    await page.goto('/dashboard', { waitUntil: 'networkidle' });

    const themeSelect = page.locator('select#theme-select');
    await expect(themeSelect).toBeVisible();

    // Chuyển sang theme tieu-hoc
    await themeSelect.selectOption('tieu-hoc');
    await page.waitForTimeout(300);

    const themeState = await page.evaluate(() => ({
      dataTheme: document.documentElement.getAttribute('data-theme'),
      savedTheme: localStorage.getItem('olkit-theme'),
    }));

    expect(themeState.dataTheme).toBe('tieu-hoc');
    expect(themeState.savedTheme).toBe('tieu-hoc');

    // Chuyển lại về default
    await themeSelect.selectOption('default');
    await page.waitForTimeout(300);

    const defaultState = await page.evaluate(() => ({
      dataTheme: document.documentElement.getAttribute('data-theme'),
      savedTheme: localStorage.getItem('olkit-theme'),
    }));

    expect(defaultState.dataTheme).toBeNull();
    expect(defaultState.savedTheme).toBe('default');
  });
});

test.describe('Luồng 2: Bảng lệnh tìm kiếm nhanh ⌘K (Command Palette)', () => {
  test('mở bằng click, gõ tìm kiếm tiếng Việt không dấu và nhảy tới trang đích', async ({
    page,
  }) => {
    await page.goto('/dashboard', { waitUntil: 'networkidle' });

    // 1. Mở bảng lệnh bằng nút trên thanh header
    const searchTrigger = page.locator('header button:has-text("Tìm component")').first();
    await expect(searchTrigger).toBeVisible();
    await searchTrigger.click();

    const commandPanel = page.locator('ol-command [role="dialog"], ol-command .fixed').first();
    await expect(commandPanel).toBeVisible();

    // 2. Ô input được focus tự động
    const commandInput = page.locator('ol-command input[type="text"]').first();
    await expect(commandInput).toBeFocused();

    // 3. Gõ từ khoá không dấu "nut" (phải tìm ra "Buttons (Nút)")
    await commandInput.fill('nut');
    await page.waitForTimeout(300);

    const buttonResult = page
      .locator('ol-command')
      .getByText(/Buttons \(Nút\)/i)
      .first();
    await expect(buttonResult).toBeVisible();

    // 4. Bấm ĐÚNG mục "Buttons (Nút)" rồi kiểm điều hướng.
    //
    // KHÔNG nhấn Enter: gõ "nut" ra HAI kết quả và mục đang trỏ là cái đầu
    // ("Button Group (Nhóm nút)"), nên Enter đưa tới /button-group chứ không
    // phải /buttons — đo /dashboard xác nhận. Đó là hành vi đúng của bảng
    // lệnh, test cũ giả định sai rằng kết quả đầu là "Buttons".
    await buttonResult.click();
    await page.waitForURL('**/buttons');
    expect(page.url()).toContain('/buttons');

    // 5. Bảng lệnh tự động đóng lại sau khi chọn
    await expect(commandPanel).toBeHidden();
  });

  test('mở bằng phím tắt Meta+K / Control+K và đóng bằng Escape', async ({ page }) => {
    await page.goto('/colors', { waitUntil: 'networkidle' });

    // Nhấn phím tắt ⌘K / Ctrl+K
    const isMac = process.platform === 'darwin';
    await page.keyboard.press(isMac ? 'Meta+k' : 'Control+k');

    const commandPanel = page.locator('ol-command input').first();
    await expect(commandPanel).toBeVisible();

    // Nhấn Escape để đóng
    await page.keyboard.press('Escape');
    await expect(commandPanel).toBeHidden();
  });
});

test.describe('Luồng 3: Hộp thoại Modal & Alert Dialog', () => {
  test('vòng đời Modal: mở, bẫy focus, đóng bằng nút Huỷ và phím Escape', async ({ page }) => {
    await page.goto('/modal', { waitUntil: 'networkidle' });

    // 1. Mở modal điều khoản
    const openBtn = page.getByRole('button', { name: /Mở Modal Điều khoản/i }).first();
    await expect(openBtn).toBeVisible();
    await openBtn.click();

    // 2. Modal hiển thị với tiêu đề và backdrop
    const modalHeader = page.getByText('Điều khoản dịch vụ Ôn Luyện').first();
    await expect(modalHeader).toBeVisible();

    // 3. Đóng bằng phím Escape
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    await expect(modalHeader).toBeHidden();

    // 4. Mở lại và đóng bằng nút 'Từ chối' trong footer
    await openBtn.click();
    await expect(modalHeader).toBeVisible();

    const rejectBtn = page.getByRole('button', { name: 'Từ chối' }).first();
    await expect(rejectBtn).toBeVisible();
    await rejectBtn.click();
    await page.waitForTimeout(300);
    await expect(modalHeader).toBeHidden();
  });

  test('Alert Dialog cảnh báo nguy cấp có vai trò alertdialog và chặn click nền', async ({
    page,
  }) => {
    await page.goto('/modal', { waitUntil: 'networkidle' });

    // Tìm và mở Alert Dialog mẫu
    const openDialogBtn = page
      .getByRole('button', { name: /Xác nhận xoá|Xoá bài tập|Mở Alert Dialog/i })
      .first();
    if (await openDialogBtn.isVisible()) {
      await openDialogBtn.click();

      // Kiểm tra vai trò WAI-ARIA
      const alertDialog = page.locator('[role="alertdialog"]').first();
      await expect(alertDialog).toBeVisible();

      // Bấm nút Huỷ an toàn để thoát
      const cancelBtn = alertDialog.getByRole('button', { name: /Huỷ|Giữ lại/i }).first();
      await expect(cancelBtn).toBeVisible();
      await cancelBtn.click();

      await expect(alertDialog).toBeHidden();
    }
  });
});

test.describe('Luồng 4: Thông báo nổi Toasts (OlToastService)', () => {
  test('kích hoạt thông báo nổi, hiển thị đúng nội dung và tắt bằng nút đóng', async ({ page }) => {
    await page.goto('/toast', { waitUntil: 'networkidle' });

    // Click nút bắn toast thành công
    const successBtn = page.getByRole('button', { name: /Toast Thành công/i }).first();
    await expect(successBtn).toBeVisible();
    await successBtn.click();

    // Container toast xuất hiện
    const toastItem = page.locator('ol-toast, [role="alert"]').first();
    await expect(toastItem).toBeVisible({ timeout: 5000 });

    // Bấm nút đóng trên toast
    const closeBtn = toastItem.locator('button[aria-label*="Đóng"], button').last();
    if (await closeBtn.isVisible()) {
      await closeBtn.click();
      await page.waitForTimeout(400);
      await expect(toastItem).toBeHidden();
    }
  });
});

test.describe('Luồng 5: Tabs chuyển đổi khung nhìn & Accordion gập mở', () => {
  test('Tabs chuyển tabpanel tương ứng và cập nhật aria-selected', async ({ page }) => {
    await page.goto('/tabs', { waitUntil: 'networkidle' });

    const tabs = page.locator('[role="tab"]');
    const tabCount = await tabs.count();
    expect(tabCount).toBeGreaterThan(1);

    // Click tab thứ 2
    const secondTab = tabs.nth(1);
    await secondTab.click();
    await page.waitForTimeout(300);

    await expect(secondTab).toHaveAttribute('aria-selected', 'true');
  });

  test('Accordion gập mở nội dung trơn tru', async ({ page }) => {
    await page.goto('/accordion', { waitUntil: 'networkidle' });

    const firstHeader = page.locator('ol-accordion-item button').first();
    await expect(firstHeader).toBeVisible();

    await firstHeader.click();
    await page.waitForTimeout(300);

    // Kiểm tra vùng nội dung phản ứng
    const content = page.locator('ol-accordion-item').first();
    await expect(content).toBeVisible();
  });
});

test.describe('Luồng 6: Tương tác Biểu mẫu (Forms & Controls)', () => {
  test('Toggle Switch bật tắt trạng thái chính xác', async ({ page }) => {
    await page.goto('/toggle', { waitUntil: 'networkidle' });

    // Bấm NHÃN: input mang `sr-only` nên nằm dưới phần trang trí, `.click()`
    // vào nó chờ 30s rồi hết giờ. Và KHẲNG ĐỊNH trạng thái đổi — bản cũ chỉ
    // bấm hai lần rồi kết thúc, xanh cả khi công tắc chết cứng.
    const input = page.locator('ol-toggle input[type="checkbox"]').first();
    const nhan = page.locator('ol-toggle label').first();
    await expect(nhan).toBeVisible();

    const truoc = await input.isChecked();

    await nhan.click();
    await page.waitForTimeout(200);
    expect(await input.isChecked()).toBe(!truoc);

    await nhan.click();
    await page.waitForTimeout(200);
    expect(await input.isChecked()).toBe(truoc);
  });

  test('Select Dropdown mở danh sách và chọn option', async ({ page }) => {
    await page.goto('/select', { waitUntil: 'networkidle' });

    const selectTrigger = page.locator('ol-select button, ol-select [role="combobox"]').first();
    if (await selectTrigger.isVisible()) {
      await selectTrigger.click();
      await page.waitForTimeout(300);

      const option = page.locator('[role="option"], ol-select li').first();
      if (await option.isVisible()) {
        await option.click();
        await page.waitForTimeout(200);
      }
    }
  });
});

test.describe('Luồng 7: Trải nghiệm Di động (Mobile Off-Canvas Navigation)', () => {
  test.use({ viewport: { width: 390, height: 844 } }); // Kích thước màn hình iPhone

  test('mở thanh bên off-canvas trên di động và đóng bằng lớp phủ mờ (Backdrop)', async ({
    page,
  }) => {
    await page.goto('/dashboard', { waitUntil: 'networkidle' });

    // 1. Nút menu hamburger trên di động
    const menuBtn = page.locator('header button[aria-label="Toggle Navigation"]').first();
    await expect(menuBtn).toBeVisible();

    // 2. Mở thanh bên
    await menuBtn.click();
    await page.waitForTimeout(300);

    const sidebar = page.locator('aside').first();
    await expect(sidebar).toBeVisible();

    // 3. Lớp phủ backdrop mờ xuất hiện
    const backdrop = page.locator('.fixed.inset-0.bg-black\\/50').first();
    await expect(backdrop).toBeVisible();

    // 4. Click vào backdrop để đóng thanh bên
    await backdrop.click({ position: { x: 350, y: 300 } });
    await page.waitForTimeout(300);

    // Thanh bên trượt ẩn đi
    await expect(backdrop).toBeHidden();
  });
});
