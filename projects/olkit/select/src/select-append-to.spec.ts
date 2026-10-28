import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { OlSelect } from './select.component';
import { OlOverlayContainer } from '../../shared/services/overlay-container.service';

/**
 * Dropdown đặt trong modal / drawer / bảng bị lấp hoặc bị cắt.
 *
 * ĐO TRÊN `/modal` ngày 2026-09-17 — HAI lý do chồng nhau, z-index chỉ chữa
 * được một:
 *
 *   1. Khung modal có `z-index: 80` + `backdrop-filter: blur(4px)` nên TẠO
 *      STACKING CONTEXT. Dropdown bên trong chỉ xếp lớp so với anh em CÙNG
 *      trong modal — đặt `z-index: 9999` cũng không thoát ra.
 *   2. Hộp thoại có `overflow: hidden` (giữ bo góc) nên phần tràn bị CẮT
 *      THẬT. Không z-index nào chữa được điều này.
 *
 * CÁCH BA THƯ VIỆN LỚN LÀM (đọc mã tải từ npm):
 *   · Angular CDK 22.1.7 — `document.body`, container chung
 *     `cdk-overlay-container`, `z-index: 1000`.
 *   · PrimeNG 22.1.1 — `appendTo` + `ZIndexUtils.generateZIndex` cấp z-index
 *     ĐỘNG (menu 1000 · modal 1100), không phải số cố định.
 *   · ng-select 24 — `appendTo` + CDK Overlay.
 *
 * Cả ba cùng nguyên lý: đẩy lớp nổi ra `<body>`. Ở đây lấy container chung
 * của CDK cộng z-index động của PrimeNG — thang tĩnh không xử lý được ca
 * modal chồng modal.
 *
 * Mặc định TẮT để không đổi hành vi mã đang chạy.
 */
@Component({
  standalone: true,
  imports: [OlSelect],
  template: `
    <div class="khung-modal">
      <ol-select [options]="opts" [appendTo]="noiGan()" />
    </div>
  `,
})
class Host {
  opts = [
    { label: 'Toán', value: 'toan' },
    { label: 'Lý', value: 'ly' },
  ];
  noiGan = signal<'body' | null>(null);
}

describe('OlSelect — appendTo thoát stacking context và overflow', () => {
  let f: ReturnType<typeof TestBed.createComponent<Host>>;
  let cmp: OlSelect;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    f = TestBed.createComponent(Host);
    document.body.appendChild(f.nativeElement);
    f.detectChanges();
    cmp = f.debugElement.children[0].children[0].componentInstance as OlSelect;
  });

  afterEach(() => {
    f.nativeElement.remove();
    document.querySelector('.ol-overlay-container')?.remove();
  });

  const panel = () => document.querySelector('[role=listbox]') as HTMLElement | null;

  it('đối chứng dương: TẮT appendTo thì panel nằm TRONG component', () => {
    cmp.mo();
    f.detectChanges();
    const p = panel();
    expect(p).toBeTruthy();
    expect(f.nativeElement.contains(p)).toBe(true);
    /**
     * Kiểm container KHÔNG CHỨA panel này, chứ không kiểm container vắng mặt.
     *
     * `OlOverlayContainer` nay dùng lại container đã có trong DOM (sửa để
     * container không chồng chất qua các `TestBed`), nên một test chạy trước
     * có thể đã tạo nó. Mong nó `null` là neo vào thứ không còn đúng — đo
     * được: test này đỏ 1 trên 3 lần chạy, tuỳ thứ tự file.
     */
    expect(document.querySelector('.ol-overlay-container')?.contains(p) ?? false).toBe(false);
  });

  it('BẬT appendTo thì panel ra khỏi component, vào container trên body', () => {
    f.componentInstance.noiGan.set('body');
    f.detectChanges();
    cmp.mo();
    f.detectChanges();

    const p = panel();
    expect(p).toBeTruthy();
    // Điểm mấu chốt: KHÔNG còn nằm trong cây DOM của host
    expect(f.nativeElement.contains(p)).toBe(false);
    const container = document.querySelector('.ol-overlay-container');
    expect(container).toBeTruthy();
    expect(container!.contains(p!)).toBe(true);
    expect(container!.parentElement).toBe(document.body);
  });

  /**
   * Container phải nằm THẲNG trên `<body>`, không lồng trong thẻ nào — lồng
   * vào là lại dính đúng stacking context vừa thoát ra.
   */
  it('container gắn thẳng vào body, z-index 1000 trên toàn thang token', () => {
    f.componentInstance.noiGan.set('body');
    f.detectChanges();
    cmp.mo();
    f.detectChanges();

    const c = document.querySelector('.ol-overlay-container') as HTMLElement;
    expect(c.parentElement).toBe(document.body);
    // thang token cao nhất là --z-toast: 100
    expect(Number(c.style.zIndex)).toBeGreaterThan(100);
  });

  it('đóng lại thì panel TRẢ VỀ chỗ cũ, không rác lại trên body', () => {
    f.componentInstance.noiGan.set('body');
    f.detectChanges();
    cmp.mo();
    f.detectChanges();
    expect(document.querySelector('.ol-overlay-container')!.children.length).toBe(1);

    cmp.dong();
    f.detectChanges();
    // `@if` gỡ panel khỏi DOM, container phải rỗng
    expect(document.querySelector('.ol-overlay-container')!.children.length).toBe(0);
  });

  /**
   * z-index ĐỘNG: lớp mở sau phải nằm trên lớp trước. Thang tĩnh không xử lý
   * được ca modal chồng modal — đây là phần học từ PrimeNG.
   */
  it('mỗi lớp mở sau nhận z-index LỚN HƠN lớp trước', () => {
    const svc = TestBed.inject(OlOverlayContainer);
    const a = svc.nextZIndex();
    const b = svc.nextZIndex();
    const c = svc.nextZIndex();
    expect(b).toBeGreaterThan(a);
    expect(c).toBeGreaterThan(b);
  });

  it('container dùng LẠI, không tạo mới mỗi lần mở', () => {
    const svc = TestBed.inject(OlOverlayContainer);
    const a = svc.getContainer();
    const b = svc.getContainer();
    expect(a).toBe(b);
    expect(document.querySelectorAll('.ol-overlay-container').length).toBe(1);
  });
});
