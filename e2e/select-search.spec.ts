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

/**
 * Nhãn nổi + ô tìm trong danh sách: 3 kiểu × chọn một/chọn nhiều. Mở → nhãn
 * nổi, con trỏ vào ô tìm; gõ không dấu lọc được; nhãn không đè chip/giá trị.
 * Bấm vào VÙNG TRỐNG bên phải: giữa ô chọn nhiều có thể trúng nút ✕ của chip.
 */
test('nhãn nổi + ô tìm trong danh sách: mở là nổi và gõ được ngay, cả 6 ô', async ({ page }) => {
  const floatDemo = page.locator('[data-testid="select-floating-search-demo"]');
  await floatDemo.scrollIntoViewIfNeeded();
  const hosts = floatDemo.locator('ol-select');
  await expect(hosts).toHaveCount(6); // đối chứng

  for (let i = 0; i < 6; i++) {
    const host = hosts.nth(i);
    const box = (await host.getByRole('combobox').boundingBox())!;
    await page.mouse.click(box.x + box.width - 40, box.y + box.height / 2);
    await expect(host.locator('[data-floated]'), `ô ${i}: nhãn nổi khi mở`).toHaveCount(1);
    await expect(page.getByRole('textbox', { name: 'Tìm môn học' })).toBeFocused();
    await page.keyboard.type('van');
    await expect(panel(page).getByRole('option'), `ô ${i}`).toHaveText(['Ngữ văn']);

    // Khe hở nhỏ nhất (px) giữa đáy chữ nhãn và chip/giá trị nằm dưới nó.
    // Phải ≥ 1: bản lỗi cho chip CHẠM SÁT chữ nhãn (0px) ở cỡ base — tiêu chí
    // "không lấn quá 2px" để lọt, đã thử tiêm và test vẫn xanh.
    // Đo lặp: nhãn trượt lên mất 150ms, đo ngay lúc mở là bắt nhầm lúc đang trượt.
    const minGap = () =>
      host.evaluate((el) => {
        const label = el.querySelector('ol-field-frame > div > label')!;
        const range = document.createRange();
        range.selectNodeContents(label);
        const lr = range.getBoundingClientRect();
        const gaps = [
          ...el.querySelectorAll('.ol-field-box [class*="bg-brand"], .ol-field-box .truncate'),
        ]
          .map((x) => x.getBoundingClientRect())
          .filter((r) => r.left < lr.right && r.right > lr.left)
          .map((r) => r.top - lr.bottom);
        return gaps.length ? Math.min(...gaps) : 99;
      });
    await expect.poll(minGap, { message: `ô ${i}: nhãn sát/đè giá trị` }).toBeGreaterThanOrEqual(1);
    await page.keyboard.press('Escape');
    await expect(panel(page)).toHaveCount(0);
  }
});
