import { test, expect, type Page } from '@playwright/test';

/**
 * `ol-data-table` trên Chromium thật — phần jsdom không đo được:
 *
 *   · trang không tràn ngang ở 320 → 1920px, sáng và tối (bảng rộng thì KHUNG
 *     bảng cuộn ngang, không phải trang)
 *   · tự ẩn cột theo bề rộng khối (ResizeObserver thật): khối hẹp ít `th` hơn
 *   · `thead` dính đầu khung khi cuộn thân bảng có `height`
 *   · không lỗi console
 *
 * `SHOT_DIR` có giá trị thì chụp ví dụ đầu tiên vào
 * `${SHOT_DIR}/dt2a-<rộng>-<light|dark>.png` (không ghi ảnh vào repo).
 */

const WIDTHS = [320, 375, 768, 1024, 1440, 1920] as const;
const THEMES = ['light', 'dark'] as const;

async function expectNoHorizontalOverflow(page: Page): Promise<void> {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow, 'trang không tràn ngang').toBeLessThanOrEqual(0);
}

const headerCount = (page: Page, testId: string) =>
  page.locator(`[data-testid="${testId}"] thead th`).count();

/** Dòng (bảng) hoặc thẻ của một ví dụ — gói 2d: khối < 768px vẽ thẻ. */
const itemsOf = (page: Page, testId: string) =>
  page.locator(
    `[data-testid="${testId}"] tbody ol-table-row, [data-testid="${testId}"] [data-ol-data-table-card]`,
  );

/** Bề rộng nội dung khung bảng — đúng số ResizeObserver đo (khung có viền 1px, không đệm). */
const boxWidthOf = (page: Page, testId: string) =>
  page
    .locator(`[data-testid="${testId}"] > div`)
    .first()
    .evaluate((el) => Math.floor(el.clientWidth));

for (const width of WIDTHS) {
  for (const theme of THEMES) {
    test.describe(`Bảng dữ liệu — ${width}px ${theme}`, () => {
      let consoleErrors: string[];

      test.beforeEach(async ({ page }) => {
        consoleErrors = [];
        page.on('console', (msg) => {
          if (msg.type() === 'error') consoleErrors.push(msg.text());
        });
        page.on('pageerror', (err) => consoleErrors.push(err.message));

        await page.setViewportSize({ width, height: 900 });
        await page.addInitScript((dark) => {
          localStorage.setItem('olkit-dark', String(dark));
        }, theme === 'dark');
        await page.goto('/data-table', { waitUntil: 'networkidle' });
        await page.evaluate((dark) => {
          document.documentElement.classList.toggle('dark', dark);
        }, theme === 'dark');
        await expect(itemsOf(page, 'dt-server')).toHaveCount(20);
      });

      test.afterEach(() => {
        expect(consoleErrors, 'không lỗi console').toEqual([]);
      });

      test('không tràn ngang, tự ẩn cột theo khối, thead dính khi cuộn khung height', async ({
        page,
      }) => {
        await expectNoHorizontalOverflow(page);

        // Mọi khung bảng nằm trong bề rộng trang.
        for (const id of ['dt-server', 'dt-states', 'dt-height', 'dt-autohide']) {
          const box = await page.locator(`[data-testid="${id}"]`).boundingBox();
          expect(box, `${id}: đo được khung`).not.toBeNull();
          expect(box!.x, `${id}: mép trái`).toBeGreaterThanOrEqual(-0.5);
          expect(box!.x + box!.width, `${id}: mép phải`).toBeLessThanOrEqual(width + 0.5);
        }

        // Khối < 768px (gói 2d): thẻ thay bảng. Khối ≥ 768: bảng, tự ẩn cột
        // (9 cột khai báo, 1 defaultHidden → tối đa 8 cột + STT = 9 th).
        const serverBox = await boxWidthOf(page, 'dt-server');
        const serverView = await page.getAttribute('[data-testid="dt-server"]', 'data-view');
        expect(serverView, `dt-server khối ${serverBox}px`).toBe(
          serverBox < 768 ? 'card' : 'table',
        );
        if (width >= 1920) {
          expect(await headerCount(page, 'dt-server'), 'khối rộng hiện đủ cột').toBe(9);
        }

        // Khung `height`: cuộn thân, tiêu đề (bảng) vẫn ở đầu khung.
        const scroller = page.locator('[data-testid="dt-height"] [data-ol-data-table-scroller]');
        await scroller.scrollIntoViewIfNeeded();
        await scroller.evaluate((el) => (el.scrollTop = 240));
        await page.waitForTimeout(50);
        const scrollTop = await scroller.evaluate((el) => el.scrollTop);
        expect(scrollTop, 'thân cuộn được').toBeGreaterThan(0);
        const scrollerBox = (await scroller.boundingBox())!;
        if ((await page.getAttribute('[data-testid="dt-height"]', 'data-view')) === 'table') {
          const thBox = (await page
            .locator('[data-testid="dt-height"] thead th')
            .first()
            .boundingBox())!;
          expect(Math.abs(thBox.y - scrollerBox.y), 'thead dính đầu khung').toBeLessThanOrEqual(
            1.5,
          );
        } else {
          const overflowX = await scroller.evaluate((el) => el.scrollWidth - el.clientWidth);
          expect(overflowX, 'thẻ: khung không cuộn ngang').toBeLessThanOrEqual(0);
        }
        // Chân phân trang dính đáy, ngoài vùng cuộn.
        const footer = (await page
          .locator('[data-testid="dt-height"] [data-ol-data-table-footer]')
          .boundingBox())!;
        expect(footer.y, 'chân ở dưới vùng cuộn').toBeGreaterThanOrEqual(
          scrollerBox.y + scrollerBox.height - 1,
        );

        await expectNoHorizontalOverflow(page);

        const shotDir = process.env['SHOT_DIR'];
        if (shotDir) {
          const server = page.locator('[data-testid="dt-server"]');
          await server.scrollIntoViewIfNeeded();
          await page.evaluate(() => {
            const el = document.querySelector('[data-testid="dt-server"]')!;
            window.scrollBy(0, el.getBoundingClientRect().top - 120);
          });
          await page.screenshot({ path: `${shotDir}/dt2a-${width}-${theme}.png` });
        }
      });
    });
  }
}

