import { test, expect, type Page } from '@playwright/test';

/**
 * Tự học › Bài giảng › Chi tiết khoá học —
 * `/onluyenv4/self-study/lessons/course-detail`.
 *
 * Route con của `self-study` nằm NGOÀI vòng quét của `all-pages-health` (bộ đó
 * chỉ đọc route cấp một), nên file này gác thay — cùng lý do với
 * `onluyenv4-self-study-lessons.spec.ts`.
 *
 * Ba thứ ở màn này CHỈ đo được trên trình duyệt thật: khung app có thật sự
 * nhường trọn bề ngang không (`chrome: 'player'` — jsdom không dựng khung),
 * mục lục bên phải có cuộn riêng hay kéo cả trang, và bố cục có tràn ngang ở
 * bề ngang nào không.
 */

const URL = '/onluyenv4/self-study/lessons/course-detail';
const WIDTHS = [320, 375, 768, 1024, 1280, 1440, 1920];

async function open(page: Page, width: number, url = URL, height = 900) {
  await page.setViewportSize({ width, height });
  await page.goto(url);
  await expect(page.locator('app-course-player-bar')).toBeVisible();
}

test.describe('Tự học › Chi tiết khoá học', () => {
  test('đối chứng dương: thanh trên, khung phát và mục lục cùng hiện', async ({ page }) => {
    await open(page, 1440);
    await expect(page.locator('app-course-player-bar')).toContainText('Thoát');
    await expect(page.locator('app-course-video')).toBeVisible();
    await expect(page.locator('app-course-outline')).toContainText('Toán - Lớp 12 - KNTT');
    await expect(page.locator('app-course-outline h3').first()).toContainText('Chương 1');
  });

  test('khung app nhường trọn bề ngang — không menu trái, không navbar đáy', async ({ page }) => {
    await open(page, 1440);
    await expect(page.locator('app-sidebars')).toHaveCount(0);
    const left = await page
      .locator('app-course-player-bar')
      .evaluate((el) => el.getBoundingClientRect().left);
    expect(left).toBeLessThan(20);
  });

  /**
   * Cột nội dung của khung KHÔNG còn lề nào ở màn này (người dùng
   * 2026-12-08): thanh trên chạy SÁT mép trên và hai mép bên, như thanh của
   * một trình phát thật. Đo ở trình duyệt vì đây là lề thật sau khi dựng, còn
   * unit test chỉ khoá được tên lớp.
   */
  test('cột nội dung không còn lề — thanh trên chạy sát mép', async ({ page }) => {
    await open(page, 1440);
    const box = await page.evaluate(() => {
      const column = document.querySelector('div.flex.min-h-screen') as HTMLElement;
      const style = getComputedStyle(column);
      const bar = document.querySelector('app-course-player-bar')!.getBoundingClientRect();
      return {
        padding: [style.paddingTop, style.paddingRight, style.paddingBottom, style.paddingLeft],
        barTop: Math.round(bar.top),
        barLeft: Math.round(bar.left),
        barRight: Math.round(bar.right),
        width: window.innerWidth,
      };
    });
    expect(box.padding).toEqual(['0px', '0px', '0px', '0px']);
    expect(box.barTop).toBe(0);
    expect(box.barLeft).toBe(0);
    expect(box.barRight).toBe(box.width);
  });

  test('bấm một mục trong mục lục thì đổi mục đang phát và ghi vào đường dẫn', async ({ page }) => {
    await open(page, 1440);
    const title = 'Dạng 1. Xét tính đơn điệu của hàm số';
    const row = page.locator('app-course-outline ul li button').nth(2);
    await row.click();

    await expect(page).toHaveURL(/lesson=c1-u1-l3/);
    await expect(row).toHaveAttribute('aria-current', 'true');
    await expect(page.locator('app-course-player-bar p')).toContainText(title);
  });

  /**
   * Bảy loại mục (quyết 2026-12-08). Màn mẫu là chỗ DUY NHẤT xem được cả bảy
   * icon cạnh nhau, nên ca này đo trên trình duyệt thật: icon lấy từ registry
   * nên jsdom không vẽ ra được, chỉ ở đây mới biết bảy hình có khác nhau thật
   * hay không.
   */
  test('mục lục có đủ bảy loại mục, mỗi loại một icon riêng', async ({ page }) => {
    await open(page, 1440);
    const labels = await page
      .locator('app-course-outline ul li button .sr-only')
      .evaluateAll((els) => [...new Set(els.map((el) => (el.textContent ?? '').trim()))]);
    expect(labels.sort()).toEqual(
      ['Media.', 'Kiểm tra.', 'Speaking.', 'Tài liệu.', 'Tương tác.', 'Tự luyện.', 'Video.'].sort(),
    );

    // Bảy hình SVG KHÁC NHAU — icon là dấu hiệu duy nhất cho mắt từ lúc gỡ
    // chip loại mục, hai loại trùng hình là mất hẳn thông tin đó.
    //
    // Chỉ lấy icon ĐẦU của vòng tròn: icon thứ hai (nếu có) là dấu tích "đã
    // học", chung một hình ở mọi hàng. Và phải `poll` — SVG nạp từ registry
    // bằng fetch, đo ngay sau khi mở trang thì mọi hàng còn rỗng như nhau.
    await expect
      .poll(() =>
        page
          .locator('app-course-outline ul li button > span > ol-icon:first-child svg')
          .evaluateAll((els) => new Set(els.map((el) => el.innerHTML)).size),
      )
      .toBe(7);
  });

  test('mục không phải video hiện tấm chờ mang ĐÚNG tên loại của nó', async ({ page }) => {
    await open(page, 1440);
    await page.getByRole('button', { name: /Sơ đồ tư duy/ }).click();
    await expect(page.locator('app-course-video')).toContainText('Mục Tài liệu đang được xây dựng');

    await page.getByRole('button', { name: /Kiểm tra 15 phút/ }).click();
    await expect(page.locator('app-course-video')).toContainText('Mục Kiểm tra đang được xây dựng');
  });

  /**
   * Các mục cùng một bài thụt vào và nối nhau bằng đường dọc (người dùng
   * 2026-12-08). Hình học thật chỉ đo được ở đây — jsdom không tính CSS, spec
   * chỉ khoá được tên lớp.
   */
  test('mục cùng bài thụt vào so với tên bài và có đường dọc nối', async ({ page }) => {
    await open(page, 1440);
    const geometry = await page.evaluate(() => {
      const unit = document.querySelector('app-course-outline h4') as HTMLElement;
      const list = unit.nextElementSibling as HTMLElement;
      const row = list.querySelector('li button') as HTMLElement;
      const tick = getComputedStyle(list.querySelector('li') as HTMLElement, '::before');
      return {
        unitLeft: unit.getBoundingClientRect().left,
        rowLeft: row.getBoundingClientRect().left,
        rail: parseFloat(getComputedStyle(list).borderLeftWidth),
        tickWidth: parseFloat(tick.width),
      };
    });
    expect(geometry.rowLeft).toBeGreaterThan(geometry.unitLeft + 8);
    expect(geometry.rail).toBeGreaterThan(0);
    expect(geometry.tickWidth).toBeGreaterThan(0);
  });

  /**
   * Mục đang học sống trên ĐƯỜNG DẪN, nên F5 phải mở lại đúng mục đó. Ca này
   * chỉ đo được ở trình duyệt thật — unit test không tải lại trang.
   */
  test('tải lại trang thì vẫn ở đúng mục đang học', async ({ page }) => {
    await open(page, 1440, `${URL}?lesson=c1-u2-l2`);
    await page.reload();
    await expect(page.locator('app-course-outline [aria-current="true"]')).toContainText(
      'Dạng 1. Tìm GTLN, GTNN của hàm số trên một đoạn',
    );
  });

  test('tắt công tắc "Xem mục lục" thì cột phải biến mất, khung phát rộng ra', async ({ page }) => {
    await open(page, 1440);
    const video = page.locator('app-course-video');
    const before = (await video.boundingBox())!.width;

    await page.locator('app-course-player-bar ol-toggle label').click();
    await expect(page.locator('app-course-outline')).toHaveCount(0);
    expect((await video.boundingBox())!.width).toBeGreaterThan(before);
  });

  /**
   * Thời lượng là dữ liệu SINH theo vị trí mục (`core/data/course-detail-data.ts`),
   * nên ca này khớp theo DẠNG `m:ss / m:ss` chứ không ghim một con số — ghim
   * số thì đổi công thức sinh là ca đỏ dù màn vẫn đúng.
   */
  test('bấm phát thì đồng hồ chạy', async ({ page }) => {
    await open(page, 1440);
    const clock = page.locator('app-course-video span.tabular-nums');
    await expect(clock).toHaveText(/^0:00 \/ \d+:\d{2}$/);
    const total = ((await clock.textContent()) ?? '').split('/')[1].trim();

    await page.locator('app-course-video button').first().click();
    await expect(clock).toHaveText(new RegExp(`^0:0[1-9] / ${total}$`), { timeout: 5000 });
  });

  test('Thoát quay về danh sách khoá học', async ({ page }) => {
    await open(page, 1440);
    await page.locator('app-course-player-bar button').first().click();
    await expect(page).toHaveURL(/\/onluyenv4\/self-study\/lessons$/);
  });

  /**
   * Đường dẫn không mang mã khoá nên không có mã sai để xử lý — nhánh "không
   * tìm thấy khoá học" đã gỡ cùng `:courseId` (2026-12-08). Đường dẫn cũ kiểu
   * `lessons/math` nay rơi vào route bắt hết của khung app.
   */
  test('màn LUÔN có nội dung, không còn trạng thái "không tìm thấy khoá học"', async ({ page }) => {
    await open(page, 1440);
    await expect(page.locator('app-page-state')).toHaveCount(0);
    await expect(page.locator('app-course-video')).toHaveCount(1);
  });

  /**
   * Mục lục dài ~30 mục. Ở bố cục hai cột, DANH SÁCH bên trong thẻ phải tự
   * cuộn — cuộn cả thẻ thì đầu thẻ trôi mất, cuộn cả trang thì khung video
   * trôi mất khỏi màn hình.
   */
  test('từ 1024px: danh sách cuộn riêng bên trong thẻ', async ({ page }) => {
    await open(page, 1440);
    const list = page.locator('app-course-outline nav > div');
    const scrollable = await list.evaluate(
      (el) => el.scrollHeight > el.clientHeight && getComputedStyle(el).overflowY,
    );
    expect(scrollable).toBe('auto');
  });

  /** Thẻ hẹp 352px: thanh cuộn chiếm chỗ thì nhãn thời lượng bị đẩy sát chữ. */
  test('danh sách KHÔNG hiện thanh cuộn', async ({ page }) => {
    await open(page, 1440);
    const barWidth = await page
      .locator('app-course-outline nav > div')
      .evaluate((el) => el.offsetWidth - el.clientWidth);
    expect(barWidth).toBe(0);
  });

  test('dưới 1024px: mục lục xuống dưới khung phát, không cuộn lồng', async ({ page }) => {
    await open(page, 768);
    const video = (await page.locator('app-course-video').boundingBox())!;
    const outline = (await page.locator('app-course-outline').boundingBox())!;
    expect(outline.y).toBeGreaterThan(video.y + video.height - 1);

    // Danh sách vẫn khai `overflow-y: auto` nhưng KHÔNG bị chặn chiều cao nên
    // nó dài hết nội dung và không có gì để cuộn — cả trang cuộn chung.
    const list = page.locator('app-course-outline nav > div');
    expect(await list.evaluate((el) => el.scrollHeight - el.clientHeight)).toBe(0);
  });

  /**
   * Đầu thẻ đứng yên khi cuộn. CHỈ đo được ở trình duyệt thật: jsdom không
   * dựng vùng cuộn nên unit test chỉ khoá được tên lớp.
   */
  test('hai cột: cuộn danh sách thì đầu thẻ vẫn đứng nguyên chỗ', async ({ page }) => {
    await open(page, 1440);
    const header = page.locator('app-course-outline nav > header');
    const before = (await header.boundingBox())!.y;

    await page.locator('app-course-outline nav > div').evaluate((el) => el.scrollTo(0, 600));
    const after = (await header.boundingBox())!.y;

    expect(after).toBe(before);
  });

  /**
   * Một cột: thanh trên cũng dính (z-30). Mốc dính của đầu thẻ lấy từ chiều
   * cao ĐO ĐƯỢC của thanh — ca này ghim phép đo đó vào hình học thật.
   */
  test('một cột: đầu thẻ dính SÁT DƯỚI thanh trên, không hở và không bị che', async ({ page }) => {
    await open(page, 768);
    await page.mouse.wheel(0, 900);
    await page.waitForTimeout(300);

    const bar = (await page.locator('app-course-player-bar').boundingBox())!;
    const header = (await page.locator('app-course-outline nav > header').boundingBox())!;
    expect(header.y).toBeGreaterThanOrEqual(bar.y + bar.height - 1);
    expect(header.y).toBeLessThanOrEqual(bar.y + bar.height + 1);
  });

  /**
   * Đầu thẻ là mặt VÀNG CỐ ĐỊNH ở cả hai chế độ, nên chữ phải tối ở cả hai.
   * Token lật màu theo chế độ (`text-heading`, `text-fg-warning-strong`) từng
   * cho ra 1,83:1 ở chế độ tối — gần như không đọc được, mà unit test không
   * thấy vì jsdom không tính CSS.
   */
  for (const scheme of ['light', 'dark'] as const) {
    test(`chữ trên đầu thẻ đọc được — chế độ ${scheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await open(page, 1440);

      const ratios = await page.evaluate(() => {
        /** Độ sáng tương đối WCAG của một màu `rgb(...)`. */
        const luminance = (color: string) => {
          const [r, g, b] = color
            .match(/[0-9.]+/g)!
            .slice(0, 3)
            .map(Number);
          const channel = (v: number) => {
            const x = v / 255;
            return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
          };
          return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
        };
        const header = document.querySelector('app-course-outline nav > header') as HTMLElement;
        // Nền là CHUYỂN MÀU nên nằm ở `background-image`; `background-color`
        // của khối trong suốt, đo nó sẽ luôn ra 0 và ca thử thành vô nghĩa.
        const stops = (getComputedStyle(header).backgroundImage.match(/rgba?\([^)]*\)/g) ?? []).map(
          luminance,
        );
        const contrast = (el: Element) => {
          const text = luminance(getComputedStyle(el).color);
          // Lấy điểm dừng TỆ nhất: chữ phải đọc được trên cả dải, không chỉ
          // ở chỗ nó tình cờ đang nằm.
          return Math.min(
            ...stops.map((bg) => (Math.max(text, bg) + 0.05) / (Math.min(text, bg) + 0.05)),
          );
        };
        return {
          stops: stops.length,
          title: contrast(header.querySelector('h2')!),
          meta: contrast(header.querySelector('p')!),
        };
      });

      expect(ratios.stops).toBeGreaterThanOrEqual(2);
      expect(ratios.title).toBeGreaterThanOrEqual(4.5);
      expect(ratios.meta).toBeGreaterThanOrEqual(4.5);
    });
  }

  test('gập một chương thì mục của chương đó biến mất, chương khác giữ nguyên', async ({
    page,
  }) => {
    await open(page, 1440);
    const rows = page.locator('app-course-outline ul li button');
    const chapters = page.locator('app-course-outline h3 button');
    const before = await rows.count();

    await chapters.first().click();
    await expect(chapters.first()).toHaveAttribute('aria-expanded', 'false');
    expect(await rows.count()).toBeLessThan(before);
    await expect(chapters.nth(1)).toHaveAttribute('aria-expanded', 'true');

    await chapters.first().click();
    await expect(chapters.first()).toHaveAttribute('aria-expanded', 'true');
    expect(await rows.count()).toBe(before);
  });

  test.describe('không tràn ngang ở mọi bề ngang', () => {
    for (const width of WIDTHS) {
      test(`${width}px`, async ({ page }) => {
        await open(page, width);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow).toBe(0);
      });
    }
  });

  test('không lỗi console khi mở màn và đổi mục', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    await open(page, 1440);
    await page.locator('app-course-outline ul li button').nth(5).click();
    await expect(page).toHaveURL(/lesson=/);
    expect(errors).toEqual([]);
  });
});
