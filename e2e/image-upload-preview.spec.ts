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
