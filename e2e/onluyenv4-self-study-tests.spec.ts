import { test, expect, type Page } from '@playwright/test';

/**
 * Tự học › Kiểm tra — `/onluyenv4/self-study/tests`. Tài liệu:
 * `src/app/modules/onluyenv4/docs/pages/self-study-tests.md`.
 *
 * Route con của `self-study` nằm NGOÀI vòng quét của `all-pages-health` (bộ đó chỉ
 * đọc route cấp một), nên file này gác thay: luồng bấm thật + tràn ngang ở 7
 * bề ngang cho cả hai màn.
 *
 * Mock trễ 600ms/lượt → chờ bằng nội dung (`toHaveCount`, `toBeVisible`) chứ
 * không chờ mạng.
 */

const LIST = '/onluyenv4/self-study/tests';
const PLAYER = '/onluyenv4/self-study/tests/TOANTHPT-2/attempt';
const WIDTHS = [320, 375, 768, 1024, 1280, 1440, 1920];

/**
 * Tràn ngang theo tiêu chí BẤM ĐƯỢC: phần tử tương tác có tâm nằm ngoài khung
 * nhìn mà không nằm trong một vùng cuộn ngang chủ ý (dải chip, dải số câu,
 * bảng). In cổng và đường dẫn để biết đang đo đúng trang.
 */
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

test.describe('Tự học › Kiểm tra — danh sách đề', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(LIST);
    await expect(page.locator('app-test-card')).toHaveCount(20);
  });

  test('đối chứng dương: hero, 12 môn, thẻ đề đang làm, dòng 1–20 trong 412', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Đề thi sát cấu trúc' })).toBeVisible();
    await expect(page.locator('app-resume-test-card')).toContainText('13/24 câu');
    await expect(page.getByText('1–20 trong 412')).toBeVisible();
    // Icon môn đăng ký riêng: phải vẽ ra SVG, không phải thẻ rỗng.
    const icons = page.locator('app-subject-list ol-sidebar-item ol-icon svg');
    await expect(icons).toHaveCount(12);
  });

  test('lọc tỉnh ghi lên đường dẫn, nhãn nút giữ nguyên, chip đã chọn được đánh dấu', async ({
    page,
  }) => {
    // Nhãn lọc TĨNH (QLSP 2026-11-11): nút luôn ghi "Tỉnh thành", không đổi
    // thành "Tỉnh: <tên>" — trạng thái đã chọn nằm ở chip trong menu.
    const provinceBtn = page
      .locator('app-test-filters')
      .getByRole('button', { name: 'Tỉnh thành' });
    const haNoiChip = page.locator('ol-checkbox-radio-form', { hasText: /^\s*Hà Nội\s*$/ });
    await provinceBtn.click();
    await haNoiChip.click();
    await expect(page).toHaveURL(/province=1/);
    await expect(page.locator('app-test-card').first()).toContainText('Hà Nội');
    await page.keyboard.press('Escape');
    await expect(provinceBtn).toHaveAccessibleName('Tỉnh thành');
    await provinceBtn.click();
    await expect(haNoiChip.locator('input')).toBeChecked();
  });

  test('tìm không dấu vẫn ra đề có dấu', async ({ page }) => {
    await page.getByRole('searchbox', { name: 'Tìm kiếm bài kiểm tra' }).fill('chu van an');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/q=chu/);
    await expect(page.locator('app-test-card').first()).toContainText('Chu Văn An');
  });

  test('đổi sang bảng rồi tải lại vẫn là bảng', async ({ page }) => {
    await page.getByRole('radio', { name: 'Bảng' }).click();
    await expect(page.locator('app-test-table ol-table-row')).toHaveCount(20);
    await page.reload();
    await expect(page.locator('app-test-table ol-table-row')).toHaveCount(20);
  });

  test('chọn môn khác đổi danh sách và đường dẫn', async ({ page }) => {
    // Cột danh sách môn chỉ hiện khi khối nội dung ≥ 900px (`@[900px]:block`
    // trong tests.html). Project `Desktop Chrome` chạy ở 1280×720, nơi
    // `src/styles.css` (từ 2026-12-01) thu font gốc về 85%: khối `max-w-5xl`
    // còn ~870px nên màn hiện ô chọn, cột bị ẩn. Ca này kiểm cột, nên đặt bề
    // ngang rõ ràng.
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.locator('app-subject-list ol-sidebar-item', { hasText: 'Ngữ văn' }).click();
    await expect(page).toHaveURL(/tests\/VANTHPT/);
    await expect(page.getByText('1–20 trong 318')).toBeVisible();
  });

  test('Làm ngay → modal hướng dẫn → Bắt đầu → màn làm bài', async ({ page }) => {
    await page
      .locator('app-test-card')
      .getByRole('button', { name: /Làm ngay/ })
      .first()
      .click();
    await expect(page.getByText('Hướng dẫn làm bài kiểm tra')).toBeVisible();
    await expect(
      page.getByText(/Bạn có thể nộp bài bất cứ lúc nào trước khi hết giờ/),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Bắt đầu' }).click();
    await expect(page).toHaveURL(/\/attempt$/);
    await expect(page.getByRole('timer')).toContainText(/\d{2}:\d{2}:\d{2}/);
  });
});

