import { test, expect, type Page } from '@playwright/test';

/**
 * Kiểm tra, đánh giá (Bài tập - Nhiệm vụ) — `/onluyenv4/assessments`. Tài liệu:
 * `src/app/modules/onluyenv4/docs/pages/assessments.md`.
 *
 * `all-pages-health` đã mở route này (route cấp một); file này gác luồng bấm
 * thật: 4 cột đầu, "Còn N lớp", bộ lọc, trạng thái rỗng, icon tự đăng ký vẽ
 * được, và tràn ngang ở 7 bề ngang.
 */

const URL = '/onluyenv4/assessments';
const WIDTHS = [320, 375, 768, 1024, 1280, 1440, 1920];

/** Lần nạp đầu trên dev server chậm (xem `onluyenv4-homeroom.spec.ts`). */
test.describe.configure({ timeout: 120_000 });
const FIRST_LOAD = { timeout: 60_000 };

const columns = (page: Page) => page.locator('app-class-column section');

/**
 * Chờ trang đo xong bề ngang khối: lượt vẽ đầu dùng số cột mặc định, rồi
 * `ResizeObserver` đặt `style.width` cho cột và chia lại số cột.
 */
async function waitForLayout(page: Page) {
  await expect(page.locator('app-class-column').first()).toHaveAttribute(
    'style',
    /width/,
    FIRST_LOAD,
  );
}

/** Tràn ngang theo tiêu chí BẤM ĐƯỢC — cùng cách đo với `onluyenv4-homeroom`. */
async function measure(page: Page) {
  return page.evaluate(() => {
    const inScroller = (el: Element) => {
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        const o = getComputedStyle(p).overflowX;
        if (o === 'auto' || o === 'scroll') return true;
      }
      return false;
    };
    const outside = [...document.querySelectorAll('main button, main a, main input')]
      .filter((e) => (e as HTMLElement).checkVisibility?.() && !inScroller(e))
      .filter((e) => {
        const b = e.getBoundingClientRect();
        const cx = b.left + b.width / 2;
        return b.width > 0 && (cx < 0 || cx > window.innerWidth);
      })
      .map((e) => (e.textContent ?? '').trim().slice(0, 30));
    return {
      where: `${location.port}${location.pathname}`,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      outside,
    };
  });
}

