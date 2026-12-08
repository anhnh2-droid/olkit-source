import type { Page } from '@playwright/test';

/**
 * Đánh dấu học sinh mẫu đã hoàn tất pop-up "Khám phá 4 bước tự học".
 *
 * Từ 2026-12-01 (561f70c5) trang chủ học sinh tự mở pop-up này ở lần vào đầu.
 * Nó là `ol-modal`: backdrop chặn mọi cú bấm và bẫy tiêu điểm giữ phím Tab,
 * nên ca nào kiểm KHUNG ứng dụng qua `/onluyenv4` mà không tắt nó sẽ đỏ vì
 * pop-up chứ không vì khung.
 *
 * Ghi đúng khoá app đọc trước khi trang chạy: `onboarding_v1:<email>`, email
 * là `subtitle` của học sinh trong `shared/models/demo-users.ts`
 * (`onboardingGuideStorageKey` trong `onboarding-guide.ts`). Đổi khoá hoặc
 * email ở app thì sửa ở đây — đường dẫn phải trùng, không thì pop-up lại mở.
 */
export async function skipStudentOnboarding(page: Page): Promise<void> {
  await page.addInitScript(() =>
    localStorage.setItem('onboarding_v1:hocsinh.demo@onluyen.vn', 'done'),
  );
}
