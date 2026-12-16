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

/**
 * Khoá người học CHƯA có gói — 4 môn trong dữ liệu mẫu
 * (`core/data/courses.json`, trường `hasPackage`). Thẻ của chúng là <button>
 * chứ không phải <a>, nên hai con số dưới đây chia nhau 12 thẻ của lưới.
 */
const LOCKED_COUNT = 4;
const OPEN_COUNT = COURSE_COUNT - LOCKED_COUNT;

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
   * MỌI thẻ ĐÃ CÓ GÓI trỏ về cùng một màn khoá mẫu (quyết 2026-12-08) — đường
   * dẫn không còn mã khoá. Thẻ chưa có gói không phải liên kết nên không nằm
   * trong phép đếm này.
   */
  test('bấm thẻ đã có gói là vào màn khoá mẫu dùng chung', async ({ page }) => {
    await open(page, 1280);
    const links = await page
      .locator('app-course-card a')
      .evaluateAll((els) => els.map((el) => el.getAttribute('href')));
    expect(links.length).toBe(OPEN_COUNT);
    expect(new Set(links).size).toBe(1);

    await page.locator('app-course-card a').nth(3).click();
    await expect(page).toHaveURL(/\/onluyenv4\/self-study\/lessons\/course-detail$/);
  });

  /**
   * Khoá chưa có gói (quyết 2026-12-15, người dùng).
   *
   * Ba thứ ở đây CHỈ đo được trên trình duyệt thật: nền nhạt của nút "Vào học"
   * là màu đã dựng (jsdom không tính CSS, unit test chỉ khoá được tên class),
   * ổ khoá có thật sự nằm giữa khung ảnh hay không là hình học, và hộp thông
   * báo có chặn được đường vào màn khoá hay không cần một bộ định tuyến thật.
   */
  test.describe('khoá chưa có gói', () => {
    const lockedCards = (page: Page) => page.locator('app-course-card button');

    test('đối chứng dương: lưới có cả thẻ mở lẫn thẻ khoá, đủ 12 môn', async ({ page }) => {
      await open(page, 1280);
      await expect(lockedCards(page)).toHaveCount(LOCKED_COUNT);
      await expect(page.locator('app-course-card a')).toHaveCount(OPEN_COUNT);
    });

    /**
     * Đo HÌNH HỌC chứ không so cây DOM: ca này đỏ cả khi ổ khoá vẫn nằm trong
     * thẻ <span> của nút mà bị đẩy tràn ra ngoài khung nút.
     */
    test('ổ khoá nằm gọn trong nút "Vào học", ngay trước chữ', async ({ page }) => {
      await open(page, 1280);
      const ket = await lockedCards(page)
        .first()
        .evaluate((card) => {
          const cta = [...card.querySelectorAll('span')].find((el) =>
            el.textContent?.includes('Vào học'),
          )!;
          const nut = cta.getBoundingClientRect();
          const khoa = cta.querySelector('ol-icon[name="lock"]')!.getBoundingClientRect();
          return {
            gon:
              khoa.left >= nut.left - 1 &&
              khoa.right <= nut.right + 1 &&
              khoa.top >= nut.top - 1 &&
              khoa.bottom <= nut.bottom + 1,
            // Ổ khoá đứng TRƯỚC chữ: mép phải của nó nằm ở nửa trái của nút.
            truocChu: khoa.right < (nut.left + nut.right) / 2,
          };
        });
      expect(ket.gon).toBe(true);
      expect(ket.truocChu).toBe(true);
    });

    /**
     * Ổ khoá thứ hai nằm GIỮA ảnh bìa (quyết 2026-12-15, người dùng). Đo trên
     * trình duyệt thật vì khung ảnh do `ol-aspect-ratio` tính theo tỉ lệ — jsdom
     * không dựng ra chiều cao nào để mà canh giữa.
     */
    test('ổ khoá thứ hai nằm ĐÚNG giữa khung ảnh và không bị làm tối', async ({ page }) => {
      await open(page, 1280);
      const ket = await lockedCards(page)
        .first()
        .evaluate((card) => {
          const haTong = card.querySelector('ol-aspect-ratio')!.parentElement!;
          const khung = card.querySelector('ol-aspect-ratio')!.getBoundingClientRect();
          const icon = haTong.parentElement!.querySelector(
            ':scope > div > span > ol-icon[name="lock"]',
          )!;
          const khoa = icon.getBoundingClientRect();
          return {
            x: Math.abs((khoa.left + khoa.right) / 2 - (khung.left + khung.right) / 2),
            y: Math.abs((khoa.top + khoa.bottom) / 2 - (khung.top + khung.bottom) / 2),
            // Nằm TRONG khung ảnh, không tràn xuống phần chữ.
            trong: khoa.bottom <= khung.bottom + 1 && khoa.top >= khung.top - 1,
            // Và nằm NGOÀI khối hạ tông: `filter` ăn xuống cả cây con nên ổ khoá
            // đặt bên trong sẽ bị `brightness-75` dìm theo.
            ngoaiHaTong: !haTong.contains(icon),
            filterKhoa: getComputedStyle(icon.parentElement!).filter,
          };
        });
      expect(ket.x).toBeLessThan(1);
      expect(ket.y).toBeLessThan(1);
      expect(ket.trong).toBe(true);
      expect(ket.ngoaiHaTong).toBe(true);
      expect(ket.filterKhoa).toBe('none');
    });

    /**
     * "Tông xám" đo bằng màu ĐÃ DỰNG, không so tên class: nền nút của thẻ khoá
     * phải (1) có ba kênh R/G/B gần bằng nhau — tức là xám thật, không phải màu
     * thương hiệu pha loãng — và (2) sáng hơn hẳn nền đặc của thẻ thường theo
     * độ sáng tương đối WCAG. Nút của thẻ thường là đối chứng âm: nó phải lệch
     * kênh rõ rệt.
     */
    test('nút "Vào học" của thẻ khoá là màu xám, nhạt hơn hẳn nút thẻ thường', async ({ page }) => {
      await open(page, 1280);
      const mau = await page.evaluate(() => {
        const kenh = (color: string) =>
          color
            .match(/[0-9.]+/g)!
            .slice(0, 3)
            .map(Number);
        const toLuminance = (color: string) => {
          const [r, g, b] = kenh(color);
          const c = (v: number) => {
            const x = v / 255;
            return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
          };
          return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b);
        };
        const lech = (color: string) => {
          const v = kenh(color);
          return Math.max(...v) - Math.min(...v);
        };
        const cta = (root: Element) =>
          [...root.querySelectorAll('span')].find((el) => el.textContent?.includes('Vào học'))!;
        const khoa = getComputedStyle(
          cta(document.querySelector('app-course-card:has(button)')!),
        ).backgroundColor;
        const mo = getComputedStyle(
          cta(document.querySelector('app-course-card:has(a)')!),
        ).backgroundColor;
        return {
          lechKhoa: lech(khoa),
          lechMo: lech(mo),
          sangKhoa: toLuminance(khoa),
          sangMo: toLuminance(mo),
        };
      });
      expect(mau.lechKhoa).toBeLessThan(10);
      expect(mau.lechMo).toBeGreaterThan(40);
      expect(mau.sangKhoa).toBeGreaterThan(mau.sangMo + 0.3);
    });

    /**
     * Ảnh bìa hạ tông nhưng KHÔNG trắng đen (quyết 2026-12-15, người dùng).
     * Đọc `filter` đã dựng: viết `grayscale` trở lại thì ca này đỏ ngay, còn so
     * tên class thì không bắt được việc Tailwind không sinh ra luật CSS nào.
     */
    test('ảnh bìa thẻ khoá sậm tối hẳn mà vẫn còn màu', async ({ page }) => {
      await open(page, 1280);
      const style = await lockedCards(page)
        .first()
        .evaluate((card) => {
          const frame = card.querySelector('ol-aspect-ratio')!.parentElement!;
          const s = getComputedStyle(frame);
          return { filter: s.filter, opacity: Number(s.opacity) };
        });
      expect(style.filter).toContain('saturate');
      expect(style.filter).toContain('brightness');
      expect(style.filter).not.toContain('grayscale');
      // Hạ độ mờ sẽ TRỘN ảnh với nền gần trắng của khung, tức là làm ảnh sáng
      // lên — triệt tiêu đúng việc `brightness` vừa làm.
      expect(style.opacity).toBe(1);
    });

    test('bấm thẻ khoá thì hiện hộp thông báo và KHÔNG rời màn', async ({ page }) => {
      await open(page, 1280);
      const ten = (await lockedCards(page).first().locator('h3').innerText()).trim();
      await lockedCards(page).first().click();

      const hop = page.getByRole('dialog');
      await expect(hop).toBeVisible();
      await expect(hop).toContainText('Khoá học chưa được mở');
      await expect(hop).toContainText(ten);
      await expect(page).toHaveURL(new RegExp(`${URL}$`));
    });

    test('đóng hộp rồi bấm thẻ khoá khác thì hộp mở lại với tên khoá mới', async ({ page }) => {
      await open(page, 1280);
      await lockedCards(page).first().click();
      // `.last()`: phần đầu của `ol-modal` cũng có một nút tên "Đóng" (dấu X),
      // nút ở chân hộp là nút thứ hai. Ca này cố ý bấm nút chân hộp — lối đóng
      // bằng phím Esc đã có ca riêng ngay dưới.
      await page.getByRole('dialog').getByRole('button', { name: 'Đóng' }).last().click();
      await expect(page.getByRole('dialog')).toBeHidden();

      const ten = (await lockedCards(page).nth(1).locator('h3').innerText()).trim();
      await lockedCards(page).nth(1).click();
      await expect(page.getByRole('dialog')).toContainText(ten);
    });

    /**
     * Esc là lối đóng KHÔNG đi qua nút nào: `ol-modal` tự đẩy `false` ngược
     * lên qua `isOpen`. Màn phải nghe được lối đó, nếu không khoá đang giữ còn
     * nguyên và lần bấm sau hộp không mở lại.
     */
    test('đóng bằng phím Esc rồi vẫn mở lại được', async ({ page }) => {
      await open(page, 1280);
      await lockedCards(page).first().click();
      // CHỜ hộp hiện rồi mới gõ Esc. Bấm xong gõ ngay là một cuộc đua: hộp gắn
      // bộ nghe bàn phím sau khi dựng xong, phím bấm trước đó rơi vào khoảng
      // trống và ca này treo tới hết giờ (gặp thật, chạy lại thì xanh).
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toBeHidden();

      await lockedCards(page).first().click();
      await expect(page.getByRole('dialog')).toBeVisible();
    });

    test('nút "Xem gói học tập" đóng hộp và đưa sang trang Hồ sơ', async ({ page }) => {
      await open(page, 1280);
      await lockedCards(page).first().click();
      await page.getByRole('dialog').getByRole('button', { name: 'Xem gói học tập' }).click();
      await expect(page).toHaveURL(/\/onluyenv4\/profile$/);
      await expect(page.getByRole('dialog')).toHaveCount(0);
    });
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