test.describe('Bảng dữ liệu — hành vi trên trình duyệt thật', () => {
  test('khối 360px ẩn cột theo hidePriority, toàn khung hiện lại', async ({ page }) => {
    // 1920: khối ví dụ rộng ~1486px, đủ cho 9 cột (tổng tối thiểu 1242px).
    await page.setViewportSize({ width: 1920, height: 900 });
    await page.goto('/data-table', { waitUntil: 'networkidle' });
    const group = page.getByRole('radiogroup', { name: 'Bề rộng khối' });

    await group.getByRole('radio', { name: '100%' }).click();
    await expect.poll(() => headerCount(page, 'dt-autohide')).toBe(9);

    // 960px (nội dung 958): bỏ Email (4) → 1012 > 958, bỏ Ngày sinh (3) → 892, vừa.
    await group.getByRole('radio', { name: '960px' }).click();
    await expect.poll(() => headerCount(page, 'dt-autohide')).toBe(7);
    const head = page.locator('[data-testid="dt-autohide"] thead');
    await expect(head).not.toContainText('Email');
    await expect(head).not.toContainText('Ngày sinh');
    await expect(head).toContainText('Điện thoại');
    await expect(page.getByTestId('dt-autohide-count')).toContainText('Ngày sinh, Email'); // theo thứ tự khai báo cột

    await group.getByRole('radio', { name: '360px' }).click();
    // Còn STT + Họ tên + Mã HS + Lớp + Trạng thái: hết cột ẩn được → khung cuộn ngang.
    await expect.poll(() => headerCount(page, 'dt-autohide')).toBe(5);
    const scroll = await page
      .locator('[data-testid="dt-autohide"] [data-ol-data-table-scroller]')
      .evaluate((el) => ({
        sw: el.scrollWidth,
        cw: el.clientWidth,
        ox: getComputedStyle(el).overflowX,
      }));
    expect(scroll.ox).toBe('auto');
    expect(scroll.sw).toBeGreaterThan(scroll.cw);
    await expectNoHorizontalOverflow(page);

    await group.getByRole('radio', { name: '100%' }).click();
    await expect.poll(() => headerCount(page, 'dt-autohide')).toBe(9);
  });

  test('sắp xếp bằng tiêu đề, Enter trên dòng đánh dấu dòng đang xem', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/data-table', { waitUntil: 'networkidle' });
    const table = page.locator('[data-testid="dt-server"]');
    // Tên nút lấy từ nội dung tiêu đề (không aria-label đè lên tên cột).
    const sortBtn = table.getByRole('button', { name: 'Điểm TB', exact: true });
    // `has` phải là locator TƯƠNG ĐỐI (tính từ page), không phải con của `table`.
    const th = table
      .locator('thead th')
      .filter({ has: page.getByRole('button', { name: 'Điểm TB', exact: true }) });
    const notLoading = () =>
      expect(table.locator('table')).not.toHaveAttribute('aria-busy', 'true');

    await expect(th).toHaveAttribute('aria-sort', 'none');
    await expect(sortBtn).toHaveAttribute('aria-describedby', /.+/);
    await sortBtn.click();
    await expect(th).toHaveAttribute('aria-sort', 'ascending');
    await sortBtn.click();
    await expect(th).toHaveAttribute('aria-sort', 'descending');
    // Demo giả trễ 700ms sau mỗi lần sắp: chờ hết trạng thái tải rồi mới focus
    // dòng, không thì dòng vừa focus bị thay bằng dòng xương và Enter rơi vào
    // khoảng trống (lần chạy đầu timeout).
    await notLoading();
    await expect(table.locator('tbody ol-table-row')).toHaveCount(20);
    await expect(table.locator('ol-skeleton')).toHaveCount(0);

    const row = table.locator('tbody ol-table-row').nth(1);
    await row.focus();
    await expect(row).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(row).toHaveAttribute('aria-current', 'true');
    await expect(row).not.toHaveAttribute('aria-selected', /.*/);
  });

  test('tiêu đề dính dưới thanh đầu trang của docs (--ol-data-table-sticky-top)', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/data-table', { waitUntil: 'networkidle' });
    const top = await page
      .locator('[data-testid="dt-server"] thead th')
      .first()
      .evaluate((el) => getComputedStyle(el).top);
    expect(top).toBe('65px');
  });
});

/**
 * Gói 2b — chọn nhiều, thanh hàng loạt, menu dòng: phần jsdom không đo được
 * (floating-ui lật thật, sticky, vùng chạm, tràn ngang khi panel mở).
 *
 * `SHOT_DIR` có giá trị thì chụp `${SHOT_DIR}/dt2b-<rộng>-<light|dark>.png`
 * (menu đang mở + thanh hàng loạt hiện).
 */
const WIDTHS_2B = [375, 1440] as const;

async function openDocs(page: Page, width: number, theme: 'light' | 'dark'): Promise<void> {
  await page.setViewportSize({ width, height: 900 });
  await page.addInitScript((dark) => {
    localStorage.setItem('olkit-dark', String(dark));
  }, theme === 'dark');
  await page.goto('/data-table', { waitUntil: 'networkidle' });
  await page.evaluate((dark) => {
    document.documentElement.classList.toggle('dark', dark);
  }, theme === 'dark');
  await expect(page.locator('[data-testid="dt-select"] tbody ol-table-row')).toHaveCount(20);
}

