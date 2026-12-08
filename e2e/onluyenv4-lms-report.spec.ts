import { test, expect, type Page } from '@playwright/test';

/**
 * Báo cáo học liệu số — `/onluyenv4/lms-report`. Tài liệu:
 * `src/app/modules/onluyenv4/docs/pages/lms-report.md`.
 *
 * Màn là route cấp một nên `all-pages-health` đã mở được trang; file này gác
 * phần bộ đó KHÔNG thấy: sáu cột đúng tên, lọc chỉ ăn khi bấm "Tìm kiếm",
 * đổi cột sắp xếp, và ngưỡng bảng ↔ thẻ theo BỀ NGANG KHỐI (`@container`).
 */

const URL = '/onluyenv4/lms-report';
const WIDTHS = [320, 375, 768, 1024, 1280, 1440, 1920];

/** Xem chú thích cùng tên ở `onluyenv4-homeroom.spec.ts`. */
test.describe.configure({ timeout: 120_000 });
const FIRST_LOAD = { timeout: 60_000 };

const table = (page: Page) => page.locator('app-teacher-table [role="table"]');
const dataRows = (page: Page) => table(page).locator('[role="row"]').nth(0).locator('xpath=.');
const rows = (page: Page) => page.locator('app-teacher-table [role="table"] > [role="row"]');
const cards = (page: Page) => page.locator('app-teacher-table li');

/** Ba cột số của MỘT dòng, theo thứ tự đã tạo · cấp trường · cấp sở. */
async function metrics(page: Page, rowIndex: number): Promise<number[]> {
  const cells = rows(page)
    .nth(rowIndex + 1)
    .locator('[role="cell"]');
  const text = await cells.allTextContents();
  return text.slice(2, 5).map((t) => Number(t.trim()));
}

/**
 * Liên kết tên giáo viên ở dòng thứ `i`.
 *
 * Neo vào ô THỨ HAI chứ không phải `[role="cell"] a` bất kỳ: menu ⋯ ở ô Tác vụ
 * cũng dựng thẻ <a>, nên locator rộng khớp ba phần tử và Playwright chặn.
 */
const teacherLink = (page: Page, i: number) =>
  rows(page)
    .nth(i + 1)
    .locator('[role="cell"]')
    .nth(1)
    .getByRole('link');

test.describe('Báo cáo học liệu số', () => {
  test('đối chứng dương: mở được màn, bảng sáu cột đúng tên', async ({ page }) => {
    await page.goto(URL);

    await expect(page.getByRole('heading', { name: 'Báo cáo học liệu số', level: 1 })).toBeVisible(
      FIRST_LOAD,
    );
    await expect(table(page)).toBeVisible(FIRST_LOAD);
    await expect(table(page).getByRole('columnheader')).toHaveText([
      'STT',
      'Danh sách giáo viên',
      'Học liệu đã tạo',
      'Học liệu cấp trường',
      'Học liệu cấp sở',
      'Tác vụ',
    ]);
  });

  /** Một trang 10 dòng; mặc định xếp "đã tạo" giảm dần. */
  test('một trang 10 giáo viên, xếp theo Học liệu đã tạo giảm dần', async ({ page }) => {
    await page.goto(URL);
    await expect(table(page)).toBeVisible(FIRST_LOAD);

    await expect(rows(page)).toHaveCount(11); // 1 đầu cột + 10 dòng
    const first = await metrics(page, 0);
    const second = await metrics(page, 1);
    expect(first[0]).toBeGreaterThanOrEqual(second[0]);
  });

  /**
   * Thiết kế có nút "Tìm kiếm": chọn ô KHÔNG tự lọc. Không gác thì ai đó
   * "tiện tay" nối thẳng ô chọn vào bảng và nút thành vô nghĩa.
   */
  test('chọn môn chưa đổi bảng; bấm Tìm kiếm mới đổi', async ({ page }) => {
    await page.goto(URL);
    await expect(table(page)).toBeVisible(FIRST_LOAD);
    const before = await metrics(page, 0);

    const footer = page.locator('app-teacher-table').getByText(/học liệu ·/);
    const tongTruoc = await footer.textContent();

    await page.getByLabel('Môn học').click();
    await page.getByRole('option', { name: 'Toán', exact: true }).click();
    expect(await metrics(page, 0)).toEqual(before);
    await expect(footer).toHaveText(tongTruoc!);

    await page.getByRole('button', { name: 'Tìm kiếm' }).click();
    await expect(footer).not.toHaveText(tongTruoc!);
    await expect(page.locator('app-lms-report')).not.toContainText('Loại sách');
  });

  test('bấm đầu cột "Học liệu cấp sở" đổi cột sắp xếp', async ({ page }) => {
    await page.goto(URL);
    await expect(table(page)).toBeVisible(FIRST_LOAD);

    await page.getByRole('button', { name: /Học liệu cấp sở/ }).click();
    const first = await metrics(page, 0);
    const last = await metrics(page, 9);

    expect(first[2]).toBeGreaterThanOrEqual(last[2]);
  });

  /** Khối hẹp: bảng 6 cột đổi sang thẻ, không vuốt ngang. */
  test('dưới 860px bảng đổi sang thẻ; không trang nào tràn ngang', async ({ page }) => {
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(URL);
      await expect(page.locator('app-teacher-table')).toBeVisible(FIRST_LOAD);

      // Menu trái chiếm ~334px: khối rộng 860px chỉ đạt từ cửa sổ 1280px
      // (đo 02/12/2026: 1024px → khối 690px, 1280px → khối 946px).
      const wide = width >= 1280;
      if (wide) await expect(table(page)).toBeVisible();
      else await expect(cards(page).first()).toBeVisible();

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `tràn ngang ở ${width}px`).toBeLessThanOrEqual(0);
    }
  });
});

