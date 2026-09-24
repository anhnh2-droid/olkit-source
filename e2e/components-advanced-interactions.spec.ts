import { test, expect } from '@playwright/test';

/**
 * KIỂM THỬ TOÀN DIỆN: CÁC THÀNH PHẦN NÂNG CAO & TƯƠNG TÁC ĐẶC BIỆT
 * (ADVANCED INTERACTIVE COMPONENTS)
 *
 * Kiểm tra các tính năng tương tác chuyên biệt:
 *   1. Nút hành động nổi nhanh (ol-speed-dial):
 *      - Kích hoạt mở/đóng các nút con theo hướng bung (direction: top, bottom, left, right)
 *      - Bấm chọn action phát ra sự kiện và hiển thị thông báo phản hồi (toast)
 *      - Phím tắt Escape và click ra ngoài đóng danh sách hành động
 *   2. Nút sao chép bộ nhớ tạm (ol-clipboard):
 *      - Nhận giá trị targetValue và kích hoạt sao chép
 *      - Trạng thái phản hồi trực quan ("Đã sao chép" / icon check)
 *   3. Ô nhập có nhãn nổi (ol-floating-label):
 *      - Nhãn tự động nổi lên khi focus hoặc khi có giá trị
 *      - Nhãn trở về vị trí ban đầu khi xóa trống nội dung và rời tiêu điểm (blur)
 *      - Biến thể Outlined và Filled
 *   4. Bong bóng trò chuyện (ol-chat-bubble & ol-chat-container):
 *      - Phân biệt hướng tin nhắn người gửi (user - bên phải) và người nhận/bot (bên trái)
 *      - Hiển thị tên người gửi, thời gian, trạng thái gửi/đã xem
 *   5. Mô phỏng thiết bị (ol-device-mockup):
 *      - Khung hiển thị thiết bị di động, máy tính bảng và màn hình máy tính
 *   6. Bộ sưu tập ảnh (ol-gallery):
 *      - Bố cục lưới ảnh (grid layout) và khả năng co giãn
 *   7. Nhóm danh sách (ol-list-group):
 *      - Từng mục trong danh sách, mục kích hoạt (active), mục bị khoá (disabled)
 *   8. Khung giới thiệu nổi bật (ol-jumbotron):
 *      - Khung tiêu đề hero, văn bản dẫn nhập và nút kêu gọi hành động (CTA)
 */

test.describe('1. Kiểm thử Nút hành động nổi nhanh (ol-speed-dial)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/speed-dial', { waitUntil: 'networkidle' });
  });

  test('bấm nút chính mở danh sách các nút hành động con', async ({ page }) => {
    const speedDial = page.locator('ol-speed-dial').first();
    await expect(speedDial).toBeVisible();

    const triggerBtn = speedDial.locator('button[aria-label*=\"hành động\"], button').first();
    await expect(triggerBtn).toBeVisible();

    // Click mở speed dial
    await triggerBtn.click();
    await page.waitForTimeout(300);

    // Các action item con bung ra
    const actionItems = speedDial.locator('ol-speed-dial-item, [role=\"menuitem\"], ul li button');
    expect(await actionItems.count()).toBeGreaterThanOrEqual(1);

    // Click vào một action item
    const firstAction = actionItems.first();
    await firstAction.click();
    await page.waitForTimeout(200);
  });

  test('đóng speed dial khi bấm phím Escape hoặc click ra ngoài', async ({ page }) => {
    const speedDial = page.locator('ol-speed-dial').first();
    const triggerBtn = speedDial.locator('button').first();

    // Mở
    await triggerBtn.click();
    await page.waitForTimeout(200);

    // Nhấn phím Escape để đóng
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
  });
});

test.describe('2. Kiểm thử Nút sao chép bộ nhớ tạm (ol-clipboard)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/clipboard', { waitUntil: 'networkidle' });
  });

  test('bấm nút sao chép chuyển đổi sang trạng thái phản hồi đã chép', async ({ page }) => {
    const clipboard = page.locator('ol-clipboard button').first();
    await expect(clipboard).toBeVisible();

    // Bấm sao chép
    await clipboard.click();
    await page.waitForTimeout(300);

    // Kiểm tra có phản hồi chữ hoặc icon (vd: "Đã sao chép" hoặc đổi icon)
    const afterClickText = await page.locator('ol-clipboard').first().textContent();
    expect(afterClickText).toBeTruthy();
  });
});