const menuPanel = (page: Page) =>
  page.locator('.ol-overlay-container [data-ol-data-table-row-menu]');

for (const width of WIDTHS_2B) {
  for (const theme of THEMES) {
    test.describe(`Bảng dữ liệu 2b — ${width}px ${theme}`, () => {
      let consoleErrors: string[];

      test.beforeEach(async ({ page }) => {
        consoleErrors = [];
        page.on('console', (msg) => {
          if (msg.type() === 'error') consoleErrors.push(msg.text());
        });
        page.on('pageerror', (err) => consoleErrors.push(err.message));
        await openDocs(page, width, theme);
      });

      test.afterEach(() => {
        expect(consoleErrors, 'không lỗi console').toEqual([]);
      });

      test('menu hàng cuối khung height lật lên, nằm trong viewport, cuộn trang thì đóng', async ({
        page,
      }) => {
        const table = page.locator('[data-testid="dt-menu"]');
        const scroller = table.locator('[data-ol-data-table-scroller]');
        await scroller.evaluate((el) => (el.scrollTop = el.scrollHeight));
        // Khối < 768px: thẻ (gói 2d) — "⋯" ở góc thẻ cuối.
        const lastRow = itemsOf(page, 'dt-menu').last();
        // Đưa hàng cuối sát đáy cửa sổ: chỗ trống bên dưới không đủ → phải lật.
        await lastRow.evaluate((el) => el.scrollIntoView({ block: 'end' }));
        await page.waitForTimeout(100);
        const button = lastRow.locator('[data-ol-data-table-menu-button]');
        await button.click();
        await expect(menuPanel(page)).toBeVisible();
        await expect(button).toHaveAttribute('aria-expanded', 'true');
        await page.waitForTimeout(50);

        const buttonBox = (await button.boundingBox())!;
        const panelBox = (await menuPanel(page).boundingBox())!;
        expect(panelBox.y + panelBox.height, 'đáy panel ≤ đỉnh nút (lật lên)').toBeLessThanOrEqual(
          buttonBox.y + 0.5,
        );
        expect(panelBox.x).toBeGreaterThanOrEqual(0);
        expect(panelBox.y).toBeGreaterThanOrEqual(0);
        expect(panelBox.x + panelBox.width).toBeLessThanOrEqual(width + 0.5);
        expect(await menuPanel(page).getAttribute('data-placement')).toMatch(/^top/);
        await expectNoHorizontalOverflow(page);

        // Vùng chạm nút "⋯": 44 trên khối hẹp, ≥ 36 trên desktop.
        if (width < 768) {
          expect(buttonBox.width).toBeGreaterThanOrEqual(44);
          expect(buttonBox.height).toBeGreaterThanOrEqual(44);
        } else {
          expect(buttonBox.width).toBeGreaterThanOrEqual(36);
          expect(buttonBox.height).toBeGreaterThanOrEqual(36);
        }

        // Cuộn trang → đóng.
        await page.evaluate(() => window.scrollBy(0, 200));
        await expect(menuPanel(page)).toHaveCount(0);
        await expect(button).toHaveAttribute('aria-expanded', 'false');
      });

      test('chuột phải mở menu tại con trỏ; Escape đóng', async ({ page }) => {
        const table = page.locator('[data-testid="dt-menu"]');
        const isCard = (await table.getAttribute('data-view')) === 'card';
        const cell = isCard
          ? table
              .locator('[data-ol-data-table-card]')
              .nth(1)
              .locator('[data-ol-data-table-card-meta]')
          : table.locator('tbody ol-table-row').nth(1).locator('td').nth(1);
        await cell.scrollIntoViewIfNeeded();
        const box = (await cell.boundingBox())!;
        const x = Math.round(box.x + Math.min(30, box.width / 2));
        const y = Math.round(box.y + box.height / 2);
        await page.mouse.click(x, y, { button: 'right' });
        await expect(menuPanel(page)).toBeVisible();
        await page.waitForTimeout(50);
        const panelBox = (await menuPanel(page).boundingBox())!;
        // Mọc từ con trỏ (offset 4px), có thể bị `shift` đẩy vào trong ở màn hẹp.
        expect(Math.abs(panelBox.y - (y + 4)), 'đỉnh panel ngay dưới con trỏ').toBeLessThanOrEqual(
          2,
        );
        if (width >= 768) expect(Math.abs(panelBox.x - x)).toBeLessThanOrEqual(2);
        expect(panelBox.x + panelBox.width).toBeLessThanOrEqual(width + 0.5);
        await expectNoHorizontalOverflow(page);
        await page.keyboard.press('Escape');
        await expect(menuPanel(page)).toHaveCount(0);
      });

      test('bàn phím: Enter/↓/Shift+F10 vào menu, ↓↓ Enter chọn đúng mục, Esc trả focus', async ({
        page,
      }) => {
        const rows = itemsOf(page, 'dt-menu');
        const firstButton = rows.nth(0).locator('[data-ol-data-table-menu-button]');
        const active = () =>
          page.evaluate(() => {
            const el = document.activeElement as HTMLElement | null;
            return {
              role: el?.getAttribute('role') ?? null,
              id: el?.getAttribute('data-item-id') ?? null,
              disabled: el?.getAttribute('aria-disabled') ?? null,
              inMenu: !!el?.closest('[data-ol-data-table-row-menu]'),
            };
          });

        // Tab từ dòng 1 (dòng bấm được) tới nút "⋯" của nó.
        await rows.nth(0).scrollIntoViewIfNeeded();
        await rows.nth(0).focus();
        await page.keyboard.press('Tab');
        await expect(firstButton).toBeFocused();

        // Enter trên nút: tiêu điểm vào mục đầu KHÔNG khoá.
        await page.keyboard.press('Enter');
        await expect(menuPanel(page)).toBeVisible();
        await expect.poll(active).toEqual({
          role: 'menuitem',
          id: 'view',
          disabled: null,
          inMenu: true,
        });
        // Vùng chạm mục: ≥ 44px trên khối hẹp.
        const itemBox = (await menuPanel(page).locator('[role="menuitem"]').first().boundingBox())!;
        if (width < 768) expect(itemBox.height, 'mục menu cao ≥ 44px').toBeGreaterThanOrEqual(44);
        else expect(itemBox.height).toBeGreaterThanOrEqual(36);

        // ↓↓ Enter: Xem → Sửa → Chuyển lớp (dòng 1 đang học nên không khoá).
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('ArrowDown');
        await expect.poll(async () => (await active()).id).toBe('move');
        await page.keyboard.press('Enter');
        await expect(menuPanel(page)).toHaveCount(0);
        await expect(page.getByTestId('dt-menu-status')).toContainText('Chuyển lớp:');
        await expect(page.getByTestId('dt-menu-status')).toContainText('HS0001');
        await expect(firstButton).toBeFocused();

        // ↓ trên nút cũng mở và vào mục đầu; Esc → focus về nút.
        await page.keyboard.press('ArrowDown');
        await expect.poll(async () => (await active()).id).toBe('view');
        await page.keyboard.press('Escape');
        await expect(menuPanel(page)).toHaveCount(0);
        await expect(firstButton).toBeFocused();

        // Shift+F10 trên dòng: vào menu; Esc → focus về dòng.
        const row = rows.nth(1);
        await row.focus();
        await page.keyboard.press('Shift+F10');
        await expect(menuPanel(page)).toBeVisible();
        await expect.poll(async () => (await active()).inMenu).toBe(true);
        expect((await active()).id).toBe('view');
        await page.keyboard.press('Escape');
        await expect(menuPanel(page)).toHaveCount(0);
        await expect(row).toBeFocused();
        await expectNoHorizontalOverflow(page);
      });

      test('chọn 2 dòng → thanh hàng loạt; "Chọn tất cả" → 120; vùng chạm; ảnh', async ({
        page,
      }) => {
        const table = page.locator('[data-testid="dt-select"]');
        const rows = table.locator('tbody ol-table-row');
        await table.scrollIntoViewIfNeeded();
        await rows.nth(0).locator('[data-ol-data-table-select-row] label').click();
        await rows.nth(2).locator('[data-ol-data-table-select-row] label').click();
        const bar = table.locator('[data-ol-data-table-bulk]');
        await expect(bar).toBeVisible();
        await expect(bar).toHaveAttribute('role', 'region');
        await expect(bar.locator('[data-ol-data-table-bulk-count]')).toHaveText('Đã chọn 2');
        await expect(table.locator('[data-ol-data-table-select-page] input')).toHaveJSProperty(
          'indeterminate',
          true,
        );

        // Vùng chạm ô chọn: nhãn là thứ bấm được.
        const label = (await rows
          .nth(1)
          .locator('[data-ol-data-table-select-row] label')
          .boundingBox())!;
        const min = width < 768 ? 44 : 36;
        expect(label.width).toBeGreaterThanOrEqual(min);
        expect(label.height).toBeGreaterThanOrEqual(min);
        // Nút trên thanh.
        const clear = (await bar
          .locator('[data-ol-data-table-clear-selection] button')
          .boundingBox())!;
        if (width < 768) expect(clear.height).toBeGreaterThanOrEqual(44);
        await expectNoHorizontalOverflow(page);

        // Thanh dính đáy cửa sổ khi bảng dài hơn màn (không `height`). `main`
        // của docs app là khung cuộn (`overflow-y: auto`) nhưng không tự cuộn
        // — mọi `sticky` theo trang bên trong nó (kể cả thead) không dính được.
        // Tạm gỡ overflow của `main` để đo đúng hành vi của bảng trong app
        // không bọc khung cuộn, rồi trả lại.
        const unclip = await page.addStyleTag({
          content: 'main { overflow: visible !important; }',
        });
        await rows.nth(5).evaluate((el) => el.scrollIntoView({ block: 'center' }));
        await page.waitForTimeout(100);
        const barBox = (await bar.boundingBox())!;
        expect(barBox.y + barBox.height, 'thanh dính đáy cửa sổ').toBeLessThanOrEqual(900 + 0.5);
        expect(barBox.y + barBox.height).toBeGreaterThan(900 - 2);
        await unclip.evaluate((el) => el.remove());
        // Bảng cuộn hết: thanh nằm ngay trên chân phân trang, trong khung.
        const footer = table.locator('[data-ol-data-table-footer]');
        await footer.evaluate((el) => el.scrollIntoView({ block: 'center' }));
        const footerBox = (await footer.boundingBox())!;
        const barRest = (await bar.boundingBox())!;
        expect(
          Math.abs(barRest.y + barRest.height - footerBox.y),
          'thanh ngay trên chân',
        ).toBeLessThanOrEqual(1.5);

        const shotDir = process.env['SHOT_DIR'];
        if (shotDir) {
          // Thanh nằm cuối bảng (docs `main` là khung cuộn nên không dính):
          // đưa thanh sát đáy cửa sổ rồi mở menu của dòng cuối, ngay trên
          // thanh — ảnh có cả menu (lật lên) lẫn thanh hàng loạt.
          await bar.evaluate((el) => el.scrollIntoView({ block: 'end' }));
          await page.waitForTimeout(100);
          await rows.last().locator('[data-ol-data-table-menu-button]').click();
          await expect(menuPanel(page)).toBeVisible();
          await expectNoHorizontalOverflow(page);
          await page.waitForTimeout(100);
          await page.screenshot({ path: `${shotDir}/dt2b-${width}-${theme}.png` });
          await page.keyboard.press('Escape');
          await expect(menuPanel(page)).toHaveCount(0);
        }

        const selectAll = bar.locator('[data-ol-data-table-select-all] button');
        await expect(selectAll).toHaveText(/Chọn tất cả 120/);
        await selectAll.click();
        await expect(bar.locator('[data-ol-data-table-bulk-count]')).toHaveText('Đã chọn 120', {
          timeout: 5000,
        });
        await expect(selectAll).toHaveCount(0);
        await expect(page.getByTestId('dt-select-status')).toContainText('Đã chọn 120');

        await bar.locator('[data-ol-data-table-clear-selection] button').click();
        await expect(bar).toHaveCount(0);
        await expectNoHorizontalOverflow(page);
      });
    });
  }
}

