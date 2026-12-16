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

/** 12 môn THPT trong dữ liệu mẫu (`core/data/subjects.json`). */
const SUBJECT_COUNT = 12;

/**
 * Môn người học CHƯA có gói — 4 môn cuối trong dữ liệu mẫu (trường `isAccess`),
 * đúng bằng 4 khoá học khoá ở màn Bài giảng: cùng một người học thì cùng một
 * bộ gói. Dòng của chúng là <button> chứ không phải `ol-sidebar-item`, nên hai
 * con số dưới đây chia nhau 12 dòng của cột.
 */
const LOCKED_SUBJECTS = 4;
const OPEN_SUBJECTS = SUBJECT_COUNT - LOCKED_SUBJECTS;

/** Cột môn dạng dọc — bản dành cho màn rộng (bản kia là ô chọn, ẩn ở đây). */
const SUBJECT_COLUMN = 'app-subject-list nav';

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
    // Icon môn đăng ký riêng: phải vẽ ra SVG, không phải thẻ rỗng. Đếm ở MỌI
    // dòng của cột, vì 4 môn chưa có gói đi nhánh <button> chứ không phải
    // `ol-sidebar-item` — đếm riêng nhánh cũ sẽ hụt mất 4 và ca này đỏ oan.
    await expect(page.locator(`${SUBJECT_COLUMN} ol-sidebar-item ol-icon svg`)).toHaveCount(
      OPEN_SUBJECTS,
    );
    await expect(page.locator(`${SUBJECT_COLUMN} > *`)).toHaveCount(SUBJECT_COUNT);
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

/**
 * Môn CHƯA CÓ GÓI ở cột "Môn học" (quyết 2026-12-15, người dùng).
 *
 * Bốn thứ ở đây CHỈ đo được trên trình duyệt thật: chữ dòng khoá có THẬT SỰ
 * nhạt hơn dòng thường mà vẫn đủ tương phản không (jsdom không tính CSS, unit
 * test chỉ khoá được tên class), ổ khoá có nằm sát mép phải không (hình học),
 * bàn phím có tới được dòng khoá không, và hộp thông báo có chặn được đường
 * vào danh sách đề không (cần một bộ định tuyến thật).
 */
/**
 * Thẻ đề ĐÃ LÀM: nút "Làm lại" 1/3 + "Xem kết quả" 2/3, cùng một hàng (quyết
 * 2026-12-15, người dùng).
 *
 * Ba thứ ở đây CHỈ đo được trên trình duyệt thật: tỉ lệ 1:2 có ra đúng không,
 * mọi nút trong lưới có cao bằng nhau không, và chữ có tràn khỏi hộp nút
 * không. jsdom không tính CSS nên unit test chỉ khoá được tên class.
 */
