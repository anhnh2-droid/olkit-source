import { defineConfig, devices } from '@playwright/test';

/**
 * Cấu hình Playwright cho e2e.
 *
 * VÌ SAO CẦN E2E khi đã có 1855 unit test: chúng chạy trên jsdom, thứ KHÔNG
 * tính CSS, không dựng thanh cuộn, không có stacking context và không đo hình
 * học. Hai lỗi nặng nhất phiên 2026-09-22 đều lọt qua toàn bộ unit test và chỉ
 * lộ khi bấm tay trên Chrome:
 *
 *   · `appendTo="body"` làm panel tự đóng khi bấm vào chính nó — người dùng
 *     không chọn nổi ngày kết thúc của dải ngày
 *   · `ol-dropdown` khai mặc định `'body'` nhưng `attach()` không chạy
 *
 * `@playwright/test` KHÔNG nằm trong `devDependencies` — dùng bản cài toàn cục
 * trên máy (đo 2026-09-22: v1.63.0, Chromium đã tải sẵn). Chạy bằng
 * `npx playwright test`. Ai clone repo mà máy chưa có thì cài toàn cục trước.
 *
 * `testDir` khai rõ `./e2e`: bỏ qua thì Playwright quét luôn 148 file
 * `*.spec.ts` của Vitest trong `projects/olkit` và chết với
 * `describe is not defined`.
 */
export default defineConfig({
  testDir: './e2e',

  /**
   * Chạy tuần tự, một worker.
   *
   * Bộ này rà 63 trang và đọc lỗi console của từng trang. Chạy song song thì
   * lỗi của trang này lẫn sang trang kia — đúng lớp nhiễu đã gặp ở unit test
   * khi `.ol-overlay-container` dùng chung giữa các file.
   */
  workers: 1,
  fullyParallel: false,

  /** Thất bại thì thử lại một lần: lọc nhiễu mạng, giữ lại lỗi thật. */
  retries: 1,

  reporter: [['list'], ['html', { open: 'never', outputFolder: 'e2e-report' }]],

  use: {
    baseURL: 'http://localhost:4201',
    /** Chỉ giữ dấu vết của lần thử lại — tránh phình thư mục. */
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    /**
     * Cỡ màn desktop. Ca responsive đặt viewport riêng trong từng test, không
     * đổi ở đây.
     *
     * LƯU Ý: dòng này KHÔNG có hiệu lực. `projects` bên dưới trải
     * `devices['Desktop Chrome']` (viewport 1280×720) và `use` của project
     * thắng `use` chung, nên mọi ca chạy ở 1280×720. Ở cỡ đó `src/styles.css`
     * (từ 2026-12-01) thu font gốc về 85% — mọi kích thước rem co theo. Ca đo
     * số px thiết kế (chiều cao nút, khoảng cách cột nhãn) tự đặt 1440×900.
     * Chưa đổi thứ tự trải để cả bộ lên 1440 vì ~500 ca đang xanh ở 1280.
     */
    viewport: { width: 1440, height: 900 },
  },

  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],

  /**
   * Tự dựng dev server nếu chưa chạy.
   *
   * Cổng **4201**, không phải 4200: `angular.json` khai `serve.options.port:
   * 4201`, nên `ng serve` luôn mở ở đó.
   *
   * File này viết 4200 nên `webServer` tự dựng rồi chờ sai cổng, hết 180s và
   * báo "Timed out waiting from config.webServer". Nó CHỈ chạy được khi tình
   * cờ đã có sẵn một server ở 4200 để `reuseExistingServer` dùng lại — đúng
   * tình huống lúc viết bộ rà, nên lỗi lọt qua.
   *
   * Sửa ở đây chứ không đổi `angular.json` vì 4201 là cổng dự án đã chọn.
   *
   * `reuseExistingServer` bật khi chạy tay: dựng lại mất gần một phút. Trên CI
   * thì luôn dựng mới cho sạch.
   */
  webServer: {
    command: 'npm start',
    url: 'http://localhost:4201',
    reuseExistingServer: !process.env['CI'],
    timeout: 180_000,
  },
});
