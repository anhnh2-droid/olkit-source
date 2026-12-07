import { test, expect, type Page } from '@playwright/test';

/**
 * `ol-data-table` trên Chromium thật — phần jsdom không đo được:
 *
 *   · trang không tràn ngang ở 320 → 1920px, sáng và tối (bảng rộng thì KHUNG
 *     bảng cuộn ngang, không phải trang)
 *   · tự ẩn cột theo bề rộng khối (ResizeObserver thật): khối hẹp ít `th` hơn
 *   · `thead` dính đầu khung khi cuộn thân bảng có `height`
 *   · không lỗi console
 *
 * `SHOT_DIR` có giá trị thì chụp ví dụ đầu tiên vào
 * `${SHOT_DIR}/dt2a-<rộng>-<light|dark>.png` (không ghi ảnh vào repo).
 */

const WIDTHS = [320, 375, 768, 1024, 1440, 1920] as const;
const THEMES = ['light', 'dark'] as const;

async function expectNoHorizontalOverflow(page: Page): Promise<void> {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow, 'trang không tràn ngang').toBeLessThanOrEqual(0);
}

const headerCount = (page: Page, testId: string) =>
  page.locator(`[data-testid="${testId}"] thead th`).count();

for (const width of WIDTHS) {
  for (const theme of THEMES) {
    test.describe(`Bảng dữ liệu — ${width}px ${theme}`, () => {
      let consoleErrors: string[];

      test.beforeEach(async ({ page }) => {
        consoleErrors = [];
        page.on('console', (msg) => {
          if (msg.type() === 'error') consoleErrors.push(msg.text());
        });
        page.on('pageerror', (err) => consoleErrors.push(err.message));

        await page.setViewportSize({ width, height: 900 });
        await page.addInitScript((dark) => {
          localStorage.setItem('olkit-dark', String(dark));
        }, theme === 'dark');
        await page.goto('/data-table', { waitUntil: 'networkidle' });
        await page.evaluate((dark) => {
          document.documentElement.classList.toggle('dark', dark);
        }, theme === 'dark');
        await expect(page.locator('[data-testid="dt-server"] tbody ol-table-row')).toHaveCount(20);
      });

      test.afterEach(() => {
        expect(consoleErrors, 'không lỗi console').toEqual([]);
      });

      test('không tràn ngang, tự ẩn cột theo khối, thead dính khi cuộn khung height', async ({
        page,
      }) => {
        await expectNoHorizontalOverflow(page);

        // Mọi khung bảng nằm trong bề rộng trang.
        for (const id of ['dt-server', 'dt-states', 'dt-height', 'dt-autohide']) {
          const box = await page.locator(`[data-testid="${id}"]`).boundingBox();
          expect(box, `${id}: đo được khung`).not.toBeNull();
          expect(box!.x, `${id}: mép trái`).toBeGreaterThanOrEqual(-0.5);
          expect(box!.x + box!.width, `${id}: mép phải`).toBeLessThanOrEqual(width + 0.5);
        }

        // Tự ẩn: 9 cột khai báo, 1 defaultHidden → tối đa 8 cột + STT = 9 th.
        const serverHeads = await headerCount(page, 'dt-server');
        if (width <= 768) {
          expect(serverHeads, 'khối hẹp phải tự ẩn bớt cột').toBeLessThan(9);
        }
        if (width >= 1920) {
          expect(serverHeads, 'khối rộng hiện đủ cột').toBe(9);
        }

        // Khung `height`: cuộn thân bảng, tiêu đề vẫn ở đầu khung.
        const scroller = page.locator('[data-testid="dt-height"] [data-ol-data-table-scroller]');
        await scroller.scrollIntoViewIfNeeded();
        await scroller.evaluate((el) => (el.scrollTop = 240));
        await page.waitForTimeout(50);
        const scrollTop = await scroller.evaluate((el) => el.scrollTop);
        expect(scrollTop, 'thân bảng cuộn được').toBeGreaterThan(0);
        const scrollerBox = (await scroller.boundingBox())!;
        const thBox = (await page
          .locator('[data-testid="dt-height"] thead th')
          .first()
          .boundingBox())!;
        expect(Math.abs(thBox.y - scrollerBox.y), 'thead dính đầu khung').toBeLessThanOrEqual(1.5);
        // Chân phân trang dính đáy, ngoài vùng cuộn.
        const footer = (await page
          .locator('[data-testid="dt-height"] [data-ol-data-table-footer]')
          .boundingBox())!;
        expect(footer.y, 'chân ở dưới vùng cuộn').toBeGreaterThanOrEqual(
          scrollerBox.y + scrollerBox.height - 1,
        );

        await expectNoHorizontalOverflow(page);

        const shotDir = process.env['SHOT_DIR'];
        if (shotDir) {
          const server = page.locator('[data-testid="dt-server"]');
          await server.scrollIntoViewIfNeeded();
          await page.evaluate(() => {
            const el = document.querySelector('[data-testid="dt-server"]')!;
            window.scrollBy(0, el.getBoundingClientRect().top - 120);
          });
          await page.screenshot({ path: `${shotDir}/dt2a-${width}-${theme}.png` });
        }
      });
    });
  }
}

