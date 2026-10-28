import { Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { OlSelect } from './select.component';

/**
 * Bề rộng panel thả xuống.
 *
 * ## Lỗi
 *
 * `matchWidth: true` khoá cứng trong mã, nên `overlay-position.ts` đặt
 * `panelEl.style.width` bằng đúng bề rộng ô neo. Đó là **style inline**,
 * thắng mọi lớp Tailwind — nên dù truyền lớp vào panel cũng không đổi được
 * bề rộng. Mà `ol-select` lại không có input nào cho panel, trong khi
 * `ol-dropdown` đã có `menuClass`.
 *
 * Hệ quả: ô chọn hẹp thì danh sách cũng hẹp, nhãn dài bị cắt cụt, và nội
 * dung truyền qua `ng-template` không có cách nào rộng ra.
 *
 * ## jsdom đo được gì
 *
 * Không đo được pixel — `w-full` chỉ là chuỗi. Đo được thứ quyết định: lớp
 * `w-full` có được áp hay không, và `menuClass` có tới panel hay không. Phần
 * pixel đã đo trên Chrome, ghi ở cuối tệp.
 */
@Component({
  standalone: true,
  imports: [OlSelect],
  template: `
    <ol-select [options]="options" [matchTriggerWidth]="matchWidth()" [menuClass]="menuClass()" />
  `,
})
class HostComponent {
  readonly matchWidth = signal(true);
  readonly menuClass = signal('');
  readonly options = [{ label: 'Toán', value: 'toan' }];

  /** `isOpen` là signal NỘI BỘ, không bind được từ ngoài. */
  readonly select = viewChild.required(OlSelect);
}

describe('OlSelect — bề rộng panel', () => {
  let fixture: ComponentFixture<HostComponent>;

  /**
   * Panel THẬT là thẻ mang `z-dropdown`, không phải `[role=listbox]` (thẻ đó
   * nằm BÊN TRONG panel).
   *
   * Tìm ở `document` chứ không `fixture.nativeElement`: `appendTo="body"` mặc
   * định đẩy panel ra `.ol-overlay-container` treo dưới `<body>`, ngoài cây
   * DOM của fixture.
   *
   * Lấy cái MỚI NHẤT, không phải cái đầu tiên: `TestBed` không dọn panel giữa
   * các test, nên `querySelector` trả panel của test TRƯỚC — còn mang
   * `w-full` — làm hai test đo bề rộng đỏ chập chờn tuỳ thứ tự chạy. Cùng loại
   * lỗi với ngăn xếp Escape: trạng thái rò rỉ qua `document` giữa các test.
   */
  const panel = () => {
    const all = document.querySelectorAll('.z-dropdown');
    return (all[all.length - 1] as HTMLElement) ?? null;
  };

  /** Dọn panel còn treo dưới `<body>` — TestBed không tự làm. */
  afterEach(() => {
    for (const el of document.querySelectorAll('.ol-overlay-container, .z-dropdown')) el.remove();
    TestBed.resetTestingModule();
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [HostComponent] }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    // Mở panel để nó có trong DOM
    fixture.componentInstance.select().isOpen.set(true);
    fixture.detectChanges();
  });

  it('đối chứng dương: panel dựng được', () => {
    expect(panel()).toBeTruthy();
  });

  it('mặc định bám bề rộng ô — giữ nguyên hành vi cũ', () => {
    expect(panel()!.classList.contains('w-full')).toBe(true);
  });

  it('tắt matchTriggerWidth thì bỏ w-full, nhường chỗ cho menuClass', () => {
    fixture.componentInstance.matchWidth.set(false);
    fixture.detectChanges();

    expect(panel()!.classList.contains('w-full')).toBe(false);
  });

  it('menuClass tới được panel', () => {
    fixture.componentInstance.matchWidth.set(false);
    fixture.componentInstance.menuClass.set('w-96');
    fixture.detectChanges();

    expect(panel()!.classList.contains('w-96')).toBe(true);
  });
});

/*
 * Đo trên Chrome (cổng 4201, `/select`):
 *
 *   matchTriggerWidth mặc định:
 *     ô 709px · panel 709px · style.width "709px" · position absolute
 *
 * Phép đo đầu chọn nhầm `[role=listbox]` (thẻ BÊN TRONG panel) nên thấy
 * `position: static` và `style.width` rỗng — tưởng matchWidth không chạy.
 */