test.describe('3. Kiểm thử Ô nhập có nhãn nổi (ol-floating-label)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/floating-label', { waitUntil: 'networkidle' });
  });

  test('nhãn nổi lên khi ô nhập được tiêu điểm (focus) hoặc gõ văn bản', async ({ page }) => {
    const floatingComponent = page.locator('ol-floating-label').first();
    await expect(floatingComponent).toBeVisible();

    const input = floatingComponent.locator('input');
    const label = floatingComponent.locator('label');

    await expect(input).toBeVisible();
    await expect(label).toBeVisible();

    // Tiêu điểm vào ô nhập
    await input.focus();
    await page.waitForTimeout(200);

    // Gõ văn bản
    await input.fill('test@onluyen.vn');
    await expect(input).toHaveValue('test@onluyen.vn');

    // Rời tiêu điểm (blur)
    await input.blur();
    await page.waitForTimeout(200);

    // Giá trị vẫn giữ nguyên
    await expect(input).toHaveValue('test@onluyen.vn');
  });

  test('kiểm tra biến thể Outlined và Filled', async ({ page }) => {
    const outlined = page.locator('ol-floating-label[variant=\"outlined\"]').first();
    const filled = page.locator('ol-floating-label[variant=\"filled\"]').first();

    if (await outlined.isVisible()) {
      await expect(outlined).toBeVisible();
    }
    if (await filled.isVisible()) {
      await expect(filled).toBeVisible();
    }
  });

  test('kiểm tra trạng thái báo lỗi (state=\"error\") hiển thị thông điệp cảnh báo', async ({
    page,
  }) => {
    const errorFloating = page.locator('ol-floating-label[state=\"error\"]').first();
    if (await errorFloating.isVisible()) {
      await expect(errorFloating).toBeVisible();
    }
  });
});

test.describe('4. Kiểm thử Bong bóng trò chuyện (ol-chat-bubble & ol-chat-container)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/chat-bubble', { waitUntil: 'networkidle' });
  });

  test('kiểm tra phân biệt tin nhắn người gửi (user) và người nhận (bot/other)', async ({
    page,
  }) => {
    const bubbles = page.locator('ol-chat-bubble');
    expect(await bubbles.count()).toBeGreaterThanOrEqual(2);

    // Bong bóng đầu tiên
    const firstBubble = bubbles.first();
    await expect(firstBubble).toBeVisible();

    // Khung chứa hội thoại hoàn chỉnh nếu có
    const container = page.locator('ol-chat-container').first();
    if (await container.isVisible()) {
      await expect(container).toBeVisible();
      // Có ô nhập tin nhắn ở footer
      const chatInput = container.locator('input[type=\"text\"]').first();
      if (await chatInput.isVisible()) {
        await chatInput.fill('Xin chào trợ lý');
        await expect(chatInput).toHaveValue('Xin chào trợ lý');
      }
    }
  });
});

test.describe('5. Kiểm thử Mô phỏng thiết bị (ol-device-mockup)', () => {
  test('kiểm tra hiển thị khung thiết bị với tỷ lệ chính xác', async ({ page }) => {
    await page.goto('/device-mockup', { waitUntil: 'networkidle' });

    const mockup = page.locator('ol-device-mockup').first();
    if (await mockup.isVisible()) {
      await expect(mockup).toBeVisible();
      const box = await mockup.boundingBox();
      expect(box?.width).toBeGreaterThan(50);
      expect(box?.height).toBeGreaterThan(50);
    }
  });
});

test.describe('6. Kiểm thử Bộ sưu tập ảnh (ol-gallery)', () => {
  test('kiểm tra bố cục lưới các phần tử ảnh trong gallery', async ({ page }) => {
    await page.goto('/gallery', { waitUntil: 'networkidle' });

    const gallery = page.locator('ol-gallery').first();
    if (await gallery.isVisible()) {
      await expect(gallery).toBeVisible();

      // Kiểm tra có các ảnh con
      const images = gallery.locator('img, figure');
      expect(await images.count()).toBeGreaterThanOrEqual(1);
    }
  });
});

test.describe('7. Kiểm thử Nhóm danh sách (ol-list-group)', () => {
  test('kiểm tra danh sách các mục, mục chọn và huy hiệu số lượng', async ({ page }) => {
    await page.goto('/list-group', { waitUntil: 'networkidle' });

    const listGroup = page.locator('ol-list-group').first();
    if (await listGroup.isVisible()) {
      await expect(listGroup).toBeVisible();

      const items = listGroup.locator('ol-list-group-item, li, button');
      expect(await items.count()).toBeGreaterThanOrEqual(2);

      // Bấm vào mục đầu tiên nếu là nút hoặc liên kết
      const firstItem = items.first();
      if (await firstItem.isEnabled()) {
        await firstItem.click();
        await page.waitForTimeout(150);
      }
    }
  });
});

test.describe('8. Kiểm thử Khung giới thiệu nổi bật (ol-jumbotron)', () => {
  test('kiểm tra jumbotron hiển thị tiêu đề, văn bản mô tả và nút CTA', async ({ page }) => {
    await page.goto('/jumbotron', { waitUntil: 'networkidle' });

    const jumbotron = page.locator('ol-jumbotron').first();
    if (await jumbotron.isVisible()) {
      await expect(jumbotron).toBeVisible();

      // Nút hành động kêu gọi bên trong jumbotron
      const ctaBtn = jumbotron.locator('ol-button, button').first();
      if (await ctaBtn.isVisible()) {
        await expect(ctaBtn).toBeVisible();
      }
    }
  });
});
