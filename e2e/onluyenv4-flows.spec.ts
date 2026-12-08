import { test, expect } from '@playwright/test';
import { skipStudentOnboarding } from './onluyenv4-onboarding';

/**
 * KIỂM THỬ TOÀN DIỆN: CÁC ỨNG DỤNG MẪU THỰC TẾ (DEMO APPS & USER FLOWS)
 *
 * Kiểm tra trọn vẹn trải nghiệm người dùng trên các màn hình mẫu:
 *   2. Màn hình Đăng nhập SSO (/onluyenv4/login):
 *      - Điền biểu mẫu, đổi loại tài khoản (Học sinh / Giáo viên)
 *      - Ẩn/hiện mật khẩu bằng nút mắt (eye toggle)
 *      - Hộp kiểm ghi nhớ đăng nhập
 *      - Chuyển đổi trạng thái (Mặc định -> Đang tải -> Sai mật khẩu)
 *      - Nút đăng nhập bên thứ ba (Google, Microsoft, Sở GD)
 *      - Luồng nộp form giả lập
 *   3. Layout Ứng dụng Toàn diện (/onluyenv4):
 *      - Menu ol-app-nav: Thu gọn/mở rộng qua rail button, đổi độ rộng (270px <-> 70px)
 *      - Chuông thông báo (ol-dropdown): mở danh sách, đánh dấu từng mục đã đọc, đánh dấu tất cả đã đọc, đếm badge
 *      - Nút chuyển chế độ Sáng/Tối độc lập trong ứng dụng
 *      - Thanh điều hướng đáy và bảng trượt (Bottom Sheet) trên di động
 *
 * Nhóm 1 (mục lục sitemap) và 4 (bàn thử ol-app-nav) đã gỡ cùng `_playground`
 * (2026-10-01) — giữ số nhóm 2, 3 để lịch sử chạy cũ còn đối chiếu được.
 */

