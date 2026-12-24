import { DOCUMENT, Injectable, inject } from '@angular/core';

/**
 * Nơi mỗi phần tử ĐƯỢC LẤY RA trước khi `attach()` chuyển nó vào container —
 * tức "cha logic" của lớp nổi, khác với cha DOM là `.ol-overlay-container`.
 *
 * Để ở cấp module, không phải field của service: mỗi `TestBed` dựng một
 * instance mới (xem chú thích `getContainer()`), nhưng lớp nổi gắn bởi
 * instance này vẫn phải tra được từ instance kia — cùng lý do container được
 * tìm lại trong DOM thay vì giữ riêng mỗi instance.
 *
 * `WeakMap` để không bao giờ giữ một panel đã bị gỡ khỏi trang: khoá là chính
 * phần tử, phần tử bị thu gom thì mục cũng đi theo. Không cần xoá mục khi hoàn
 * tác — lúc đó phần tử đã về đúng dưới cha cũ, mục còn lại vẫn nói đúng sự
 * thật.
 */
const attachedFrom = new WeakMap<Element, Element>();

/** Bản sao đang mờ dần của mỗi panel vừa đóng — xem `OlOverlayContainer.fadeOut()`. */
const leavingGhosts = new WeakMap<HTMLElement, HTMLElement>();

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

  /** Xem `OverlayLayerOptions.escape`. */
  escape?: () => boolean;

  /** Xem `OverlayLayerOptions.clickOutside`. */
  clickOutside?: () => boolean;
}

/**
 * Tuỳ chọn khi `register()` một lớp. Cả hai là HÀM, hỏi lại mỗi lần có phím/
 * cú bấm — không phải giá trị chụp lúc đăng ký.
 *
 * Vì sao hàm: component muốn đổi cờ khi lớp đang mở mà chụp giá trị thì phải
 * gỡ rồi `register()` lại, và lớp vừa đăng ký lại sẽ nằm TRÊN các lớp con mở
 * sau nó — Escape đầu tiên đóng nhầm lớp cha. Hỏi qua hàm thì vị trí trong
 * ngăn xếp giữ nguyên.
 */
export interface OverlayLayerOptions {
  /**
   * Lớp có nhận phím Escape không. Mặc định (không khai) là có.
   *
   * Trả `false` thì trình nghe Escape BỎ QUA lớp này khi tìm lớp trên cùng:
   * lớp nhận Escape gần nhất bên dưới sẽ đóng; không còn lớp nào nhận thì
   * sự kiện đi tiếp nguyên vẹn (không `preventDefault`, không
   * `stopPropagation`) tới handler của trang.
   */
  escape?: () => boolean;

  /**
   * Lớp có tham gia click-ngoài không. Mặc định (không khai) là có, miễn là
   * có khai `contains`. Trả `false` thì coi như lớp không khai `contains`.
   */
  clickOutside?: () => boolean;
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
    // Gắn lại ngay (chỉ đổi vị trí, hoặc mở lại liền tay) thì không phải đóng.
    leavingGhosts.get(el)?.remove();
    leavingGhosts.delete(el);

    const prevParent = el.parentElement;
    // Ghi lại cha logic TRƯỚC khi chuyển — sau `appendChild` cha DOM đã là
    // container, mất dấu phần tử thuộc về ai. Xem `isWithin()`.
    if (prevParent) attachedFrom.set(el, prevParent);
    const nextSibling = el.nextSibling;

    const container = this.getContainer();
    el.style.pointerEvents = 'auto';
    el.style.zIndex = String(this.nextZIndex());
    container.appendChild(el);