/**
 * Thanh hàng loạt trên điện thoại: tối đa 2 hàng (trước sửa ở 390px xếp 3
 * hàng, cao ~1/4 màn). `SHOT_DIR` có giá trị thì chụp `dt2b-bar-<rộng>.png`.
 */
for (const width of [375, 390] as const) {
  test(`Bảng dữ liệu 2b — thanh hàng loạt ${width}px tối đa 2 hàng, nút ≥ 44px`, async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));
    await openDocs(page, width, 'light');
    const table = page.locator('[data-testid="dt-select"]');
    const rows = table.locator('tbody ol-table-row');
    await table.scrollIntoViewIfNeeded();
    await rows.nth(0).locator('[data-ol-data-table-select-row] label').click();
    const bar = table.locator('[data-ol-data-table-bulk]');
    await expect(bar).toBeVisible();

    // Các nút trong thanh (Chọn tất cả, ✕, nút của app): gom hàng theo TÂM
    // dọc (nút cao khác nhau — ✕ chỉ-icon và nút chữ — nên đỉnh lệch vài px).
    const buttons = bar.locator('button');
    const count = await buttons.count();
    expect(count).toBeGreaterThanOrEqual(4);
    const centers: number[] = [];
    for (let i = 0; i < count; i++) {
      const box = (await buttons.nth(i).boundingBox())!;
      expect(box.height, `nút ${i} cao ≥ 44px`).toBeGreaterThanOrEqual(44);
      const center = box.y + box.height / 2;
      if (!centers.some((c) => Math.abs(c - center) <= 2)) centers.push(center);
    }
    expect(centers.length, 'thanh tối đa 2 hàng').toBeLessThanOrEqual(2);
    // Hàng 1 có "Chọn tất cả" (tên đọc vẫn đủ số) và ✕.
    const selectAll = bar.locator('[data-ol-data-table-select-all] button');
    await expect(selectAll).toHaveAccessibleName(/Chọn tất cả 120/);
    const clear = (await bar.locator('[data-ol-data-table-clear-selection] button').boundingBox())!;
    const selectAllBox = (await selectAll.boundingBox())!;
    expect(Math.abs(selectAllBox.y - clear.y), '"Chọn tất cả" cùng hàng ✕').toBeLessThanOrEqual(2);
    const barBox = (await bar.boundingBox())!;
    expect(barBox.height, 'thanh ≤ 2 hàng nút').toBeLessThanOrEqual(2 * 48 + 8 + 16 + 2);
    await expectNoHorizontalOverflow(page);

    const shotDir = process.env['SHOT_DIR'];
    if (shotDir) {
      await bar.evaluate((el) => el.scrollIntoView({ block: 'end' }));
      await page.waitForTimeout(100);
      await page.screenshot({ path: `${shotDir}/dt2b-bar-${width}.png` });
    }
    expect(consoleErrors, 'không lỗi console').toEqual([]);
  });
}

