import { test, expect, Page } from '@playwright/test';

/**
 * Tìm kiếm trong menu — `ol-dropdown-search` + `ol-dropdown-state`, ví dụ 8b
 * và 7 trên /dropdown. Thao tác thật: mở, gõ, phím, trạng thái.
 */
const demo = (page: Page) => page.locator('[data-testid="dropdown-search-demo"]');
const menu = (page: Page) => page.locator('[role="menu"]:visible');

test.beforeEach(async ({ page }) => {
  await page.goto('/dropdown');
  const u = new URL(page.url());
  console.log('ĐO', u.port, u.pathname);
  await demo(page).scrollIntoViewIfNeeded();
});

test('lọc tại chỗ: mở → con trỏ vào ô tìm; gõ không dấu vẫn ra; không khớp → Không có kết quả', async ({
  page,
}) => {
  await demo(page).getByRole('button', { name: /Môn:/ }).click();
  await expect(page.getByRole('textbox', { name: 'Tìm môn học' })).toBeFocused();
  await expect(menu(page).getByRole('menuitem')).toHaveCount(12); // đối chứng

  await page.keyboard.type('van');
  await expect(menu(page).getByRole('menuitem')).toHaveText(['Ngữ văn']);

  await page.keyboard.type('xyz');
  await expect(menu(page).getByRole('menuitem')).toHaveCount(0);
  await expect(menu(page).getByRole('status')).toContainText('Không tìm thấy “vanxyz”');

  // Esc đóng; mở lại thì từ khoá đã xoá, đủ danh sách.
  await page.keyboard.press('Escape');
  await expect(menu(page)).toHaveCount(0);
  await demo(page).getByRole('button', { name: /Môn:/ }).click();
  await expect(menu(page).getByRole('menuitem')).toHaveCount(12);
});

test('↓ xuống mục đầu, Enter chọn mục đầu', async ({ page }) => {
  await demo(page).getByRole('button', { name: /Môn:/ }).click();
  await expect(page.getByRole('textbox', { name: 'Tìm môn học' })).toBeFocused();
  // Chờ con trỏ vào ô tìm rồi mới gõ — mở menu xong ~25ms nó mới tới.
  await page.keyboard.type('li');
  await page.keyboard.press('ArrowDown');
  await expect(menu(page).getByRole('menuitem').first()).toBeFocused();

  await page.getByRole('textbox', { name: 'Tìm môn học' }).focus();
  await page.keyboard.press('Enter');
  await expect(demo(page).getByRole('button', { name: /Môn: Lịch sử/ })).toBeVisible();
});

test('tìm trên máy chủ: Đang tải (3 thanh) rồi ra kết quả; gõ nhanh không bị câu trả lời cũ đè', async ({
  page,
}) => {
  await demo(page)
    .getByRole('button', { name: /Chọn giáo viên/ })
    .click();
  await page.keyboard.type('dang', { delay: 40 });
  await expect(menu(page).locator('[role="status"] .animate-pulse')).toHaveCount(3);
  await expect(menu(page).getByRole('menuitem')).toHaveText(['Đặng Thị Mai'], { timeout: 3000 });

  // "ng" trả lời CHẬM hơn "ngu": câu cũ về sau không được đè kết quả mới.
  await page.getByRole('textbox', { name: 'Tìm giáo viên' }).fill('ng');
  await page.getByRole('textbox', { name: 'Tìm giáo viên' }).fill('ngu');
  await page.waitForTimeout(1200);
  await expect(menu(page).getByRole('menuitem')).toHaveText(['Nguyễn Văn Hùng']);
});

test('chọn nhiều (ví dụ 7): bấm mục không đóng menu; nút chân menu giãn hết bề ngang', async ({
  page,
}) => {
  const trigger = page.getByRole('button', { name: 'Chọn thành viên' });
  await trigger.scrollIntoViewIfNeeded();
  await trigger.click();
  const item = menu(page).getByRole('menuitemcheckbox', { name: /Phạm Thu Hà/ });
  await expect(item).toHaveAttribute('aria-checked', 'false');
  await item.click();
  await expect(item).toHaveAttribute('aria-checked', 'true');
  await expect(menu(page)).toHaveCount(1);

  const widths = await menu(page).evaluate((m) => {
    const btn = m.querySelector('ol-button button')!.getBoundingClientRect();
    const box = m.querySelector('ol-button')!.parentElement!.getBoundingClientRect();
    return { btn: Math.round(btn.width), box: Math.round(box.width) };
  });
  expect(widths.btn).toBe(widths.box);
});