    return () => {
      this.fadeOut(el);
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

  /**
   * Cho lớp nổi mang class `ol-pop` mờ dần khi đóng, thay vì biến mất ngay.
   *
   * Chạy trên một BẢN SAO đặt đúng chỗ cũ: panel thật vẫn bị `@if` gỡ hoặc ẩn
   * ngay lập tức, nên trạng thái, focus và ngăn xếp Escape không phải chờ hoạt
   * họa. Bản sao trơ hoàn toàn: không nhận chuột, focus, bộ đọc màn hình bỏ qua.
   *
   * `attach()` tự gọi khi hoàn tác. Chỉ gọi tay khi lúc đó đã muộn: panel bị
   * gỡ khỏi trang trước, hoặc ruột bị `@if` của nơi dùng gỡ trước. Gọi hai lần
   * cho một lần đóng thì lần sau bỏ qua.
   */
  fadeOut(el: HTMLElement): void {
    if (!el.classList.contains('ol-pop') || typeof el.animate !== 'function') return;
    if (leavingGhosts.has(el)) return;

    const ghost = el.cloneNode(true) as HTMLElement;
    ghost.classList.remove('ol-pop', 'hidden');
    ghost.hidden = false;
    // Bỏ thứ khiến bản sao bị nhận nhầm là panel thật. `name` phải bỏ TRƯỚC khi
    // gắn vào trang: hai radio cùng tên thì cái của panel thật bị bỏ chọn. Giữ
    // `role` và `aria-*` ở ruột: class của kit bám vào đó (`aria-selected:…`).
    ghost.removeAttribute('role');
    for (const node of [ghost, ...ghost.querySelectorAll('*')]) {
      for (const name of ['id', 'name', 'for', 'data-testid']) node.removeAttribute(name);
    }
    // `cloneNode` không chép chữ đang gõ và vị trí cuộn.
    const from = el.querySelectorAll('input, textarea');
    ghost.querySelectorAll<HTMLInputElement>('input, textarea').forEach((field, i) => {
      const source = from[i] as HTMLInputElement;
      if (field.type !== 'file') field.value = source.value;
      field.checked = source.checked;
    });
    ghost.inert = true;
    ghost.setAttribute('aria-hidden', 'true');
    ghost.setAttribute('data-ol-leaving', '');
    ghost.style.pointerEvents = 'none';
    ghost.style.transformOrigin = el.dataset['placement']?.startsWith('top') ? 'bottom' : 'top';

    const scrolled = [el, ...el.querySelectorAll('*')].map((node) => node.scrollTop);
    this.getContainer().appendChild(ghost);
    leavingGhosts.set(el, ghost);
    [ghost, ...ghost.querySelectorAll('*')].forEach((node, i) => {
      if (scrolled[i]) node.scrollTop = scrolled[i];
    });

    const calm = this.doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const leaving = ghost.animate(
      calm ? { opacity: [1, 0] } : { opacity: [1, 0], scale: [1, 0.97] },
      { duration: 110, easing: 'ease-in', fill: 'forwards' },
    );
    leaving.onfinish = leaving.oncancel = () => {
      ghost.remove();
      if (leavingGhosts.get(el) === ghost) leavingGhosts.delete(el);
    };
  }

  // ── Quan hệ sở hữu giữa các lớp nổi ─────────────────────────────────

  /**
   * `node` có thuộc `host` về mặt LOGIC không — đi ngược lên theo cha DOM,
   * nhưng gặp phần tử đã `attach()` thì nhảy về nơi nó được lấy ra.
   *
   * ## Vì sao không dùng `host.contains(node)`
   *
   * `attach()` cắt phần tử khỏi cây của host và treo vào
   * `body > .ol-overlay-container`. Với MỘT lớp, component vẫn tự chữa được
   * bằng cách kiểm thêm panel của chính nó. Nhưng khi lớp nổi LỒNG NHAU thì
   * hết cách: `ol-date-range-picker` (mặc định `appendTo="body"`) đặt trong
   * `ol-dropdown` — panel lịch bị treo ra body, không còn là con của host
   * dropdown, cũng không phải con của menu dropdown. Bấm một ô ngày là
   * dropdown coi như bấm ra ngoài và đóng luôn, kéo theo cả bộ chọn ngày.
   * Gặp thật ở bộ lọc danh sách nhật ký của ds-onluyen-fe.
   *
   * Dropdown không thể biết trước bên trong nó có những lớp nổi nào (nội dung
   * là `ng-content` tuỳ ý), nên câu hỏi "có thuộc tôi không" phải do nơi DUY
   * NHẤT biết mọi lần chuyển trả lời — chính là service này.
   *
   * ## Nhiều tầng
   *
   * Mỗi bước nhảy dùng `attachedFrom` nếu có, không thì `parentElement`, nên
   * lồng bao nhiêu tầng cũng lần về được: ô ngày → panel lịch → (nhảy) chỗ cũ
   * trong menu → menu → (nhảy) chỗ cũ trong host dropdown → host.
   *
   * Nơi cũ đã bị gỡ khỏi trang thì chuỗi đứt ở đó và trả `false` — đúng, vì
   * host không còn chứa nơi ấy nữa.
   *
   * `node` không phải `Element` (`null`, `document`, `window`, text node) thì
   * trả `false`, không ném lỗi — `event.target` có thể là bất kỳ thứ nào.
   */
  isWithin(host: Element, node: EventTarget | null): boolean {
    for (
      let n = node instanceof Element ? node : null;
      n;
      n = attachedFrom.get(n) ?? n.parentElement
    ) {
      if (n === host) return true;
    }
    return false;
  }

  /**
   * Sự kiện có thuộc `host` không — bản dành cho trình nghe click-ngoài.
   *
   * ## Vì sao đọc `composedPath()` chứ không đọc `event.target`
   *
   * `composedPath()` được chốt NGAY LÚC PHÁT sự kiện. Nếu một trình nghe chạy
   * trước (thường là ở pha target) làm component vẽ lại và gỡ phần tử vừa bấm
   * — ví dụ bấm mũi tên đổi tháng thì cả lưới ngày dựng lại — thì tới lúc
   * trình nghe ở `document` chạy, `event.target` đã rời trang, đi ngược cha
   * DOM chỉ tới chính nó rồi dừng. Đường đi đã chốt thì vẫn còn nguyên panel
   * chứa nó.
   *
   * ## Cách duyệt
   *
   * Duyệt đường đi từ trong ra ngoài: gặp `host` là thuộc. Gặp phần tử đầu
   * tiên từng được `attach()` thì từ đó đường DOM đi vào container, không còn
   * nói gì về chủ sở hữu — chuyển sang `isWithin()` từ nơi phần tử ấy được
   * lấy ra, và lấy luôn kết quả đó.
   */
  ownsEvent(host: Element, event: Event): boolean {
    for (const node of event.composedPath()) {
      if (node === host) return true;
      const origin = node instanceof Element ? attachedFrom.get(node) : undefined;
      if (origin) return this.isWithin(host, origin);
    }
    return false;
  }

  // ── Ngăn xếp lớp nổi cho phím Escape ───────────────────────────────

  /**
   * Các lớp nổi ĐANG MỞ, xếp theo thứ tự mở — phần tử cuối là lớp trên cùng.
   *
   * Dùng mảng chứ không `Set`: thứ tự chính là thông tin cần, và một lớp không
   * thể mở hai lần nên không sợ trùng.
   */
  private readonly openLayers: OverlayLayer[] = [];

  /**
   * Tra ngược từ hàm gỡ (thứ `register()` trả về) ra lớp của nó — để
   * `closeAbove()` nhận đúng thứ component ĐANG GIỮ sẵn, không bắt chúng giữ
   * thêm một tham chiếu tới `OverlayLayer`.
   *
   * `WeakMap` để component bỏ hàm gỡ đi là mục cũng được thu gom; ngoài ra
   * hàm gỡ tự xoá mục của nó khi chạy, nên handle đã gỡ tra ra `undefined`.
   *
   * Field của instance, KHÔNG để cấp module như `attachedFrom`: `openLayers`
   * cũng là của riêng instance, tra ra một lớp thuộc ngăn xếp khác thì cũng
   * không làm gì được với nó.
   */
  private readonly layerByRelease = new WeakMap<() => void, OverlayLayer>();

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
  register(
    close: () => void,
    contains?: (target: EventTarget | null) => boolean,
    options: OverlayLayerOptions = {},
  ): () => void {
    const layer: OverlayLayer = {
      close,
      contains,
      escape: options.escape,
      clickOutside: options.clickOutside,
    };
    this.openLayers.push(layer);
    this.ensureEscapeListener();
    if (contains) this.ensureClickListener();

    let released = false;
    const release = () => {
      if (released) return;
      released = true;
      this.layerByRelease.delete(release);

      const i = this.openLayers.indexOf(layer);
      if (i !== -1) this.openLayers.splice(i, 1);
      this.teardownListenersIfIdle();
    };
    this.layerByRelease.set(release, layer);
    return release;
  }

  /**
   * Đóng mọi lớp mở SAU lớp của `release`, từ trên xuống — KHÔNG đóng chính
   * lớp đó, cũng không đụng gì tới các lớp bên dưới nó.
   *
   * ## Vì sao cần
   *
   * Escape và click-ngoài đi qua ngăn xếp nên luôn bóc lớp TRÊN CÙNG trước.
   * Nhưng component còn những đường đóng TRỰC TIẾP không qua ngăn xếp: Tab ra
   * khỏi menu, gọi `hide()` bằng mã, rời chuột với kiểu mở theo hover. Các
   * đường ấy chỉ đóng chính component, lớp nổi lồng bên trong bị bỏ rơi.
   *
   * Gặp thật trên Chrome: `ol-date-range-picker` đặt trong `ol-dropdown`, lịch
   * đang mở. Tab qua ô cuối của dropdown thì `onMenuKeydown` gọi thẳng
   * `hide()` — dropdown đóng, nhưng panel lịch đã treo ra
   * `.ol-overlay-container` nên vẫn ở lại, và nhảy lên góc trên-trái vì phần
   * tử neo của nó giờ là `display: none`. Escape hay bấm ra ngoài thì không
   * sao, vì ngăn xếp đóng lịch trước rồi mới tới dropdown.
   *
   * Dropdown không thể tự đóng lớp con: nội dung là `ng-content` tuỳ ý, nó
   * không biết bên trong có gì. Nhưng ngăn xếp biết thứ tự mở — nên component
   * chỉ cần gọi hàm này với hàm gỡ của chính nó TRƯỚC khi ẩn:
   *
   * ```ts
   * hide(): void {
   *   this.overlayContainer.closeAbove(this.releaseEscape);
   *   this.releaseEscape?.();
   *   this.releaseEscape = null;
   *   // ... ẩn panel
   * }
   * ```
   *
   * ## Ngữ nghĩa: "mở sau" xấp xỉ "lồng bên trong"
   *
   * Ngăn xếp không biết quan hệ cha–con, chỉ biết thứ tự. Một lớp mở sau mà
   * KHÔNG nằm trong component — ví dụ một tooltip ở chỗ khác trên trang —
   * cũng bị đóng theo. Chấp nhận được: lớp nổi gần như luôn được mở từ bên
   * trong lớp đang mở (click ra ngoài thì lớp kia đã đóng trước rồi), và kể cả
   * khi không phải thế, đóng một lớp nổi khi lớp dưới nó đóng cũng chính là
   * điều Escape/click-ngoài vốn làm theo thứ tự. Đoán quan hệ bằng DOM
   * (`isWithin`) thì phải biết phần tử của từng lớp — `register()` không nhận
   * phần tử, đổi chữ ký là breaking change cho mọi component đang gọi.
   *
   * ## Cách duyệt
   *
   * Duyệt trên BẢN SAO (`slice()`) vì `close()` của mỗi lớp thường gọi hàm gỡ
   * của chính nó, mà hàm gỡ `splice` thẳng vào `openLayers`. Trước khi gọi
   * `close()` của một lớp thì kiểm lại nó còn mở không — đóng lớp trên có thể
   * kéo theo đóng lớp khác.
   *
   * Mỗi lớp trong bản sao bị gọi `close()` nhiều nhất MỘT lần mỗi lượt, nên
   * lớp có `close()` không tự gỡ cũng không làm vòng lặp quay mãi. Lớp như thế
   * vẫn nằm lại trong ngăn xếp — gọi lại `closeAbove()` sẽ gọi nó lần nữa,
   * cũng như Escape sẽ gọi nó lần nữa; đó là lỗi của component ấy.
   *
   * `release` là `null`/`undefined`, không phải hàm do `register()` trả về,
   * hoặc đã gỡ rồi thì không làm gì — component gọi được vô điều kiện trong
   * `hide()`, kể cả khi chưa từng mở.
   */
  closeAbove(release: (() => void) | null | undefined): void {
    if (!release) return;
    const layer = this.layerByRelease.get(release);
    if (!layer) return;

    const index = this.openLayers.indexOf(layer);
    if (index === -1) return;

    const above = this.openLayers.slice(index + 1);
    for (let i = above.length - 1; i >= 0; i--) {
      const upper = above[i];
      if (!this.openLayers.includes(upper)) continue;
      upper.close();
    }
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

      /**
       * Lớp trên cùng NHẬN Escape. Lớp khai `escape() === false` bị bỏ qua
       * thay vì nuốt phím: trước đây `ol-drawer` `closeOnClickOutside=true`
       * + `closeOnEscape=false` vẫn ở ngăn xếp (vì click-ngoài), listener
       * này `preventDefault` + `stopPropagation` rồi gọi `close()` của nó —
       * `close()` không làm gì, nhưng phím đã mất: `(keydown.escape)` của ô
       * nhập trong ngăn kéo và listener `document` của trang không nhận được.
       */
      let top: OverlayLayer | undefined;
      for (let i = this.openLayers.length - 1; i >= 0; i--) {
        const layer = this.openLayers[i];
        if (layer.escape && !layer.escape()) continue;
        top = layer;
        break;
      }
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
        if (layer.clickOutside && !layer.clickOutside()) continue;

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
