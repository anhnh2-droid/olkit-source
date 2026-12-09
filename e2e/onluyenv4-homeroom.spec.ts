import { test, expect, type Page } from '@playwright/test';

/**
 * Lớp chủ nhiệm — `/onluyenv4/homeroom`. Tài liệu:
 * `src/app/modules/onluyenv4/docs/pages/homeroom.md`.
 *
 * Route con (`students`, `assignments`, `assignments/:studentId`) nằm NGOÀI
 * vòng quét của `all-pages-health` (bộ đó chỉ đọc route cấp một), nên file
 * này gác: luồng bấm thật + tràn ngang ở 7 bề ngang cho cả ba màn.
 *
 * Khoảng ngày cố định trong QUÁ KHỨ (tháng 9/2026) để dữ liệu đầy đủ và không
 * phụ thuộc hôm nay là đầu hay cuối tháng.
 */

const RANGE = 'from=2026-09-01&to=2026-09-30';
const STUDENTS = '/onluyenv4/homeroom/students';
const ASSIGNMENTS = `/onluyenv4/homeroom/assignments?${RANGE}`;
const STUDENT = `/onluyenv4/homeroom/assignments/6A1-01?class=6A1&${RANGE}`;
const WIDTHS = [320, 375, 768, 1024, 1280, 1440, 1920];

/**
 * Dev server (`ng serve`) phục vụ entry `@edmicro/olkit/icons/solar` CHƯA lọc
 * (~30 MB) và khung app còn nạp nguyên bộ Solar → lần nạp đầu mỗi trình duyệt
 * mới mất 6–10 giây (bản production: 91 ms, đo 2026-10-02). Nới thời gian chờ
 * để ca đỏ vì lỗi thật, không vì chờ chunk.
 */
test.describe.configure({ timeout: 120_000 });
const FIRST_LOAD = { timeout: 60_000 };

/** Tràn ngang theo tiêu chí BẤM ĐƯỢC — cùng cách đo với `onluyenv4-self-study-tests`. */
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

test.describe('Lớp chủ nhiệm — danh sách học sinh', () => {
  test('đối chứng dương: vào /homeroom chuyển sang tab Danh sách học sinh, 10 dòng', async ({
    page,
  }) => {
    await page.goto('/onluyenv4/homeroom');
    await expect(page).toHaveURL(/\/homeroom\/students/, FIRST_LOAD);
    await expect(page.locator('app-students tbody tr')).toHaveCount(10, FIRST_LOAD);
    await expect(
      page.locator('app-students tbody').getByText('nguyenvanan.6a1@onluyen.vn'),
    ).toBeVisible();
  });

  test('không hiện mật khẩu, có "Đăng nhập gần nhất"; đổi mật khẩu bằng mật khẩu đề xuất + sao chép gửi Zalo', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto(STUDENTS);
    const table = page.locator('app-students table');
    await expect(table.locator('thead')).toContainText('Đăng nhập gần nhất', FIRST_LOAD);
    await expect(table.locator('thead')).not.toContainText('Mật khẩu');
    await expect(table).not.toContainText('••••••••');

    const first = page.locator('app-students tbody tr').first();
    await first.getByRole('button', { name: 'Đổi mật khẩu' }).click();
    const dialog = page.getByRole('dialog');
    const field = dialog.getByLabel('Mật khẩu mới đề xuất');
    await expect(field).toHaveValue(/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).{8}$/);
    const suggested = await field.inputValue();

    await dialog.getByRole('button', { name: 'Tạo mật khẩu khác' }).click();
    await expect(field).not.toHaveValue(suggested);
    const password = await field.inputValue();

    await dialog.getByRole('button', { name: 'Sao chép gửi Zalo' }).click();
    await expect(page.getByText(/Đã sao chép tin nhắn/)).toBeVisible();
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    expect(clip).toContain('Tài khoản: nguyenvanan.6a1@onluyen.vn');
    expect(clip).toContain(`Mật khẩu: ${password}`);

    await dialog.getByRole('button', { name: 'Cập nhật mật khẩu' }).click();
    await expect(page.getByText(/Đã đổi mật khẩu cho Nguyễn Văn An/)).toBeVisible();
  });

  test('đổi lớp giữ trên URL, tab khác giữ lớp', async ({ page }) => {
    await page.goto(`${STUDENTS}?class=12-CP`);
    await expect(page.locator('app-students tbody tr')).toHaveCount(10);
    await page.getByRole('tab', { name: /Báo cáo bài tập/ }).click();
    await expect(page).toHaveURL(/\/homeroom\/assignments\?class=12-CP/, FIRST_LOAD);
    await expect(page.getByRole('heading', { name: 'Lớp 12-CP' })).toBeVisible();
  });
});

