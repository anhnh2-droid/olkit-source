import { test, expect } from '@playwright/test';

/** `ol-segmented` trên /toggle: bấm chuột và phím mũi tên đổi giá trị thật. */
test.describe('ol-segmented (/toggle)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/toggle', { waitUntil: 'networkidle' });
  });

  test('bấm và phím mũi tên đổi mục đang chọn', async ({ page }) => {
    const group = page.getByRole('radiogroup', { name: 'Chế độ hoạt động' });
    const status = page.getByText('Đang chọn:');
    await expect(group.getByRole('radio', { name: 'Bật tắt' })).toHaveAttribute(
      'aria-checked',
      'true',
    );

    await group.getByRole('radio', { name: 'Chế độ A' }).click();
    await expect(status).toContainText('mode-a');

    await page.keyboard.press('ArrowRight');
    await expect(group.getByRole('radio', { name: 'Chế độ B' })).toBeFocused();
    await expect(status).toContainText('mode-b');
  });

  test('mục khoá không chọn được, phím mũi tên nhảy qua', async ({ page }) => {
    const group = page.getByRole('radiogroup', { name: 'Khoảng thời gian' });
    await expect(group.getByRole('radio', { name: 'Năm học' })).toBeDisabled();
    await group.getByRole('radio', { name: 'Tháng' }).click();
    await page.keyboard.press('ArrowRight');
    await expect(group.getByRole('radio', { name: 'Tuần' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
  });

  test('color: mục có màu chỉ tô khi chọn — nền soft, chữ strong, viền cùng tông', async ({
    page,
  }) => {
    const group = page.getByRole('radiogroup', { name: 'Kết quả chấm' });
    const fail = group.getByRole('radio', { name: 'Chưa đạt', exact: true });
    const look = () =>
      fail.evaluate((el) => {
        const cs = getComputedStyle(el);
        return { bg: cs.backgroundColor, ring: cs.boxShadow.includes('1px inset') };
      });
    // Đối chứng: chưa chọn thì không mang màu.
    expect((await look()).bg).not.toBe('rgb(254, 240, 242)');
    await fail.click();
    await expect(fail).toHaveAttribute('aria-checked', 'true');
    await expect.poll(async () => (await look()).bg).toBe('rgb(254, 240, 242)'); // danger-soft
    expect((await look()).ring).toBe(true);
  });

  test('màn 320px: rãnh không tràn ngang', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    const boxes = await page
      .locator('ol-segmented [role=radiogroup]')
      .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().right));
    expect(boxes.length).toBeGreaterThan(0);
    for (const right of boxes) expect(right).toBeLessThanOrEqual(320);
  });
});
