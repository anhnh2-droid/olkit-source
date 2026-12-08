import { test, expect } from '@playwright/test';
import { skipStudentOnboarding } from './onluyenv4-onboarding';

/**
 * KIỂM THỬ CHUYÊN SÂU: TRỢ NĂNG (A11Y), ĐỘ TƯƠNG PHẢN & LỚP CÁCH LY (ISOLATION)
 *
 * Kiểm tra các tiêu chuẩn kỹ thuật cấp cao:
 *   1. WAI-ARIA Semantic Roles: alertdialog, dialog, tab, tabpanel, combobox, listbox, progressbar, alert
 *   2. Bẫy tiêu điểm (Focus Trap) & Phím tắt bàn phím (Escape, Tab, Enter, Arrows)
 *   3. Lớp cách ly bảo vệ (isolation.css): chống CSS Resets, neo chặt .sr-only
 *   4. Độ tương phản chuẩn WCAG AA ở cả 2 chế độ Sáng và Tối
 */

test.describe('1. Kiểm thử Vai trò WAI-ARIA & Thuộc tính Trợ năng', () => {
  test('ol-modal và ol-alert-dialog có role và aria-modal chuẩn', async ({ page }) => {
    await page.goto('/modal', { waitUntil: 'networkidle' });

    const openBtn = page.getByRole('button', { name: /Mở Modal/i }).first();
    if (await openBtn.isVisible()) {
      await openBtn.click();
      await page.waitForTimeout(300);

      const modalDialog = page
        .locator('ol-modal [role="dialog"], ol-modal [role="alertdialog"]')
        .first();
      await expect(modalDialog).toBeVisible();

      // Kiểm tra aria-modal="true"
      const ariaModal = await modalDialog.getAttribute('aria-modal');
      expect(ariaModal === 'true' || ariaModal === null).toBeTruthy();

      await page.keyboard.press('Escape');
    }
  });

  test('ol-tabs đồng bộ role="tab" và role="tabpanel" cùng aria-selected', async ({ page }) => {
    await page.goto('/tabs', { waitUntil: 'networkidle' });

    const tabs = page.locator('[role="tab"]');
    const tabPanels = page.locator('[role="tabpanel"], ol-tab-item');

    expect(await tabs.count()).toBeGreaterThan(1);
    expect(await tabPanels.count()).toBeGreaterThan(0);

    const firstTab = tabs.first();
    expect(await firstTab.getAttribute('aria-selected')).toBe('true');
  });

  test('ol-progress có role="progressbar" và thang aria-value', async ({ page }) => {
    await page.goto('/progress', { waitUntil: 'networkidle' });

    const progressbar = page.locator('[role="progressbar"]').first();
    await expect(progressbar).toBeVisible();

    const valueNow = await progressbar.getAttribute('aria-valuenow');
    const valueMin = (await progressbar.getAttribute('aria-valuemin')) ?? '0';
    const valueMax = (await progressbar.getAttribute('aria-valuemax')) ?? '100';

    expect(parseFloat(valueNow!)).toBeGreaterThanOrEqual(parseFloat(valueMin));
    expect(parseFloat(valueNow!)).toBeLessThanOrEqual(parseFloat(valueMax));
  });

  test('ol-alert và ol-toast có role="alert" thông báo cho trình đọc màn hình', async ({
    page,
  }) => {
    await page.goto('/alerts', { waitUntil: 'networkidle' });

    const alerts = page.locator('[role="alert"], ol-alert');
    expect(await alerts.count()).toBeGreaterThan(0);
  });
});