/**
 * Gói 2c — ví dụ "Dữ liệu phía máy (client)" (`dt-client`, 300 học sinh tất
 * định). Số trông đợi tính từ bộ sinh dữ liệu của trang docs:
 *   · họ "Nguyễn" là `i % 18 === 0` → 17 dòng
 *   · lớp "Lớp 6A1" là `(i * 3) % 7 === 0` → `i % 7 === 0` → 43 dòng
 * Ảnh: `${SHOT_DIR}/dt2c-<rộng>-<light|dark>.png`.
 */
for (const width of WIDTHS_2B) {
  for (const theme of THEMES) {
    test(`Bảng dữ liệu 2c — client ${width}px ${theme}: tìm không dấu, lọc tiêu đề, sắp xếp`, async ({
      page,
    }) => {
      const consoleErrors: string[] = [];
      page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text());
      });
      page.on('pageerror', (err) => consoleErrors.push(err.message));
      await openDocs(page, width, theme);

      const table = page.locator('[data-testid="dt-client"]');
      const range = page.locator('[data-testid="dt-client-range"]');
      const rows = table.locator('tbody ol-table-row');
      const search = page.locator('[data-testid="dt-client-search"] input');
      await table.scrollIntoViewIfNeeded();
      await expect(rows).toHaveCount(20);
      await expect(range).toHaveText('1–20 / 300');

      // 1. Tìm không dấu: "nguyen" ra đúng 17 dòng "Nguyễn …" (debounce 300ms).
      await search.fill('nguyen');
      await expect(range).toHaveText('1–17 / 17');
      await expect(rows).toHaveCount(17);
      const names = await table.locator('tbody ol-table-row td:nth-child(2)').allTextContents();
      expect(names.every((n) => n.trim().startsWith('Nguyễn'))).toBe(true);
      await search.fill('');
      await expect(range).toHaveText('1–20 / 300');

      // 2. Chọn một dòng → thanh hàng loạt; Esc trong popover lọc không đụng tới nó.
      await rows.nth(0).locator('[data-ol-data-table-select-row] label').click();
      const bar = table.locator('[data-ol-data-table-bulk]');
      await expect(bar).toBeVisible();

      // 3. Nút phễu "Lớp": bàn phím mở popover, Space chọn ô đầu ("Lớp 6A1").
      const filterButton = table.getByRole('button', { name: 'Lọc cột Lớp' });
      // Nút mở bảng nổi: aria-expanded, KHÔNG aria-pressed; chưa lọc → không mô tả.
      await expect(filterButton).not.toHaveAttribute('aria-pressed');
      await expect(filterButton).not.toHaveAttribute('aria-description');
      const buttonBox = (await filterButton.boundingBox())!;
      if (width < 768) {
        expect(buttonBox.width, 'phễu rộng ≥ 44').toBeGreaterThanOrEqual(44);
        expect(buttonBox.height, 'phễu cao ≥ 44').toBeGreaterThanOrEqual(44);
      } else {
        expect(buttonBox.width).toBeGreaterThanOrEqual(32);
      }
      await filterButton.focus();
      await page.keyboard.press('Enter');
      const panel = page.locator('.ol-overlay-container [role="dialog"]', {
        has: page.locator('[data-testid="dt-client-class-options"]'),
      });
      await expect(panel).toBeVisible();
      await expect(filterButton).toHaveAttribute('aria-expanded', 'true');
      const panelBox = (await panel.boundingBox())!;
      expect(panelBox.x).toBeGreaterThanOrEqual(0);
      expect(panelBox.x + panelBox.width).toBeLessThanOrEqual(width + 0.5);
      const options = panel.locator('[data-testid="dt-client-class-options"] label');
      await expect(options.first()).toHaveText(/Lớp 6A1/);
      await expect(options.nth(2)).toHaveText(/Lớp 9A1/);
      await expect(options.nth(3)).toHaveText(/Lớp 10A1/);
      await page.keyboard.press('Tab');
      await page.keyboard.press('Space');
      await expect(range).toHaveText('1–20 / 43');
      await expect(filterButton).toHaveAttribute('aria-description', 'Đang lọc 1 giá trị');
      await expect(filterButton).not.toHaveAttribute('aria-pressed');
      await expect(
        table.locator('[data-ol-data-table-filter="className"] [data-ol-data-table-filter-dot]'),
      ).toBeVisible();
      await expect(page.getByRole('button', { name: /Xoá bộ lọc \(1 cột\)/ })).toBeVisible();

      await page.keyboard.press('Escape');
      await expect(panel).toHaveCount(0);
      await expect(filterButton).toBeFocused();
      await expect(bar, 'Esc không đóng thanh hàng loạt').toBeVisible();
      await expect(bar.locator('[data-ol-data-table-bulk-count]')).toHaveText(/Đã chọn 1/);
      await expect(range).toHaveText('1–20 / 43');

      // "Chọn tất cả" = 43 dòng sau lọc.
      await bar.locator('[data-ol-data-table-select-all] button').click();
      await expect(bar.locator('[data-ol-data-table-bulk-count]')).toHaveText(/Đã chọn 43/);
      await expectNoHorizontalOverflow(page);

      // 4. Sắp xếp "Lớp" trên client (Collator vi numeric): bỏ lọc trước.
      await page.getByRole('button', { name: /Xoá bộ lọc/ }).click();
      await expect(range).toHaveText('1–20 / 300');
      const sortButton = table.locator('thead button', { hasText: 'Lớp' }).first();
      await sortButton.click();
      await expect(table.locator('thead th[aria-sort="ascending"]')).toHaveCount(1);
      const classCell = table.locator('tbody ol-table-row').first().locator('td').nth(2);
      await expect(classCell).toHaveText('Lớp 6A1');
      await sortButton.click();
      await expect(classCell).toHaveText('Lớp 12A2');
      // Trang 2 vẫn theo thứ tự đã sắp; khoảng "x–y / N" đúng.
      await table
        .locator('[data-ol-data-table-footer]')
        .getByRole('button', { name: 'Trang sau' })
        .click();
      await expect(range).toHaveText('21–40 / 300');
      await expectNoHorizontalOverflow(page);

      const shotDir = process.env['SHOT_DIR'];
      if (shotDir) {
        await page.evaluate(() => {
          const el = document.querySelector('[data-testid="dt-client"]')!;
          window.scrollBy(0, el.getBoundingClientRect().top - 200);
        });
        await page.waitForTimeout(100);
        await page.screenshot({ path: `${shotDir}/dt2c-${width}-${theme}.png` });
      }
      expect(consoleErrors, 'không lỗi console').toEqual([]);
    });
  }
}