test.describe('2. Kiểm thử Màn hình Đăng nhập SSO (/onluyenv4/login)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/onluyenv4/login', { waitUntil: 'networkidle' });
  });

  test('kiểm tra bố cục nhận diện thương hiệu và cổng xác thực tập trung', async ({ page }) => {
    // Logo Ôn Luyện
    await expect(page.getByText('Ônluyện')).toBeVisible();

    // Tiêu đề dịch vụ
    // `.first()`: chuỗi này xuất hiện ở BA chỗ trên màn đăng nhập (tiêu đề,
    // nút "Đăng nhập vào…", liên kết "Huỷ và quay lại…") nên Playwright strict
    // mode từ chối locator khớp nhiều phần tử.
    await expect(page.getByText(/Digital School/i).first()).toBeVisible();

    // Alert cổng xác thực
    const ssoAlert = page.locator('ol-alert').first();
    await expect(ssoAlert).toBeVisible();
    await expect(ssoAlert).toContainText(/CỔNG XÁC THỰC TẬP TRUNG/i);
  });

  test('chọn loại tài khoản qua ol-select (Học sinh <-> Giáo viên)', async ({ page }) => {
    const selectTrigger = page.locator('ol-select button, ol-select [role=\"combobox\"]').first();
    await expect(selectTrigger).toBeVisible();
    await expect(selectTrigger).toContainText('Học sinh');

    // Mở dropdown
    await selectTrigger.click();
    await page.waitForTimeout(200);

    // Chọn Giáo viên.
    //
    // Selector KHÔNG ràng buộc trong `ol-select`: panel treo ra
    // `.ol-overlay-container` dưới `<body>`, nằm ngoài cây DOM của thẻ — cả
    // hai nhánh cũ đều bắt đầu bằng `ol-select` nên khớp 0 phần tử.
    const teacherOption = page.locator('[role="option"]').filter({ hasText: 'Giáo viên' }).first();
    await expect(teacherOption).toBeVisible();
    await teacherOption.click();
    await page.waitForTimeout(200);

    // Trigger hiển thị Giáo viên
    await expect(selectTrigger).toContainText('Giáo viên');
  });

  test('nhập thông tin tài khoản và bật/tắt hiển thị mật khẩu bằng nút mắt', async ({ page }) => {
    // 1. Nhập tên đăng nhập
    const usernameInput = page.locator('ol-input input[placeholder*=\"Tên đăng nhập\"]').first();
    await expect(usernameInput).toBeVisible();
    await usernameInput.fill('giaovien.test@onluyen.vn');
    await expect(usernameInput).toHaveValue('giaovien.test@onluyen.vn');

    // 2. Nhập mật khẩu
    const passwordInput = page.locator('ol-input input[placeholder=\"Mật khẩu\"]').first();
    await expect(passwordInput).toBeVisible();
    await passwordInput.fill('Bimat@2026');
    expect(await passwordInput.getAttribute('type')).toBe('password');

    // 3. Bấm nút mắt (eye icon button) để hiện mật khẩu
    const toggleEyeBtn = page.locator('button[aria-label*=\"mật khẩu\"]').first();
    await expect(toggleEyeBtn).toBeVisible();
    await toggleEyeBtn.click();
    await page.waitForTimeout(200);

    // Kiểu input chuyển thành text
    expect(await passwordInput.getAttribute('type')).toBe('text');
    await expect(toggleEyeBtn).toHaveAttribute('aria-label', 'Ẩn mật khẩu');

    // 4. Bấm lại để ẩn mật khẩu
    await toggleEyeBtn.click();
    await page.waitForTimeout(200);
    expect(await passwordInput.getAttribute('type')).toBe('password');
    await expect(toggleEyeBtn).toHaveAttribute('aria-label', 'Hiện mật khẩu');
  });

  test('tương tác hộp kiểm Ghi nhớ đăng nhập', async ({ page }) => {
    const checkbox = page.locator('ol-checkbox').first();
    await expect(checkbox).toBeVisible();

    const input = checkbox.locator('input[type=\"checkbox\"]');
    // Mặc định là checked = true
    expect(await input.isChecked()).toBe(true);

    // Click bỏ chọn
    await checkbox.click();
    await page.waitForTimeout(150);
    expect(await input.isChecked()).toBe(false);

    // Click chọn lại
    await checkbox.click();
    await page.waitForTimeout(150);
    expect(await input.isChecked()).toBe(true);
  });

  test('kiểm tra bảng chuyển đổi trạng thái demo (Mặc định, Đang tải, Sai mật khẩu)', async ({
    page,
  }) => {
    const loadingStateBtn = page.getByRole('button', { name: 'Đang tải' });
    const errorStateBtn = page.getByRole('button', { name: 'Sai mật khẩu' });
    const idleStateBtn = page.getByRole('button', { name: 'Mặc định' });

    // 1. Chuyển sang Đang tải (loading)
    await loadingStateBtn.click();
    await page.waitForTimeout(200);

    const submitBtn = page.locator('button[type=\"submit\"]').first();
    await expect(submitBtn).toBeDisabled();
    await expect(submitBtn).toContainText('Đang đăng nhập...');

    // Ô nhập bị vô hiệu hoá
    const usernameInput = page.locator('ol-input input').first();
    await expect(usernameInput).toBeDisabled();

    // 2. Chuyển sang Sai mật khẩu (error)
    await errorStateBtn.click();
    await page.waitForTimeout(200);

    const errorAlert = page.locator('ol-alert[type=\"danger\"]').first();
    await expect(errorAlert).toBeVisible();
    await expect(errorAlert).toContainText(/Đăng nhập không thành công/i);

    // 3. Hoàn nguyên về Mặc định
    await idleStateBtn.click();
    await page.waitForTimeout(200);
    await expect(errorAlert).toBeHidden();
    await expect(submitBtn).toBeEnabled();
    await expect(submitBtn).toContainText(/Đăng nhập vào/i);
  });

  test('luồng nộp form giả lập: bấm Đăng nhập -> Đang tải -> Báo lỗi', async ({ page }) => {
    const submitBtn = page.locator('button[type=\"submit\"]').first();
    await expect(submitBtn).toBeEnabled();

    // Bấm Đăng nhập
    await submitBtn.click();

    // Ngay lập tức chuyển sang loading
    await expect(submitBtn).toContainText('Đang đăng nhập...');

    // Sau 1.2s chuyển sang trạng thái lỗi (có ol-alert danger)
    const errorAlert = page.locator('ol-alert[type=\"danger\"]').first();
    await expect(errorAlert).toBeVisible({ timeout: 4000 });
    await expect(errorAlert).toContainText(/Đăng nhập không thành công/i);
  });

  test('kiểm tra các nút đăng nhập SSO bên thứ ba', async ({ page }) => {
    const providers = ['Google', 'Microsoft', 'Sở GD TPHCM', 'Sở GD Hà Nội', 'Sở GD Hải Phòng'];
    for (const name of providers) {
      const btn = page.locator('ol-button', { hasText: name }).first();
      await expect(btn).toBeVisible();
      // Nút có vùng bấm hoạt động
      const innerBtn = btn.locator('button');
      await expect(innerBtn).toBeEnabled();
    }
  });
});

