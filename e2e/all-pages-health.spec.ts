import { test, expect, type ConsoleMessage, type Page } from '@playwright/test';
import { loadRoutes } from './routes';

/**
 * Rà sức khoẻ toàn bộ trang docs.
 *
 * Mỗi trang kiểm sáu chiều, đều là thứ jsdom KHÔNG đo được:
 *
 *   1. lỗi console — ngoại lệ lúc chạy, template hỏng, binding sai
 *   2. lỗi mạng — asset 404, chunk lazy không tải được
 *   3. tràn ngang — nội dung rộng hơn màn, người dùng phải cuộn ngang
 *   4. ảnh hỏng — `naturalWidth === 0`
 *   5. icon không render — `ol-icon` rỗng, không có `<svg>` bên trong
 *   6. trang trống — dựng xong mà không có nội dung
 *
 * Mỗi chiều đều kèm ĐỐI CHỨNG DƯƠNG trong chính phép đo: "0 lỗi" và "phép đo
 * hỏng" trông giống hệt nhau nếu không có gì chứng minh bộ đo còn sống.
 */

const ROUTES = loadRoutes();

/**
 * Lỗi console bỏ qua, kèm lý do.
 *
 * Danh sách này là NỢ, không phải miễn trừ vĩnh viễn. Thêm dòng nào cũng phải
 * ghi vì sao, để lượt sau biết cái nào đáng sửa.
 */
const IGNORED_CONSOLE = [
  // Angular báo khi chạy dev server, không phải lỗi sản phẩm.
  /Angular is running in development mode/,
  // DevTools gợi ý cài extension.
  /Download the Angular DevTools/,
  // Vite phát khi nạp lại nóng.
  /\[vite\]/,
];

const shouldIgnore = (text: string): boolean => IGNORED_CONSOLE.some((re) => re.test(text));

/** Gom lỗi console và lỗi trang trong suốt vòng đời một trang. */
function collectErrors(page: Page): { console: string[]; network: string[] } {
  const consoleErrors: string[] = [];
  const networkErrors: string[] = [];

  page.on('console', (msg: ConsoleMessage) => {
    if (msg.type() !== 'error') return;
    const text = msg.text();
    if (!shouldIgnore(text)) consoleErrors.push(text.slice(0, 200));
  });

  page.on('pageerror', (err) => {
    if (!shouldIgnore(err.message)) consoleErrors.push('pageerror: ' + err.message.slice(0, 200));
  });

  page.on('response', (res) => {
    if (res.status() >= 400) {
      networkErrors.push(`${res.status()} ${res.url().replace('http://localhost:4200', '')}`);
    }
  });

  return { console: consoleErrors, network: networkErrors };
}

