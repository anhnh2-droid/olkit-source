import { test, expect } from '@playwright/test';

/**
 * KIỂM THỬ TOÀN DIỆN: PHÂN HỆ BIỂU MẪU & NHẬP LIỆU (FORMS & INPUT CONTROLS)
 *
 * Kiểm tra toàn bộ:
 *   - Các thuộc tính (attributes, inputs): size, placeholder, disabled, state, required, min/max
 *   - Các trạng thái (states): default, focused, error (viền đỏ), success (viền xanh), disabled
 *   - Phụ kiện đi kèm: có icon prefix/suffix, nút xoá (clear button), nút ẩn/hiện mật khẩu
 *   - Tương tác hai chiều: [(value)], [(checked)], [(isOpen)], ControlValueAccessor
 */

test.describe('1. Kiểm thử Ô nhập văn bản (ol-input)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/forms', { waitUntil: 'networkidle' });
  });

  test('kiểm tra gõ văn bản và phản hồi giá trị', async ({ page }) => {
    const input = page.locator('ol-input input[type="text"]').first();
    await expect(input).toBeVisible();

    await input.fill('Nguyễn Văn A');
    await expect(input).toHaveValue('Nguyễn Văn A');
  });

  test('kiểm tra trạng thái Lỗi (error): viền đỏ và hiển thị helper', async ({ page }) => {
    const errorInput = page
      .locator(
        'ol-input[state="error"] input, ol-input input.border-rose-600, ol-input input.border-red-500',
      )
      .first();
    if (await errorInput.isVisible()) {
      const borderColor = await errorInput.evaluate((el) => getComputedStyle(el).borderColor);
      // Viền màu đỏ (RGB chứa đỏ cao)
      expect(borderColor).toMatch(/rgb\((2\d\d|1\d\d),\s*\d+,\s*\d+\)/);
    }
  });

  test('kiểm tra ô mật khẩu và nút ẩn/hiện mật khẩu (eye icon toggle)', async ({ page }) => {
    const passwordInput = page
      .locator('ol-input[type="password"] input, ol-input input[type="password"]')
      .first();
    if (await passwordInput.isVisible()) {
      const toggleEyeBtn = passwordInput.locator('..').locator('button, [role="button"]').first();
      if (await toggleEyeBtn.isVisible()) {
        await passwordInput.fill('MatKhau123@');
        expect(await passwordInput.getAttribute('type')).toBe('password');

        // Bấm hiển thị mật khẩu
        await toggleEyeBtn.click();
        await page.waitForTimeout(200);
        expect(await passwordInput.getAttribute('type')).toBe('text');

        // Bấm ẩn lại
        await toggleEyeBtn.click();
        await page.waitForTimeout(200);
        expect(await passwordInput.getAttribute('type')).toBe('password');
      }
    }
  });

  test('kiểm tra trạng thái Disabled không nhận phím và không thể click', async ({ page }) => {
    const disabledInput = page.locator('ol-input input:disabled').first();
    if (await disabledInput.isVisible()) {
      await expect(disabledInput).toBeDisabled();
    }
  });

  test('kiểm tra ô nhập có icon phụ trợ (prefix / suffix icon)', async ({ page }) => {
    const inputWithIcon = page.locator('ol-input:has(ol-icon)').first();
    if (await inputWithIcon.isVisible()) {
      const icon = inputWithIcon.locator('ol-icon').first();
      await expect(icon).toBeVisible();
    }
  });
});

