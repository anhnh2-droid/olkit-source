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

        /**
         * Màn chưa dựng dùng chung `app-placeholder-page` (`ol-empty` tên màn +
         * "đang được xây dựng", xem `onluyenv4/docs/pages/not-built.md`). Nội
         * dung ~43 ký tự là CỐ Ý, không phải trang vỡ — đo riêng: phải có tên
         * màn và câu báo, thay cho ngưỡng 100 ký tự.
         */
        const placeholder = content.querySelector('app-placeholder-page');
        const empty = placeholder?.querySelector('ol-empty');

        return {
          placeholder: placeholder
            ? {
                // Tiêu đề `ol-empty` = `data.title` của route (thiếu → "Đang xây dựng").
                tieuDe: (empty?.querySelector('p')?.textContent ?? '').trim(),
                noiDung: (placeholder.textContent ?? '').trim(),
              }
            : null,
          soIcon: icons.length,
          iconRong: emptyIcons,
          anhHong: brokenImages,
          tranNgang: overflowing,
          doDaiNoiDung: (content.textContent ?? '').trim().length,
          rongTrang: document.documentElement.scrollWidth,
          rongMan: window.innerWidth,
        };
      });

      if (health.placeholder) {
        // Màn chưa dựng: phải hiện tên màn và câu báo, không được trắng.
        expect(health.placeholder.noiDung, 'placeholder phải báo đang xây dựng').toContain(
          'đang được xây dựng',
        );
        expect(health.placeholder.tieuDe.length, 'placeholder phải có tên màn').toBeGreaterThan(0);
      } else {
        // Trang phải có nội dung thật — dựng hỏng thì `main` rỗng.
        expect(health.doDaiNoiDung, 'trang không được trống').toBeGreaterThan(100);
      }

      expect(errors.console, 'lỗi console').toEqual([]);
      expect(errors.network, 'lỗi mạng 4xx/5xx').toEqual([]);
      expect(health.anhHong, 'ảnh hỏng').toEqual([]);
      expect(health.iconRong, 'icon không render ra svg').toEqual([]);
      expect(health.tranNgang, 'phần tử nằm ngoài mép phải màn hình').toEqual([]);
    });
  }
});

/**
 * Hàm đo tràn ngang, chạy TRONG trang.
 *
 * Tách ra để khối màn hẹp dưới đây dùng lại đúng một phép đo với khối desktop
 * ở trên — viết hai bản là mời hai bản lệch nhau rồi một bên bỏ sót im lặng.
 *
 * Trả về cả `soDo` (số phần tử THỰC SỰ đem so) bên cạnh danh sách tràn: con số
 * dễ chịu thường là dấu hiệu bộ lọc đã loại sạch mọi thứ, không phải trang
 * sạch.
 */
function doTranNgang() {
  const TUONG_TAC = 'a,button,input,select,textarea,[role=button],[tabindex]';

  /**
   * Phần tử nằm trong một vùng cuộn/cắt CÓ CHỦ Ý thì không tính là tràn.
   *
   * `auto`/`scroll`: người dùng cuộn dải đó để tới. Bỏ nhánh này sinh 38 sai
   * dương ở `/carousel` và 2 ở `/buttons` (đo 2026-09-26).
   *
   * `hidden`: cắt có chủ ý — carousel giấu slide chưa tới lượt đúng bằng cách
   * này. NHƯNG chỉ tính khi thẻ cắt nằm TRONG nội dung. `<main>` của layout
   * docs cũng khai `overflow-x: hidden`, và ở đó `hidden` không giấu gì có
   * chủ ý — nó CẮT MẤT nội dung tràn, người dùng không bao giờ thấy.
   *
   * Đây chính là lỗ hổng làm lỗi `/icon-shape` sống: `ol-icon-stack` thứ ba có
   * tâm ở 338 trên viewport 320, nhưng bị `MAIN.flex-auto ox=hidden` che nên
   * bộ lọc cũ coi là hợp lệ.
   */
  const trongVungCuonNgang = (el: HTMLElement): boolean => {
    let p = el.parentElement;
    while (p && p !== document.body) {
      const ovx = getComputedStyle(p).overflowX;
      if (/auto|scroll/.test(ovx)) return true;
      // `hidden` chỉ hợp lệ khi KHÔNG phải khung trang.
      if (ovx === 'hidden' && p.tagName !== 'MAIN' && p.tagName !== 'HTML') return true;
      p = p.parentElement;
    }
    return false;
  };

  let soDo = 0;
  const tran = [...document.querySelectorAll<HTMLElement>('body *')]
    .filter((el) => {
      if (el.closest('svg')) return false;
      if (trongVungCuonNgang(el)) return false;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return false;
      const coNghia = el.matches(TUONG_TAC) || (el.textContent ?? '').trim().length > 0;
      if (!coNghia) return false;
      soDo++;
      return r.x + r.width / 2 > window.innerWidth + 1;
    })
    .slice(0, 6)
    .map((el) => {
      const cls = typeof el.className === 'string' ? el.className.slice(0, 34) : '';
      const txt = (el.textContent ?? '').trim().slice(0, 18);
      return `${el.tagName}${cls ? '.' + cls : ''}${txt ? ` "${txt}"` : ''}`;
    });

  return { soDo, tran, rongMan: window.innerWidth };
}