/**
 * Gói 2d — chế độ xem + thẻ. Khối (không phải viewport) < 768px → thẻ: hết
 * cuộn ngang trong khung trên điện thoại. Ví dụ cần bảng trên điện thoại
 * (chọn nhiều `dt-select`, lọc tiêu đề `dt-client`, tự ẩn cột `dt-autohide`)
 * đặt `[cardBreakpoint]="0"` nên không nằm trong danh sách dưới.
 *
 * Ảnh: `${SHOT_DIR}/dt2d-<rộng>-<light|dark>.png` (ví dụ 10 `dt-view`).
 */
const WIDTHS_2D = [320, 375, 390, 768, 1024, 1440, 1920] as const;
const CARD_TABLES = ['dt-server', 'dt-states', 'dt-height', 'dt-menu', 'dt-export', 'dt-view'];
const PREFS_KEY = 'ol-data-table:docs-demo';

function collectConsoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));
  return errors;
}

for (const width of WIDTHS_2D) {
  for (const theme of THEMES) {
    test(`Bảng dữ liệu 2d — ${width}px ${theme}: thẻ dưới 768px khối, bảng từ 768px`, async ({
      page,
    }) => {
      const consoleErrors = collectConsoleErrors(page);
      await openDocs(page, width, theme);
      await expect(itemsOf(page, 'dt-view')).toHaveCount(12);

      const measures: string[] = [];
      for (const id of CARD_TABLES) {
        const box = await boxWidthOf(page, id);
        const view = await page.getAttribute(`[data-testid="${id}"]`, 'data-view');
        measures.push(`${id}=${box}px:${view}`);
        expect(view, `${id} khối ${box}px`).toBe(box < 768 ? 'card' : 'table');
        const scroller = page.locator(`[data-testid="${id}"] [data-ol-data-table-scroller]`);
        if (view === 'card') {
          await expect(page.locator(`[data-testid="${id}"] table`)).toHaveCount(0);
          const overflowX = await scroller.evaluate((el) => el.scrollWidth - el.clientWidth);
          expect(overflowX, `${id}: thẻ không cuộn ngang trong khung`).toBeLessThanOrEqual(0);
        }
      }
      console.log(`[2d] ${width}px ${theme}: ${measures.join(' ')}`);
      await expectNoHorizontalOverflow(page);

      const view = page.locator('[data-testid="dt-view"]');
      const narrow = (await view.getAttribute('data-view')) === 'card';
      await expect(page.getByTestId('dt-view-effective')).toHaveText(narrow ? 'Thẻ' : 'Bảng');

      if (narrow) {
        const cards = view.locator('[data-ol-data-table-card]');
        // Thẻ: role listitem trong list mang nhãn của bảng.
        await expect(view.getByRole('list', { name: 'Học sinh (chế độ xem)' })).toBeVisible();
        await expect(cards.first()).toHaveAttribute('role', 'listitem');
        // Không ô chọn, có "⋯" ≥ 44×44.
        await expect(view.locator('[data-ol-data-table-card] ol-checkbox')).toHaveCount(0);
        const more = cards.nth(0).locator('[data-ol-data-table-menu-button]');
        await more.scrollIntoViewIfNeeded();
        // 44px = 2.75rem; docs thu cả giao diện còn 85% ở 1024–1279px (gốc
        // 13,6px, `src/styles.css`) — máy để bàn dùng chuột, nên ngưỡng theo rem.
        const rem = await page.evaluate(() =>
          parseFloat(getComputedStyle(document.documentElement).fontSize),
        );
        const minTouch = 2.75 * rem - 0.5;
        const moreBox = (await more.boundingBox())!;
        expect(moreBox.width, '"⋯" rộng ≥ 44 (2.75rem)').toBeGreaterThanOrEqual(minTouch);
        expect(moreBox.height, '"⋯" cao ≥ 44 (2.75rem)').toBeGreaterThanOrEqual(minTouch);
        if (width < 768)
          expect(moreBox.width, '"⋯" điện thoại đúng 44px').toBeGreaterThanOrEqual(44);
        // Thẻ nằm trong khung, không chữ nào tràn khỏi thẻ.
        const cardOverflow = await cards.evaluateAll((els) =>
          els.map((el) => {
            const inner = el.firstElementChild as HTMLElement;
            return inner.scrollWidth - inner.clientWidth;
          }),
        );
        expect(Math.max(...cardOverflow), 'nội dung thẻ không tràn ngang').toBeLessThanOrEqual(0);
        // Nút nhanh trên thẻ cao ≥ 44 (buttonSize 'l' khi khối hẹp).
        const quick = cards.nth(0).locator('[data-ol-data-table-card-actions] button').first();
        expect((await quick.boundingBox())!.height, 'nút nhanh ≥ 44').toBeGreaterThanOrEqual(
          width < 768 ? 44 : minTouch,
        );

        // Enter trên thẻ phát rowClick → app đánh dấu thẻ đang xem.
        const second = cards.nth(1);
        await second.focus();
        await expect(second).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(second).toHaveAttribute('aria-current', 'true');
        await expect(page.getByTestId('dt-view-status')).toContainText('Mở chi tiết:');

        // Enter trên thẻ ví dụ 1 cũng vậy.
        const serverCard = itemsOf(page, 'dt-server').nth(2);
        await serverCard.focus();
        await page.keyboard.press('Enter');
        await expect(serverCard).toHaveAttribute('aria-current', 'true');
      }
      await expectNoHorizontalOverflow(page);

      const shotDir = process.env['SHOT_DIR'];
      if (shotDir) {
        await page.evaluate(() => {
          const el = document.querySelector('[data-testid="dt-view"]')!;
          window.scrollBy(0, el.getBoundingClientRect().top - 140);
        });
        await page.waitForTimeout(150);
        await page.screenshot({ path: `${shotDir}/dt2d-${width}-${theme}.png` });
      }
      expect(consoleErrors, 'không lỗi console').toEqual([]);
    });
  }
}