/**
 * Player xếp MỌI câu dọc trên một trang (không còn nút Câu tiếp/Câu trước,
 * không còn bảng thống kê `dl`); nhảy câu bằng ô số ở footer
 * `app-question-navigator`, nhãn ô dạng "Câu N, đã làm, đánh dấu, đang xem".
 */
const questionView = (page: Page, n: number) => page.locator('app-question-view').nth(n - 1);
const navCell = (page: Page, n: number) =>
  page.locator('app-question-navigator').getByRole('button', { name: new RegExp(`^Câu ${n},`) });

test.describe('Tự học › Kiểm tra — làm bài', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(PLAYER);
    await expect(page.locator('app-question-view')).toHaveCount(10);
    await expect(questionView(page, 1)).toContainText('Câu 1');
  });

  test('chọn đáp án, đánh dấu — ô số câu ở footer đổi theo, bấm ô 2 cuộn tới câu 2', async ({
    page,
  }) => {
    await expect(navCell(page, 1)).toHaveAccessibleName(/chưa làm/);
    await questionView(page, 1).locator('ol-checkbox-radio-form').nth(1).click();
    await questionView(page, 1)
      .getByRole('button', { name: /^Đánh dấu$/ })
      .click();
    await expect(navCell(page, 1)).toHaveAccessibleName(/^Câu 1, đã làm, đánh dấu/);
    await expect(navCell(page, 2)).toHaveAccessibleName(/^Câu 2, chưa làm/);
    await navCell(page, 2).click();
    await expect(questionView(page, 2)).toBeInViewport();
  });

  test('vừa bắt đầu thì nút Nộp bật — bấm mở pop-up xác nhận ngay, không toast nộp sớm (quy định mới 2026-11-25)', async ({
    page,
  }) => {
    const submitBtn = page.locator('app-player-header').getByRole('button', { name: /Nộp bài/ });
    await expect(submitBtn).toBeEnabled();
    await submitBtn.click();
    await expect(page.getByText('Bạn muốn nộp bài ngay?')).toBeVisible();
    await expect(page.getByText('Số câu đã làm')).toBeVisible();
    await expect(page.getByText(/Bạn có thể nộp bài sau/)).toHaveCount(0);
  });

  test('sang câu khác rồi quay lại vẫn thấy đáp án đã chọn', async ({ page }) => {
    await questionView(page, 1).locator('ol-checkbox-radio-form').nth(2).click();
    await navCell(page, 5).click();
    await expect(questionView(page, 5)).toBeInViewport();
    await navCell(page, 1).click();
    await expect(questionView(page, 1)).toBeInViewport();
    await expect(
      questionView(page, 1).locator('ol-checkbox-radio-form input').nth(2),
    ).toBeChecked();
    // Đáp án chỉ ở câu 1, không lan sang câu khác.
    await expect(questionView(page, 5).locator('ol-checkbox-radio-form input:checked')).toHaveCount(
      0,
    );
  });

  test('rời trang khi chưa nộp thì hỏi lại', async ({ page }) => {
    // Khung thi không có menu trái — rời trang bằng nút "Thoát bài làm" góc trái
    // header, `leavePlayerGuard` mở pop-up "Rời khỏi bài làm?" (Stitch SC02, Q9).
    await page.locator('app-player-header').getByRole('button', { name: 'Thoát bài làm' }).click();
    await expect(page.getByText('Rời khỏi bài làm?')).toBeVisible();
    await page.getByRole('button', { name: 'Ở lại làm bài' }).click();
    await expect(page).toHaveURL(/\/attempt$/);
    await expect(page.getByText('Rời khỏi bài làm?')).toBeHidden();
  });
});

test.describe('Tự học › Kiểm tra — responsive', () => {
  for (const [name, url, ready] of [
    ['danh sách', LIST, 'app-test-card'],
    ['làm bài', PLAYER, 'app-question-view'],
  ] as const) {
    for (const width of WIDTHS) {
      test(`${name} ${width}px: không tràn ngang, không nút nào ra ngoài khung`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(url);
        await expect(page.locator(ready).first()).toBeVisible();
        const r = await measure(page);
        expect(r.where).toContain(url);
        expect(r.overflow, `tràn ngang ở ${r.where}`).toBe(0);
        expect(r.outside, `nút ra ngoài khung ở ${r.where}`).toEqual([]);
      });
    }
  }
});
