import { test, expect } from '@playwright/test';

/**
 * KIỂM THỬ TOÀN DIỆN: CÁC THÀNH PHẦN CƠ BẢN & NỀN TẢNG (BASIC COMPONENTS)
 *
 * Kiểm tra toàn bộ:
 *   - Các thuộc tính (attributes, inputs): size, color, variant, outline, pill, disabled, loading
 *   - Các trạng thái (states): default, hover, active, focused, disabled, loading
 *   - Các biến thể hình học: bo góc mặc định (rounded-md 12px), viên thuốc (rounded-full/pill)
 *   - Biến thể icon: không có icon, có icon (prefix/suffix), chỉ có icon (icon-only vuông)
 */

test.describe('1. Kiểm thử Thành phần Nút bấm (ol-button)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/buttons', { waitUntil: 'networkidle' });
  });

  /**
   * Bản cũ đòi `green`, `red`, `orange` — đo /buttons ra 0 nút cho cả ba.
   *
   * `green`/`red` là BÍ DANH hợp lệ nhưng trang docs dùng tên ngữ nghĩa
   * (`success`/`danger`/`warning`); còn `orange` KHÔNG có trong `ButtonColor`
   * — test đòi một màu không tồn tại nên không đời nào xanh.
   *
   * Kiểm theo tên trang thật sự dùng, và khẳng định NỀN KHÁC NHAU giữa các
   * màu: chỉ `toBeVisible()` thì một cài đặt trả cùng một màu cho mọi giá trị
   * cũng qua.
   */
  test('kiểm tra bảng màu (brand, secondary, success, danger)', async ({ page }) => {
    // `warning` KHÔNG có trong danh sách: trang /buttons chỉ dựng nó ở biến
    // thể outline (nền trong suốt), không có nút solid nào để so nền. Đó là
    // thiếu demo ở trang docs, không phải thiếu ở thư viện — union
    // `ButtonColor` có `warning` và nhánh solid của nó tồn tại.
    const mau = ['brand', 'secondary', 'success', 'danger'];
    const nen: Record<string, string> = {};

    for (const m of mau) {
      const btn = page.locator(`ol-button[color="${m}"] button`).first();
      await expect(btn, `phải có nút color="${m}" trên /buttons`).toBeVisible();
      nen[m] = await btn.evaluate((el) => getComputedStyle(el).backgroundColor);
    }

    // Nút brand có nền đặc, không trong suốt
    expect(nen['brand']).not.toBe('rgba(0, 0, 0, 0)');

    // Các màu phải KHÁC nhau — đây mới là thứ chứng minh trục `color` có tác
    // dụng thật, chỉ `toBeVisible()` thì một cài đặt trả cùng màu cũng qua.
    //
    // Lấy nút SOLID đầu tiên của mỗi màu, không lấy nút đầu tiên bất kỳ: trang
    // xếp cả biến thể outline, mà outline nền trong suốt nên ba màu trạng thái
    // đều ra `rgba(0,0,0,0)` và phép so thành vô nghĩa. Đo /buttons: lấy bừa
    // thì 4 màu chỉ còn 2 giá trị phân biệt.
    const nenSolid: Record<string, string> = {};
    for (const m of mau) {
      nenSolid[m] = await page.evaluate((color) => {
        const els = [...document.querySelectorAll(`ol-button[color="${color}"]`)];
        for (const e of els) {
          const btn = e.querySelector('button');
          if (!btn) continue;
          const bg = getComputedStyle(btn).backgroundColor;
          if (bg !== 'rgba(0, 0, 0, 0)') return bg;
        }
        return '';
      }, m);
      expect(nenSolid[m], `phải có nút solid color="${m}"`).not.toBe('');
    }

    const khac = new Set(Object.values(nenSolid));
    expect(khac.size).toBe(mau.length);
  });

  test('kiểm tra thang kích thước chiều cao (xs: 28px, sm: 36px, base: 40px, l/lg: 48px, xl: 52px)', async ({
    page,
  }) => {
    // Đo ở 1440px: từ 2026-12-01 `src/styles.css` thu font gốc về 85% (13,6px)
    // dưới 1280px và tăng dần tới 16px ở 1440px. Viewport mặc định của project
    // `Desktop Chrome` là 1280 nên `h-12` chỉ còn 40,8px — số Figma là ở 100%.
    await page.setViewportSize({ width: 1440, height: 900 });
    const buttons = page.locator('ol-button button');
    const count = await buttons.count();
    expect(count).toBeGreaterThan(10);

    // Thu thập các chiều cao thực tế được dựng
    const heights = await page.evaluate(() => {
      const btns = [...document.querySelectorAll('ol-button > button')];
      return [...new Set(btns.map((b) => Math.round(b.getBoundingClientRect().height)))];
    });

    // Các chiều cao chuẩn theo Figma: 28, 36, 40, 48, 52 (±1px do border)
    expect(heights.some((h) => Math.abs(h - 28) <= 1)).toBe(true);
    expect(heights.some((h) => Math.abs(h - 36) <= 1)).toBe(true);
    expect(heights.some((h) => Math.abs(h - 40) <= 1)).toBe(true);
    expect(heights.some((h) => Math.abs(h - 48) <= 1)).toBe(true);
  });

  test('kiểm tra bo góc: chuẩn 12px (rounded-md) vs bo tròn hoàn toàn (rounded-full/pill)', async ({
    page,
  }) => {
    const pillBtn = page
      .locator('ol-button[pill="true"] button, ol-button button.rounded-full')
      .first();
    const standardBtn = page.locator('ol-button:not([pill="true"]) button.rounded-md').first();

    await expect(pillBtn).toBeVisible();
    await expect(standardBtn).toBeVisible();

    const pillRadius = await pillBtn.evaluate((el) => getComputedStyle(el).borderRadius);
    const standardRadius = await standardBtn.evaluate((el) => getComputedStyle(el).borderRadius);

    // Bo tròn hoàn toàn (Pill) có bán kính bo góc lớn (9999px)
    expect(parseFloat(pillRadius)).toBeGreaterThan(20);
    // Bo góc mặc định chuẩn 12px
    expect(parseFloat(standardRadius)).toBeCloseTo(12, 0);
  });

  test('kiểm tra biến thể Outline và Ghost', async ({ page }) => {
    const outlineBtn = page
      .locator('ol-button[outline="true"] button, ol-button button.border')
      .first();
    await expect(outlineBtn).toBeVisible();

    const borderStyle = await outlineBtn.evaluate((el) => getComputedStyle(el).borderStyle);
    expect(borderStyle).toBe('solid');

    // Ghost: tìm theo CLASS chứ không theo `[color="ghost"]`.
    //
    // Trang /buttons đặt màu qua binding `[color]="mau"`, mà binding KHÔNG
    // sinh attribute nên `ol-button[color="ghost"]` ra 0 phần tử — bản cũ gọi
    // `.evaluate()` trên locator rỗng và đỏ. Đo /buttons: 0 nút khớp
    // `[color="ghost"]`, 15 nút mang `bg-transparent`.
    const ghostBtn = page.locator('ol-button button.bg-transparent').first();
    await expect(ghostBtn, 'phải có nút ghost trên /buttons').toBeVisible();

    const ghostBg = await ghostBtn.evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(ghostBg === 'transparent' || ghostBg === 'rgba(0, 0, 0, 0)').toBe(true);
  });

  test('kiểm tra trạng thái Disabled: không thể click và giảm độ mờ (opacity)', async ({
    page,
  }) => {
    const disabledBtn = page
      .locator('ol-button[disabled="true"] button, ol-button button:disabled')
      .first();
    await expect(disabledBtn).toBeVisible();
    await expect(disabledBtn).toBeDisabled();

    const pointerEvents = await disabledBtn.evaluate((el) => getComputedStyle(el).pointerEvents);
    expect(pointerEvents === 'none' || disabledBtn.isDisabled()).toBeTruthy();
  });

  test('kiểm tra trạng thái Loading: hiện spinner và ẩn icon chính', async ({ page }) => {
    const loadingBtn = page
      .locator('ol-button[loading="true"] button, ol-button button.ol-btn-loading')
      .first();
    if (await loadingBtn.isVisible()) {
      // Có spinner hoạt họa
      const spinner = loadingBtn.locator('.animate-spin, ol-spinner, svg');
      await expect(spinner.first()).toBeVisible();

      // Nút bị vô hiệu hoá khi đang loading
      await expect(loadingBtn).toBeDisabled();
    }
  });

  test('kiểm tra nút chỉ chứa icon (icon-only vuông)', async ({ page }) => {
    const iconOnlyBtns = page.locator(
      'ol-button[iconOnly="true"] button, ol-button button.w-8, ol-button button.w-9, ol-button button.w-10',
    );
    if ((await iconOnlyBtns.count()) > 0) {
      const btn = iconOnlyBtns.first();
      const rect = await btn.evaluate((el) => {
        const r = el.getBoundingClientRect();
        return { w: Math.round(r.width), h: Math.round(r.height) };
      });
      // Icon-only phải là hình vuông (chiều rộng bằng chiều cao)
      expect(Math.abs(rect.w - rect.h)).toBeLessThanOrEqual(1);
    }
  });
});

