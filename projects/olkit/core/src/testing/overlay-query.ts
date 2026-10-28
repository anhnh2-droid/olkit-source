/**
 * Tìm phần tử của lớp nổi trong spec, khi `appendTo` mặc định là `'body'`.
 *
 * Từ bản đổi mặc định, panel của `ol-select`, `ol-datepicker`, `ol-dropdown`…
 * được `OlOverlayContainer.attach()` chuyển ra `.ol-overlay-container` — con
 * trực tiếp của `<body>`. Spec viết `fixture.nativeElement.querySelector(...)`
 * sẽ không thấy gì nữa: đo được 30 test đỏ ngay sau khi đổi mặc định, tất cả
 * cùng một nguyên nhân này chứ không phải lỗi sản phẩm.
 *
 * Hai hàm dưới tìm ở CẢ HAI chỗ nên đúng với cả `appendTo="body"` lẫn
 * `[appendTo]="null"`. Dùng chúng thay cho `querySelector` trần mỗi khi truy
 * phần tử NẰM TRONG panel.
 *
 * ## Không dùng cho phần tử của chính ô
 *
 * Ô đóng, nhãn, chip, icon… vẫn nằm trong host. Tra chúng qua đây cũng chạy
 * nhưng mở rộng phạm vi tìm vô ích, và che mất lỗi khi phần tử bị đặt nhầm
 * sang panel.
 */

/**
 * Container mà `OlOverlayContainer` tạo — lấy cái CUỐI CÙNG.
 *
 * `OlOverlayContainer` khai `providedIn: 'root'` nên mỗi `TestBed` dựng một
 * instance mới với `host = null`, và nó tạo container MỚI. Container của test
 * trước vẫn nằm trong `document.body` vì không ai gỡ. Đo được: test đầu tiên
 * `queryOverlay` ra `true`, test thứ hai ra `false` — `querySelector` trả
 * container CŨ, rỗng.
 *
 * `querySelectorAll` rồi lấy phần tử cuối là cái đang dùng.
 */
const overlayRoot = (): HTMLElement | null => {
  const all = document.querySelectorAll<HTMLElement>('.ol-overlay-container');
  return all.length ? all[all.length - 1] : null;
};

/**
 * Tìm MỘT phần tử trong host hoặc trong overlay container.
 *
 * Ưu tiên host: khi `appendTo` tắt, panel vẫn ở trong host và bản sao trong
 * container (nếu có, do spec trước để lại) là rác.
 */
export function queryOverlay<T extends Element = HTMLElement>(
  host: Element,
  selector: string,
): T | null {
  return host.querySelector<T>(selector) ?? overlayRoot()?.querySelector<T>(selector) ?? null;
}

/**
 * Tìm TẤT CẢ phần tử khớp, gộp host và overlay container.
 *
 * Trả mảng chứ không trả `NodeList` vì hai nguồn không gộp được thành một
 * `NodeList`, và spec hầu như luôn cần `.length`, `.map`, `[0]`.
 */
export function queryAllOverlay<T extends Element = HTMLElement>(
  host: Element,
  selector: string,
): T[] {
  return [
    ...host.querySelectorAll<T>(selector),
    ...(overlayRoot()?.querySelectorAll<T>(selector) ?? []),
  ];
}

/**
 * Nội dung văn bản của host CỘNG panel.
 *
 * Spec hay viết `expect(el.textContent).toContain('Không tìm thấy kết quả')`.
 * Chữ đó nằm trong panel, nên khi panel treo ra body thì `el.textContent`
 * không còn chứa nó — đo được 2 ca kiểu này trong `select-combobox.spec.ts`.
 */
export function overlayTextContent(host: Element): string {
  return (host.textContent ?? '') + (overlayRoot()?.textContent ?? '');
}

/**
 * Dọn container giữa các test.
 *
 * `OlOverlayContainer` giữ MỘT container dùng chung cho cả phiên và không tự
 * xoá, nên panel của test trước còn sót sang test sau. Đo được: chạy riêng
 * `select-append-to.spec.ts` thì 6/6 xanh, chạy cả bộ thì đỏ — đúng dấu hiệu
 * rò rỉ trạng thái, không phải lỗi sản phẩm.
 *
 * Gọi trong `afterEach` của spec nào mở lớp nổi.
 */
export function clearOverlayContainer(): void {
  overlayRoot()?.replaceChildren();
}
