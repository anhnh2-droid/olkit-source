import { DOCUMENT, Injectable, inject } from '@angular/core';

/**
 * Container CHUNG cho mọi lớp nổi, gắn thẳng vào `<body>`.
 *
 * VÌ SAO CẦN — đo trên `/modal` ngày 2026-09-17, dropdown đặt trong modal hỏng
 * vì HAI lý do chồng nhau, và z-index chỉ chữa được một:
 *
 *   1. Khung modal có `z-index: 80` + `backdrop-filter: blur(4px)` nên nó TẠO
 *      STACKING CONTEXT. Dropdown nằm bên trong chỉ xếp lớp so với anh em
 *      CÙNG trong modal — đặt `z-index: 9999` cũng không thoát ra được.
 *   2. Hộp thoại có `overflow: hidden` (giữ bo góc) nên phần dropdown tràn ra
 *      bị CẮT THẬT. Không z-index nào chữa được điều này.
 *
 * CÁCH BA THƯ VIỆN LỚN LÀM (đọc mã tải từ npm, không nói từ trí nhớ):
 *
 *   · Angular CDK 22.1.7 — `document.body` (20 lượt gọi), một container chung
 *     `cdk-overlay-container`, `z-index: 1000`.
 *   · PrimeNG 22.1.1 — `appendTo` + `ZIndexUtils.generateZIndex` cấp z-index
 *     ĐỘNG theo ngăn xếp (menu 1000 · modal 1100), không phải số cố định.
 *   · ng-select 24 — `appendTo` + CDK Overlay, tức dùng lại cách của CDK.
 *
 * Cả ba cùng một nguyên lý: ĐẨY LỚP NỔI RA `<body>`. Không ai cố chữa bằng
 * z-index đơn thuần.
 *
 * Ở đây lấy container chung của CDK cộng z-index động của PrimeNG — thang tĩnh
 * không xử lý được ca modal chồng modal, mỗi lớp mở sau phải nằm trên lớp
 * trước.
 */
/**
 * Một lớp nổi đang mở trong ngăn xếp.
 *
 * `contains` cho phép ngăn xếp biết một cú click thuộc về lớp nào. Thiếu nó
 * thì mỗi component phải tự nghe `document:click` và tự đoán — mà chúng không
 * biết nhau, nên MỘT cú bấm ra ngoài đóng luôn mọi lớp: mở datepicker trong
 * modal rồi bấm nền là mất cả hộp thoại đang điền dở. Đo /modal ngày
 * 2026-09-24 xác nhận đúng như vậy.
 */
export interface OverlayLayer {
  /** Đóng lớp này. */
  close: () => void;

  /**
   * Phần tử được bấm có thuộc lớp này không (kể cả phần đã treo ra `<body>`).
   *
   * Trả `undefined` nghĩa là lớp không tham gia cơ chế click-ngoài — nó tự lo,
   * hoặc chỉ đóng bằng Escape và nút đóng.
   */
  contains?: (target: EventTarget | null) => boolean;
}

@Injectable({ providedIn: 'root' })
export class OlOverlayContainer {

  constructor() {
    // ✅ Di chuyển inject() vào constructor để tránh lỗi NG0203 trong production build
    this.doc = inject(DOCUMENT);
  }

  private readonly doc: Document;
  private host: HTMLElement | null = null;

  /**
   * Bộ đếm cấp z-index tăng dần.
   *
   * Mốc 1000 nằm TRÊN toàn bộ thang token của olkit (cao nhất là
   * `--z-toast: 100`), nên lớp nổi trong container luôn phủ mọi thứ vẽ theo
   * thang đó. Cùng mốc CDK và PrimeNG dùng.
   */
  private currentZ = 1000;

  /**
   * Container chung, tạo một lần rồi dùng lại.
   *
   * Tìm trong DOM trước khi tạo mới. Service khai `providedIn: 'root'` nên mỗi
   * injector dựng một instance với `host = null` — trong ứng dụng thật chỉ có
   * một injector, nhưng mỗi `TestBed` là một cái. Không tìm lại thì container
   * chồng chất: đo được 4 test `select-append-to.spec.ts` đỏ 1 trên 3 lần
   * chạy, vì chúng giả định CHỈ MỘT container.
   *
   * Dùng lại cũng đúng hơn về mặt hành vi: hai instance service không nên vẽ
   * ra hai lớp phủ chồng nhau.
   */
  getContainer(): HTMLElement {
    if (this.host && this.host.isConnected) return this.host;

    const existing = this.doc.querySelector<HTMLElement>('.ol-overlay-container');
    if (existing?.isConnected) {
      this.host = existing;
      return existing;
    }

    const el = this.doc.createElement('div');
    el.className = 'ol-overlay-container';
    // `pointer-events: none` ở container, `auto` ở từng lớp con: vùng trống
    // giữa các lớp không được nuốt cú bấm của trang bên dưới.
    el.style.cssText =
      'position:fixed;top:0;left:0;width:0;height:0;pointer-events:none;z-index:1000';
    this.doc.body.appendChild(el);
    this.host = el;
    return el;
  }