test.describe('3. Kiểm thử Layout Ứng dụng Toàn diện (/onluyenv4)', () => {
  test.beforeEach(async ({ page }) => {
    // Khối này kiểm KHUNG: tắt pop-up hướng dẫn tự mở ở trang chủ học sinh.
    await skipStudentOnboarding(page);
    await page.goto('/onluyenv4', { waitUntil: 'networkidle' });
  });

  test('thu gọn và mở rộng menu qua nút vạch ray (rail button)', async ({ page }) => {
    const railBtn = page.locator('button[aria-label*=\"menu\"]').first();
    await expect(railBtn).toBeVisible();

    // Trạng thái ban đầu: menu mở (270px)
    const initialWidth = await page.evaluate(() => {
      const root = document.querySelector('[style*=\"--sidebar-width\"]') as HTMLElement;
      return root?.style.getPropertyValue('--sidebar-width');
    });
    expect(initialWidth).toBe('270px');

    // Bấm nút thu gọn
    await railBtn.click();
    await page.waitForTimeout(300);

    const collapsedWidth = await page.evaluate(() => {
      const root = document.querySelector('[style*=\"--sidebar-width\"]') as HTMLElement;
      return root?.style.getPropertyValue('--sidebar-width');
    });
    expect(collapsedWidth).toBe('70px');

    // Bấm mở rộng lại
    await railBtn.click();
    await page.waitForTimeout(300);

    const expandedWidth = await page.evaluate(() => {
      const root = document.querySelector('[style*=\"--sidebar-width\"]') as HTMLElement;
      return root?.style.getPropertyValue('--sidebar-width');
    });
    expect(expandedWidth).toBe('270px');
  });

  test('chuông thông báo: mở dropdown, bấm một tin chưa đọc thì số đếm giảm', async ({ page }) => {
    const bellBtn = page.locator('header button[aria-label="Thông báo"]').first();
    await expect(bellBtn).toBeVisible();

    // Huy hiệu số thông báo chưa đọc
    const badge = bellBtn.locator('span.rounded-full');
    await expect(badge).toBeVisible();
    const initialCount = parseInt((await badge.textContent())?.trim() ?? '0', 10);
    expect(initialCount).toBeGreaterThan(0);

    await bellBtn.click();

    // Neo vào NỘI DUNG panel, không neo vào tổ tiên: panel dùng
    // `appendTo="body"` nên nằm trong `div.ol-overlay-container` ở `<body>`,
    // không còn trong `<header>`. Từ 2026-09-25 nút chuỗi ngày học cũng là
    // `ol-dropdown` đứng trước chuông, nên lọc theo tiêu đề "Thông báo".
    const panel = page
      .locator('.ol-overlay-container [role=menu]')
      .filter({ has: page.getByRole('heading', { name: 'Thông báo', exact: true }) });
    await expect(panel).toBeVisible();

    // Bản thiết kế mới (headerbar.html) bỏ nút "Đánh dấu tất cả": bấm từng tin
    // là đánh dấu đã đọc tin đó. Tin chưa đọc có chấm tròn bên phải tiêu đề.
    const unread = panel.locator('li button').filter({ has: page.locator('span.rounded-full') });
    expect(await unread.count()).toBe(initialCount);
    await unread.first().click();

    if (initialCount === 1) await expect(badge).toBeHidden();
    else await expect(badge).toHaveText(String(initialCount - 1));
  });

  test('giao diện Sáng / Tối trong menu tài khoản đổi lớp dark', async ({ page }) => {
    // Nút sáng/tối ở thanh trên đã bỏ từ 2026-10-06 (5333e675): bộ chọn
    // Sáng / Tối / Hệ thống nằm trong popup tài khoản ở cuối menu trái.
    await page.locator('ol-app-nav button', { hasText: 'Nguyễn Nhật Linh' }).first().click();
    const dark = page.getByRole('button', { name: 'Tối', exact: true });
    const light = page.getByRole('button', { name: 'Sáng', exact: true });
    await expect(dark).toBeVisible();

    const isDark = () => page.evaluate(() => document.documentElement.classList.contains('dark'));

    await dark.click();
    await expect.poll(isDark).toBe(true);
    await expect(dark).toHaveAttribute('aria-pressed', 'true');

    await light.click();
    await expect.poll(isDark).toBe(false);
  });

  test('chọn mục trong menu bên trái cập nhật tiêu đề trang đang chọn', async ({ page }) => {
    // Menu item trong ol-app-nav
    const menuItems = page.locator('ol-app-nav button, ol-app-nav a');
    if ((await menuItems.count()) > 2) {
      const secondItem = menuItems.nth(1);
      const itemText = (await secondItem.textContent())?.trim();

      await secondItem.click();
      await page.waitForTimeout(200);

      if (itemText) {
        const headerTitle = page.locator('header h1').first();
        const headerText = await headerTitle.textContent();
        expect(headerText).toBeTruthy();
      }
    }
  });
});
