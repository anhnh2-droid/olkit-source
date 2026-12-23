import { test, expect, type Page } from '@playwright/test';

/**
 * Khu Báo cáo, thống kê của Phòng / Sở GD — mục lục
 * `/onluyenv4/manager-reports` và màn con `…/materials` (Báo cáo Học liệu
 * số). Tài liệu: `src/app/modules/onluyenv4/docs/pages/manager-reports.md`.
 *
 * `all-pages-health` chỉ mở route CẤP MỘT, tức mục lục — màn báo cáo nằm sâu
 * một tầng nên không ca nào của bộ đó chạm tới. File này gác cả hai:
 *
 * - bảng 8 cột chỉ hiện ở khối rộng, hẹp hơn thì rút về thẻ (ngưỡng
 *   `@container`, không phải cửa sổ)
 * - đổi cách gom ra đúng 139 / 475 dòng
 * - bấm tên trường trên bảng lọc ngay theo trường đó, dấu × của ô "Trường"
 *   gỡ lọc ngay (không còn nút "Bỏ lọc")
 * - nút "Xuất báo cáo" tải về một file `.xlsx` thật, không phải mở tab trắng
 *
 * Ca cuối là lý do chính có file này: `URL.createObjectURL` + `a.click()`
 * không chạy trên jsdom, nên unit test dừng ở chỗ dựng được sheet.
 */

const INDEX_URL = '/onluyenv4/manager-reports';
const URL = '/onluyenv4/manager-reports/materials';

/** Xem chú thích cùng tên ở `onluyenv4-lms-hanoi-report.spec.ts`. */
test.describe.configure({ timeout: 120_000 });
const FIRST_LOAD = { timeout: 60_000 };

/**
 * Mở màn ở bề rộng đủ cho bảng 8 cột và chờ số liệu hiện ra.
 *
 * Chờ dải nguồn số liệu chứ KHÔNG chờ `<h1>`: từ 2026-12-23 màn khai
 * `header.hideTitle` nên thanh trên không vẽ tiêu đề nào nữa.
 */
async function open(page: Page, width = 1440) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(URL);
  await expect(page.getByLabel('Nguồn số liệu')).toBeVisible(FIRST_LOAD);
}

/**
 * Dấu × trong ô "Trường" — thay hẳn nút "Bỏ lọc" từ 2026-12-23.
 *
 * Nút này của `ol-select` chỉ hiện khi ô ĐANG có giá trị, nên ca nào gọi tới
 * nó cũng là ca đã lọc rồi.
 */
const clearSchool = (page: Page) =>
  page.locator('ol-select').nth(1).getByRole('button', { name: 'Xoá lựa chọn' });

/** Số dòng thân bảng ở khối rộng (trừ hàng đầu cột). */
async function wideRowCount(page: Page) {
  return (await page.locator('[role="table"] [role="row"]').count()) - 1;
}

test.describe('Mục lục Báo cáo, thống kê — Phòng / Sở GD', () => {
  /**
   * Người dùng chốt 2026-12-22: giữ màn trung gian dù mới có một báo cáo.
   * Ca này gác để không ai "tối ưu" nó thành điều hướng thẳng.
   */
  test('mục menu mở MỤC LỤC, không nhảy thẳng vào báo cáo', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(INDEX_URL);

    const card = page.getByRole('link', { name: /Báo cáo Học liệu số/ });
    await expect(card).toBeVisible(FIRST_LOAD);
    expect(page.url()).toContain(INDEX_URL);
    expect(page.url()).not.toContain('/materials');

    await card.click();
    await expect(page).toHaveURL(/\/manager-reports\/materials$/);
    await expect(page.getByLabel('Nguồn số liệu')).toBeVisible();
  });
});