  /**
   * Cấp z-index cho một lớp vừa mở. Mỗi lần gọi trả số LỚN HƠN lần trước —
   * lớp mở sau luôn nằm trên, kể cả khi mở modal trong modal.
   */
  nextZIndex(): number {
    return ++this.currentZ;
  }

  /**
   * @deprecated Dùng `nextZIndex()`. Giữ lại vì đã publish trong
   * `@edmicro/olkit@1.1.1` — bỏ phương thức công khai là breaking change.
   */
  capZIndex(): number {
    return this.nextZIndex();
  }

  /**
   * Chuyển một phần tử vào container và cấp z-index.
   * Trả về hàm hoàn tác — gọi khi lớp đóng để trả phần tử về chỗ cũ.
   */
  attach(el: HTMLElement): () => void {
    const prevParent = el.parentElement;
    const nextSibling = el.nextSibling;

    const container = this.getContainer();
    el.style.pointerEvents = 'auto';
    el.style.zIndex = String(this.nextZIndex());
    container.appendChild(el);

    return () => {
      // Trả về ĐÚNG vị trí cũ, không chỉ `appendChild` vào cha — thứ tự anh em
      // ảnh hưởng tới `:first-child`/`:last-child` và thứ tự tab.
      if (!prevParent) {
        el.remove();
        return;
      }
      if (nextSibling && nextSibling.parentNode === prevParent)
        prevParent.insertBefore(el, nextSibling);
      else prevParent.appendChild(el);
      el.style.pointerEvents = '';
      el.style.zIndex = '';
    };
  }

  // ── Ngăn xếp lớp nổi cho phím Escape ───────────────────────────────

  /**
   * Các lớp nổi ĐANG MỞ, xếp theo thứ tự mở — phần tử cuối là lớp trên cùng.
   *
   * Dùng mảng chứ không `Set`: thứ tự chính là thông tin cần, và một lớp không
   * thể mở hai lần nên không sợ trùng.
   */
  private readonly openLayers: OverlayLayer[] = [];

  /** Trình nghe Escape duy nhất, gắn khi có lớp đầu tiên mở. */
  private escapeListener: ((event: KeyboardEvent) => void) | null = null;

  /**
   * Trình nghe click duy nhất — cùng nguyên tắc với Escape.
   *
   * Bấm ra ngoài chỉ đóng lớp TRÊN CÙNG, lớp dưới chờ cú bấm sau.
   */
  private clickListener: ((event: MouseEvent) => void) | null = null;

  /**
   * Đăng ký một lớp nổi vừa mở. Trả hàm gỡ — gọi khi lớp đóng.
   *
   * ## Vì sao cần
   *
   * Trước đây mỗi component tự gắn `@HostListener('document:keydown.escape')`.
   * Không ai chặn lan truyền và không ai biết ai, nên **một phím Escape đóng
   * MỌI lớp đang mở**: mở datepicker trong modal rồi nhấn Escape thì cả hai
   * cùng đóng, người dùng mất luôn hộp thoại đang điền dở.
   *
   * Ở đây một trình nghe duy nhất, chỉ gọi `close()` của lớp **trên cùng**.
   * Nhấn lần nữa mới tới lớp dưới — đúng cách người dùng chờ đợi.
   *
   * ## Dùng thế nào
   *
   * ```ts
   * private releaseEscape: (() => void) | null = null;
   *
   * open(): void {
   *   this.releaseEscape = this.overlayContainer.register(() => this.close());
   * }
   *
   * close(): void {
   *   this.releaseEscape?.();
   *   this.releaseEscape = null;
   * }
   * ```
   *
   * Hàm gỡ **an toàn khi gọi nhiều lần** — `close()` thường chạy cả từ phím
   * Escape lẫn từ nút đóng, và cả hai đường đều gọi nó.
   */
  register(close: () => void, contains?: (target: EventTarget | null) => boolean): () => void {
    const layer: OverlayLayer = { close, contains };
    this.openLayers.push(layer);
    this.ensureEscapeListener();
    if (contains) this.ensureClickListener();

    let released = false;
    return () => {
      if (released) return;
      released = true;

      const i = this.openLayers.indexOf(layer);
      if (i !== -1) this.openLayers.splice(i, 1);
      this.teardownListenersIfIdle();
    };
  }

