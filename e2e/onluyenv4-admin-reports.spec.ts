import { test, expect, type Page } from '@playwright/test';

/**
 * Mục lục Báo cáo thống kê (Ban giám hiệu) — `/onluyenv4/admin-reports`.
 * Tài liệu: `src/app/modules/onluyenv4/docs/pages/admin-reports.md`.
 *
 * `all-pages-health` đã mở được trang mục lục (route cấp một). File này gác
 * phần bộ đó KHÔNG thấy: đủ ba nhóm và 12 thẻ, MỖI thẻ mở đúng màn chờ mang
 * tên của nó (12 route con nằm ngoài vòng quét của bộ rà), và lưới 1 → 2 → 4
 * cột đo theo BỀ NGANG KHỐI chứ không theo cửa sổ.
 */

const URL = '/onluyenv4/admin-reports';
const WIDTHS = [320, 375, 768, 1024, 1280, 1440, 1920];

/** Xem chú thích cùng tên ở `onluyenv4-homeroom.spec.ts`. */
test.describe.configure({ timeout: 120_000 });
const FIRST_LOAD = { timeout: 60_000 };

const cards = (page: Page) => page.locator('app-report-card');
const sections = (page: Page) => page.locator('app-admin-reports section');

/**
 * 12 thẻ: chữ trên thẻ → đoạn URL → tên màn chờ.
 *
 * Chép tay ở đây là CỐ Ý, dù dữ liệu đã có trong `admin-reports.json`: bộ e2e
 * đọc lại chính file nguồn thì nó chỉ còn kiểm màn khớp với chính nó, kể cả
 * khi cả hai cùng sai. Bảng này là bản ghi độc lập của thiết kế
 * (ảnh người dùng gửi 2026-12-17).
 */
const CARDS: ReadonlyArray<{ label: string; slug: string; pageTitle: string }> = [
  { label: 'Khảo sát chất lượng', slug: 'quality-survey', pageTitle: 'Khảo sát chất lượng' },
  {
    label: 'Bài tập về nhà, kiểm tra',
    slug: 'assignments',
    pageTitle: 'Bài tập về nhà, kiểm tra',
  },
  { label: 'Nhiệm vụ tự học', slug: 'self-study', pageTitle: 'Nhiệm vụ tự học' },
  { label: 'Bài giảng số', slug: 'elearning', pageTitle: 'Bài giảng số' },
  {
    label: 'Báo cáo tổng quan bài giảng số - học liệu số',
    slug: 'elearning-overview',
    pageTitle: 'Báo cáo tổng quan bài giảng số - học liệu số',
  },
  {
    label: 'Báo cáo chi tiết bài giảng số',
    slug: 'elearning-detail',
    pageTitle: 'Báo cáo chi tiết bài giảng số',
  },
  {
    label: 'Báo cáo chi tiết học liệu số',
    slug: 'material-detail',
    pageTitle: 'Báo cáo chi tiết học liệu số',
  },
  {
    label: 'Báo cáo kế hoạch giáo dục theo giáo viên',
    slug: 'teacher-plans',
    pageTitle: 'Báo cáo kế hoạch giáo dục theo giáo viên',
  },
  {
    label: 'Báo cáo tổng quan',
    slug: 'live-overview',
    pageTitle: 'Báo cáo tổng quan lớp học trực tuyến',
  },
  {
    label: 'Báo cáo lớp học',
    slug: 'live-class-report',
    pageTitle: 'Báo cáo lớp học trực tuyến theo lớp',
  },
  {
    label: 'Báo cáo học sinh',
    slug: 'live-student-report',
    pageTitle: 'Báo cáo lớp học trực tuyến theo học sinh',
  },
  {
    label: 'Báo cáo giáo viên',
    slug: 'live-teacher-report',
    pageTitle: 'Báo cáo lớp học trực tuyến theo giáo viên',
  },
];