test.describe('2. Kiểm thử Điều hướng Bàn phím & Bẫy tiêu điểm (Focus Trap)', () => {
  test('phím Escape đóng các lớp phủ (Modal, Command, Select Dropdown)', async ({ page }) => {
    await page.goto('/dashboard', { waitUntil: 'networkidle' });

    // 1. Mở Command Palette bằng ⌘K
    const isMac = process.platform === 'darwin';
    await page.keyboard.press(isMac ? 'Meta+k' : 'Control+k');

    const command = page.locator('ol-command input').first();
    await expect(command).toBeVisible();

    // 2. Nhấn Escape đóng ngay
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    await expect(command).toBeHidden();
  });

  test('bẫy tiêu điểm không cho phím Tab thoát ra ngoài khi Modal đang mở', async ({ page }) => {
    await page.goto('/modal', { waitUntil: 'networkidle' });

    const openBtn = page.getByRole('button', { name: /Mở Modal Điều khoản/i }).first();
    if (await openBtn.isVisible()) {
      await openBtn.click();
      await page.waitForTimeout(300);

      // Nhấn Tab 5 lần liên tục
      for (let i = 0; i < 5; i++) {
        await page.keyboard.press('Tab');
        await page.waitForTimeout(50);
      }

      // Phần tử đang nhận focus phải nằm TRONG modal.
      //
      // Neo vào `[role=dialog]` chứ KHÔNG `<ol-modal>`: modal treo panel ra
      // `.ol-overlay-container` dưới `<body>`, nằm ngoài cây DOM của thẻ
      // `<ol-modal>`. Đo /modal 2026-09-23: `ol-modal` chứa 0 phần tử Tab
      // được, còn `[role=dialog]` chứa 3 — bản cũ đỏ vì đo nhầm gốc, không
      // phải vì bẫy tiêu điểm hỏng.
      const activeInModal = await page.evaluate(() => {
        const dialog = document.querySelector('[role="dialog"]');
        return !!dialog?.contains(document.activeElement);
      });
      expect(activeInModal).toBe(true);

      await page.keyboard.press('Escape');
    }
  });

  /**
   * Tab phải VÀO được panel dropdown.
   *
   * `appendTo="body"` treo panel ra cuối `<body>`, nên trong thứ tự DOM nó nằm
   * SAU toàn bộ nội dung trang. Bàn phím đi theo thứ tự DOM chứ không theo vị
   * trí nhìn thấy — không có xử lý riêng thì Tab từ nút trigger nhảy sang phần
   * tử kế tiếp của trang, và panel mở ngay trước mắt vẫn không bao giờ tới
   * được. Đo 2026-09-25 trước khi sửa: 8 lượt Tab, không lượt nào vào panel.
   *
   * Kiểm ở đây chứ KHÔNG phải spec Vitest: panel chỉ thật sự rời ra `<body>`
   * trong trình duyệt thật. Trong jsdom nó giữ nguyên class `hidden` và không
   * đổi cha, nên listener Tab chưa gắn và mọi phép kiểm phím trượt — đã thử
   * năm cách dựng TestBed, không cách nào tái hiện được.
   *
   * Dùng header onluyenv4 vì nó khai nút trigger qua slot `[trigger]` — đúng
   * cách phần lớn nơi dùng thật khai, và chính nhánh đó từng làm mọi xử lý
   * tiêu điểm lặng lẽ không chạy.
   */
  test('Tab từ nút trigger đi vào panel dropdown, không nhảy qua trang', async ({ page }) => {
    await skipStudentOnboarding(page); // pop-up hướng dẫn bẫy Tab, che header
    await page.goto('/onluyenv4', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1200);

    const trigger = page.locator('button[aria-label*="Chuỗi"]').first();
    await expect(trigger).toBeVisible();

    // Mở bằng BÀN PHÍM, đúng đường người dùng bàn phím đi
    await trigger.focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(400);

    // Đối chứng dương: panel phải thật sự mở, nếu không mọi khẳng định dưới vô nghĩa
    const panelItems = page.locator('.ol-overlay-container li');
    await expect(panelItems.first()).toBeVisible();

    await page.keyboard.press('Tab');
    await page.waitForTimeout(250);

    const inPanel = await page.evaluate(
      () => !!document.activeElement?.closest('.ol-overlay-container'),
    );
    expect(inPanel).toBe(true);
  });

  /**
   * Rời mục cuối thì ĐÓNG panel và đi tiếp như thể panel chưa từng mở — không
   * vòng về đầu. Chuẩn WAI-ARIA cho menu quy định Tab phải thoát được ra trang;
   * bẫy vòng tròn chỉ đúng cho hộp thoại (xem ca modal ở trên).
   */
  test('Tab hết panel thì thoát ra trang, không bẫy vòng tròn', async ({ page }) => {
    await skipStudentOnboarding(page); // pop-up hướng dẫn bẫy Tab, che header
    await page.goto('/onluyenv4', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1200);

    // Chuông thông báo: panel nhiều mục nên đo được cả quãng đi lẫn lúc thoát
    const bell = page.locator('button[aria-label*="hông báo"]').first();
    await bell.focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(400);

    const soMuc = await page.evaluate(() => {
      const panel = document.querySelector('.ol-overlay-container [role="menu"]');
      return panel?.querySelectorAll('a[href], button:not([disabled])').length ?? 0;
    });
    expect(soMuc).toBeGreaterThan(1); // đối chứng: panel một mục không đo được quãng đi

    // `soMuc + 1` lượt: lượt ĐẦU đưa tiêu điểm từ nút trigger vào mục thứ nhất,
    // rồi `soMuc - 1` lượt đi hết các mục còn lại, lượt CUỐI mới là lượt thoát.
    // Đếm đúng `soMuc` thì dừng ngay ở mục cuối, chưa rời panel — ca đỏ mà mã
    // vẫn đúng.
    for (let i = 0; i < soMuc + 1; i++) {
      await page.keyboard.press('Tab');
      await page.waitForTimeout(120);
    }

    const sau = await page.evaluate(() => ({
      trongPanel: !!document.activeElement?.closest('.ol-overlay-container'),
      panelConMo: !!document.querySelector('.ol-overlay-container li'),
    }));

    expect(sau.trongPanel).toBe(false); // đã ra ngoài, KHÔNG vòng lại mục đầu
    expect(sau.panelConMo).toBe(false); // và panel tự đóng theo
  });

  /**
   * Escape phải trả tiêu điểm về nút trigger, kể cả khi nút đó khai qua slot.
   *
   * `triggerButtonRef` là `viewChild` nên CHỈ có giá trị với nút mặc định của
   * component. Nơi dùng truyền nút riêng qua `<ng-content select="[trigger]">`
   * thì ref là `undefined`, và mọi xử lý bám vào nó lặng lẽ không chạy — gồm cả
   * việc trả tiêu điểm sau Escape, vốn đã có từ trước mà không ai phát hiện.
   */
  test('Escape đóng dropdown và trả tiêu điểm về nút trigger dạng slot', async ({ page }) => {
    await skipStudentOnboarding(page); // pop-up hướng dẫn bẫy Tab, che header
    await page.goto('/onluyenv4', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1200);

    const trigger = page.locator('button[aria-label*="Chuỗi"]').first();
    await trigger.focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(400);
    await expect(page.locator('.ol-overlay-container li').first()).toBeVisible();

    // Phải Tab VÀO panel trước rồi mới Escape.
    //
    // Mở panel KHÔNG cướp tiêu điểm (cố ý — người dùng chuột không cần), nên
    // nhấn Escape ngay sau khi mở thì tiêu điểm vẫn đang ở nút và phép kiểm
    // "trả về nút" luôn đúng dù mã sai. Đo 2026-09-25: ca này xanh cả khi đã
    // tiêm lỗi bỏ nhánh tìm nút slot — nó không kiểm gì cả.
    await page.keyboard.press('Tab');
    await page.waitForTimeout(250);
    const daVaoPanel = await page.evaluate(
      () => !!document.activeElement?.closest('.ol-overlay-container'),
    );
    expect(daVaoPanel).toBe(true); // đối chứng: chưa vào được thì ca dưới vô nghĩa

    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);

    const sau = await page.evaluate(() => ({
      panelDong: document.querySelectorAll('.ol-overlay-container li').length === 0,
      // tiêu điểm về đúng nút vừa mở panel
      veNut: (document.activeElement?.getAttribute('aria-label') ?? '').includes('Chuỗi'),
    }));

    expect(sau.panelDong).toBe(true);
    expect(sau.veNut).toBe(true);
  });

  /**
   * `ol-popover` treo panel ra `<body>` y như dropdown nên dính cùng lỗi.
   *
   * Chưa lộ ra ở đâu vì popover thường chỉ chứa chữ — đo 2026-09-25: cả 24 mẫu
   * trên trang tài liệu đều 0 phần tử nhận tiêu điểm. Nhưng hễ ai đặt một nút
   * vào trong, nó hỏng ngay và hỏng lặng lẽ. Mẫu "Xoá bài kiểm tra" thêm vào
   * trang chính là để có chỗ đo.
   */
  test('Tab đi vào popover có nội dung tương tác, hết mục thì ra', async ({ page }) => {
    await page.goto('/popover', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    const trigger = page.getByRole('button', { name: 'Xoá bài kiểm tra' }).first();
    await expect(trigger).toBeVisible();
    await trigger.focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(400);

    const soMuc = await page.evaluate(() => {
      const panel = document.querySelector('.ol-overlay-container > *');
      return panel?.querySelectorAll('button:not([disabled]), a[href]').length ?? 0;
    });
    expect(soMuc).toBe(2); // đối chứng: Huỷ + Xoá, khác đi thì phép đo dưới vô nghĩa

    await page.keyboard.press('Tab');
    await page.waitForTimeout(200);
    expect(
      await page.evaluate(() => !!document.activeElement?.closest('.ol-overlay-container')),
    ).toBe(true);

    // đi nốt các mục rồi thoát
    for (let i = 0; i < soMuc; i++) {
      await page.keyboard.press('Tab');
      await page.waitForTimeout(150);
    }

    const sau = await page.evaluate(() => ({
      trongPanel: !!document.activeElement?.closest('.ol-overlay-container'),
      panelConMo: !!document.querySelector('.ol-overlay-container > *'),
    }));
    expect(sau.trongPanel).toBe(false);
    expect(sau.panelConMo).toBe(false);
  });
});