  /**
   * Gắn trình nghe khi có lớp đầu tiên, không gắn sẵn từ lúc dựng service.
   *
   * Không có lớp nào mở mà vẫn nghe phím là bắt mọi lần nhấn Escape của cả
   * ứng dụng — kể cả khi người dùng đang gõ trong ô nhập bình thường.
   */
  private ensureEscapeListener(): void {
    if (this.escapeListener) return;

    this.escapeListener = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;

      const top = this.openLayers[this.openLayers.length - 1];
      if (!top) return;

      // CHỈ lớp trên cùng đóng. Lớp dưới chờ lần nhấn sau.
      event.preventDefault();
      event.stopPropagation();
      top.close();
    };

    // `capture: true` để chạy TRƯỚC mọi `@HostListener` còn sót lại ở
    // component, nhờ đó `stopPropagation` ở trên mới chặn được chúng.
    this.doc.addEventListener('keydown', this.escapeListener, true);
  }

  /**
   * Trình nghe click duy nhất cho cả ngăn xếp.
   *
   * ## Vì sao không để mỗi component tự nghe
   *
   * Trước đây `ol-datepicker`, `ol-select`, `ol-dropdown`… mỗi cái một
   * `@HostListener('document:click')`. Chúng không biết nhau, nên một cú bấm
   * ra ngoài kích hoạt TẤT CẢ cùng lúc: mở datepicker trong modal rồi bấm nền
   * thì cả datepicker lẫn modal cùng đóng, người dùng mất hộp thoại đang điền
   * dở. Đo /modal ngày 2026-09-24: `dp=1, modal=true` -> sau MỘT cú bấm còn
   * `dp=0, modal=false`.
   *
   * Escape đã giải đúng từ trước (xem `ensureEscapeListener`); đây là áp cùng
   * nguyên tắc cho chuột.
   *
   * ## Chỉ lớp TRÊN CÙNG đóng
   *
   * Click nằm trong lớp trên cùng -> không đóng gì. Nằm ngoài -> đóng đúng lớp
   * đó, và `stopPropagation` chặn lớp dưới nhận cùng cú bấm ấy.
   *
   * Lớp không khai `contains` thì bị bỏ qua hoàn toàn — nó tự lo phần click
   * của mình, ngăn xếp không đoán thay.
   */
  private ensureClickListener(): void {
    if (this.clickListener) return;

    this.clickListener = (event: MouseEvent) => {
      // Duyệt từ trên xuống, dừng ở lớp đầu tiên có khai `contains`.
      for (let i = this.openLayers.length - 1; i >= 0; i--) {
        const layer = this.openLayers[i];
        if (!layer.contains) continue;

        // Bấm TRONG lớp trên cùng: không đóng gì cả.
        if (layer.contains(event.target)) return;

        /**
         * Bấm ngoài: đóng đúng lớp này, và chặn lớp dưới nhận cùng cú bấm.
         *
         * Điều kiện chặn là "CÒN LỚP NÀO bên dưới", không phải "còn lớp nào
         * khai `contains`". Modal đóng qua `onBackdropClick` — sự kiện click
         * trên chính lớp nền, KHÔNG đi qua ngăn xếp này — nên nó không khai
         * `contains`. Lọc theo `contains` thì `hasLayerBelow` ra `false` và
         * modal vẫn đóng cùng lượt: đo /modal thấy bấm một cú là mất cả hai.
         *
         * Chặn vô điều kiện cũng sai: khi CHỈ có một lớp mở, nút mà người dùng
         * vừa bấm không nhận được sự kiện. Đo bằng bộ test thư viện: 1-2 ca đỏ
         * mỗi lượt, 4/4 lượt, trong khi mã gốc 3/3 lượt xanh.
         *
         * Nên: có lớp dưới thì chặn, không có thì để sự kiện đi tiếp.
         */
        if (i > 0) event.stopPropagation();
        layer.close();
        return;
      }
    };

    // `capture: true` để chạy TRƯỚC `@HostListener` của component, nhờ đó
    // `stopPropagation` mới chặn được chúng.
    this.doc.addEventListener('click', this.clickListener, true);
  }

  /** Gỡ hai trình nghe khi lớp cuối cùng đóng — không để chúng nghe vô ích. */
  private teardownListenersIfIdle(): void {
    if (this.openLayers.length > 0) return;

    if (this.escapeListener) {
      this.doc.removeEventListener('keydown', this.escapeListener, true);
      this.escapeListener = null;
    }
    if (this.clickListener) {
      this.doc.removeEventListener('click', this.clickListener, true);
      this.clickListener = null;
    }
  }

  /**
   * @deprecated Dùng `attach()`. Giữ lại vì đã publish trong
   * `@edmicro/olkit@1.1.1` — bỏ phương thức công khai là breaking change.
   */
  gan(el: HTMLElement): () => void {
    return this.attach(el);
  }
}
