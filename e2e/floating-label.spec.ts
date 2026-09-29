import { test, expect, Locator, Page } from '@playwright/test';

/**
 * Nhãn nổi — HIỂN THỊ và CHỨC NĂNG, đo trên trình duyệt thật (jsdom không có
 * layout). Dữ liệu: ma trận soát ở /floating-label, mỗi ô
 * `data-testid="{họ}-{kiểu}-{cỡ}-{trạng thái}"`.
 */
const FAMILIES: [string, RegExp][] = [
  ['input', /^Input$/],
  ['textarea', /^Textarea$/],
  ['tag-input', /^Tag input$/],
  ['select', /^Select$/],
  ['select-multi', /^Select nhiều$/],
  ['autocomplete', /^Autocomplete$/],
  ['autocomplete-multi', /^Autocomplete nhiều$/],
  ['datepicker', /^Datepicker$/],
  ['range-joined', /^Khoảng ngày \(joined\)$/],
  ['range-dual', /^Khoảng ngày \(2 ô\)$/],
  ['timepicker', /^Timepicker$/],
  ['time-addon', /^Timepicker \+ addon$/],
];

const matrix = (page: Page) => page.locator('app-floating-matrix');
/** Nhãn chạy `transition` 150ms và được đặt chỗ sau khi vẽ — chờ yên rồi mới đo. */
const settle = (page: Page) => page.waitForTimeout(400);
const pickFamily = async (page: Page, name: RegExp) => {
  await matrix(page)
    .getByRole('radiogroup', { name: 'Họ ô nhập' })
    .getByRole('radio', { name })
    .click();
  await settle(page);
};
const cell = (page: Page, id: string) => matrix(page).locator(`[data-testid="${id}"]`);
const isFloated = (loc: Locator) =>
  loc
    .locator('ol-field-frame > div')
    .first()
    .evaluate((el) => el.hasAttribute('data-floated'));

/** Đo mọi khung của một họ — trả danh sách lỗi (rỗng = đạt). */
const audit = (page: Page, fam: string) =>
  matrix(page).evaluate((root, fam) => {
    const out: string[] = [];
    let frames = 0;
    for (const c of root.querySelectorAll<HTMLElement>(`[data-testid^="${fam}-"]`)) {
      const id = c.dataset['testid']!;
      const variant = id.slice(fam.length + 1).split('-')[0];
      for (const frame of c.querySelectorAll('ol-field-frame')) {
        frames++;
        const label = frame.querySelector(':scope > div > label');
        const box = frame.querySelector('.ol-field-box');
        if (!label || !box) {
          out.push(`${id}: thiếu nhãn/khung`);
          continue;
        }
        const L = label.getBoundingClientRect();
        const B = box.getBoundingClientRect();
        const floated = frame.querySelector('[data-floated]') !== null;
        if (floated === id.endsWith('-empty')) out.push(`${id}: floated=${floated}`);
        if (L.right > B.right + 1 || L.left < B.left - 1) out.push(`${id}: nhãn lòi ngang`);
        if (!floated) {
          if (L.top < B.top - 1 || L.bottom > B.bottom + 1)
            out.push(`${id}: nhãn yên ra ngoài khung`);
          for (const ic of box.querySelectorAll('ol-icon')) {
            const I = ic.getBoundingClientRect();
            if (
              I.width &&
              I.left < L.left &&
              I.right > L.left + 1 &&
              I.top < L.bottom &&
              I.bottom > L.top
            )
              out.push(`${id}: nhãn đè icon`);
          }
          const field = box.querySelector<HTMLInputElement>('input, textarea');
          if (
            field?.placeholder &&
            getComputedStyle(field, '::placeholder').color !== 'rgba(0, 0, 0, 0)'
          )
            out.push(`${id}: placeholder chưa ẩn`);
        } else if (variant === 'outlined') {
          if (Math.abs((L.top + L.bottom) / 2 - B.top) > 3)
            out.push(`${id}: tâm nhãn không trên viền`);
        } else if (L.bottom > B.top + 1) {
          out.push(`${id}: nhãn nổi đè vào khung`);
        }
      }
    }
    return { frames, out };
  }, fam);