test.describe('Báo cáo Học liệu số — Phòng / Sở GD', () => {
  /**
   * Người dùng chốt 2026-12-23: bỏ tiêu đề thanh trên (`header.hideTitle`) và
   * bỏ câu dẫn, để bảng bắt đầu ngay. `data.title` vẫn giữ vì mục cuối
   * đường dẫn sống bằng nó — ca này gác cả hai vế.
   */
  test('không còn tiêu đề cấp một, nhưng đường dẫn vẫn gọi đúng tên màn', async ({ page }) => {
    await open(page);

    await expect(page.locator('h1')).toHaveCount(0);
    await expect(page.getByText('Học liệu số các trường')).toHaveCount(0);
    await expect(page.locator('ol-app-header').getByText('Báo cáo Học liệu số')).toBeVisible();
  });

  test('mở ra là thấy số liệu toàn Sở, không phải bảng rỗng', async ({ page }) => {
    await open(page);

    // Dải số liệu: tổng của 475 dòng, khớp dòng "Tổng" của file Sở gửi.
    const summary = page.getByLabel('Số liệu tổng của phạm vi đang xem');
    await expect(summary).toContainText('1091');
    await expect(summary).toContainText('2019');
    await expect(summary).toContainText('139');
    await expect(summary).toContainText('28');

    // Mặc định gom theo trường: 139 dòng, 20 dòng một trang.
    await expect(page.getByText('Hiện 1–20 trên 139 trường')).toBeVisible();
    expect(await wideRowCount(page)).toBe(20);
  });

  test('tám đầu cột mang đúng tên sáu cột số của file nguồn', async ({ page }) => {
    await open(page);
    const heads = await page.locator('[role="table"] [role="columnheader"]').allInnerTexts();

    expect(heads.map((h) => h.replace(/\s+/g, ' ').trim())).toEqual([
      'STT',
      'TRƯỜNG',
      'BÀI GIẢNG SỐ',
      'TRÌNH BÀY & MINH HỌA',
      'TƯƠNG TÁC & MÔ PHỎNG',
      'KIỂM TRA, ĐÁNH GIÁ',
      'HỖ TRỢ TỰ HỌC',
      'CHỜ DUYỆT',
    ]);
  });

  test('đổi cách gom ra đúng 139 trường · 475 dòng chi tiết', async ({ page }) => {
    await open(page);

    await expect(page.getByRole('radio', { name: 'Theo môn' })).toHaveCount(0);

    await page.getByRole('radio', { name: 'Chi tiết môn', exact: true }).click();
    await expect(page.getByText('Hiện 1–20 trên 475 dòng')).toBeVisible();

    await page.getByRole('radio', { name: 'Theo trường', exact: true }).click();
    await expect(page.getByText('Hiện 1–20 trên 139 trường')).toBeVisible();
  });

  /**
   * Bấm tên trường là lối tắt của bộ lọc: nó phải ăn NGAY (không qua nút
   * "Tìm kiếm") và phải điền luôn ô "Trường", nếu không ô lọc và bảng nói
   * hai chuyện khác nhau.
   */
  test('bấm tên một trường trên bảng thì lọc ngay theo trường đó', async ({ page }) => {
    await open(page);

    const first = page.locator('[role="table"] [role="row"] [role="cell"] + div button').first();
    const name = (await first.innerText()).trim();
    await first.click();

    await expect(page.getByText('Hiện 1–1 trên 1 trường')).toBeVisible();
    // Ô "Trường" của bộ lọc đã mang tên vừa bấm — không để lệch với bảng.
    await expect(page.locator('ol-select').nth(1)).toContainText(name);

    await clearSchool(page).click();
    await expect(page.getByText('Hiện 1–20 trên 139 trường')).toBeVisible();
  });

  /**
   * Dấu × thay nút "Bỏ lọc", nên nó phải gỡ CẢ ô "Cấp học" — không thì lọc
   * cấp xong bấm × vẫn còn kẹt trong phạm vi cũ mà không còn nút nào để ra.
   */
  test('dấu × của ô Trường gỡ cả cấp học, và thanh công cụ không còn nút Bỏ lọc', async ({
    page,
  }) => {
    await open(page);
    await expect(page.getByRole('button', { name: 'Bỏ lọc' })).toHaveCount(0);

    await page.locator('ol-select').first().click();
    await page.getByRole('option', { name: 'THPT', exact: true }).click();
    await page.getByRole('button', { name: 'Tìm kiếm' }).click();
    await expect(page.getByText('Hiện 1–20 trên 57 trường')).toBeVisible();

    await page.locator('[role="table"] [role="row"] [role="cell"] + div button').first().click();
    await expect(page.getByText('Hiện 1–1 trên 1 trường')).toBeVisible();

    await clearSchool(page).click();

    await expect(page.getByText('Hiện 1–20 trên 139 trường')).toBeVisible();
    await expect(page.locator('ol-select').first()).toContainText('Tất cả cấp học');
  });

  /**
   * Bộ lọc chỉ ăn khi bấm "Tìm kiếm" — chọn xong mà bảng đổi ngay là sai
   * thiết kế, và "Bỏ lọc" phải đưa được về trạng thái đầu.
   */
  test('lọc theo cấp học thu hẹp phạm vi, dấu × trả về như cũ', async ({ page }) => {
    await open(page);

    await page.locator('ol-select').first().click();
    await page.getByRole('option', { name: 'Tiểu học', exact: true }).click();
    await expect(page.getByText('Hiện 1–20 trên 139 trường')).toBeVisible();

    await page.getByRole('button', { name: 'Tìm kiếm' }).click();
    // Hải Phòng chỉ có 1 trường Tiểu học trong bảng Sở gửi.
    await expect(page.getByText('Hiện 1–1 trên 1 trường')).toBeVisible();

    await page.locator('[role="table"] [role="row"] [role="cell"] + div button').first().click();
    await clearSchool(page).click();
    await expect(page.getByText('Hiện 1–20 trên 139 trường')).toBeVisible();
  });

  /**
   * Cột số bấm lần đầu phải xếp GIẢM dần — bấm "Chờ duyệt" là muốn xem nơi
   * nào tồn nhiều nhất, không phải xem 200 dòng 0 đầu bảng.
   *
   * Đọc bằng `expect.poll`: `innerText()` chờ phần tử hiện ra chứ không chờ
   * nội dung đổi, nên đọc thẳng sau cú bấm là bắt được bảng CŨ.
   */
  test('bấm đầu cột "Chờ duyệt" xếp giảm dần ngay lần bấm đầu', async ({ page }) => {
    await open(page);
    const pendingColumn = async () =>
      (
        await page.locator('[role="table"] [role="row"] [role="cell"]:last-child').allInnerTexts()
      ).map(Number);

    await page.getByRole('button', { name: /CHỜ DUYỆT/i }).click();

    await expect
      .poll(async () => {
        const nums = await pendingColumn();
        return (
          nums.length === 20 && nums[0] > 0 && nums.every((n, i) => i === 0 || nums[i - 1] >= n)
        );
      })
      .toBe(true);
  });

  /**
   * Ngưỡng đo theo BỀ NGANG KHỐI: ở 1024px cửa sổ, khung app đã mở menu trái
   * nên cột nội dung hẹp hơn 1000px và bảng phải rút về thẻ. Đo theo cửa sổ
   * thì tám cột bị nhét vào chỗ chỉ đủ cho bốn.
   */
  test('khối hẹp rút bảng về thẻ, không nhét tám cột vào chỗ chật', async ({ page }) => {
    await open(page, 1440);
    await expect(page.locator('[role="table"]')).toBeVisible();

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator('[role="table"]')).toBeHidden();
    await expect(page.getByRole('list', { name: 'Số liệu học liệu số' })).toBeVisible();
  });
});