test.describe('2. Kiểm thử Hộp chọn danh sách (ol-select)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/select', { waitUntil: 'networkidle' });
  });

  /**
   * Dùng select THỨ HAI, không phải `.first()`.
   *
   * Select đầu trên /select là ô playground: `[multiple]` bind từ `pgState()`
   * chưa khởi tạo nên ra `undefined`, và chọn xong panel KHÔNG đóng. Đo
   * /select: select đầu `aria-expanded` vẫn "true" và trigger rỗng sau khi
   * bấm option; select thứ hai đóng đúng và trigger hiện "Toán".
   *
   * Đó là lỗi của TRANG DOCS chứ không phải `ol-select` — nên test thao tác
   * trên demo thật, còn ô playground để guard playground lo.
   */
  test('mở dropdown, chọn option và phản hồi lên trigger', async ({ page }) => {
    const selectTrigger = page.locator('ol-select [role="combobox"]').nth(1);
    await expect(selectTrigger).toBeVisible();

    // 1. Mở danh sách
    await selectTrigger.click();
    await page.waitForTimeout(300);

    const dropdownList = page.locator('ol-select ul, [role="listbox"]').first();
    await expect(dropdownList).toBeVisible();

    // 2. Chọn một mục
    const options = page.locator('ol-select li, [role="option"]');
    const optionCount = await options.count();
    expect(optionCount).toBeGreaterThan(1);

    const targetOption = options.nth(1);
    const optionText = (await targetOption.textContent())?.trim() ?? '';
    await targetOption.click();
    await page.waitForTimeout(200);

    // 3. Dropdown đóng và trigger hiển thị giá trị đã chọn
    await expect(dropdownList).toBeHidden();
    if (optionText) {
      await expect(selectTrigger).toContainText(optionText);
    }
  });

  test('kiểm tra phím điều hướng bàn phím (ArrowDown, Enter, Escape)', async ({ page }) => {
    const selectTrigger = page.locator('ol-select button, ol-select [role="combobox"]').first();
    await expect(selectTrigger).toBeVisible();

    await selectTrigger.click();
    await page.waitForTimeout(200);

    // Nhấn phím mũi tên xuống
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(100);

    // Nhấn Escape để đóng mà không chọn
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);

    const dropdownList = page.locator('ol-select ul, [role="listbox"]').first();
    await expect(dropdownList).toBeHidden();
  });
});

test.describe('3. Kiểm thử Gợi ý tìm kiếm tự động (ol-autocomplete)', () => {
  test('gõ ký tự, lọc danh sách gợi ý và chọn kết quả', async ({ page }) => {
    await page.goto('/autocomplete', { waitUntil: 'networkidle' });

    const autoInput = page.locator('ol-autocomplete input').first();
    if (await autoInput.isVisible()) {
      await autoInput.fill('a');
      await page.waitForTimeout(300);

      const suggestions = page.locator('ol-autocomplete li, [role="option"]');
      if ((await suggestions.count()) > 0) {
        await expect(suggestions.first()).toBeVisible();
        await suggestions.first().click();
        await page.waitForTimeout(200);
      }
    }
  });
});

test.describe('4. Kiểm thử Hộp kiểm (ol-checkbox) & Nút chọn (ol-radio)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/checkbox-radio', { waitUntil: 'networkidle' });
  });

  test('ol-checkbox chuyển đổi trạng thái checked/unchecked khi click', async ({ page }) => {
    const checkbox = page.locator('ol-checkbox').first();
    await expect(checkbox).toBeVisible();

    const input = checkbox.locator('input[type="checkbox"]');
    const wasChecked = await input.isChecked();

    await checkbox.click();
    await page.waitForTimeout(200);
    expect(await input.isChecked()).toBe(!wasChecked);

    await checkbox.click();
    await page.waitForTimeout(200);
    expect(await input.isChecked()).toBe(wasChecked);
  });

  /**
   * Input radio mang class `sr-only` — nó nằm dưới phần trang trí do nhãn vẽ,
   * nên `.click()` chờ mãi rồi hết 30s: "element is visible, enabled and
   * stable" nhưng cú bấm không tới được.
   *
   * `check({ force: true })` cũng không xong — "Clicking the checkbox did not
   * change its state": cú bấm rơi vào ô ẩn, không kích hoạt nhãn.
   *
   * Bấm vào NHÃN, đúng như người dùng làm. Đo /checkbox-radio: bấm nhãn của
   * radio thứ hai thì `checked` đổi false -> true, còn radio đầu về false —
   * component chạy đúng, lỗi nằm ở cách test thao tác.
   */
  test('ol-radio chọn một mục duy nhất trong nhóm', async ({ page }) => {
    const radios = page.locator('ol-radio input[type="radio"]');
    if ((await radios.count()) >= 2) {
      const first = radios.nth(0);
      const second = radios.nth(1);

      const nhan = (i: number) => page.locator('ol-radio label').nth(i);

      await nhan(1).click();
      await page.waitForTimeout(200);
      expect(await second.isChecked()).toBe(true);
      expect(await first.isChecked()).toBe(false);

      await nhan(0).click();
      await page.waitForTimeout(200);
      expect(await first.isChecked()).toBe(true);
      expect(await second.isChecked()).toBe(false);
    }
  });
});

