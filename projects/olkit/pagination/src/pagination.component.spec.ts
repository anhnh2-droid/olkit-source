import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlPagination } from './pagination.component';

/**
 * Spec khoá TOKEN màu của pagination theo Figma `ol-pagination` (#1149:81850).
 *
 * Nguyên tắc: khoá TÊN TOKEN, không khoá hex hay bậc số. Hex đổi theo mode và
 * theo chủ đề; tên token là cam kết với Figma.
 *
 * Ba trạng thái Figma định nghĩa cho nút số trang:
 *   thường   nền bg-neutral-primary-soft · viền border-default · chữ text-body
 *   đang chọn nền bg-brand                                      · chữ text-white
 *   tắt      nền bg-disabled            · viền border-default-medium
 *
 * Biến thể ngoài Figma (focus ring) vẫn giữ bậc số — xem ghi chú trong template.
 */
describe('OlPagination — token màu theo Figma', () => {
  let fixture: ComponentFixture<OlPagination>;

  const renderedHtml = () => fixture.nativeElement.innerHTML as string;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OlPagination],
    }).compileComponents();

    fixture = TestBed.createComponent(OlPagination);
    fixture.componentRef.setInput('total', 100);
    fixture.componentRef.setInput('pageSize', 10);
    fixture.componentRef.setInput('pageIndex', 3);
    fixture.detectChanges();
  });

  it('nút số trang thường dùng token nền của Figma, không dùng bg-white thô', () => {
    const html = renderedHtml();
    expect(html).toContain('bg-neutral-primary-soft');
    expect(html).not.toMatch(/(?<![a-z0-9-])bg-white(?![a-z0-9-])/);
    expect(html).not.toMatch(/dark:bg-gray-900/);
  });

  it('trang đang chọn dùng bg-brand, không dùng brand bậc số', () => {
    const selected = fixture.nativeElement.querySelector('[aria-current="page"]');
    expect(selected).toBeTruthy();
    expect(selected.className).toContain('bg-brand');
    expect(selected.className).not.toMatch(/bg-brand-\d/);
    expect(selected.className).not.toMatch(/border-brand-\d/);
  });

  it('nền hover dùng token, không dùng gray bậc số', () => {
    const html = renderedHtml();
    expect(html).toContain('hover:bg-neutral-secondary-soft');
    expect(html).not.toMatch(/hover:bg-gray-\d/);
    expect(html).not.toMatch(/dark:hover:bg-gray-\d/);
  });

  it('nút bị tắt dùng bg-disabled theo Figma', () => {
    const html = renderedHtml();
    expect(html).toContain('disabled:bg-disabled');
    expect(html).not.toMatch(/disabled:bg-gray-\d/);
  });

  it('dấu ellipsis dùng text-fg-disabled, không dùng text-gray-400', () => {
    fixture.componentRef.setInput('pageIndex', 1);
    fixture.componentRef.setInput('total', 500);
    fixture.detectChanges();

    const html = renderedHtml();
    expect(html).toContain('...');
    expect(html).toContain('text-fg-disabled');
    expect(html).not.toMatch(/text-gray-400/);
  });

  it('không còn tên màu thô nào ở kênh nền/viền/chữ', () => {
    // focus:ring-* được miễn: Figma không định nghĩa focus ring cho pagination
    const html = renderedHtml().replace(/focus:ring-[a-z]+-\d+/g, '');
    const rawColors = html.match(
      /(?<![a-z0-9-])(?:(?:dark|hover|focus|disabled|dark:hover|dark:disabled):)*(?:bg|text|border)-(?:gray|brand|red|green|blue|yellow)-\d{2,3}(?![a-z0-9-])/g,
    );
    expect(rawColors ?? []).toEqual([]);
  });

  /**
   * Figma `ol-pagination` (#1149:81850): nút đầu và cuối bo **12** ở hai góc
   * ngoài, nút giữa bo 0 — đúng cách `-space-x-px` của code. Khung bọc dùng
   * `rounded-xl` là 24px, gấp đôi.
   */
  it('không dùng rounded-xl (24px) — Figma là 12px', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.innerHTML).not.toContain('rounded-xl');
  });
});