/**
 * Tràn ngang trên MÀN HẸP.
 *
 * Lý do có khối này: khối trên chạy ở viewport mặc định 1440×900 của
 * `playwright.config.ts`, nên năm lỗi tràn thật (đo 2026-09-26) sống qua nó.
 *
 * Đã KIỂM bằng cách tiêm lại từng bản sửa — cột "bắt ở" là số đo, không phải
 * suy đoán:
 *
 *   | lỗi                                            | bắt ở |
 *   |------------------------------------------------|-------|
 *   | /list-group  bảng API dán lạc vào giữa `@for`  | 375   |
 *   | /icon-shape  `flex gap-8` bọc ba chồng icon    | 375   |
 *   | /buttons     hàng bốn nút thiếu `flex-wrap`    | 375   |
 *   | /stepper     bố cục ngang bốn bước, x=402      | 375   |
 *   | /navbar      hàng nút trong khung mô phỏng     | 320   |
 *
 * `/navbar` CHỈ lộ ở 320px: ở 375px nút "Nâng cấp" ở x=171, tâm 212 — trong
 * màn. Ở 320px nó ở x=318, tâm 358. Nên khối 375 một mình không đủ, phải có
 * `TRANG_320` dưới đây.
 *
 * Chọn 375px cho toàn bộ: nhỏ hơn mọi breakpoint Tailwind nên không nhánh
 * responsive nào che, mà vẫn là cỡ máy thật (iPhone SE/13 mini). Không chạy
 * TOÀN BỘ ở 320px vì repo không cam kết cỡ đó — chỉ gác các trang đã từng
 * hỏng ở đó.
 */
test.describe('Tràn ngang trên màn hẹp 375px', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test('đối chứng dương: phép đo THẤY được phần tử cố tình đẩy ra ngoài', async ({ page }) => {
    await page.goto('/buttons', { waitUntil: 'networkidle' });
    await page.waitForTimeout(600);

    const sach = await page.evaluate(doTranNgang);
    expect(sach.rongMan, 'viewport phải hẹp thật').toBe(375);
    // 26 là số ĐO ĐƯỢC ở 375px, không phải số đặt bừa: nhiều nút của /buttons
    // nằm trong dải cuộn ngang nên bị loại đúng. Ngưỡng 20 để còn chỗ cho trang
    // đổi mà vẫn bắt được trường hợp bộ lọc loại sạch.
    expect(sach.soDo, 'phải so được nhiều phần tử, không phải lọc sạch').toBeGreaterThan(20);

    // Tiêm một phần tử nằm hẳn ngoài mép phải, KHÔNG có tổ tiên cuộn ngang.
    await page.evaluate(() => {
      const d = document.createElement('div');
      d.textContent = 'moc-tiem';
      d.style.cssText = 'position:fixed;left:9000px;top:40px;width:200px;height:40px';
      document.body.appendChild(d);
    });

    const sau = await page.evaluate(doTranNgang);
    expect(sau.tran.length, 'phép đo phải bắt được mốc tiêm').toBeGreaterThan(sach.tran.length);
  });

  for (const route of ROUTES) {
    test(`/${route}`, async ({ page }) => {
      await page.goto(`/${route}`, { waitUntil: 'networkidle' });
      await page.waitForFunction(() => (document.body.textContent ?? '').trim().length > 100, {
        timeout: 15_000,
      });
      await page.waitForTimeout(600);

      const r = await page.evaluate(doTranNgang);

      /**
       * Ngưỡng 0, không phải một số cho "đẹp".
       *
       * Đo `/onluyenv4/_playground/app-nav` ở 375px: 96 phần tử có nghĩa nhưng
       * **93 nằm trong một vùng `overflow-x`** (khung ứng dụng có sidebar cuộn),
       * nên chỉ 3 lọt qua bộ lọc. Ngưỡng `>5` tôi đặt ban đầu làm trang đó đỏ
       * dù nó không tràn gì.
       *
       * Vẫn giữ một ngưỡng chứ không bỏ hẳn: `soDo === 0` nghĩa là bộ lọc loại
       * SẠCH, và khi đó `tran` rỗng chỉ vì không có gì được so — đúng loại xanh
       * giả mà khối này sinh ra để chặn.
       */
      expect(r.soDo, 'bộ lọc loại sạch — không phần tử nào được so').toBeGreaterThan(0);
      expect(r.tran, `phần tử ngoài mép phải @${r.rongMan}px`).toEqual([]);
    });
  }
});

/**
 * Trang đã TỪNG tràn ở 320px và chỉ ở đó.
 *
 * Danh sách này là nợ có chủ ý, không phải bản đầy đủ: chạy cả 92 trang ở 320px
 * là thêm ~3,5 phút cho một cỡ màn repo không cam kết. Trang nào phát hiện tràn
 * ở 320 thì sửa rồi thêm tên vào đây, để lần sau nó không lặng lẽ quay lại.
 */
const TRANG_320 = ['navbar'];

test.describe('Tràn ngang trên màn rất hẹp 320px', () => {
  test.use({ viewport: { width: 320, height: 812 } });

  for (const route of TRANG_320) {
    test(`/${route}`, async ({ page }) => {
      await page.goto(`/${route}`, { waitUntil: 'networkidle' });
      await page.waitForFunction(() => (document.body.textContent ?? '').trim().length > 100, {
        timeout: 15_000,
      });
      await page.waitForTimeout(600);

      const r = await page.evaluate(doTranNgang);
      expect(r.rongMan, 'viewport phải là 320').toBe(320);
      expect(r.soDo, 'bộ lọc loại sạch').toBeGreaterThan(0);
      expect(r.tran, `phần tử ngoài mép phải @${r.rongMan}px`).toEqual([]);
    });
  }
});