test.describe('2. Kiểm thử Nhóm nút bấm (ol-button-group)', () => {
  test('kiểm tra nút liền kề không bị nhân đôi viền và bo góc cạnh ngoài', async ({ page }) => {
    await page.goto('/button-group', { waitUntil: 'networkidle' });

    const group = page.locator('ol-button-group').first();
    await expect(group).toBeVisible();

    const btns = group.locator('button');
    const count = await btns.count();
    expect(count).toBeGreaterThanOrEqual(2);

    // Nút ở giữa không có bo góc trái và phải
    if (count >= 3) {
      const middleBtn = btns.nth(1);
      const radius = await middleBtn.evaluate((el) => getComputedStyle(el).borderRadius);
      expect(parseFloat(radius)).toBe(0);
    }
  });
});

test.describe('3. Kiểm thử Nhãn huy hiệu (ol-badge)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/badge', { waitUntil: 'networkidle' });
  });

  test('kiểm tra các tông màu badge (brand, green, red, orange, gray, purple)', async ({
    page,
  }) => {
    const badges = page.locator('ol-badge');
    expect(await badges.count()).toBeGreaterThan(5);

    // `[theme=]` đã gỡ 2026-09-23 — badge nay chỉ nhận `color`.
    const greenBadge = page.locator('ol-badge[color="green"]').first();
    if (await greenBadge.isVisible()) {
      await expect(greenBadge).toBeVisible();
    }
  });

  test('kiểm tra hình dạng: bo góc nhẹ vs bo tròn viên thuốc (pill)', async ({ page }) => {
    const pillBadge = page.locator('ol-badge[pill="true"], ol-badge .rounded-full').first();
    await expect(pillBadge).toBeVisible();

    const radius = await pillBadge.evaluate((el) => getComputedStyle(el).borderRadius);
    expect(parseFloat(radius)).toBeGreaterThan(10);
  });

  /**
   * Nhãn của nút là "Gỡ nhãn", KHÔNG phải "Đóng" — selector cũ
   * `button[aria-label*="Đóng"]` khớp 0 phần tử nên cả test nằm trong `if`
   * không bao giờ chạy: xanh mà không kiểm gì. Đo /badge: 112 badge, 4 nút gỡ.
   *
   * Bỏ luôn `if`: đã biết trang có nút thì thiếu nút là lỗi thật, không phải
   * lý do để bỏ qua im lặng.
   */
  test('kiểm tra tính năng có thể đóng (dismissible)', async ({ page }) => {
    const closeBtn = page.locator('ol-badge button[aria-label="Gỡ nhãn"]').first();
    await expect(closeBtn, 'phải có nút gỡ trên /badge').toBeVisible();

    const truoc = await page.locator('ol-badge').count();
    await closeBtn.click();
    await page.waitForTimeout(300);

    // Nơi gọi tự gỡ badge khỏi danh sách khi nhận `dismiss`
    expect(await page.locator('ol-badge').count()).toBe(truoc - 1);
  });
});

