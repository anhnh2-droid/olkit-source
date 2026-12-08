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
        await expect(page.locator('[data-testid="dt-server"] tbody ol-table-row')).toHaveCount(20);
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

        // Tự ẩn: 9 cột khai báo, 1 defaultHidden → tối đa 8 cột + STT = 9 th.
        const serverHeads = await headerCount(page, 'dt-server');
        if (width <= 768) {
          expect(serverHeads, 'khối hẹp phải tự ẩn bớt cột').toBeLessThan(9);
        }
        if (width >= 1920) {
          expect(serverHeads, 'khối rộng hiện đủ cột').toBe(9);
        }

        // Khung `height`: cuộn thân bảng, tiêu đề vẫn ở đầu khung.
        const scroller = page.locator('[data-testid="dt-height"] [data-ol-data-table-scroller]');
        await scroller.scrollIntoViewIfNeeded();
        await scroller.evaluate((el) => (el.scrollTop = 240));
        await page.waitForTimeout(50);
        const scrollTop = await scroller.evaluate((el) => el.scrollTop);
        expect(scrollTop, 'thân bảng cuộn được').toBeGreaterThan(0);
        const scrollerBox = (await scroller.boundingBox())!;
        const thBox = (await page
          .locator('[data-testid="dt-height"] thead th')
          .first()
          .boundingBox())!;
        expect(Math.abs(thBox.y - scrollerBox.y), 'thead dính đầu khung').toBeLessThanOrEqual(1.5);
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
        const lastRow = table.locator('tbody ol-table-row').last();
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
        const cell = table.locator('tbody ol-table-row').nth(1).locator('td').nth(1);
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
        const table = page.locator('[data-testid="dt-menu"]');
        const rows = table.locator('tbody ol-table-row');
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
