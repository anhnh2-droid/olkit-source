import { test, expect } from '@playwright/test';

/**
 * Nhãn nằm ngang (`labelPosition="left"`) — đo bố cục thật ở ví dụ 2b của
 * /forms: cột nhãn đúng `labelWidth`, mọi ô thẳng mép, dòng gợi ý/lỗi thẳng
 * mép ô, chữ nhãn căn giữa dọc với ô.
 */
const GAP_X = 12; // gap-x-3 giữa cột nhãn và ô

const measure = (page: import('@playwright/test').Page) =>
  page.locator('[data-testid="label-beside-demo"]').evaluate((root) => {
    const rootLeft = root.getBoundingClientRect().left;
    return [...root.children].map((h) => {
      const label = h.querySelector('ol-field-label') as HTMLElement;
      const box = h.querySelector('.ol-field-box') as HTMLElement;
      const helper = h.querySelector('[id$="-helper"]') as HTMLElement | null;
      const range = document.createRange();
      range.selectNodeContents(label.querySelector('label')!);
      const text = range.getBoundingClientRect();
      const br = box.getBoundingClientRect();
      return {
        tag: h.tagName.toLowerCase(),
        labelW: Math.round(label.getBoundingClientRect().width),
        boxX: Math.round(br.left - rootLeft),
        helperX: helper ? Math.round(helper.getBoundingClientRect().left - rootLeft) : null,
        // So với tâm dòng đầu của ô (ô một dòng cao 40px ở cỡ base).
        centerDy: Math.round((text.top + text.bottom) / 2 - (br.top + Math.min(br.height, 40) / 2)),
      };
    });
  });

test('nhãn trái: cột theo labelWidth, ô và dòng lỗi thẳng mép, chữ căn giữa ô', async ({
  page,
}) => {
  await page.goto('/forms');
  const u = new URL(page.url());
  console.log('ĐO', u.port, u.pathname);
  await page.locator('[data-testid="label-beside-demo"]').scrollIntoViewIfNeeded();

  for (const [option, width] of [
    ['140px', 140],
    ['180px', 180],
  ] as const) {
    await page
      .getByRole('radiogroup', { name: 'Độ rộng cột nhãn' })
      .getByRole('radio', { name: option })
      .click();
    await page.waitForTimeout(300);
    const rows = await measure(page);
    console.log(option, JSON.stringify(rows));

    // Đối chứng dương: đủ 6 ô, có ít nhất 3 dòng gợi ý/lỗi để so mép.
    expect(rows).toHaveLength(6);
    expect(rows.filter((r) => r.helperX !== null).length).toBeGreaterThanOrEqual(3);

    for (const r of rows) {
      expect(r.labelW, `${r.tag} cột nhãn`).toBe(width);
      expect(r.boxX, `${r.tag} mép ô`).toBe(width + GAP_X);
      if (r.helperX !== null) expect(r.helperX, `${r.tag} mép dòng gợi ý`).toBe(width + GAP_X);
      expect(Math.abs(r.centerDy), `${r.tag} chữ nhãn lệch tâm ô`).toBeLessThanOrEqual(1);
    }
  }
});
