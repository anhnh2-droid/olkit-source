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
    await expect(dialog.locator('img')).toHaveAttribute('src', /image-3\.jpg$/);

    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await expect(dialog).toContainText('4 / 4');
    await expect(dialog.locator('img')).toHaveAttribute('src', /^blob:/);

    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(grid.getByRole('button', { name: 'Xem ảnh ngoai-khoa-3.jpg' })).toBeFocused();
  });

  test('một ảnh: bấm ảnh để xem, không có nút ‹ ›', async ({ page }) => {
    const single = page.locator('ol-file-upload', { hasText: 'Ảnh đại diện lớp' });
    await single.getByRole('button', { name: 'Xem ảnh lop-10a1.jpg' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.locator('img')).toHaveAttribute('src', /image-1\.jpg$/);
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