/**
 * Tràn ngang theo tiêu chí BẤM ĐƯỢC — cùng cách đo với `onluyenv4-homeroom`.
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

/** Số cột thực của lưới nhóm đầu tiên — đếm mốc chia cột của `grid-template-columns`. */
async function columnCount(page: Page) {
  return page
    .locator('app-admin-reports ul')
    .first()
    .evaluate((ul) => {
      return getComputedStyle(ul).gridTemplateColumns.split(' ').filter(Boolean).length;
    });
}

test.describe('Báo cáo thống kê — Ban giám hiệu', () => {
  test('đối chứng dương: ba nhóm, 12 thẻ, đúng tiêu đề nhóm', async ({ page }) => {
    await page.goto(URL);

    await expect(cards(page)).toHaveCount(12, FIRST_LOAD);
    await expect(sections(page)).toHaveCount(3);
    await expect(page.locator('app-admin-reports h2')).toHaveText([
      'Báo cáo thống kê',
      'Báo cáo thống kê - Quản lý',
      'Báo cáo lớp học trực tuyến',
    ]);
  });

  test('mỗi thẻ là một liên kết tới đúng đoạn URL của nó', async ({ page }) => {
    await page.goto(URL);
    await expect(cards(page)).toHaveCount(12, FIRST_LOAD);

    const hrefs = await page
      .locator('app-report-card a')
      .evaluateAll((els) => els.map((el) => el.getAttribute('href')));

    expect(hrefs).toEqual(CARDS.map((card) => `/onluyenv4/admin-reports/${card.slug}`));
  });

  /**
   * 12 màn báo cáo con CHƯA thiết kế — mỗi thẻ phải mở ra trang "Đang xây
   * dựng" mang ĐÚNG tên của nó, không phải 404 và cũng không phải 12 trang
   * cùng một cái tên. Route con nằm ngoài vòng quét của `all-pages-health`
   * nên không ai kiểm hộ.
   */
  for (const card of CARDS) {
    test(`thẻ "${card.label}" mở màn chờ "${card.pageTitle}"`, async ({ page }) => {
      await page.goto(`${URL}/${card.slug}`);

      await expect(page.getByText('Màn hình này đang được xây dựng.')).toBeVisible(FIRST_LOAD);
      await expect(page.locator('app-placeholder-page')).toContainText(card.pageTitle);
    });
  }

  test('bấm vào thẻ thì đi tới màn báo cáo của thẻ đó', async ({ page }) => {
    await page.goto(URL);
    await expect(cards(page)).toHaveCount(12, FIRST_LOAD);

    await page.getByRole('link', { name: 'Khảo sát chất lượng' }).click();

    await expect(page).toHaveURL(/\/onluyenv4\/admin-reports\/quality-survey$/);
    await expect(page.locator('app-placeholder-page')).toContainText('Khảo sát chất lượng');
  });

  /**
   * Lưới đo theo BỀ NGANG KHỐI (`@container`), không theo cửa sổ: ở 768px menu
   * trái của khung vừa hiện nên cột nội dung HẸP ĐI trong khi cửa sổ rộng ra.
   * Đo theo cửa sổ thì 768px đã ra 4 cột, mỗi thẻ ~150px.
   */
  test('lưới 1 → 2 → 4 cột theo bề ngang khối, không theo cửa sổ', async ({ page }) => {
    await page.goto(URL);
    await expect(cards(page)).toHaveCount(12, FIRST_LOAD);

    await page.setViewportSize({ width: 375, height: 800 });
    expect(await columnCount(page)).toBe(1);

    await page.setViewportSize({ width: 768, height: 800 });
    expect(await columnCount(page)).toBe(2);

    await page.setViewportSize({ width: 1440, height: 900 });
    expect(await columnCount(page)).toBe(4);
  });

  test('không tràn ngang ở 320–1920px', async ({ page }) => {
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(URL);
      await expect(cards(page)).toHaveCount(12, FIRST_LOAD);

      const result = await measure(page);

      expect(result.outside, `${width}px · ${result.where}`).toEqual([]);
      expect(result.overflow, `${width}px · ${result.where}`).toBeLessThanOrEqual(0);
    }
  });
});
