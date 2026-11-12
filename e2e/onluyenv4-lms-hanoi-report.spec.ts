import { test, expect, type Page } from '@playwright/test';

/**
 * Trục LMS Hà Nội — `/onluyenv4/lms-hanoi-report`. Tài liệu:
 * `src/app/modules/onluyenv4/docs/pages/lms-hanoi-report.md`.
 *
 * Màn là route cấp một nên `all-pages-health` đã mở được trang; file này gác
 * phần bộ đó KHÔNG thấy: bảng đủ 23 dòng chia 7 nhóm, đổi kỳ ra số khác, và
 * ngưỡng 4 cột ↔ 2 cột theo BỀ NGANG KHỐI (`@container`) chứ không theo cửa sổ.
 */

const URL = '/onluyenv4/lms-hanoi-report';
const WIDTHS = [320, 375, 768, 1024, 1280, 1440, 1920];

/** Xem chú thích cùng tên ở `onluyenv4-homeroom.spec.ts`. */
test.describe.configure({ timeout: 120_000 });
const FIRST_LOAD = { timeout: 60_000 };

/**
 * Tràn ngang theo tiêu chí BẤM ĐƯỢC — cùng cách đo với `onluyenv4-homeroom`.
 *
 * Phần tử nằm trong một khối cuộn ngang KHÔNG tính là tràn: vuốt là tới. Ở
 * 320px rãnh `ol-segmented` cuộn 22px trong chính nó (đo 2026-11-11) — đó là
 * cách thư viện lo màn hẹp, không phải lỗi bố cục.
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

const rows = (page: Page) => page.locator('app-metric-table tbody ol-table-row');
const groupRows = (page: Page) => page.locator('app-metric-table tbody th[scope="colgroup"]');

/**
 * Dòng mang ĐÚNG tên chỉ số đó.
 *
 * `hasText` thường khớp cả cột Diễn giải: "Tổng tài khoản GV" trúng luôn dòng
 * "GV đã kích hoạt" vì diễn giải của nó chứa "…trên tổng tài khoản GV". Neo
 * đầu chuỗi vào tên chỉ số — ô đầu tiên của dòng.
 */
const rowNamed = (page: Page, label: string) =>
  rows(page).filter({ hasText: new RegExp(`^\\s*${label}`) });