test.describe('Nhãn nổi — hiển thị (ma trận soát)', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1200 });
    await page.goto('/floating-label', { waitUntil: 'networkidle' });
  });

  test('đối chứng: phép đo bắt được nhãn lệch viền, nhãn ra ngoài khung, placeholder lộ', async ({
    page,
  }) => {
    await matrix(page).evaluate((root) => {
      const lab = (id: string) =>
        root.querySelector<HTMLElement>(`[data-testid="${id}"] ol-field-frame > div > label`)!;
      lab('input-outlined-base-value').style.setProperty('top', '30px', 'important');
      lab('input-filled-base-empty').style.setProperty('top', '80px', 'important');
      root
        .querySelector('[data-testid="input-standard-base-empty"] ol-field-frame > div')!
        .classList.remove('[&_input]:placeholder:text-transparent');
    });
    await settle(page); // nhãn trượt tới chỗ mới trong 150ms — đo giữa chừng là đo sai
    const { out } = await audit(page, 'input');
    expect(out).toHaveLength(3);
  });

  for (const [fam, name] of FAMILIES) {
    test(`${fam}: mọi kiểu × cỡ × trạng thái đúng vị trí`, async ({ page }) => {
      await pickFamily(page, name);
      await expect(cell(page, `${fam}-outlined-base-empty`)).toBeVisible();
      await settle(page);
      const { frames, out } = await audit(page, fam);
      expect(frames).toBeGreaterThan(10); // đối chứng: có khung để đo
      expect(out).toEqual([]);
    });
  }

  /**
   * Nhãn không được TRƯỢT khi ô vừa hiện (tải trang, mở modal, đổi tab):
   * transition chỉ bật sau lần đo đầu. Bật từ đầu thì lệch tới 25px (đã tiêm).
   */
  test('ô vừa hiện: nhãn đứng đúng chỗ ngay, không trượt vào', async ({ page }) => {
    for (const name of [/^Select$/, /^Khoảng ngày \(joined\)$/, /^Autocomplete$/]) {
      await matrix(page)
        .getByRole('radiogroup', { name: 'Họ ô nhập' })
        .getByRole('radio', { name })
        .click();
      const read = () =>
        matrix(page).evaluate((root) =>
          [...root.querySelectorAll('[data-testid$="-empty"] ol-field-frame > div > label')].map(
            (l) => l.getBoundingClientRect().top,
          ),
        );
      await page.waitForTimeout(40);
      const early = await read();
      await page.waitForTimeout(600);
      const late = await read();
      expect(early.length).toBeGreaterThan(0);
      const drift = Math.max(...early.map((v, i) => Math.abs(v - late[i])));
      expect(drift, String(name)).toBeLessThanOrEqual(1);
    }
  });

  test('style autofill có mặt — không có nó animationstart không bao giờ bắn', async ({ page }) => {
    const found = await page.evaluate(() =>
      [...document.styleSheets].some((sh) => {
        try {
          return [...sh.cssRules].some((r) => r.cssText.includes('ol-field-autofill'));
        } catch {
          return false;
        }
      }),
    );
    expect(found).toBe(true);
  });
});

