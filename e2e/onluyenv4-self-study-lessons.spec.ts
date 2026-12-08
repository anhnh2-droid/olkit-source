import { test, expect, type Page } from '@playwright/test';

/**
 * Tự học › Bài giảng — `/onluyenv4/self-study/lessons`.
 *
 * Route con của `self-study` nằm NGOÀI vòng quét của `all-pages-health` (bộ đó
 * chỉ đọc route cấp một), nên file này gác thay — cùng lý do với
 * `onluyenv4-self-study-tests.spec.ts`.
 *
 * Hai thứ ở màn này CHỈ đo được trên trình duyệt thật, unit test trên jsdom
 * không thấy: ảnh bìa có tải được không, và tên khoá dài có tràn khỏi thẻ
 * không (`line-clamp` phụ thuộc `display` thật, jsdom không tính).
 */

const URL = '/onluyenv4/self-study/lessons';
const WIDTHS = [320, 375, 768, 1024, 1280, 1440, 1920];

/** Mỗi môn đúng một khoá — 12 môn THPT. */
const COURSE_COUNT = 12;

async function open(page: Page, width: number, height = 900) {
  await page.setViewportSize({ width, height });
  await page.goto(URL);
  await expect(page.locator('app-course-card')).toHaveCount(COURSE_COUNT);
}

test.describe('Tự học › Bài giảng', () => {
  test('đối chứng dương: đầu trang có tiêu đề + khối lớp, 12 thẻ xếp theo môn', async ({
    page,
  }) => {
    await open(page, 1280);
    const hero = page.locator('app-lessons-hero');
    await expect(hero.getByRole('heading', { name: 'Bài giảng', level: 1 })).toBeVisible();
    await expect(hero.locator('span.rounded-full')).toContainText('Lớp 12');
    await expect(page.locator('app-course-card h3').first()).toHaveText('Toán 12');
    await expect(page.locator('app-course-card h3').last()).toHaveText('Tin học 12');
  });

  test('mỗi môn CHỈ một thẻ — không môn nào xuất hiện hai lần', async ({ page }) => {
    await open(page, 1280);
    const names = await page.locator('app-course-card h3').allInnerTexts();
    expect(new Set(names).size).toBe(COURSE_COUNT);
  });

  /**
   * Đầu trang là khối nền tối ở CẢ hai chế độ (bậc màu số, không phải token
   * ngữ nghĩa). Đo màu thật đã dựng: jsdom không tính CSS nên unit test chỉ
   * khoá được tên class, không khoá được màu ra sau cùng.
   */
  for (const scheme of ['light', 'dark'] as const) {
    test(`chữ đầu trang đọc được trên nền chuyển màu — chế độ ${scheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await open(page, 1280);
      const luminance = await page.evaluate(() => {
        /** Độ sáng tương đối WCAG của một màu `rgb(...)`. */
        const toLuminance = (color: string) => {
          const [r, g, b] = color
            .match(/[0-9]+/g)!
            .slice(0, 3)
            .map(Number);
          const channel = (v: number) => {
            const x = v / 255;
            return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
          };
          return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
        };
        const hero = document.querySelector('app-lessons-hero section') as HTMLElement;
        const title = hero.querySelector('h1') as HTMLElement;
        // Nền là CHUYỂN MÀU nên nằm ở `background-image`; `background-color`
        // của khối trong suốt, đo nó sẽ luôn ra 0 và ca thử thành vô nghĩa.
        const stops = getComputedStyle(hero).backgroundImage.match(/rgba?\([^)]*\)/g) ?? [];
        return {
          stopCount: stops.length,
          // Điểm dừng SÁNG NHẤT của dải: tối thì cả dải tối.
          brightestStop: Math.max(...stops.map(toLuminance)),
          text: toLuminance(getComputedStyle(title).color),
        };
      });
      // Nền tối ở mọi điểm dừng, chữ sáng — không được lật ở chế độ nào.
      expect(luminance.stopCount).toBeGreaterThanOrEqual(2);
      expect(luminance.brightestStop).toBeLessThan(0.25);
      expect(luminance.text).toBeGreaterThan(0.8);
    });
  }

  test('khung KHÔNG vẽ tiêu đề lần hai — chỉ một chữ "Bài giảng" cỡ h1', async ({ page }) => {
    await open(page, 1280);
    await expect(page.getByRole('heading', { name: 'Bài giảng', level: 1 })).toHaveCount(1);
  });

  test('mọi ảnh bìa tải được — không thẻ nào rơi về ô dự phòng', async ({ page }) => {
    await open(page, 1280);
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            [...document.querySelectorAll('app-course-card img')].filter(
              (i) => (i as HTMLImageElement).complete,
            ).length,
        ),
      )
      .toBe(COURSE_COUNT);
    const broken = await page.evaluate(
      () =>
        [...document.querySelectorAll('app-course-card img')].filter(
          (i) => (i as HTMLImageElement).naturalWidth === 0,
        ).length,
    );
    expect(broken).toBe(0);
  });

  /**
   * MỌI thẻ trỏ về cùng một màn khoá mẫu (quyết 2026-12-08) — đường dẫn không
   * còn mã khoá.
   */
  test('bấm thẻ nào cũng vào màn khoá mẫu dùng chung', async ({ page }) => {
    await open(page, 1280);
    const links = await page
      .locator('app-course-card a')
      .evaluateAll((els) => els.map((el) => el.getAttribute('href')));
    expect(new Set(links).size).toBe(1);

    await page.locator('app-course-card a').nth(3).click();
    await expect(page).toHaveURL(/\/onluyenv4\/self-study\/lessons\/course-detail$/);
  });

  /**
   * Tên môn dài nhất ("Giáo dục quốc phòng và an ninh 12") là ca chặn: ở cột
   * hẹp nó cần ba dòng, `line-clamp-2` phải cắt gọn trong thẻ chứ không đẩy
   * chữ tràn ra ngoài khung.
   */
  test.describe('tên khoá dài không tràn khỏi thẻ', () => {
    for (const width of WIDTHS) {
      test(`${width}px`, async ({ page }) => {
        await open(page, width);
        const spilled = await page.evaluate(() =>
          [...document.querySelectorAll('app-course-card h3')]
            .filter((title) => {
              const frame = title.closest('ol-card')!.firstElementChild as HTMLElement;
              return (
                title.getBoundingClientRect().bottom > frame.getBoundingClientRect().bottom + 1
              );
            })
            .map((title) => (title.textContent ?? '').trim().slice(0, 40)),
        );
        expect(spilled).toEqual([]);
      });
    }
  });

  test.describe('không tràn ngang', () => {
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
});