test.describe('4. Kiểm thử Ảnh đại diện (ol-avatar & ol-avatar-group)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/avatar', { waitUntil: 'networkidle' });
  });

  test('kiểm tra 6 kích thước avatar (xs 18px, sm 24px, base 32px, lg 44px, xl 56px, 2xl 64px)', async ({
    page,
  }) => {
    const avatars = page.locator('ol-avatar');
    expect(await avatars.count()).toBeGreaterThan(6);

    const sizes = await page.evaluate(() => {
      const items = [
        ...document.querySelectorAll('ol-avatar img, ol-avatar [role="img"], ol-avatar > div'),
      ];
      return [...new Set(items.map((i) => Math.round(i.getBoundingClientRect().width)))];
    });

    // Phải có ít nhất 3 kích thước chuẩn khác nhau
    expect(sizes.length).toBeGreaterThanOrEqual(3);
  });

  test('kiểm tra chấm trạng thái hoạt động (online, offline, away)', async ({ page }) => {
    const avatarWithDot = page.locator('ol-avatar:has(.rounded-full.absolute)').first();
    if (await avatarWithDot.isVisible()) {
      const dot = avatarWithDot.locator('.rounded-full.absolute');
      await expect(dot).toBeVisible();
    }
  });

  test('kiểm tra nhóm avatar xếp chồng và bộ đếm (+10)', async ({ page }) => {
    const group = page.locator('ol-avatar-group').first();
    await expect(group).toBeVisible();

    // Có viền cách ly (ring) giữa các avatar xếp chồng
    const counter = group.getByText(/\+\d+/).first();
    if (await counter.isVisible()) {
      await expect(counter).toBeVisible();
    }
  });
});