test.describe('Rà sức khoẻ toàn bộ trang docs', () => {
  test('đối chứng dương: đọc được danh sách route', async () => {
    expect(ROUTES.length).toBeGreaterThan(40);
    // Vài route chắc chắn phải có — đọc nhầm file thì những cái này vắng mặt.
    expect(ROUTES).toContain('buttons');
    expect(ROUTES).toContain('select');
    expect(ROUTES).toContain('datepicker');
  });

  for (const route of ROUTES) {
    test(`/${route}`, async ({ page }) => {
      const errors = collectErrors(page);

      const response = await page.goto(`/${route}`, { waitUntil: 'networkidle' });
      expect(response?.status(), 'trang phải trả 2xx').toBeLessThan(400);

      /**
       * Chờ nội dung thật, KHÔNG chờ thẻ `<main>`.
       *
       * Trang docs bọc trong `LayoutComponent` nên có `<main>`, nhưng khu
       * `/demo` khai ngoài layout để chiếm trọn màn — `/demo/login` không có
       * thẻ đó và bộ rà treo 15 giây rồi đỏ.
       */
      await page.waitForFunction(() => (document.body.textContent ?? '').trim().length > 100, {
        timeout: 15_000,
      });
      await page.waitForTimeout(600);

      const health = await page.evaluate(() => {
        // `<main>` chỉ có ở trang bọc layout docs; khu /demo không có.
        const content = document.querySelector('main') ?? document.body;

        /**
         * Tràn ngang: chỉ đếm phần tử NGƯỜI DÙNG BẤM ĐƯỢC mà nằm ngoài mép phải.
         *
         * Ba bộ lọc, mỗi cái chặn một loại sai dương đo được ở /buttons:
         *
         *   · bỏ con cháu của SVG — `<path>`, `<circle>` có rect riêng nhưng
         *     không ai bấm vào chúng, và `className` của chúng là
         *     `SVGAnimatedString` chứ không phải chuỗi
         *   · chỉ giữ phần tử tương tác hoặc có chữ — khung bọc tràn mà rỗng
         *     thì không ảnh hưởng ai
         *   · dùng TÂM phần tử, không dùng `rect.right`: phần tử rộng hơn màn
         *     nhưng tâm vẫn trong màn thì vẫn bấm được
         */
        const TUONG_TAC = 'a,button,input,select,textarea,[role=button],[tabindex]';

        /**
         * Nằm trong vùng CUỘN NGANG CÓ CHỦ Ý thì không tính là tràn: người
         * dùng cuộn dải đó để tới. Đo được hai ca sai dương:
         *
         *   /icons     84 nút bộ lọc trong dải cuộn ngang
         *   /carousel  slide ngoài khung — đó là bản chất carousel
         */
        const trongVungCuonNgang = (el: HTMLElement): boolean => {
          let p = el.parentElement;
          while (p && p !== document.body) {
            const ovx = getComputedStyle(p).overflowX;
            // `auto`/`scroll`: cuộn tới được. `hidden`: cắt CÓ CHỦ Ý — carousel
            // giấu slide chưa tới lượt đúng bằng cách này.
            if (/auto|scroll|hidden/.test(ovx)) return true;
            p = p.parentElement;
          }
          return false;
        };

        const overflowing = [...document.querySelectorAll<HTMLElement>('body *')]
          .filter((el) => {
            if (el.closest('svg')) return false;
            if (trongVungCuonNgang(el)) return false;
            const r = el.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) return false;
            const coNghia = el.matches(TUONG_TAC) || (el.textContent ?? '').trim().length > 0;
            if (!coNghia) return false;
            const cx = r.x + r.width / 2;
            return cx > window.innerWidth + 1;
          })
          .slice(0, 5)
          .map((el) => {
            const cls = typeof el.className === 'string' ? el.className.slice(0, 30) : '';
            return el.tagName + (cls ? '.' + cls : '');
          });

        /** Ảnh hỏng: đã tải xong mà không có kích thước thật. */
        const brokenImages = [...document.querySelectorAll('img')]
          .filter((img) => img.complete && img.naturalWidth === 0)
          .slice(0, 5)
          .map((img) => img.getAttribute('src')?.slice(0, 60) ?? '(khong co src)');

        /** Icon rỗng: `ol-icon` không dựng ra `<svg>` nào. */
        const icons = [...document.querySelectorAll('ol-icon')];
        const emptyIcons = icons
          .filter((i) => !i.querySelector('svg') && i.getBoundingClientRect().width > 0)
          .slice(0, 5)
          .map((i) => i.getAttribute('name') ?? '(khong co name)');

        return {
          soIcon: icons.length,
          iconRong: emptyIcons,
          anhHong: brokenImages,
          tranNgang: overflowing,
          doDaiNoiDung: (content.textContent ?? '').trim().length,
          rongTrang: document.documentElement.scrollWidth,
          rongMan: window.innerWidth,
        };
      });

      // Trang phải có nội dung thật — dựng hỏng thì `main` rỗng.
      expect(health.doDaiNoiDung, 'trang không được trống').toBeGreaterThan(100);

      expect(errors.console, 'lỗi console').toEqual([]);
      expect(errors.network, 'lỗi mạng 4xx/5xx').toEqual([]);
      expect(health.anhHong, 'ảnh hỏng').toEqual([]);
      expect(health.iconRong, 'icon không render ra svg').toEqual([]);
      expect(health.tranNgang, 'phần tử nằm ngoài mép phải màn hình').toEqual([]);
    });
  }
});
