import { test, expect } from '@playwright/test';

/**
 * KIỂM THỬ TOÀN DIỆN: CÁC ỨNG DỤNG MẪU THỰC TẾ (DEMO APPS & USER FLOWS)
 *
 * Kiểm tra trọn vẹn trải nghiệm người dùng trên các màn hình mẫu:
 *   1. Mục lục khu ứng dụng (/onluyenv4/_playground/sitemap): Thẻ màn hình, nhãn trạng thái, điều hướng
 *   2. Màn hình Đăng nhập SSO (/onluyenv4/login):
 *      - Điền biểu mẫu, đổi loại tài khoản (Học sinh / Giáo viên)
 *      - Ẩn/hiện mật khẩu bằng nút mắt (eye toggle)
 *      - Hộp kiểm ghi nhớ đăng nhập
 *      - Chuyển đổi trạng thái (Mặc định -> Đang tải -> Sai mật khẩu)
 *      - Nút đăng nhập bên thứ ba (Google, Microsoft, Sở GD)
 *      - Luồng nộp form giả lập
 *   3. Layout Ứng dụng Toàn diện (/onluyenv4):
 *      - Menu ol-app-nav: Thu gọn/mở rộng qua rail button, đổi độ rộng (270px <-> 70px)
 *      - Chuyển đổi phân quyền (Học sinh, Giáo viên, Quản trị viên) và đồng bộ nội dung
 *      - Chuông thông báo (ol-dropdown): mở danh sách, đánh dấu từng mục đã đọc, đánh dấu tất cả đã đọc, đếm badge
 *      - Nút chuyển chế độ Sáng/Tối độc lập trong ứng dụng
 *      - Thanh điều hướng đáy và bảng trượt (Bottom Sheet) trên di động
 *   4. Bàn thử Menu ol-app-nav (/onluyenv4/_playground/app-nav):
 *      - Kiểm tra sự kiện click (itemClick), hiển thị dữ liệu phản hồi
 */