test.describe('Kiểm tra, đánh giá — bảng kanban', () => {
  test('đối chứng dương: 1920px khung nhìn vừa đúng 5 cột, header "Bài tập - Nhiệm vụ", nút "Còn 4 lớp"', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1920, height: 1067 });
    await page.goto(URL);
    await waitForLayout(page);
    await expect(columns(page)).toHaveCount(9);
    const scroller = page.locator('app-assessments ol-scroll-area > div').first();
    const clientWidth = await scroller.evaluate((e) => e.clientWidth);
    const colWidth = await page
      .locator('app-class-column')
      .first()
      .evaluate((e) => e.getBoundingClientRect().width);
    // 5 cột + 4 khe 20px vừa khít khung nhìn, cột thứ 6 nằm ngoài.
    expect(colWidth * 5 + 20 * 4).toBeLessThanOrEqual(clientWidth);
    expect(colWidth * 6 + 20 * 5).toBeGreaterThan(clientWidth);
    await expect(columns(page).first()).toHaveAttribute('aria-label', 'Lớp 12-T · Tiếng Trung');
    await expect(page.getByText('Bài tập - Nhiệm vụ').first()).toBeVisible();
    await expect(page.getByRole('button', { name: /Còn 4 lớp/ })).toBeVisible();
  });

  test('icon tự đăng ký (Zalo, đồng hồ) vẽ ra SVG, không rỗng', async ({ page }) => {
    await page.goto(URL);
    const zalo = page.getByRole('button', { name: 'Chia sẻ qua Zalo' }).first();
    await expect(zalo.locator('svg')).toHaveCount(1, FIRST_LOAD);
    const box = await zalo.locator('svg').boundingBox();
    expect(box?.width).toBeGreaterThan(0);
  });

  test('dải kanban có sẵn mọi lớp, cuộn ngang từ đầu; "Còn N lớp" trượt đúng một trang cột', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 1067 });
    await page.goto(URL);
    await waitForLayout(page);
    await expect(columns(page)).toHaveCount(9);
    const scroller = page.locator('app-assessments ol-scroll-area > div').first();
    const box = await scroller.evaluate((e) => ({ sw: e.scrollWidth, cw: e.clientWidth }));
    expect(box.sw, 'dải cột phải cuộn ngang được ngay từ đầu').toBeGreaterThan(box.cw);

    const more = page.getByRole('button', { name: /Còn \d+ lớp/ });
    const before = Number((await more.innerText()).match(/\d+/)![0]);
    // Nút QR nổi của app docs đè góc dưới phải → bấm bằng sự kiện, không bằng toạ độ.
    await more.dispatchEvent('click');
    await expect
      .poll(async () => Number((await more.innerText()).match(/\d+/)?.[0] ?? 0))
      .toBeLessThan(before);
    expect(await scroller.evaluate((e) => e.scrollLeft)).toBeGreaterThan(0);

    // Thanh cuộn ngang tự vẽ luôn hiện; nút "N lớp trước" lùi về đầu dải.
    await expect(page.locator('app-board-scrollbar [aria-hidden] > div')).toBeVisible();
    await page.getByRole('button', { name: /\d+ lớp trước/ }).dispatchEvent('click');
    await expect.poll(() => scroller.evaluate((e) => e.scrollLeft)).toBe(0);
    await expect(page.getByRole('button', { name: /lớp trước/ })).toHaveCount(0);
  });

  test('lọc Khối 12 chỉ còn lớp khối 12', async ({ page }) => {
    await page.goto(URL);
    await waitForLayout(page);
    await page.getByRole('button', { name: /^Khối:/ }).click();
    await page.getByText('Khối 12', { exact: true }).click();
    // Chờ bảng lọc xong (assertion tự thử lại), rồi mới kiểm còn cột nào.
    await expect(page.locator('app-class-column section:not([aria-label^="Lớp 12-"])')).toHaveCount(
      0,
    );
    await expect(columns(page)).not.toHaveCount(0);
  });

  test('đồng hồ → popup Gia hạn; Zalo → popup Giao bài thành công có link bài', async ({
    page,
  }) => {
    await page.goto(URL);
    await waitForLayout(page);
    await page.getByRole('button', { name: 'Gia hạn' }).first().click();
    await expect(page.getByRole('dialog')).toContainText('12-T - TIẾNG TRUNG');
    await expect(page.getByRole('button', { name: 'Giao bài' })).toBeDisabled();
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Chia sẻ qua Zalo' }).first().click();
    await expect(page.getByRole('dialog')).toContainText('Giao bài thành công');
    await expect(page.getByRole('dialog')).toContainText('https://app.onluyen.vn/school/test/zh-1');
  });

  test('dạng bảng: menu Tác vụ → Báo cáo mở màn Quản lý bài', async ({ page }) => {
    await page.goto(URL);
    await waitForLayout(page);
    await page.getByRole('button', { name: 'Xem dạng bảng' }).click();
    await expect(page.locator('app-assessment-table')).toBeVisible();
    await page.getByRole('button', { name: 'Tác vụ' }).first().click();
    await page.locator('ol-dropdown-item:visible').filter({ hasText: 'Báo cáo' }).first().click();
    await expect(page).toHaveURL(/\/onluyenv4\/assessments\/zh-1$/);
    await expect(page.locator('app-assessment-detail h1')).toHaveText('Tạo từ ngân hàng câu hỏi');
    await expect(page.locator('app-student-results tbody tr')).toHaveCount(5);
  });

  test('màn Quản lý bài: id lạ → trạng thái rỗng', async ({ page }) => {
    await page.goto(URL + '/khong-co');
    await expect(page.getByText('Không tìm thấy bài tập')).toBeVisible(FIRST_LOAD);
  });

  test('tìm không ra bài nào: hiện trạng thái rỗng', async ({ page }) => {
    await page.goto(URL);
    await page.getByRole('searchbox', { name: 'Tìm bài tập' }).fill('không có bài này', FIRST_LOAD);
    await expect(columns(page)).toHaveCount(0);
    await expect(page.getByText('Không tìm thấy bài tập')).toBeVisible();
  });

  for (const width of WIDTHS) {
    test(`Quản lý bài không tràn ngang ở ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(URL + '/cp-1');
      await expect(page.locator('app-student-results')).toBeVisible(FIRST_LOAD);
      const m = await measure(page);
      expect(m.overflow, `tràn ngang ${m.overflow}px tại ${m.where}`).toBe(0);
      expect(m.outside, `nút ra ngoài khung tại ${m.where}`).toEqual([]);
    });

    test(`không tràn ngang ở ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(URL);
      await expect(columns(page).first()).toBeVisible(FIRST_LOAD);
      const m = await measure(page);
      expect(m.where).toContain('/onluyenv4/assessments');
      expect(m.overflow, `tràn ngang ${m.overflow}px tại ${m.where}`).toBe(0);
      expect(m.outside, `nút ra ngoài khung tại ${m.where}`).toEqual([]);
    });
  }
});