test.describe('Lớp chủ nhiệm — báo cáo bài tập', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(ASSIGNMENTS);
    await expect(page.locator('app-assignment-matrix tbody tr')).toHaveCount(10, FIRST_LOAD);
  });

  test('đối chứng dương: 4 thẻ số liệu, 8 cột môn, dòng "trên 37 học sinh"', async ({ page }) => {
    await expect(page.locator('app-homeroom-kpi-card')).toHaveCount(4);
    await expect(page.locator('app-assignment-matrix thead th')).toHaveCount(13);
    await expect(page.getByText('Hiển thị 1–10 trên 37 học sinh')).toBeVisible();
  });

  test('nút Xuất file tải CSV của lớp, đủ 37 học sinh', async ({ page }) => {
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Xuất file' }).click(),
    ]);
    expect(download.suggestedFilename()).toMatch(
      /^bao-cao-bai-tap-6a1-\d{4}-\d{2}-\d{2}_\d{4}-\d{2}-\d{2}\.csv$/,
    );
    const path = await download.path();
    const csv = (await import('node:fs')).readFileSync(path!, 'utf8').replace(/^\uFEFF/, '');
    const lines = csv.split('\r\n');
    expect(lines[0]).toMatch(/^STT,Học sinh,Tài khoản,/);
    expect(lines).toHaveLength(38);
  });

  test('popup Tổng hợp nhanh: 37 ô học sinh, đóng bằng nút X', async ({ page }) => {
    await page.getByRole('button', { name: 'Tổng hợp nhanh' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByText('Tổng hợp bài tập Lớp 6A1')).toBeVisible();
    await expect(dialog.locator('li').filter({ hasText: /bài/ })).toHaveCount(37);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
  });

  test('bấm một học sinh mở trang bài tập của em, quay lại giữ khoảng ngày', async ({ page }) => {
    const firstName = (
      await page.locator('app-assignment-matrix tbody tr a').first().innerText()
    ).trim();
    await page.locator('app-assignment-matrix tbody tr a').first().click();
    await expect(page).toHaveURL(/\/homeroom\/assignments\/6A1-\d+\?.*from=2026-09-01/, FIRST_LOAD);
    // Thanh trên cũng in tên màn (h1 trong `banner`) — neo vào nội dung `main`.
    await expect(page.getByRole('main').getByRole('heading', { name: firstName })).toBeVisible(
      FIRST_LOAD,
    );
    await page.getByRole('button', { name: 'Danh sách học sinh' }).click();
    await expect(page).toHaveURL(/\/homeroom\/assignments\?.*from=2026-09-01/, FIRST_LOAD);
  });
});

test.describe('Lớp chủ nhiệm — bài tập của một học sinh', () => {
  test('đối chứng dương: tên, dãy 8 môn, lọc Chưa nộp chỉ còn bài chưa nộp', async ({ page }) => {
    await page.goto(STUDENT);
    await expect(
      page.getByRole('main').getByRole('heading', { name: 'Nguyễn Văn An' }),
    ).toBeVisible(FIRST_LOAD);
    await expect(page.locator('ol-button-group ol-button')).toHaveCount(8);
    const pendingLabel = page.getByText(/^Chưa nộp \(\d+\)$/);
    const pending = Number((await pendingLabel.innerText()).match(/\d+/)![0]);
    await pendingLabel.click();
    // Chờ bảng vẽ lại đúng số dòng của bộ lọc rồi mới đọc từng badge
    const rows = page.locator('app-student-assignments tbody tr');
    await expect(rows).toHaveCount(Math.min(pending, 10));
    const badges = page.locator('app-student-assignments tbody ol-badge');
    for (const text of await badges.allInnerTexts()) {
      expect(text.trim()).toMatch(/^(Chưa nộp|Quá hạn)$/);
    }
  });
});

test.describe('Lớp chủ nhiệm — responsive', () => {
  for (const [name, url, ready] of [
    // Khối hẹp hiện THẺ thay bảng → chờ cái nào đang hiện
    ['danh sách học sinh', STUDENTS, 'app-students tbody tr:visible, app-students li:visible'],
    [
      'báo cáo bài tập',
      ASSIGNMENTS,
      'app-assignment-matrix tbody tr:visible, app-assignment-matrix li:visible',
    ],
    [
      'bài tập một học sinh',
      STUDENT,
      'app-student-assignments tbody tr:visible, app-student-assignments li:visible',
    ],
  ] as const) {
    for (const width of WIDTHS) {
      test(`${name} ${width}px: không tràn ngang, không nút nào ra ngoài khung`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(url);
        await expect(page.locator(ready).first()).toBeVisible(FIRST_LOAD);
        const r = await measure(page);
        expect(r.where).toContain(url.split('?')[0]);
        expect(r.overflow, `tràn ngang ở ${r.where}`).toBe(0);
        expect(r.outside, `nút ra ngoài khung ở ${r.where}`).toEqual([]);
        // Dưới 768px không bảng nào phải kéo ngang — hiện thẻ thay bảng
        if (width < 768) {
          expect(
            await page.locator('main table:visible').count(),
            'bảng còn hiện trên mobile',
          ).toBe(0);
        }
      });
    }
  }
});

test.describe('Lớp chủ nhiệm — mobile', () => {
  test('hàng tab thành ô chọn, chọn "Báo cáo bài tập" thì đổi tab', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(STUDENTS);
    const select = page.locator('app-homeroom ol-tabs select:visible');
    await expect(select).toBeVisible(FIRST_LOAD);
    await select.selectOption({ label: 'Báo cáo bài tập' });
    await expect(page).toHaveURL(/\/homeroom\/assignments/, FIRST_LOAD);
    await expect(page.locator('app-assignment-matrix li:visible').first()).toBeVisible(FIRST_LOAD);
  });
});
