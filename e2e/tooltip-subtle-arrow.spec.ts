import { test, expect, Page } from '@playwright/test';

/**
 * Tooltip mặc định `subtle` (nền Primary 50) và mũi tên của theme có viền.
 * Đo getComputedStyle — so class trong spec không chứng minh được Tailwind
 * có sinh CSS cho biến thể `data-[side=…]`.
 */
const readTooltip = (page: Page) =>
  page.evaluate(() => {
    const box = document.querySelector('[role=tooltip]')!;
    const arrow = box.querySelector<HTMLElement>('[class*="rotate-45"]')!;
    const a = getComputedStyle(arrow);
    const px = (side: string) => parseFloat(a.getPropertyValue(`border-${side}-width`));
    return {
      side: arrow.dataset['side'],
      bg: getComputedStyle(box).backgroundColor,
      color: getComputedStyle(box).color,
      edges: { top: px('top'), right: px('right'), bottom: px('bottom'), left: px('left') },
    };
  });

/** Hai cạnh quay RA NGOÀI của ô vuông xoay 45° theo từng hướng tooltip. */
const OUTER: Record<string, string[]> = {
  top: ['right', 'bottom'],
  bottom: ['top', 'left'],
  left: ['top', 'right'],
  right: ['bottom', 'left'],
};

test.describe('ol-tooltip — subtle mặc định và mũi tên', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/tooltip', { waitUntil: 'networkidle' });
  });

  for (const [label, side] of [
    ['phía trên', 'top'],
    ['phía dưới', 'bottom'],
    ['bên trái', 'left'],
    ['bên phải', 'right'],
  ]) {
    test(`hướng ${side}: nền Primary 50, mũi tên chỉ viền hai cạnh ngoài`, async ({ page }) => {
      const example = page.locator('app-doc-example', { hasText: '2. 4 Hướng' });
      await example
        .getByRole('button', { name: new RegExp(label.replace('phía ', ''), 'i') })
        .first()
        .hover();
      await expect(page.getByRole('tooltip')).toContainText(`Vị trí ${label}`);
      const t = await readTooltip(page);
      expect(t.side).toBe(side);
      expect(t.bg).toBe('rgb(245, 248, 255)'); // brand-50 = Primary 50
      for (const edge of ['top', 'right', 'bottom', 'left']) {
        expect(t.edges[edge as keyof typeof t.edges], `cạnh ${edge}`).toBe(
          OUTER[side].includes(edge) ? 1 : 0,
        );
      }
    });
  }

  test('chế độ tối: subtle đổi sang brand-950, chữ sáng lên — vẫn đọc được', async ({ page }) => {
    await page.evaluate(() => document.documentElement.classList.add('dark'));
    await page.waitForTimeout(900); // transition màu
    const example = page.locator('app-doc-example', { hasText: '2. 4 Hướng' });
    await example.getByRole('button', { name: /trên/i }).first().hover();
    await expect(page.getByRole('tooltip')).toBeVisible();
    const t = await readTooltip(page);
    expect(t.bg).toBe('rgb(13, 20, 43)'); // brand-950
    expect(t.color).toBe('rgb(163, 186, 255)'); // brand-300
  });
});
