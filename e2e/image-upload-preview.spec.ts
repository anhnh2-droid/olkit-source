import { test, expect } from '@playwright/test';

/** /file-upload ví dụ 11: tải ảnh, xem một ảnh và lướt qua nhiều ảnh. */
test.describe('Tải ảnh và xem trước (/file-upload)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/file-upload', { waitUntil: 'networkidle' });
  });

  test('nhiều ảnh: chọn thêm ảnh từ máy, bấm ô mở đúng ảnh, ← → lướt, Esc đóng', async ({
    page,
  }) => {
    const grid = page.locator('ol-file-upload', { hasText: 'Ảnh hoạt động ngoại khoá' });
    await expect(grid.locator('ul img')).toHaveCount(3);
    await grid.locator('input[type=file]').setInputFiles('src/assets/images/blog/image-7.jpg');
    await expect(grid.locator('ul img')).toHaveCount(4);

    await grid.getByRole('button', { name: 'Xem ảnh ngoai-khoa-3.jpg' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toContainText('2 / 4');
    await expect(dialog.locator('img').first()).toHaveAttribute('src', /image-3\.jpg$/);

    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await expect(dialog).toContainText('4 / 4');
    await expect(dialog.locator('img').first()).toHaveAttribute('src', /^blob:/);

    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(grid.getByRole('button', { name: 'Xem ảnh ngoai-khoa-3.jpg' })).toBeFocused();
  });

  test('một ảnh: bấm ảnh để xem, không có nút ‹ ›', async ({ page }) => {
    const single = page.locator('ol-file-upload', { hasText: 'Ảnh đại diện lớp' });
    await single.getByRole('button', { name: 'Xem ảnh lop-10a1.jpg' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.locator('img').first()).toHaveAttribute('src', /image-1\.jpg$/);
    await expect(dialog.getByRole('button', { name: 'Ảnh sau' })).toHaveCount(0);
    await dialog.getByRole('button', { name: 'Đóng xem ảnh' }).click();
    await expect(dialog).toHaveCount(0);
  });

  test('xoá ảnh trong lưới', async ({ page }) => {
    const grid = page.locator('ol-file-upload', { hasText: 'Ảnh hoạt động ngoại khoá' });
    await grid.getByRole('button', { name: 'Xoá ảnh ngoai-khoa-2.jpg' }).click();
    await expect(grid.locator('ul img')).toHaveCount(2);
  });
});

/** Dải ảnh nhỏ ở đáy trình xem — kiểm trên điện thoại hẹp nhất (320px, cảm ứng). */
test.describe('Trình xem ảnh — dải ảnh nhỏ trên điện thoại', () => {
  test.use({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });

  test('chạm ảnh nhỏ chuyển ảnh; ô đang xem luôn trong tầm nhìn khi dải tràn', async ({ page }) => {
    await page.goto('/file-upload', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Xem Ảnh minh hoạ 1' }).tap();
    const dialog = page.getByRole('dialog');
    const strip = dialog.getByRole('group', { name: 'Danh sách ảnh' });
    await expect(strip.getByRole('button')).toHaveCount(5);

    const currentInView = () =>
      strip.evaluate((s) => {
        const box = s.getBoundingClientRect();
        const cur = s.querySelector('[aria-current=true]')!.getBoundingClientRect();
        return {
          overflow: s.scrollWidth > s.clientWidth,
          inView: cur.left >= box.left - 1 && cur.right <= box.right + 1,
        };
      });

    // Đối chứng: 5 ô không vừa 320px — nếu không tràn thì phép "trong tầm nhìn" vô nghĩa.
    expect((await currentInView()).overflow).toBe(true);

    await strip.getByRole('button', { name: /^Xem ảnh 4/ }).tap();
    await expect(dialog).toContainText('4 / 5');

    await dialog.getByRole('button', { name: 'Ảnh sau' }).tap();
    await expect(dialog).toContainText('5 / 5');
    await expect.poll(async () => (await currentInView()).inView).toBe(true);

    await dialog.getByRole('button', { name: 'Ảnh sau' }).tap();
    await expect(dialog).toContainText('1 / 5');
    await expect.poll(async () => (await currentInView()).inView).toBe(true);

    // Dải ảnh không đè lên ảnh chính.
    const main = (await dialog.locator('img').first().boundingBox())!;
    const bar = (await strip.boundingBox())!;
    expect(main.y + main.height).toBeLessThanOrEqual(bar.y);
  });
});

/** Phóng to / thu nhỏ trong trình xem — /file-upload ví dụ 12. */
test.describe('Trình xem ảnh — phóng to / thu nhỏ', () => {
  const state = (page: import('@playwright/test').Page) =>
    page
      .locator('[role=dialog] img')
      .first()
      .evaluate((img) => {
        const r = img.getBoundingClientRect();
        return {
          transform: (img as HTMLElement).style.transform,
          left: r.left,
          top: r.top,
          width: r.width,
          height: r.height,
        };
      });

  test('desktop: bấm phóng 2× giữ đúng điểm bấm; kéo không đóng; phím 0 về gốc; nút + vẫn bấm được', async ({
    page,
  }) => {
    await page.goto('/file-upload', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Xem Ảnh minh hoạ 2' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toContainText('100%');
    await page.waitForTimeout(300);

    const before = await state(page);
    const x = before.left + before.width * 0.25;
    const y = before.top + before.height * 0.3;
    await page.mouse.click(x, y);
    await expect(dialog).toContainText('200%');
    await page.waitForTimeout(350); // transition 200ms
    const after = await state(page);
    expect((x - after.left) / after.width).toBeCloseTo(0.25, 2);
    expect((y - after.top) / after.height).toBeCloseTo(0.3, 2);

    // Kéo rồi thả ra NGOÀI ảnh: không được coi là bấm nền để đóng.
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 150, y + 40, { steps: 6 });
    await page.mouse.move(5, y, { steps: 6 });
    await page.mouse.up();
    await expect(dialog).toBeVisible();
    expect((await state(page)).transform).not.toBe(after.transform);

    // Tiêu điểm phải còn trong trình xem sau khi bấm vào ảnh.
    await page.keyboard.press('0');
    await expect(dialog).toContainText('100%');

    // Ảnh phóng lớn không được đè lên thanh công cụ.
    await page.keyboard.press('+');
    await page.keyboard.press('+');
    await page.keyboard.press('+');
    await expect(dialog).toContainText('338%');
    await dialog.getByRole('button', { name: 'Thu nhỏ' }).click({ timeout: 3000 });
    await expect(dialog).toContainText('225%');
  });

  test('iPhone: chụm hai ngón phóng to; kéo một ngón; chạm lại về gốc', async ({
    browser,
    baseURL,
  }) => {
    const { devices } = await import('@playwright/test');
    // `baseURL` lấy từ cấu hình, không viết cứng cổng: context tự tạo không
    // thừa hưởng `use.baseURL`, mà cổng 4201 có thể bị server khác chiếm.
    const context = await browser.newContext({ ...devices['iPhone 13'], baseURL });
    const page = await context.newPage();
    await page.goto('/file-upload', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Xem Ảnh minh hoạ 2' }).tap();
    const dialog = page.getByRole('dialog');
    await page.waitForTimeout(300);
    const box = await state(page);
    const cx = box.left + box.width / 2;
    const cy = box.top + box.height / 2;

    const cdp = await context.newCDPSession(page);
    const touch = (type: string, points: [number, number][]) =>
      cdp.send('Input.dispatchTouchEvent', {
        type: type as 'touchStart',
        touchPoints: points.map(([px, py], id) => ({ x: px, y: py, id })),
      });

    await touch('touchStart', [
      [cx - 30, cy],
      [cx + 30, cy],
    ]);
    for (let i = 1; i <= 8; i++)
      await touch('touchMove', [
        [cx - 30 - i * 8, cy],
        [cx + 30 + i * 8, cy],
      ]);
    await touch('touchEnd', []);
    await expect(dialog).not.toContainText('100%');

    const zoomed = (await state(page)).transform;
    await touch('touchStart', [[cx, cy]]);
    for (let i = 1; i <= 6; i++) await touch('touchMove', [[cx - i * 12, cy]]);
    await touch('touchEnd', []);
    await expect.poll(async () => (await state(page)).transform).not.toBe(zoomed);

    // Kéo cảm ứng không có click theo sau — lần chạm kế phải về gốc, không bị nuốt.
    //
    // Chờ quá khung double-tap (~300ms) của Chromium trước khi chạm. Chạm ngay
    // sau lần kéo (48–69ms, đo trên edmicro2 2026-12-08, Playwright 1.65) thì
    // trình duyệt gộp vào chuỗi cử chỉ trước và KHÔNG phát `click` — 2/3 lần,
    // 10/10 khi chạy cả ca — nên ca đỏ vì nhịp máy chứ không vì cờ
    // `suppressClick` treo. Người dùng thật không chạm lại nhanh như vậy.
    await page.waitForTimeout(400);
    await page.locator('[role=dialog] img').first().tap();
    await expect(dialog).toContainText('100%');
    await context.close();
  });
});