test.describe('Trục LMS Hà Nội', () => {
  test('đối chứng dương: mở được màn, 23 chỉ số chia 7 nhóm', async ({ page }) => {
    await page.goto(URL);

    await expect(page.getByRole('heading', { name: 'Trục LMS Hà Nội', level: 1 })).toBeVisible(
      FIRST_LOAD,
    );
    await expect(rows(page)).toHaveCount(23, FIRST_LOAD);
    await expect(groupRows(page)).toHaveCount(7);
  });

  /** Màn còn thử nghiệm: nhãn BETA đứng ngay bên trái tiêu đề. */
  test('đầu trang đeo nhãn BETA bên trái tiêu đề', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(URL);

    const beta = page.locator('app-page-header ol-badge');
    await expect(beta).toHaveText('BETA', FIRST_LOAD);

    // Bên TRÁI, không phải trên hay dưới: cùng mép trên và x nhỏ hơn tiêu đề
    const betaBox = (await beta.boundingBox())!;
    const titleBox = (await page.locator('app-page-header h1').boundingBox())!;
    expect(betaBox.x + betaBox.width).toBeLessThanOrEqual(titleBox.x);
  });

  test('bốn cột đúng tài liệu màn', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(URL);
    await expect(rows(page)).toHaveCount(23, FIRST_LOAD);

    const heads = page.locator('app-metric-table thead th');
    await expect(heads).toHaveText(['Tên chỉ số', 'Diễn giải', 'Dữ liệu', 'Ghi chú']);
  });

  /**
   * Số liệu là MỘT ảnh chụp, không phải thời gian thực. 23 con số không kèm mốc
   * thời gian thì người xem mặc định là "bây giờ", nên dải cập nhật là thứ duy
   * nhất nói số đã cũ bao lâu.
   *
   * Hàng phụ (độ cũ · cửa sổ tích luỹ · nhịp chụp) đã bỏ 2026-11-11; nửa sau
   * của ca gác để nó không lặng lẽ quay lại.
   */
  test('dải cập nhật chỉ có trường và mốc cập nhật kèm giờ', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(URL);
    await expect(rows(page)).toHaveCount(23, FIRST_LOAD);
    const strip = page.locator('app-lms-hanoi-report [aria-label="Thông tin cập nhật"]');

    await expect(strip).toContainText('THPT Chu Văn An');
    // Có GIỜ chứ không chỉ ngày — Trục chụp nhiều lần một ngày
    await expect(strip).toContainText(/Cập nhật \d{2}:\d{2} · \d{2}\/\d{2}\/\d{4}/);

    await expect(strip).not.toContainText('Tích luỹ');
    await expect(strip).not.toContainText('Trục chụp');
  });

  /**
   * Bộ chọn kỳ đã bỏ khỏi màn (2026-11-11, người dùng yêu cầu). Ca này gác để
   * nó không lặng lẽ quay lại; muốn gắn lại thì sửa ca này cùng lượt.
   */
  test('không còn bộ chọn kỳ; số trên bảng đúng bằng số trong ảnh chụp', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(URL);
    await expect(rows(page)).toHaveCount(23, FIRST_LOAD);

    await expect(page.locator('app-lms-hanoi-report ol-segmented')).toHaveCount(0);
    await expect(page.locator('app-lms-hanoi-report')).not.toContainText('Số liệu tính theo');
    await expect(rowNamed(page, 'Số tiết học trực tuyến').locator('td').nth(2)).toHaveText('303');
    await expect(rowNamed(page, 'Tổng tài khoản GV').locator('td').nth(2)).toHaveText('128');
  });

  /** Cột *Dữ liệu*: 23/23 ô là badge, ruột badge là MỘT con số (2026-11-12). */
  test('cột Dữ liệu toàn badge, mỗi badge MỘT con số', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(URL);
    await expect(rows(page)).toHaveCount(23, FIRST_LOAD);
    const figure = (label: string) => rowNamed(page, label).locator('td').nth(2);

    await expect(page.locator('app-metric-table ol-progress')).toHaveCount(0);
    // badge ở ĐỦ 23 dòng, không sót ô chữ trần
    await expect(page.locator('app-metric-table ol-badge')).toHaveCount(23);

    await expect(figure('Trường đang vận hành LMS').locator('ol-badge')).toHaveText('Có');
    await expect(figure('Tổng tài khoản HS').locator('ol-badge')).toHaveText('2.450');
    // tử số thôi: 128 đã là dòng 'Tổng tài khoản GV'
    await expect(figure('GV đã kích hoạt').locator('ol-badge')).toHaveText('120');
    await expect(figure('Thời lượng GV hoạt động').locator('ol-badge')).toHaveText('44.232 phút');
    // Đơn vị bỏ khỏi màn nhưng còn ở aria-label — `aria-label` vẫn ở `<td>`
    await expect(figure('GV đã kích hoạt')).toHaveAttribute('aria-label', '120 / 128 (94%)');
  });

  test('ba bậc nổi: đầu bảng đậm nhất, rồi tiêu đề nhóm, rồi hàng dữ liệu', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(URL);
    await expect(groupRows(page)).toHaveCount(7, FIRST_LOAD);

    /** Độ sáng cảm nhận của `rgb(...)` — 0 là đen, 255 là trắng. */
    const luma = (rgb: string) => {
      const [r, g, b] = (rgb.match(/\d+/g) ?? ['255', '255', '255']).map(Number) as [
        number,
        number,
        number,
      ];
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const bgOf = (loc: ReturnType<typeof rows>) =>
      loc.first().evaluate((el) => getComputedStyle(el).backgroundColor);

    const headBg = await page
      .locator('app-metric-table thead tr')
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    const groupBg = await groupRows(page)
      .first()
      .locator('xpath=..')
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    const dataBg = await bgOf(rows(page));

    // Đậm dần từ dưới lên: hàng dữ liệu sáng nhất, đầu bảng tối nhất
    expect(luma(headBg)).toBeLessThan(luma(groupBg));
    expect(luma(groupBg)).toBeLessThan(luma(dataBg));

    const headWeight = await page
      .locator('app-metric-table thead th')
      .first()
      .evaluate((el) => getComputedStyle(el).fontWeight);
    const groupWeight = await groupRows(page)
      .first()
      .evaluate((el) => getComputedStyle(el).fontWeight);

    expect(Number(headWeight)).toBeGreaterThanOrEqual(700);
    expect(Number(groupWeight)).toBeGreaterThanOrEqual(700);
  });

  /**
   * Ngưỡng theo BỀ NGANG KHỐI: ở cửa sổ 768px khung app đã hiện menu trái nên
   * cột nội dung còn dưới 680px — bảng vẫn phải ở dạng 2 cột. Lấy `md:` của
   * cửa sổ làm ngưỡng thì đúng chỗ này sẽ vỡ.
   */
  test('4 cột khi khối đủ rộng, 2 cột khi hẹp — Diễn giải không biến mất', async ({ page }) => {
    const visibleCells = () =>
      rows(page)
        .first()
        .locator('td')
        .evaluateAll((tds) => tds.filter((td) => td.checkVisibility()).length);

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(URL);
    await expect(rows(page)).toHaveCount(23, FIRST_LOAD);
    expect(await visibleCells()).toBe(4);

    await page.setViewportSize({ width: 768, height: 900 });
    await page.goto(URL);
    await expect(rows(page)).toHaveCount(23, FIRST_LOAD);
    expect(await visibleCells()).toBe(2);
    // Hẹp thì Diễn giải xếp xuống dưới tên chỉ số, không mất nội dung
    await expect(rows(page).first()).toContainText('Trường có hệ thống LMS đang chạy');
  });

  /**
   * Đặt viewport TRƯỚC `goto` và nạp lại từng mốc — cùng lối
   * `onluyenv4-homeroom`. Thu nhỏ rồi đo ngay trên trang đang mở thì truy vấn
   * khối (`@container`) chưa kịp tính lại: đo 2026-11-11 ra 101px tràn ảo ở
   * 320px, trong khi nạp mới cùng bề ngang ra 0px.
   */
  for (const width of WIDTHS) {
    test(`không tràn ngang ở ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(URL);
      await expect(rows(page)).toHaveCount(23, FIRST_LOAD);

      const m = await measure(page);

      expect(m.where).toContain('/onluyenv4/lms-hanoi-report');
      expect(m.overflow, `${width}px ${m.where}: tràn ngang`).toBe(0);
      expect(m.outside, `${width}px ${m.where}: phần tử ra ngoài khung`).toEqual([]);
      await expect(groupRows(page), `${width}px: mất hàng tiêu đề nhóm`).toHaveCount(7);
    });
  }
});