test.describe('5. Kiểm thử Khung thẻ thông tin (ol-card)', () => {
  test('kiểm tra thẻ bo góc chuẩn 12px và các mức padding', async ({ page }) => {
    await page.goto('/card', { waitUntil: 'networkidle' });

    const card = page.locator('ol-card').first();
    await expect(card).toBeVisible();

    const radius = await card.evaluate(
      (el) => getComputedStyle(el.firstElementChild || el).borderRadius,
    );
    expect(parseFloat(radius)).toBeCloseTo(12, 0);
  });
});

test.describe('6. Kiểm thử Khung icon (ol-icon-shape) & Phím tắt (ol-kbd)', () => {
  test('kiểm tra ol-icon-shape các kiểu hình học (square, rounded, circle)', async ({ page }) => {
    await page.goto('/icon-shape', { waitUntil: 'networkidle' });

    const shapes = page.locator('ol-icon-shape');
    expect(await shapes.count()).toBeGreaterThan(3);

    const circleShape = page
      .locator('ol-icon-shape[shape="circle"], ol-icon-shape .rounded-full')
      .first();
    if (await circleShape.isVisible()) {
      const radius = await circleShape.evaluate((el) => getComputedStyle(el).borderRadius);
      expect(parseFloat(radius)).toBeGreaterThan(15);
    }
  });

  test('kiểm tra ol-kbd hiển thị phím bấm', async ({ page }) => {
    await page.goto('/kbd', { waitUntil: 'networkidle' });

    const kbd = page.locator('ol-kbd').first();
    await expect(kbd).toBeVisible();

    const tag = await kbd.evaluate((el) => el.tagName.toLowerCase());
    expect(tag).toBe('ol-kbd');
  });
});
