import { test, expect, Page } from '@playwright/test';

/**
 * Icon ↔ chữ trong mọi ô nhập — đo trên trình duyệt thật.
 *
 * Figma `ol-input` (1149:46826) và `ol-timepicker` (1149:52243): icon cách chữ
 * **8px** (`itemSpacing`), icon nằm ở lề theo cỡ 10 / 12 / 14 / 16px. Trước
 * 2026-09-29 các họ lệch nhau: `ol-input` 18px (khung `gap-2` cộng đệm ô gõ),
 * timepicker 10, select/autocomplete 6, datepicker lề cố định 14.
 */
const PAGES = ['/forms', '/select', '/autocomplete', '/timepicker', '/datepicker'];
const MATRIX_FAMILIES = [
  /^Input$/,
  /^Select$/,
  /^Autocomplete$/,
  /^Datepicker$/,
  /^Khoảng ngày \(joined\)$/,
  /^Khoảng ngày \(2 ô\)$/,
  /^Timepicker$/,
];
/** Chiều cao khung → lề theo cỡ (sm / base / lg / xl). */
const INSET_BY_HEIGHT: Record<number, number> = { 36: 10, 40: 12, 48: 14, 52: 16 };
const GAP = 8;
/** Chữ cách icon đầu hơn mức này là có phần tử khác xen giữa (thẻ chip, `triggerLabel`). */
const NOT_ADJACENT = 30;

interface Row {
  where: string;
  h: number;
  leadInset: number | null;
  leadGap: number | null;
  trailGap: number | null;
}

/** Đo mọi `.ol-field-box` đang hiện. Tính từ mép TRONG viền, theo mép SVG thật. */
const measure = (page: Page, where: string) =>
  page.evaluate((where) => {
    const HOSTS =
      'ol-input,ol-select,ol-autocomplete,ol-timepicker,ol-datepicker,ol-date-range-picker';
    const out: Row[] = [];
    for (const box of document.querySelectorAll<HTMLElement>('.ol-field-box')) {
      if (!box.closest(HOSTS) || !box.checkVisibility()) continue;
      const selfInput = box.matches('input');
      const scope = selfInput ? box.parentElement! : box;
      const t = selfInput
        ? box
        : [...box.querySelectorAll<HTMLElement>('input,[data-ol-field-text]')].find((x) =>
            x.checkVisibility(),
          );
      if (!t) continue;
      let l: number,
        r: number,
        span = false;
      if (t.matches('input')) {
        const tr = t.getBoundingClientRect(),
          cs = getComputedStyle(t);
        l = tr.left + parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth);
        r = tr.right - parseFloat(cs.paddingRight) - parseFloat(cs.borderRightWidth);
      } else {
        const range = document.createRange();
        range.selectNodeContents(t);
        const rr = range.getBoundingClientRect();
        if (!rr.width) continue;
        [l, r, span] = [rr.left, rr.right, true];
      }
      const br = box.getBoundingClientRect(),
        bcs = getComputedStyle(box);
      const inL = br.left + parseFloat(bcs.borderLeftWidth);
      const svgs = [...scope.querySelectorAll('ol-icon svg')]
        .filter((s) => s.checkVisibility() && !s.closest('[class*="bg-brand-softer"]'))
        .map((s) => s.getBoundingClientRect())
        .filter((s) => s.width > 0);
      const lead = svgs.filter((s) => s.right <= l + 1).sort((a, b) => b.right - a.right)[0];
      const trail = svgs.filter((s) => s.left >= r - 1).sort((a, b) => a.left - b.left)[0];
      out.push({
        where,
        h: Math.round(br.height),
        leadInset: lead ? Math.round(lead.left - inL) : null,
        leadGap: lead ? Math.round(l - lead.right) : null,
        trailGap: trail && !span ? Math.round(trail.left - r) : null,
      });
    }
    return out;
  }, where);

const collect = async (page: Page) => {
  const rows: Row[] = [];
  for (const path of PAGES) {
    await page.goto(path);
    await page.waitForTimeout(1500);
    const u = new URL(page.url());
    console.log('ĐO', u.port, u.pathname);
    rows.push(...(await measure(page, path)));
  }
  await page.goto('/floating-label');
  const matrix = page.locator('app-floating-matrix');
  for (const fam of MATRIX_FAMILIES) {
    await matrix
      .getByRole('radiogroup', { name: 'Họ ô nhập' })
      .getByRole('radio', { name: fam })
      .click();
    await page.waitForTimeout(400);
    rows.push(...(await measure(page, `/floating-label ${fam.source}`)));
  }
  return rows;
};

test('icon ↔ chữ đúng 8px, icon ở lề theo cỡ — mọi họ ô nhập', async ({ page }) => {
  test.setTimeout(120_000);
  const rows = await collect(page);
  const errors: string[] = [];
  let leadChecked = 0,
    trailChecked = 0,
    skipped = 0;

  for (const x of rows) {
    if (x.leadGap !== null) {
      if (x.leadGap > NOT_ADJACENT) skipped++;
      else {
        leadChecked++;
        if (Math.abs(x.leadGap - GAP) > 1)
          errors.push(`${x.where} h${x.h}: icon→chữ ${x.leadGap}px`);
        const inset = INSET_BY_HEIGHT[x.h];
        if (inset !== undefined && Math.abs(x.leadInset! - inset) > 1)
          errors.push(`${x.where} h${x.h}: lề icon đầu ${x.leadInset}px, cần ${inset}`);
      }
    }
    if (x.trailGap !== null && x.trailGap <= NOT_ADJACENT) {
      trailChecked++;
      if (Math.abs(x.trailGap - GAP) > 1)
        errors.push(`${x.where} h${x.h}: chữ→icon ${x.trailGap}px`);
    }
  }
  console.log(
    `SO ĐƯỢC: icon đầu ${leadChecked} · icon cuối ${trailChecked} · BỎ QUA (có phần tử xen giữa) ${skipped}`,
  );

  // Đối chứng dương: phép đo phải thực sự gặp đủ ô có icon ở cả hai phía.
  expect(leadChecked, 'số ô có icon đầu đo được').toBeGreaterThan(80);
  expect(trailChecked, 'số ô có icon cuối đo được').toBeGreaterThan(40);
  expect(errors, errors.slice(0, 20).join('\n')).toEqual([]);
});
