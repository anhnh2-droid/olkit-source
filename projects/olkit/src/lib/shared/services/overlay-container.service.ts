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
@Injectable({ providedIn: 'root' })
export class OlOverlayContainer {
  private readonly doc = inject(DOCUMENT);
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

  /**
   * @deprecated Dùng `attach()`. Giữ lại vì đã publish trong
   * `@edmicro/olkit@1.1.1` — bỏ phương thức công khai là breaking change.
   */
  gan(el: HTMLElement): () => void {
    return this.attach(el);
  }
}