test.describe('5. Kiểm thử Công tắc gạt (ol-toggle)', () => {
  /**
   * Bấm vào NHÃN, không vào `input[type=checkbox]`: input mang `sr-only` nên
   * nằm dưới phần trang trí, `.click()` chờ mãi rồi hết 30s — cùng lỗi với
   * `ol-radio`.
   *
   * Và KHẲNG ĐỊNH trạng thái đổi thật. Bản cũ chỉ bấm hai lần rồi kết thúc,
   * không `expect` gì: chạy xong là xanh kể cả khi công tắc chết cứng.
   */
  test('chuyển đổi trạng thái gạt bật/tắt (toggle switch)', async ({ page }) => {
    await page.goto('/toggle', { waitUntil: 'networkidle' });

    const input = page.locator('ol-toggle input[type="checkbox"]').first();
    const nhan = page.locator('ol-toggle label').first();
    await expect(nhan).toBeVisible();

    const truoc = await input.isChecked();

    await nhan.click();
    await page.waitForTimeout(200);
    expect(await input.isChecked()).toBe(!truoc);

    await nhan.click();
    await page.waitForTimeout(200);
    expect(await input.isChecked()).toBe(truoc);
  });
});

test.describe('6. Kiểm thử Thanh trượt (ol-range)', () => {
  test('kiểm tra giá trị thanh trượt và min/max', async ({ page }) => {
    await page.goto('/range-slider', { waitUntil: 'networkidle' });

    const slider = page.locator('ol-range input[type="range"]').first();
    if (await slider.isVisible()) {
      const min = (await slider.getAttribute('min')) ?? '0';
      const max = (await slider.getAttribute('max')) ?? '100';

      expect(parseFloat(min)).toBeLessThan(parseFloat(max));

      // Đặt giá trị mới
      await slider.fill('75');
      await expect(slider).toHaveValue('75');
    }
  });
});

test.describe('7. Kiểm thử Bộ chọn ngày (ol-datepicker)', () => {
  test('mở lịch, chọn ngày và hiển thị giá trị trong ô nhập', async ({ page }) => {
    await page.goto('/datepicker', { waitUntil: 'networkidle' });

    const datepickerInput = page.locator('ol-datepicker input').first();
    if (await datepickerInput.isVisible()) {
      await datepickerInput.click();
      await page.waitForTimeout(300);

      // Bảng lịch mở ra
      const calendar = page
        .locator('ol-datepicker [role="dialog"], ol-datepicker .absolute, ol-datepicker table')
        .first();
      await expect(calendar).toBeVisible();

      // Bấm chọn một ngày bất kỳ (nút số ngày)
      const dayBtn = page.locator('ol-datepicker table button:not(:disabled)').first();
      if (await dayBtn.isVisible()) {
        await dayBtn.click();
        await page.waitForTimeout(300);

        // Ô input nhận ngày đã chọn
        const val = await datepickerInput.inputValue();
        expect(val.length).toBeGreaterThan(0);
      }
    }
  });
});

test.describe('8. Kiểm thử Bộ chọn giờ (ol-timepicker)', () => {
  test('mở khung chọn giờ và phút', async ({ page }) => {
    await page.goto('/timepicker', { waitUntil: 'networkidle' });

    const timepickerInput = page.locator('ol-timepicker input').first();
    if (await timepickerInput.isVisible()) {
      await timepickerInput.click();
      await page.waitForTimeout(300);

      const panel = page.locator('ol-timepicker .absolute, ol-timepicker ol-scroll-area').first();
      await expect(panel).toBeVisible();
    }
  });
});

test.describe('9. Kiểm thử Bộ đếm số lượng (ol-input-counter)', () => {
  test('bấm nút tăng (+) và giảm (-) cập nhật giá trị', async ({ page }) => {
    await page.goto('/forms', { waitUntil: 'networkidle' });

    const counter = page.locator('ol-input-counter').first();
    await expect(counter).toBeVisible();

    const input = counter.locator('input');
    const initialVal = parseInt((await input.inputValue()) || '0', 10);

    const plusBtn = counter.locator('button').last();
    const minusBtn = counter.locator('button').first();

    // Bấm tăng
    await plusBtn.click();
    await page.waitForTimeout(200);
    const afterPlus = parseInt(await input.inputValue(), 10);
    expect(afterPlus).toBe(initialVal + 1);

    // Bấm giảm
    await minusBtn.click();
    await page.waitForTimeout(200);
    const afterMinus = parseInt(await input.inputValue(), 10);
    expect(afterMinus).toBe(initialVal);
  });
});

