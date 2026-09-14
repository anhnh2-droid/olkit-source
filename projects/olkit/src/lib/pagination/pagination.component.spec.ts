import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaginationComponent } from './pagination.component';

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
describe('PaginationComponent — token màu theo Figma', () => {
  let fixture: ComponentFixture<PaginationComponent>;

  const renderedHtml = () => fixture.nativeElement.innerHTML as string;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginationComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PaginationComponent);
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