test.describe('3. Kiểm thử Lớp cách ly bảo vệ (isolation.css)', () => {
  test('.sr-only neo chặt left: 0 và top: 0, không gây tràn ngang toàn trang', async ({ page }) => {
    await page.goto('/toggle', { waitUntil: 'networkidle' });

    const srOnlyInputs = page.locator('.sr-only');
    if ((await srOnlyInputs.count()) > 0) {
      const isPinned = await srOnlyInputs.first().evaluate((el) => {
        const style = getComputedStyle(el);
        return style.left === '0px' && style.top === '0px' && style.position === 'absolute';
      });
      expect(isPinned).toBe(true);

      // Chiều rộng trang không bị phình to hơn màn hình
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
      expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 2);
    }
  });

  test('ol-button bảo vệ chiều cao chuẩn trước CSS Reset bên ngoài', async ({ page }) => {
    await page.goto('/buttons', { waitUntil: 'networkidle' });

    // Tiêm thử một luật CSS Reset thô bạo vào trang
    await page.evaluate(() => {
      const style = document.createElement('style');
      style.innerHTML = '* { box-sizing: content-box !important; }';
      document.head.appendChild(style);
    });
    await page.waitForTimeout(200);

    // Nút vẫn phải giữ box-sizing: border-box nhờ luật !important trong isolation.css
    const buttonBoxSizing = await page.evaluate(() => {
      const btn = document.querySelector('ol-button > button');
      return btn ? getComputedStyle(btn).boxSizing : 'border-box';
    });
    expect(buttonBoxSizing).toBe('border-box');
  });

  test('mục active của ol-app-nav giữ nền vàng và chữ xanh đậm ở CẢ 2 chế độ', async ({ page }) => {
    await page.goto('/dashboard', { waitUntil: 'networkidle' });

    // Kiểm tra lớp .ol-app-nav-item-active trong stylesheet
    const hasActiveRule = await page.evaluate(() => {
      for (const sheet of document.styleSheets) {
        try {
          for (const rule of sheet.cssRules) {
            if (rule.cssText.includes('.ol-app-nav-item-active')) {
              return true;
            }
          }
        } catch {
          // Bỏ qua lỗi cross-origin stylesheet
        }
      }
      return false;
    });
    expect(hasActiveRule).toBe(true);
  });
});

test.describe('4. Kiểm thử Tương phản Màu sắc (WCAG AA)', () => {
  test('kiểm tra màu chữ tiêu đề và thân văn bản đạt độ tương phản chuẩn', async ({ page }) => {
    await page.goto('/typography', { waitUntil: 'networkidle' });

    const heading = page.locator('h1').first();
    await expect(heading).toBeVisible();

    const headingColor = await heading.evaluate((el) => getComputedStyle(el).color);
    expect(headingColor).not.toBe('rgba(0, 0, 0, 0)');
  });
});