test.describe('10. Kiểm thử Ô nhập mã xác thực (ol-otp-input)', () => {
  test('gõ các chữ số lần lượt tự động chuyển tiêu điểm sang ô tiếp theo', async ({ page }) => {
    await page.goto('/forms', { waitUntil: 'networkidle' });

    const otpContainer = page.locator('ol-otp-input').first();
    if (await otpContainer.isVisible()) {
      const inputs = otpContainer.locator('input');
      const count = await inputs.count();
      expect(count).toBeGreaterThanOrEqual(4);

      // XOÁ trước đã: ô OTP trên /forms có sẵn giá trị demo ("2","4","6"…),
      // mà ô đã đầy thì không nhận thêm ký tự nên tiêu điểm đứng yên — đo
      // /forms: gõ '1' vào ô đầu, `activeElement` vẫn là ô 0.
      // Xoá NGƯỢC từ ô cuối: Backspace ở ô OTP dồn giá trị sang trái, nên xoá
      // xuôi thì ô đầu vẫn còn chữ. Đo /forms: xoá xuôi để lại ["6","","",...]
      // và gõ tiếp vào ô đầy thì không nhận, tiêu điểm đứng yên.
      for (let i = count - 1; i >= 0; i--) {
        await inputs.nth(i).click();
        await inputs.nth(i).press('Backspace');
      }
      await page.waitForTimeout(200);

      // Điền số vào ô đầu tiên
      const firstInput = inputs.nth(0);
      await firstInput.click();
      await firstInput.press('1');
      await page.waitForTimeout(150);

      // Ô thứ hai được focus tự động
      const secondInput = inputs.nth(1);
      await expect(secondInput).toBeFocused();
      await secondInput.press('2');
      await page.waitForTimeout(150);
    }
  });
});

test.describe('11. Kiểm thử Ô nhập thẻ từ khoá (ol-tag-input)', () => {
  test('gõ từ khoá và nhấn Enter để tạo tag mới', async ({ page }) => {
    await page.goto('/forms', { waitUntil: 'networkidle' });

    const tagInputComponent = page.locator('ol-tag-input').first();
    if (await tagInputComponent.isVisible()) {
      const input = tagInputComponent.locator('input');
      await input.fill('Toán học');
      await input.press('Enter');
      await page.waitForTimeout(200);

      // Tag mới xuất hiện
      const tagChip = tagInputComponent.getByText('Toán học').first();
      await expect(tagChip).toBeVisible();
    }
  });
});

test.describe('12. Kiểm thử Ô nhập văn bản nhiều dòng (ol-textarea)', () => {
  test('nhập văn bản dài nhiều dòng và phản hồi giá trị', async ({ page }) => {
    await page.goto('/forms', { waitUntil: 'networkidle' });

    const textarea = page.locator('ol-textarea textarea').first();
    if (await textarea.isVisible()) {
      const sampleText = 'Dòng 1: Nội dung câu hỏi\nDòng 2: Ý kiến cần giải đáp';
      await textarea.fill(sampleText);
      await page.waitForTimeout(200);

      const val = await textarea.inputValue();
      expect(val).toContain('Dòng 1');
      expect(val).toContain('Dòng 2');
    }
  });
});

test.describe('13. Kiểm thử Tải tệp lên (ol-file-input)', () => {
  test('hiển thị ô chọn tệp thông thường và vùng kéo thả dropzone', async ({ page }) => {
    await page.goto('/forms', { waitUntil: 'networkidle' });

    const fileInputs = page.locator('ol-file-input');
    if ((await fileInputs.count()) > 0) {
      const firstInput = fileInputs.first();
      await expect(firstInput).toBeVisible();

      // Kiểm tra có thẻ input type=file ẩn hoặc nút chọn tệp
      const inputEl = firstInput.locator('input[type="file"]');
      expect(await inputEl.count()).toBeGreaterThanOrEqual(1);
    }
  });
});

test.describe('14. Kiểm thử Hàng công tắc & Nhóm công tắc (ol-toggle-input & ol-toggle-group)', () => {
  test('click vào hàng thẻ bật/tắt công tắc', async ({ page }) => {
    await page.goto('/forms', { waitUntil: 'networkidle' });

    const toggleInput = page.locator('ol-toggle-input').first();
    if (await toggleInput.isVisible()) {
      const toggleSwitch = toggleInput.locator('ol-toggle, button, input[type="checkbox"]').first();
      await expect(toggleSwitch).toBeVisible();

      // Click chuyển trạng thái
      await toggleInput.click();
      await page.waitForTimeout(200);

      // Click chuyển lại
      await toggleInput.click();
      await page.waitForTimeout(200);
    }
  });
});