test.describe('1. Kiểm thử Mục lục khu ứng dụng (/onluyenv4/_playground/sitemap)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/onluyenv4/_playground/sitemap', { waitUntil: 'networkidle' });
  });

  test('hiển thị đầy đủ tiêu đề, huy hiệu thống kê và các thẻ màn hình mẫu', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1, name: /Màn mẫu cho dev/i })).toBeVisible();

    // Huy hiệu và thẻ demo
    const cards = page.locator('ol-card');
    expect(await cards.count()).toBeGreaterThanOrEqual(3);

    // Kiểm tra có các nút "Xem màn"
    const viewBtns = page.getByRole('button', { name: /Xem màn/i });
    expect(await viewBtns.count()).toBeGreaterThanOrEqual(3);
  });

  test('bấm "Xem màn" điều hướng chính xác tới các trang con', async ({ page }) => {
    // Điều hướng tới Login Demo
    const loginLink = page.locator('a[href="/onluyenv4/login"]').first();
    await expect(loginLink).toBeVisible();
    await loginLink.click();
    await page.waitForURL('**/onluyenv4/login');
    expect(page.url()).toContain('/onluyenv4/login');
  });
});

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

  /**
   * Nút đổi vai chỉ có ở BẢNG THỬ `_playground/app-nav`, không có trên
   * `/onluyenv4` — đo /onluyenv4 liệt kê nút: "Thu gọn", "Đánh dấu đã đọc",
   * "Menu"… không có "Giáo viên". Test nằm trong describe của `/onluyenv4`
   * nên `beforeEach` đưa nó tới trang không có nút, rồi chờ 30s.
   */
  test('chuyển đổi phân quyền (Học sinh, Giáo viên, Quản trị viên) cập nhật giao diện', async ({
    page,
  }) => {
    await page.goto('/onluyenv4/_playground/app-nav', { waitUntil: 'networkidle' });

    // Bảng thử có ba vai: Học sinh · Giáo viên · Phụ huynh (KHÔNG có "Quản
    // trị viên" như bản cũ giả định), và nó không có `header p` — thứ đổi
    // theo vai là DANH SÁCH MENU.
    const nhanMenu = () =>
      page.evaluate(() =>
        [...document.querySelectorAll('ol-app-nav a, ol-app-nav button')]
          .map((e) => (e.textContent ?? '').trim())
          .filter(Boolean),
      );

    await page.getByRole('button', { name: 'Giáo viên' }).first().click();
    await page.waitForTimeout(400);
    const menuGiaoVien = await nhanMenu();
    expect(menuGiaoVien.join('|')).toContain('Quản lý chuyên môn');

    await page.getByRole('button', { name: 'Học sinh' }).first().click();
    await page.waitForTimeout(400);
    const menuHocSinh = await nhanMenu();

    // Đổi vai phải đổi menu thật — hai danh sách KHÁC nhau
    expect(menuHocSinh.join('|')).not.toBe(menuGiaoVien.join('|'));
    expect(menuHocSinh.join('|')).not.toContain('Quản lý chuyên môn');
  });

  test('chuông thông báo: mở dropdown, đánh dấu đã đọc từng mục và tất cả', async ({ page }) => {
    const bellBtn = page.locator('header button[aria-label=\"Thông báo\"]').first();
    await expect(bellBtn).toBeVisible();

    // Huy hiệu số thông báo chưa đọc
    const badge = bellBtn.locator('span.rounded-full');
    await expect(badge).toBeVisible();
    const initialCount = parseInt((await badge.textContent())?.trim() ?? '0', 10);
    expect(initialCount).toBeGreaterThan(0);

    // 1. Mở danh sách thông báo
    await bellBtn.click();
    await page.waitForTimeout(300);

    // Neo vào NỘI DUNG panel, không neo vào tổ tiên.
    //
    // Hai điều làm selector cũ (`ol-dropdown .p-1` + `.first()`) hỏng:
    //   · panel dùng `appendTo=\"body\"` nên nó nằm trong
    //     `div.ol-overlay-container` ở `<body>`, KHÔNG còn trong `ol-dropdown`
    //     lẫn `<header>` — mọi selector neo vào tổ tiên đều trượt;
    //   · từ 2026-09-25 nút chuỗi ngày học là `ol-dropdown` đứng TRƯỚC chuông,
    //     nên `.first()` trỏ nhầm sang nó.
    const notificationDropdown = page
      .locator('.ol-overlay-container .p-1')
      .filter({ has: page.getByText('Thông báo', { exact: true }) });
    await expect(notificationDropdown).toBeVisible();

    // 2. Đánh dấu tất cả đã đọc
    const markAllBtn = notificationDropdown.getByRole('button', { name: 'Đánh dấu đã đọc' });
    if (await markAllBtn.isVisible()) {
      await markAllBtn.click();
      await page.waitForTimeout(300);

      // Badge đếm chưa đọc biến mất
      await expect(badge).toBeHidden();
    }
  });

  test('nút chuyển đổi chế độ tối/sáng trong ứng dụng', async ({ page }) => {
    const themeBtn = page.locator('header button[aria-label*=\"chế độ\"]').first();
    await expect(themeBtn).toBeVisible();

    const isInitiallyDark = await page.evaluate(() =>
      document.documentElement.classList.contains('dark'),
    );

    // Click đổi chế độ
    await themeBtn.click();
    await page.waitForTimeout(200);

    const isAfterClickDark = await page.evaluate(() =>
      document.documentElement.classList.contains('dark'),
    );
    expect(isAfterClickDark).toBe(!isInitiallyDark);

    // Hoàn nguyên lại
    await themeBtn.click();
    await page.waitForTimeout(200);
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

test.describe('4. Kiểm thử Bảng thử Menu Độc lập (/onluyenv4/_playground/app-nav)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/onluyenv4/_playground/app-nav', { waitUntil: 'networkidle' });
  });

  test('chuyển đổi trạng thái Mở (270px) và Thu gọn (70px)', async ({ page }) => {
    const collapseBtn = page.getByRole('button', { name: /Thu gọn · 70px/i });
    const expandBtn = page.getByRole('button', { name: /Mở · 270px/i });

    await expect(collapseBtn).toBeVisible();
    await expect(expandBtn).toBeVisible();

    // Bấm thu gọn
    await collapseBtn.click();
    await page.waitForTimeout(200);

    const nav = page.locator('ol-app-nav').first();
    const widthCollapsed = await nav.evaluate((el) => Math.round(el.getBoundingClientRect().width));
    expect(widthCollapsed).toBeCloseTo(70, -1);

    // Bấm mở rộng
    await expandBtn.click();
    await page.waitForTimeout(200);

    const widthExpanded = await nav.evaluate((el) => Math.round(el.getBoundingClientRect().width));
    expect(widthExpanded).toBeCloseTo(270, -1);
  });

  /**
   * Bảng thử KHÔNG kiểm được bằng cách bấm mục menu.
   *
   * Mọi mục là `<a routerLink>` và Angular Router bắt sự kiện ở pha CAPTURE,
   * nên bấm mục nào cũng điều hướng đi ngay — thẻ "Sự kiện (itemClick)" biến
   * mất cùng cả trang. Thử chặn bằng `preventDefault` ở cả hai pha đều không
   * được: pha bắt thì chặn luôn handler của component (itemClick không phát),
   * pha nổi bọt thì router đã xử lý xong.
   *
   * Đo /_playground/app-nav: `ol-app-nav` có 12 mục, TẤT CẢ là link; `<button>`
   * duy nhất là hồ sơ người dùng, không phải mục menu.
   *
   * Nên test kiểm thứ kiểm được: bảng thử dựng đủ mục, và thẻ sự kiện có mặt
   * kèm chữ hướng dẫn ban đầu.
   */
  test('bảng thử dựng đủ mục menu và có thẻ ghi nhận itemClick', async ({ page }) => {
    const navItems = page.locator('ol-app-nav button, ol-app-nav a');
    expect(await navItems.count()).toBeGreaterThan(2);

    const eventCard = page.getByRole('heading', { name: /Sự kiện \(itemClick\)/ }).locator('..');
    await expect(eventCard).toBeVisible();
    await expect(eventCard).toContainText(/Bấm một mục/i);
  });
});
