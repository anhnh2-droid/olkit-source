import { test, expect, Page } from '@playwright/test';

/**
 * Tìm kiếm trong `ol-select` — ví dụ 5b trên /select, thao tác thật.
 *
 * Lỗi bắt được lượt này: bấm mở thì ô tìm hiện ra nhưng focus ở lại `div`
 * combobox — gõ "van" mà danh sách vẫn đủ 12 mục.
 */
const demo = (page: Page) => page.locator('[data-testid="select-search-demo"]');
const panel = (page: Page) => page.locator('[role=listbox]:visible');
const combo = (page: Page, name: string) => demo(page).getByRole('combobox', { name });
/** Chờ focus vào ô tìm rồi mới gõ — nó tới sau một nhịp vẽ kể từ lúc mở. */
const searchBox = (page: Page) => page.getByRole('textbox', { name: 'Tìm kiếm...' });

test.beforeEach(async ({ page }) => {
  await page.goto('/select');
  const u = new URL(page.url());
  console.log('ĐO', u.port, u.pathname);
  await demo(page).scrollIntoViewIfNeeded();
});

test('bấm mở → gõ ngay vào ô tìm; không dấu vẫn ra; ↓ Enter chọn; không khớp → Không tìm thấy', async ({
  page,
}) => {
  await combo(page, 'Lọc tại chỗ').click();
  await expect(panel(page).getByRole('option')).toHaveCount(12); // đối chứng
  await expect(searchBox(page)).toBeFocused();

  await page.keyboard.type('van');
  await expect(panel(page).getByRole('option')).toHaveText(['Ngữ văn']);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(combo(page, 'Lọc tại chỗ')).toContainText('Ngữ văn');

  await combo(page, 'Lọc tại chỗ').click();
  await expect(searchBox(page)).toBeFocused();
  await page.keyboard.type('xyz');
  await expect(panel(page)).toContainText('Không tìm thấy “xyz”');
});

test('ô tìm trong danh sách (searchPosition="panel") cũng nhận chữ ngay', async ({ page }) => {
  await combo(page, 'Ô tìm trong danh sách').click();
  await expect(searchBox(page)).toBeFocused();
  await page.keyboard.type('hoa');
  await expect(panel(page).getByRole('option')).toHaveText(['Hoá học']);
});

test('máy chủ: Đang tải là khung xương, không báo "không tìm thấy" khi chưa có câu trả lời', async ({
  page,
}) => {
  await combo(page, 'Tìm trên máy chủ').click();
  await expect(panel(page).getByRole('option')).toHaveCount(5, { timeout: 3000 });
  await page.keyboard.type('dang');
  await expect(panel(page).locator('ol-dropdown-state .animate-pulse')).toHaveCount(3);
  await expect(panel(page)).not.toContainText('Không tìm thấy');
  await expect(panel(page).getByRole('option')).toHaveText(['Đặng Thị Mai'], { timeout: 3000 });
});

test('chưa có dữ liệu → emptyText thay câu "Chưa có mục nào"', async ({ page }) => {
  await combo(page, 'Chưa có dữ liệu').click();
  await expect(panel(page)).toContainText('Chưa có lớp nào');
  await expect(panel(page)).toContainText('Danh sách sẽ hiện khi có dữ liệu.');
});