test.describe('Nhãn nổi — chức năng', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1200 });
    await page.goto('/floating-label', { waitUntil: 'networkidle' });
  });

  test('input: Tab vào → nổi màu brand; gõ rồi xoá hết + rời ô → hạ', async ({ page }) => {
    const c = cell(page, 'input-outlined-base-empty');
    const input = c.locator('input');
    const label = c.locator('ol-field-frame label');
    await input.focus();
    await expect.poll(() => isFloated(c)).toBe(true);
    await expect(label).toHaveCSS('color', 'rgb(43, 65, 130)'); // fg-brand
    await input.fill('abc');
    await input.fill('');
    await page.locator('h1').first().click();
    await expect.poll(() => isFloated(c)).toBe(false);
  });

  test('bấm vào nhãn đang nằm yên → focus đúng ô (input, datepicker)', async ({ page }) => {
    for (const [fam, id] of [
      ['input', 'input-filled-lg-empty'],
      ['datepicker', 'datepicker-standard-base-empty'],
    ]) {
      await pickFamily(page, FAMILIES.find((f) => f[0] === fam)![1]);
      const c = cell(page, id);
      await c.locator('ol-field-frame label').click();
      await expect(c.locator('input').first()).toBeFocused();
      await page.keyboard.press('Escape');
    }
  });

  test('select: bấm nhãn → focus combobox; chọn → nổi; xoá ✕ + rời ô → hạ', async ({ page }) => {
    await pickFamily(page, /^Select$/);
    const c = cell(page, 'select-outlined-base-empty');
    const combo = c.getByRole('combobox');
    await c.locator('ol-field-frame label').click();
    await expect(combo).toBeFocused();
    await expect.poll(() => isFloated(c)).toBe(true);
    await combo.click();
    await page.getByRole('option', { name: 'Lớp 10A2' }).click();
    await page.locator('h1').first().click();
    await expect.poll(() => isFloated(c)).toBe(true);
    await c.getByRole('button', { name: 'Xoá lựa chọn' }).click();
    await page.locator('h1').first().click();
    await expect.poll(() => isFloated(c)).toBe(false);
  });

  test('autocomplete: gõ chữ → nổi', async ({ page }) => {
    await pickFamily(page, /^Autocomplete$/);
    const c = cell(page, 'autocomplete-filled-base-empty');
    await c.locator('input').fill('10');
    await expect.poll(() => isFloated(c)).toBe(true);
  });

  test('timepicker: bấm nhãn → focus combobox, nổi', async ({ page }) => {
    await pickFamily(page, /^Timepicker$/);
    const c = cell(page, 'timepicker-outlined-base-empty');
    await c.locator('ol-field-frame label').click();
    await expect(c.getByRole('combobox')).toBeFocused();
    await expect.poll(() => isFloated(c)).toBe(true);
  });

  test('tên truy cập của ô = chữ nhãn nổi', async ({ page }) => {
    await expect(cell(page, 'input-outlined-base-empty').getByLabel('Email')).toBeVisible();
    await pickFamily(page, /^Select$/);
    await expect(
      cell(page, 'select-outlined-base-empty').getByRole('combobox', { name: 'Lớp' }),
    ).toBeVisible();
    await pickFamily(page, /^Khoảng ngày \(2 ô\)$/);
    const dual = cell(page, 'range-dual-outlined-base-empty');
    await expect(dual.getByLabel('Từ ngày')).toBeVisible();
    await expect(dual.getByLabel('Đến ngày')).toBeVisible();
  });

  /**
   * Chọn nhiều + nhãn nổi: chip nằm DƯỚI chữ nhãn, nhưng không bị đẩy cả một
   * dòng. Bản trước chỉ kiểm "chip sát mép trên < 10px" — chính điều đó làm
   * nhãn Bordered (vắt qua viền, lấn vào khung 10px) đè lên chip 3px.
   */
  test('chọn nhiều: nhãn nổi không đè chip, chip vẫn ở dòng đầu', async ({ page }) => {
    for (const [fam, prefix] of [
      [/^Select nhiều$/, 'select-multi'],
      [/^Autocomplete nhiều$/, 'autocomplete-multi'],
    ] as const) {
      await pickFamily(page, fam);
      for (const v of ['outlined', 'filled', 'standard']) {
        for (const size of ['sm', 'base', 'lg', 'xl']) {
          const c = cell(page, `${prefix}-${v}-${size}-value`);
          const m = await c.evaluate((el) => {
            const box = el.querySelector('.ol-field-box')!.getBoundingClientRect();
            const chip = el.querySelector('.ol-field-box [class*="bg-brand-softer"]')!;
            const label = el.querySelector('ol-field-frame > div > label')!;
            const range = document.createRange();
            range.selectNodeContents(label);
            const cr = chip.getBoundingClientRect();
            return {
              overlap: range.getBoundingClientRect().bottom - cr.top,
              fromTop: cr.top - box.top,
            };
          });
          const id = `${prefix}-${v}-${size}`;
          expect(m.overlap, `${id}: chữ nhãn đè chip`).toBeLessThanOrEqual(0);
          expect(m.fromTop, `${id}: chip bị đẩy xuống`).toBeLessThan(14);
        }
      }
    }
  });

  /**
   * Autocomplete chọn nhiều: trước đây ô gõ + cụm nút rớt xuống một dòng MỚI chỉ
   * chứa khoảng trống (dư 31–36px). Nay không gõ thì ô gõ co về 0, focus thì
   * mới giãn đủ chỗ gõ.
   */
  test('autocomplete chọn nhiều: không dư dòng trống; focus thì có chỗ gõ', async ({ page }) => {
    await pickFamily(page, /^Autocomplete nhiều$/);
    const c = cell(page, 'autocomplete-multi-outlined-base-value');
    const measure = () =>
      c.evaluate((el) => {
        const box = el.querySelector('.ol-field-box')!.getBoundingClientRect();
        const chips = [...el.querySelectorAll('.ol-field-box > span')].map((x) =>
          x.getBoundingClientRect(),
        );
        const input = el.querySelector('.ol-field-box input')!.getBoundingClientRect();
        return {
          chips: chips.length,
          gap: box.bottom - Math.max(...chips.map((r) => r.bottom)),
          inputW: input.width,
        };
      });
    const rest = await measure();
    expect(rest.chips).toBeGreaterThan(0); // đối chứng
    expect(rest.gap).toBeLessThan(10);
    await c.locator('.ol-field-box input').focus();
    await expect.poll(async () => (await measure()).inputW).toBeGreaterThanOrEqual(64);
    await c.locator('.ol-field-box input').pressSequentially('12');
    await expect(c.locator('.ol-field-box input')).toHaveValue('12');
  });
});