test.describe('Bảng dữ liệu 2d — chế độ xem, lưu tuỳ chọn', () => {
  test('1440: Lưới nhiều cột; thao tác nhanh hiện khi rê chuột; tải lại vẫn nhớ; Khôi phục về mặc định', async ({
    page,
  }) => {
    const consoleErrors = collectConsoleErrors(page);
    await openDocs(page, 1440, 'light');
    const view = page.locator('[data-testid="dt-view"]');
    const mode = page.getByRole('radiogroup', { name: 'Chế độ xem', exact: true });
    await view.scrollIntoViewIfNeeded();
    expect(await page.evaluate((k) => localStorage.getItem(k), PREFS_KEY)).toBeNull();

    // Lưới: thẻ hàng đầu cùng đỉnh → đếm số cột.
    await mode.getByRole('radio', { name: 'Lưới' }).click();
    await expect(view).toHaveAttribute('data-view', 'grid');
    const cards = view.locator('[data-ol-data-table-card]');
    await expect(cards).toHaveCount(12);
    const tops = await cards.evaluateAll((els) =>
      els.map((el) => Math.round(el.getBoundingClientRect().top)),
    );
    const columns = tops.filter((t) => t === tops[0]).length;
    console.log(`[2d] 1440 lưới: ${columns} cột, khối ${await boxWidthOf(page, 'dt-view')}px`);
    expect(columns, 'lưới ≥ 3 cột ở 1440').toBeGreaterThanOrEqual(3);
    const cardWidth = (await cards.first().boundingBox())!.width;
    expect(cardWidth, 'thẻ lưới ≥ 260px').toBeGreaterThanOrEqual(260);
    await expectNoHorizontalOverflow(page);

    // Thao tác nhanh: ẩn (máy có chuột) → rê chuột lên thẻ thì hiện.
    const actions = cards.nth(0).locator('[data-ol-data-table-card-actions]');
    await page.mouse.move(0, 0);
    await expect(actions).toHaveCSS('opacity', '0');
    await cards.nth(0).hover();
    await expect(actions).toHaveCSS('opacity', '1');
    const shotDir = process.env['SHOT_DIR'];
    if (shotDir) {
      await page.waitForTimeout(200);
      await page.screenshot({ path: `${shotDir}/dt2d-1440-grid-light.png` });
    }
    await actions.getByRole('button', { name: 'Nhắn tin' }).click();
    await expect(page.getByTestId('dt-view-status')).toContainText('Nhắn tin:');
    // Bấm nút nhanh KHÔNG mở thẻ.
    await expect(cards.nth(0)).not.toHaveAttribute('aria-current', 'true');

    // Ẩn cột Email + mật độ Gọn, rồi tải lại.
    await page
      .getByTestId('dt-view-columns')
      .locator('ol-checkbox', { hasText: 'Email' })
      .locator('label')
      .click();
    await page
      .getByRole('radiogroup', { name: 'Mật độ hàng (ví dụ 10)' })
      .getByRole('radio', { name: 'Gọn' })
      .click();
    await expect
      .poll(() => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), PREFS_KEY))
      .toEqual({ hiddenColumns: ['note', 'email'], view: 'grid', density: 'compact' });

    await page.reload({ waitUntil: 'networkidle' });
    await expect(view).toHaveAttribute('data-view', 'grid');
    await expect(mode.getByRole('radio', { name: 'Lưới' })).toHaveAttribute('aria-checked', 'true');
    await expect(
      view.locator('[data-ol-data-table-card-meta] dt', { hasText: 'Email' }),
    ).toHaveCount(0);

    // Khôi phục: xoá khoá, về Bảng + Vừa + cột mặc định.
    await page.getByTestId('dt-view-reset').click();
    await expect(view).toHaveAttribute('data-view', 'table');
    await expect(mode.getByRole('radio', { name: 'Bảng' })).toHaveAttribute('aria-checked', 'true');
    // Email bật lại (ở khối 1004px nó vẫn có thể bị TỰ ẩn theo bề rộng — xem ô chọn).
    await expect(
      page
        .getByTestId('dt-view-columns')
        .locator('ol-checkbox', { hasText: 'Email' })
        .locator('input'),
    ).toBeChecked();
    expect(await page.evaluate((k) => localStorage.getItem(k), PREFS_KEY)).toBeNull();
    await page.reload({ waitUntil: 'networkidle' });
    await expect(view).toHaveAttribute('data-view', 'table');

    // Gọn: bảng mật độ gọn (đệm py-2.5 thay py-3.5 → hàng thấp hơn 8px), không đổi mật độ đã chọn.
    const rowHeight = async () =>
      (await view.locator('tbody ol-table-row').first().boundingBox())!.height;
    const tableRow = await rowHeight();
    await mode.getByRole('radio', { name: 'Gọn' }).click();
    await expect(view).toHaveAttribute('data-view', 'compact');
    const compactRow = await rowHeight();
    console.log(`[2d] 1440 hàng Bảng ${tableRow}px → Gọn ${compactRow}px`);
    expect(tableRow - compactRow, 'Gọn thấp hơn Bảng ~8px').toBeGreaterThanOrEqual(7);
    await expect(
      page
        .getByRole('radiogroup', { name: 'Mật độ hàng (ví dụ 10)' })
        .getByRole('radio', { name: 'Vừa' }),
    ).toHaveAttribute('aria-checked', 'true');
    await expectNoHorizontalOverflow(page);
    expect(consoleErrors, 'không lỗi console').toEqual([]);
  });
});

test.describe('Bảng dữ liệu 2d — màn cảm ứng', () => {
  test.use({ hasTouch: true, isMobile: true });

  test('375 cảm ứng: thao tác nhanh trên thẻ luôn hiện', async ({ page }) => {
    const consoleErrors = collectConsoleErrors(page);
    await openDocs(page, 375, 'light');
    const card = itemsOf(page, 'dt-view').first();
    await card.scrollIntoViewIfNeeded();
    await expect(page.locator('[data-testid="dt-view"]')).toHaveAttribute('data-view', 'card');
    await expect(card.locator('[data-ol-data-table-card-actions]')).toHaveCSS('opacity', '1');
    await expectNoHorizontalOverflow(page);
    expect(consoleErrors, 'không lỗi console').toEqual([]);
  });
});