/**
 * `showInfo`, `showSizeChanger`, `showQuickJumper` là ba input KHAI RA MÀ
 * KHÔNG NHÁNH NÀO ĐỌC. Bật lên không có gì xảy ra, build vẫn xanh.
 *
 * Éo le ở chỗ template ĐÃ có đủ ba bố cục đó rồi — chỉ là chúng đi qua trục
 * `type`, còn ba cờ này là API song song bị bỏ quên. Nên không phải viết mới,
 * chỉ nối chúng vào `effectiveType()`.
 *
 * Ánh xạ theo Figma `ol-pagination` #1149:81850 (trục `Type`, 9 variant):
 *
 * | cờ                | variant Figma              | nội dung                          |
 * |-------------------|----------------------------|-----------------------------------|
 * | `showInfo`        | `Buttons & helper text`    | "Hiển thị từ 1 đến 10 trong 100…" |
 * | `showSizeChanger` | `With dropdown`            | ô chọn "10 mỗi trang"             |
 * | `showQuickJumper` | `With input`               | ô nhập "Đi tới … trang"           |
 *
 * `type` đặt tường minh vẫn THẮNG — cờ chỉ là lối tắt.
 */
describe('OlPagination — ba cờ show* nối vào bố cục có sẵn', () => {
  const build = (props: Record<string, unknown>) => {
    const f = TestBed.createComponent(OlPagination);
    for (const [k, v] of Object.entries(props)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f;
  };

  it('không bật cờ nào thì vẫn là bố cục default', () => {
    expect(build({}).componentInstance.effectiveType()).toBe('default');
  });

  /**
   * LỖI THẬT CỦA THƯ VIỆN, chưa sửa (ghi 2026-12-08): ff459c98 gỡ dòng
   * "Hiển thị … trong N" khỏi bố cục `buttons-helper`, gom về khối `showText`
   * (mặc định `false`). Nay `showInfo` chỉ đổi bố cục, chữ không hiện. Sửa
   * thư viện xong test này đỏ, khi đó đổi `it.fails` lại thành `it`.
   */
  it.fails('showInfo -> buttons-helper, và dòng chữ hiện ra thật', () => {
    const f = build({ showInfo: true, total: 100, pageSize: 10 });
    expect(f.componentInstance.effectiveType()).toBe('buttons-helper');
    // ĐỐI CHỨNG DƯƠNG: không chỉ đổi nhãn, chữ phải có mặt trong DOM
    expect((f.nativeElement as HTMLElement).textContent).toContain('100');
  });

  it('showSizeChanger -> with-dropdown', () => {
    expect(build({ showSizeChanger: true }).componentInstance.effectiveType()).toBe(
      'with-dropdown',
    );
  });

  it('showQuickJumper -> with-input', () => {
    expect(build({ showQuickJumper: true }).componentInstance.effectiveType()).toBe('with-input');
  });

  it('type đặt tường minh THẮNG cờ', () => {
    const f = build({ type: 'arrows', showQuickJumper: true });
    expect(f.componentInstance.effectiveType()).toBe('arrows');
  });
});

describe('OlPagination — total/totalPages ngoài miền', () => {
  /**
   * Template dựng danh sách nút từ `calculatedTotalPages()`. `Array(n)` NÉM
   * "Invalid array length" với `NaN`, và có HAI lối ra `NaN`: `total="abc"`
   * và `total=undefined` (binding `undefined` đè mất giá trị mặc định —
   * BUG-009) đều cho `Math.ceil(NaN / 10) = NaN`.
   *
   * Trần 5000 chặn `totalPages=999999` và `total=999999 pageSize=1` — cả hai
   * dựng gần một triệu nút và treo trang. Cùng lớp lỗi với `ol-rating` và
   * `ol-carousel`.
   */
  const totalPagesOf = (props: Record<string, unknown>) => {
    const f = TestBed.createComponent(OlPagination);
    for (const [k, v] of Object.entries(props)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return (f.componentInstance as { calculatedTotalPages: () => number }).calculatedTotalPages();
  };

  it('ĐỐI CHỨNG DƯƠNG: giá trị hợp lệ tính đúng', () => {
    expect(totalPagesOf({ total: 100, pageSize: 10 })).toBe(10);
    expect(totalPagesOf({ total: 95, pageSize: 10 })).toBe(10);
    expect(totalPagesOf({ totalPages: 7 })).toBe(7);
  });

  it('total không phải số không cho ra NaN', () => {
    for (const v of ['abc', undefined, null, NaN]) {
      const n = totalPagesOf({ total: v, pageSize: 10 });
      expect(Number.isFinite(n)).toBe(true);
      expect(n).toBeGreaterThanOrEqual(1);
    }
  });

  it('pageSize = 0 không chia cho 0', () => {
    const n = totalPagesOf({ total: 100, pageSize: 0 });
    expect(Number.isFinite(n)).toBe(true);
    expect(n).toBeGreaterThanOrEqual(1);
  });

  it('quá lớn bị chặn ở 5000 — không dựng triệu nút', () => {
    expect(totalPagesOf({ totalPages: 999999 })).toBe(5000);
    expect(totalPagesOf({ total: 999999, pageSize: 1 })).toBe(5000);
  });

  it('pageList dựng được mảng cho mọi giá trị, không ném', () => {
    for (const v of ['abc', undefined, -1, 999999]) {
      const f = TestBed.createComponent(OlPagination);
      f.componentRef.setInput('total', v);
      f.detectChanges();
      const ins = f.componentInstance as { pageList: () => number[] };
      expect(() => ins.pageList()).not.toThrow();
      expect(ins.pageList().length).toBeLessThanOrEqual(5000);
    }
  });

  it('template KHÔNG còn dựng mảng bằng [].constructor()', () => {
    const f = TestBed.createComponent(OlPagination);
    f.componentRef.setInput('total', 30);
    f.detectChanges();
    expect((f.nativeElement as HTMLElement).innerHTML).not.toContain('constructor(');
  });
});

describe('OlPagination — bí danh currentPage phải có tác dụng', () => {
  /**
   * Bản cũ viết `pageIndex() || currentPage() || 1`. Vì `pageIndex` mặc định
   * là **1** (giá trị thật, không phải 0), vế trái LUÔN đúng — nên
   * `currentPage` chỉ có tác dụng khi `pageIndex` bằng 0, tức không bao giờ
   * trong cách dùng bình thường.
   *
   * Đo /pagination ngày 2026-09-15: đặt `[currentPage]="5"` mà trang vẫn ở 1.
   * Bí danh công khai nhưng vô dụng — người dùng theo tài liệu sẽ không hiểu
   * vì sao không ăn, mà build vẫn xanh.
   */
  const pageIndexOf = (props: Record<string, unknown>) => {
    const f = TestBed.createComponent(OlPagination);
    for (const [k, v] of Object.entries(props)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return (f.componentInstance as { effectivePageIndex: () => number }).effectivePageIndex();
  };

  it('ĐỐI CHỨNG DƯƠNG: pageIndex vẫn là đường chính', () => {
    expect(pageIndexOf({ pageIndex: 3 })).toBe(3);
    expect(pageIndexOf({})).toBe(1);
  });

  it('currentPage một mình PHẢI có tác dụng', () => {
    expect(pageIndexOf({ currentPage: 5 })).toBe(5);
    expect(pageIndexOf({ currentPage: 2 })).toBe(2);
  });

  it('người dùng đã bấm trang 3, nơi dùng đặt pageIndex về 1 thì về trang 1', () => {
    const f = TestBed.createComponent(OlPagination);
    f.componentRef.setInput('total', 200);
    f.detectChanges();
    f.componentInstance.goToPage(3);
    f.detectChanges();
    expect(f.componentInstance.effectivePageIndex()).toBe(3);

    f.componentRef.setInput('pageIndex', 1);
    f.detectChanges();
    expect(f.componentInstance.effectivePageIndex()).toBe(1);

    f.componentInstance.goToPage(4);
    f.detectChanges();
    f.componentRef.setInput('currentPage', 1);
    f.detectChanges();
    expect(f.componentInstance.effectivePageIndex()).toBe(1);
  });

  it('goToPage đặt cả hai nên không có xung đột', () => {
    expect(pageIndexOf({ pageIndex: 4, currentPage: 4 })).toBe(4);
  });

  it('giá trị rác không làm hỏng — rơi về bí danh hoặc 1', () => {
    expect(pageIndexOf({ pageIndex: 'abc', currentPage: 5 })).toBe(5);
    expect(pageIndexOf({ pageIndex: 0, currentPage: 5 })).toBe(5);
    expect(pageIndexOf({ pageIndex: undefined, currentPage: undefined })).toBe(1);
    expect(pageIndexOf({ pageIndex: -3 })).toBe(1);
  });
});