test.describe('Tự học › Kiểm tra — thẻ đề đã làm', () => {
  /** Thẻ đầu tiên ở trạng thái "Đã làm" — dữ liệu mẫu: cứ 7 đề có 1 đề đã làm. */
  const doneCard = (page: Page) => page.locator('app-test-card:has-text("Xem kết quả")').first();

  async function open(page: Page, width: number) {
    await page.setViewportSize({ width, height: 1400 });
    await page.goto(LIST);
    await expect(page.locator('app-test-card')).toHaveCount(20);
    await expect(doneCard(page)).toBeVisible();
  }

  /**
   * Đo một thẻ "Đã làm": hai nút có cùng hàng không, rộng bao nhiêu, chữ có
   * tràn khỏi hộp không. `scrollWidth` lớn hơn bề rộng hộp nghĩa là chữ bị
   * cắt — `ol-button` khai `whitespace-nowrap` nên không có đường nào khác.
   */
  async function measure(page: Page) {
    return doneCard(page).evaluate((card) => {
      const btns = [...card.querySelectorAll('.grid button')] as HTMLElement[];
      const r = (b: Element) => b.getBoundingClientRect();
      return {
        count: btns.length,
        oneLine: btns.length === 2 && Math.abs(r(btns[0]).top - r(btns[1]).top) < 1,
        widths: btns.map((b) => r(b).width),
        clipped: btns.filter((b) => b.scrollWidth > Math.ceil(r(b).width) + 0.5).length,
        rowW: card.querySelector('.grid')!.getBoundingClientRect().width,
      };
    });
  }

  test('đối chứng dương: đúng hai nút, "Làm lại" trước "Xem kết quả"', async ({ page }) => {
    await open(page, 1440);
    const btns = doneCard(page).locator('.grid button');
    await expect(btns).toHaveCount(2);
    await expect(btns.nth(0)).toHaveText('Làm lại');
    await expect(btns.nth(1)).toContainText('Xem kết quả');
    // Bỏ icon khỏi nút "Làm lại" (quyết 2026-12-15) — nút chính vẫn giữ icon.
    await expect(btns.nth(0).locator('svg')).toHaveCount(0);
    await expect(btns.nth(1).locator('svg')).not.toHaveCount(0);
  });

  /**
   * Tỉ lệ 1:2 ở các bề ngang mà hàng còn giữ được một dòng.
   *
   * 1440px là mốc ĐÁNG GIÁ NHẤT: đó là khổ desktop thường gặp và cũng là chỗ
   * hàng CHẬT NHẤT trong nhóm một dòng (ô 1/3 chỉ 66px, nút cần 58px). Bản
   * trước xuống dòng đúng ở đây.
   */
  for (const width of [1024, 1280, 1440, 1920]) {
    test(`${width}px: hai nút CÙNG MỘT HÀNG, tỉ lệ 1/3 — 2/3`, async ({ page }) => {
      await open(page, width);
      const m = await measure(page);
      expect(m.count).toBe(2);
      expect(m.oneLine, `hàng ${Math.round(m.rowW)}px bị xuống dòng`).toBe(true);
      // 2/3 chia 1/3 = 2. Sai số cho phép 0,2 vì `gap` 8px không chia hết cho 3.
      expect(m.widths[1] / m.widths[0]).toBeGreaterThan(1.8);
      expect(m.widths[1] / m.widths[0]).toBeLessThan(2.25);
      expect(m.clipped, 'có chữ bị cắt trong hộp nút').toBe(0);
    });
  }

  /**
   * Màn điện thoại: thẻ nằm trong lưới 2 cột nên chỉ rộng ~173px, hàng nút còn
   * 124px trong khi "Xem kết quả" một mình đã cần 116px. Ép một hàng ở đó thì
   * chữ của nút CHÍNH bị cắt — nên hai nút xếp dọc, và điều phải gác là KHÔNG
   * CÓ CHỮ NÀO BỊ CẮT.
   */
  for (const width of [375, 768]) {
    test(`${width}px: thẻ hẹp thì xếp dọc, không chữ nào bị cắt`, async ({ page }) => {
      await open(page, width);
      const m = await measure(page);
      expect(m.count).toBe(2);
      expect(m.oneLine).toBe(false);
      expect(m.widths[0]).toBeCloseTo(m.widths[1], 0);
      expect(m.clipped).toBe(0);
    });
  }

  /**
   * MỌI nút trên lưới cao bằng nhau, kể cả giữa thẻ hai nút và thẻ một nút
   * (quyết 2026-12-15, người dùng) — nếu không cả lưới trông so le.
   *
   * Đo ở 1440px vì đó là bề ngang có cả hai loại thẻ trên một màn.
   */
  test('mọi nút trong lưới cao bằng nhau, kể cả thẻ một nút', async ({ page }) => {
    await open(page, 1440);
    const heights = await page
      .locator('app-test-card button')
      .evaluateAll((els) => [
        ...new Set(els.map((e) => Math.round(e.getBoundingClientRect().height * 2) / 2)),
      ]);
    expect(heights).toHaveLength(1);
  });

  test('bấm "Làm lại" hỏi lại trước, chưa rời màn', async ({ page }) => {
    await open(page, 1440);
    await doneCard(page).locator('.grid button').first().click();

    const hop = page.getByRole('dialog');
    await expect(hop).toBeVisible();
    await expect(hop).toContainText('Làm lại bài kiểm tra?');
    await expect(hop).toContainText('Kết quả của lần làm trước sẽ bị xóa');
    await expect(page).toHaveURL(new RegExp(`${LIST}$`));
  });

  test('"Hủy" đóng hộp và KHÔNG đi đâu cả', async ({ page }) => {
    await open(page, 1440);
    await doneCard(page).locator('.grid button').first().click();
    await page.getByRole('dialog').getByRole('button', { name: 'Hủy' }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(page).toHaveURL(new RegExp(`${LIST}$`));
  });

  /** Xác nhận xong là qua modal HƯỚNG DẪN rồi mới vào màn làm bài. */
  test('xác nhận "Làm lại" → modal hướng dẫn → Bắt đầu → màn làm bài', async ({ page }) => {
    await open(page, 1440);
    await doneCard(page).locator('.grid button').first().click();
    await page.getByRole('dialog').getByRole('button', { name: 'Làm lại' }).click();

    await expect(page.getByText('Hướng dẫn làm bài kiểm tra')).toBeVisible();
    await page.getByRole('button', { name: 'Bắt đầu' }).click();
    await expect(page).toHaveURL(/\/attempt$/);
  });

  test('bấm "Xem kết quả" đi thẳng màn kết quả, KHÔNG hỏi làm lại', async ({ page }) => {
    await open(page, 1440);
    await doneCard(page).locator('.grid button').nth(1).click();
    await expect(page).toHaveURL(/\/result$/);
  });
});

test.describe('Tự học › Kiểm tra — môn chưa có gói', () => {
  const lockedRows = (page: Page) => page.locator(`${SUBJECT_COLUMN} button`);
  const openRows = (page: Page) => page.locator(`${SUBJECT_COLUMN} a`);

  /**
   * Cột dọc chỉ hiện từ **900px bề ngang KHỐI**, mà project `Desktop Chrome`
   * ép viewport 1280×720 — ở đó khối nội dung hụt ngưỡng nên cột bị
   * `display:none` và mọi phép đo hình học ra 0 (đo 2026-12-15: ổ khoá cách
   * mép phải đúng 0px, SVG icon môn báo `hidden`). Vì vậy mọi ca dưới đây tự
   * đặt 1440×900 — đúng quy ước "ca nào đo pixel thì tự đặt viewport".
   */
  async function openColumn(page: Page, width = 1440) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(LIST);
    await expect(page.locator('app-test-card')).toHaveCount(20);
    await expect(lockedRows(page).first()).toBeVisible();
  }

  /**
   * Hai hàm đo màu, tiêm vào trang bằng `eval` vì `page.evaluate` không mang
   * theo được hàm ngoài phạm vi của nó.
   *
   * - `lum(color)`: độ sáng tương đối WCAG của một chuỗi `rgb(...)`.
   * - `bgLum(el)`: độ sáng của nền THẬT SỰ nhìn thấy sau một phần tử — nền của
   *   chính nó nếu đục, không thì nền của tổ tiên đục gần nhất. Phải leo lên
   *   như vậy vì dòng môn KHÔNG có nền riêng, và `ol-card` cũng không: nền
   *   trắng nằm ở một thẻ con bên trong nó (xem bảng "lệch Figma / olkit
   *   thiếu" trong tài liệu màn này). Đọc thẳng `backgroundColor` của một
   *   trong hai sẽ ra `rgba(0, 0, 0, 0)` → độ sáng 0 → kết luận ngược hẳn.
   */
  const COLOR_TOOLS = `{
    lum: (color) => {
      const ch = (v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
      const p = (color.match(/[0-9.]+/g) || []).map(Number);
      return p.length < 3 ? 1 : 0.2126 * ch(p[0]) + 0.7152 * ch(p[1]) + 0.0722 * ch(p[2]);
    },
    bgLum: function (el) {
      for (let n = el; n; n = n.parentElement) {
        const bg = getComputedStyle(n).backgroundColor;
        const p = (bg.match(/[0-9.]+/g) || []).map(Number);
        if (p.length >= 3 && (p.length > 3 ? p[3] : 1) > 0.9) return this.lum(bg);
      }
      return 1;
    },
  }`;

  test('đối chứng dương: cột đủ 12 môn, 8 dòng mở + 4 dòng khoá', async ({ page }) => {
    await openColumn(page);
    await expect(page.locator(`${SUBJECT_COLUMN} > *`)).toHaveCount(SUBJECT_COUNT);
    await expect(openRows(page)).toHaveCount(OPEN_SUBJECTS);
    await expect(lockedRows(page)).toHaveCount(LOCKED_SUBJECTS);
    // Môn khoá đứng ĐÚNG CHỖ của nó trong thứ tự môn, không bị dồn xuống cuối
    // — ở đây 4 môn khoá vốn là 4 môn cuối, nên phép đo thật là: tên khớp.
    await expect(lockedRows(page).first()).toContainText('Giáo dục kinh tế và Pháp luật');
  });

  /**
   * Dấu hiệu nhìn thấy được của môn chưa có gói là CHỮ NHẠT, không phải nền
   * (quyết 2026-12-15, người dùng). Ca này gác cả hai vế:
   *
   * 1. chữ dòng khoá nhạt hơn hẳn chữ dòng thường — đo bằng độ sáng tương đối
   *    WCAG của màu đã dựng, nên đổi `text-body-subtle` sang token khác mà vẫn
   *    nhạt hơn thì ca vẫn xanh;
   * 2. dòng khoá KHÔNG có nền riêng — đây là phần dễ quay lại nhất, vì bản đầu
   *    có `bg-neutral-tertiary` và chỉ cần một lần revert là nó về.
   *
   * Kèm phép đo tương phản: "nhạt" không được nhạt tới mức không đọc nổi. Tên
   * môn là chữ thường nên ngưỡng là 4,5:1 (WCAG AA).
   */
  test('chữ dòng khoá nhạt hơn dòng thường, và dòng khoá KHÔNG có nền riêng', async ({ page }) => {
    await openColumn(page);
    const do_ = await page.evaluate(
      ([column, toolsSrc]) => {
        const t = eval(`(${toolsSrc})`) as {
          lum: (c: string) => number;
          bgLum: (el: Element) => number;
        };
        const nav = document.querySelector(column as string)!;
        const khoa = nav.querySelector('button')!;
        // `:not(.active)` là phần KHÔNG bỏ được: môn đầu cột (Toán) là môn
        // đang mở nên mang chữ `text-fg-brand` + nền `bg-brand-soft` — lấy
        // nhầm nó thì đang so với một trạng thái khác hẳn.
        const mo = nav.querySelector('a:not(.active)')!;
        const chu = (el: Element) =>
          getComputedStyle(el.matches('.truncate') ? el : el.querySelector('.truncate')!).color;
        const nen = t.bgLum(khoa);
        const sangChuKhoa = t.lum(chu(khoa));
        return {
          sangChuKhoa,
          sangChuMo: t.lum(chu(mo)),
          // Nền của CHÍNH dòng khoá, không leo lên tổ tiên: phải trong suốt.
          nenRieng: getComputedStyle(khoa).backgroundColor,
          tuongPhan: (Math.max(nen, sangChuKhoa) + 0.05) / (Math.min(nen, sangChuKhoa) + 0.05),
        };
      },
      [SUBJECT_COLUMN, COLOR_TOOLS] as const,
    );
    // Chế độ sáng: nhạt hơn = độ sáng CAO hơn.
    expect(do_.sangChuKhoa).toBeGreaterThan(do_.sangChuMo);
    expect(do_.nenRieng).toMatch(/rgba\(0, 0, 0, 0\)|transparent/);
    expect(do_.tuongPhan).toBeGreaterThanOrEqual(4.5);
  });

  /** Icon môn là hình nhiều màu, chỉ có MỘT bản — không được làm mờ hay xám. */
  test('icon môn ở dòng khoá vẫn vẽ đủ màu, không bị làm mờ', async ({ page }) => {
    await openColumn(page);
    const icon = lockedRows(page).first().locator('ol-icon').first();
    await expect(icon.locator('svg')).toBeVisible();
    expect(await icon.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
    expect(await icon.evaluate((el) => getComputedStyle(el).filter)).toBe('none');
  });

  test('ổ khoá nằm sát MÉP PHẢI dòng, không chồng lên tên môn', async ({ page }) => {
    await openColumn(page);
    const do_ = await lockedRows(page)
      .first()
      .evaluate((row) => {
        const icons = [...row.querySelectorAll('ol-icon')];
        const khoa = icons[icons.length - 1].getBoundingClientRect();
        const ten = row.querySelector('span > span:last-child')!.getBoundingClientRect();
        const dong = row.getBoundingClientRect();
        return {
          cachPhai: dong.right - khoa.right,
          sauTen: khoa.left >= ten.right,
          giuaDoc: Math.abs((khoa.top + khoa.bottom) / 2 - (dong.top + dong.bottom) / 2),
        };
      });
    // `px-3` = 12px đệm phải; cho phép lệch 1px do làm tròn khi thu phóng.
    expect(do_.cachPhai).toBeGreaterThan(0);
    expect(do_.cachPhai).toBeLessThan(14);
    expect(do_.sauTen).toBe(true);
    expect(do_.giuaDoc).toBeLessThan(1);
  });

  /**
   * Liên kết chết vẫn mở được bằng chuột giữa hay "Mở ở tab mới" — tức người
   * học vẫn vào được danh sách đề bằng đường vòng. Không được có href nào trỏ
   * tới môn khoá, ở BẤT KỲ đâu trên màn.
   */
  /**
   * Dòng khoá tự dựng hình học của nó (hằng `ROW_SHAPE`, chép từ
   * `itemClasses()` của `ol-sidebar-item`) nên hai loại dòng có thể trôi khỏi
   * nhau mà không guard nào thấy — build vẫn xanh, chỉ cột trông so le. Ca này
   * là chỗ bắt: lệch một bậc đệm (`py-2.5` → `py-2`) là 4px, lệch cỡ chữ cũng
   * vài px, đều vượt ngưỡng 0,5px dưới đây.
   */
  test('dòng khoá cao và thụt lề ĐÚNG BẰNG dòng thường', async ({ page }) => {
    await openColumn(page);
    const do_ = await page.locator(SUBJECT_COLUMN).evaluate((nav) => {
      const o = [...nav.children].map((r) => r.getBoundingClientRect());
      // Đo ở chính THẺ CHỮ của mỗi dòng (`.truncate` — cả hai nhánh đều có),
      // không đo ở thẻ ngoài: host `<ol-sidebar-item>` không mang `text-sm`
      // (lớp đó nằm ở thẻ <a> bên trong) nên đo nhầm sẽ ra 16px và ca này đỏ
      // oan trong khi cột vẫn khớp.
      const chu = [...nav.children].map((r) => {
        const el = r.matches('.truncate') ? r : r.querySelector('.truncate')!;
        return getComputedStyle(el).fontSize;
      });
      return {
        cao: [...new Set(o.map((r) => Math.round(r.height * 2) / 2))],
        trai: [...new Set(o.map((r) => Math.round(r.left * 2) / 2))],
        rong: [...new Set(o.map((r) => Math.round(r.width * 2) / 2))],
        chu: [...new Set(chu)],
      };
    });
    expect(do_.cao).toHaveLength(1);
    expect(do_.trai).toHaveLength(1);
    expect(do_.rong).toHaveLength(1);
    expect(do_.chu).toHaveLength(1);
  });

  test('không có đường vòng: không href nào trỏ tới môn khoá', async ({ page }) => {
    await openColumn(page);
    const hrefs = await page
      .locator('a[href]')
      .evaluateAll((els) => els.map((e) => e.getAttribute('href') ?? ''));
    for (const ma of ['KTPLTHPT', 'QPANTHPT', 'CNTHPT', 'TINTHPT']) {
      expect(hrefs.filter((h) => h.includes(ma))).toEqual([]);
    }
  });

  test('bấm dòng khoá thì hiện hộp thông báo và KHÔNG rời màn', async ({ page }) => {
    await openColumn(page);
    const ten = (await lockedRows(page).last().innerText()).trim();
    await lockedRows(page).last().click();

    const hop = page.getByRole('dialog');
    await expect(hop).toBeVisible();
    await expect(hop).toContainText('Môn học chưa được mở');
    await expect(hop).toContainText(ten);
    await expect(page).toHaveURL(new RegExp(`${LIST}$`));
    // Danh sách đề phía sau không đổi — vẫn là môn cũ.
    await expect(page.getByText('1–20 trong 412')).toBeVisible();
  });

  /**
   * Dòng khoá là <button> chứ không phải <div>: Tab tới được, Enter bấm được.
   * `ol-sidebar-item` bỏ `routerLink` sẽ dựng <div> — ca này bắt đúng lỗi đó.
   */
  test('bàn phím tới được dòng khoá và Enter mở hộp', async ({ page }) => {
    await openColumn(page);
    await lockedRows(page).first().focus();
    await expect(lockedRows(page).first()).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog')).toBeVisible();
  });

  test('Esc đóng hộp, bấm lại mở lại được', async ({ page }) => {
    await openColumn(page);
    await lockedRows(page).first().click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();

    await lockedRows(page).first().click();
    await expect(page.getByRole('dialog')).toBeVisible();
  });

  test('"Xem gói học tập" đóng hộp rồi sang trang Hồ sơ', async ({ page }) => {
    await openColumn(page);
    await lockedRows(page).first().click();
    await page.getByRole('button', { name: 'Xem gói học tập' }).click();
    await expect(page).toHaveURL(/\/onluyenv4\/profile$/);
    await expect(page.getByRole('dialog')).toBeHidden();
  });

  /**
   * Màn hẹp dùng ô chọn thay cho cột dọc. Mục khoá vẫn CHỌN được (mục
   * `disabled` của `ol-select` không phát sự kiện nào, người học bấm vào mà
   * màn hình đứng im), nhưng chọn xong thì ô phải TRỞ LẠI môn đang xem.
   */
  test('màn hẹp: chọn môn khoá ở ô chọn thì mở hộp và ô trở lại môn cũ', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 900 });
    await page.goto(LIST);
    await expect(page.locator('app-test-card')).toHaveCount(20);

    const select = page.locator('app-subject-list:visible ol-select');
    await expect(select).toContainText('Toán');
    await select.click();
    await page.getByRole('option', { name: 'Tin học' }).click();

    await expect(page.getByRole('dialog')).toContainText('Tin học');
    await expect(page).toHaveURL(new RegExp(`${LIST}$`));
    await page.getByRole('button', { name: 'Đóng', exact: true }).click();
    await expect(select).toContainText('Toán');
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