test.describe('Bảng dữ liệu — hành vi trên trình duyệt thật', () => {
  test('khối 360px ẩn cột theo hidePriority, toàn khung hiện lại', async ({ page }) => {
    // 1920: khối ví dụ rộng ~1486px, đủ cho 9 cột (tổng tối thiểu 1242px).
    await page.setViewportSize({ width: 1920, height: 900 });
    await page.goto('/data-table', { waitUntil: 'networkidle' });
    const group = page.getByRole('radiogroup', { name: 'Bề rộng khối' });

    await group.getByRole('radio', { name: '100%' }).click();
    await expect.poll(() => headerCount(page, 'dt-autohide')).toBe(9);

    // 960px (nội dung 958): bỏ Email (4) → 1012 > 958, bỏ Ngày sinh (3) → 892, vừa.
    await group.getByRole('radio', { name: '960px' }).click();
    await expect.poll(() => headerCount(page, 'dt-autohide')).toBe(7);
    const head = page.locator('[data-testid="dt-autohide"] thead');
    await expect(head).not.toContainText('Email');
    await expect(head).not.toContainText('Ngày sinh');
    await expect(head).toContainText('Điện thoại');
    await expect(page.getByTestId('dt-autohide-count')).toContainText('Ngày sinh, Email'); // theo thứ tự khai báo cột

    await group.getByRole('radio', { name: '360px' }).click();
    // Còn STT + Họ tên + Mã HS + Lớp + Trạng thái: hết cột ẩn được → khung cuộn ngang.
    await expect.poll(() => headerCount(page, 'dt-autohide')).toBe(5);
    const scroll = await page
      .locator('[data-testid="dt-autohide"] [data-ol-data-table-scroller]')
      .evaluate((el) => ({
        sw: el.scrollWidth,
        cw: el.clientWidth,
        ox: getComputedStyle(el).overflowX,
      }));
    expect(scroll.ox).toBe('auto');
    expect(scroll.sw).toBeGreaterThan(scroll.cw);
    await expectNoHorizontalOverflow(page);

    await group.getByRole('radio', { name: '100%' }).click();
    await expect.poll(() => headerCount(page, 'dt-autohide')).toBe(9);
  });

  test('sắp xếp bằng tiêu đề, Enter trên dòng đánh dấu dòng đang xem', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/data-table', { waitUntil: 'networkidle' });
    const table = page.locator('[data-testid="dt-server"]');
    // Tên nút lấy từ nội dung tiêu đề (không aria-label đè lên tên cột).
    const sortBtn = table.getByRole('button', { name: 'Điểm TB', exact: true });
    // `has` phải là locator TƯƠNG ĐỐI (tính từ page), không phải con của `table`.
    const th = table
      .locator('thead th')
      .filter({ has: page.getByRole('button', { name: 'Điểm TB', exact: true }) });
    const notLoading = () =>
      expect(table.locator('table')).not.toHaveAttribute('aria-busy', 'true');

    await expect(th).toHaveAttribute('aria-sort', 'none');
    await expect(sortBtn).toHaveAttribute('aria-describedby', /.+/);
    await sortBtn.click();
    await expect(th).toHaveAttribute('aria-sort', 'ascending');
    await sortBtn.click();
    await expect(th).toHaveAttribute('aria-sort', 'descending');
    // Demo giả trễ 700ms sau mỗi lần sắp: chờ hết trạng thái tải rồi mới focus
    // dòng, không thì dòng vừa focus bị thay bằng dòng xương và Enter rơi vào
    // khoảng trống (lần chạy đầu timeout).
    await notLoading();
    await expect(table.locator('tbody ol-table-row')).toHaveCount(20);
    await expect(table.locator('ol-skeleton')).toHaveCount(0);

    const row = table.locator('tbody ol-table-row').nth(1);
    await row.focus();
    await expect(row).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(row).toHaveAttribute('aria-current', 'true');
    await expect(row).not.toHaveAttribute('aria-selected', /.*/);
  });

  test('tiêu đề dính dưới thanh đầu trang của docs (--ol-data-table-sticky-top)', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/data-table', { waitUntil: 'networkidle' });
    const top = await page
      .locator('[data-testid="dt-server"] thead th')
      .first()
      .evaluate((el) => getComputedStyle(el).top);
    expect(top).toBe('65px');
  });
});