test.describe('Học liệu số của một giáo viên', () => {
  /** Mở từ bảng: bấm tên thầy cô dòng đầu rồi đối chiếu số dòng với cột tổng. */
  test('bấm tên giáo viên mở màn chi tiết; số dòng khớp cột "Học liệu đã tạo"', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(URL);
    await expect(table(page)).toBeVisible(FIRST_LOAD);

    const row = rows(page).nth(1);
    const ten = (await teacherLink(page, 0).textContent())!.trim();
    const daTao = Number((await row.locator('[role="cell"]').nth(2).textContent())!.trim());

    await teacherLink(page, 0).click();
    await expect(page.locator('app-teacher-materials')).toBeVisible(FIRST_LOAD);
    await expect(page.locator('app-teacher-materials h2')).toContainText(ten);

    // Chân bảng ghi "1–10 trong N" — N phải đúng bằng cột tổng ở màn trước
    await expect(page.locator('app-teacher-materials')).toContainText(`trong ${daTao}`);
  });

  test('bảng chi tiết đúng sáu cột của bản thiết kế', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/onluyenv4/lms-report');
    await expect(table(page)).toBeVisible(FIRST_LOAD);
    await teacherLink(page, 0).click();

    const bang = page.locator('app-teacher-materials [role="table"]');
    await expect(bang).toBeVisible(FIRST_LOAD);
    await expect(bang.getByRole('columnheader')).toHaveText([
      'STT',
      'Học liệu số',
      'Đã nộp sở',
      'Nộp trường',
      'Số tiết',
      'Tác vụ',
    ]);
  });

  test('đổi "Số lượng xem" sang 20 thì một trang có 20 dòng', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/onluyenv4/lms-report');
    await expect(table(page)).toBeVisible(FIRST_LOAD);
    await teacherLink(page, 0).click();

    const dong = page.locator('app-teacher-materials [role="table"] > [role="row"]');
    await expect(dong).toHaveCount(11, FIRST_LOAD); // 1 đầu cột + 10 dòng

    await page.getByLabel('Số học liệu mỗi trang').click();
    await page.getByRole('option', { name: '20', exact: true }).click();
    await expect(dong).toHaveCount(21);
  });

  /** Gõ tay một mã sai không được ra trang trắng. */
  test('mã giáo viên lạ hiện lời nhắc, không phải trang trắng', async ({ page }) => {
    await page.goto('/onluyenv4/lms-report/GV404');

    await expect(page.getByText('Không tìm thấy giáo viên')).toBeVisible(FIRST_LOAD);
  });
});
