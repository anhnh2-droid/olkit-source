import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlRange } from './range.component';

/**
 * `ol-range` KHÔNG kéo được trên di động. Đo 2026-09-17 ở viewport 390×844
 * (mobile + touch), `/range-slider`:
 *
 *   8 thẻ `<input type=range>` — `touch-action: auto`, cao **8px**, 0/8 đạt
 *   ngưỡng vùng chạm 24px.
 *
 * Hai nguyên nhân độc lập:
 *
 * 1. `touch-action: auto` là mặc định của trình duyệt. Ngón tay vuốt trên
 *    thanh trượt bị Chrome hiểu là cử chỉ cuộn/pan trang, nó THU LẤY thao tác
 *    và input không nhận được gì. `touch-none` trả quyền xử lý về cho input.
 *
 * 2. Chính thẻ `<input>` cao `h-2` (8px) — dưới xa 24px tối thiểu cho ngón
 *    tay. Nâng `h-6`; rãnh NHÌN THẤY vẫn 8px vì nó là `<div>` riêng vẽ phía
 *    sau, chỉ vùng CHẠM rộng ra.
 *
 * Kèm `::-moz-range-thumb`: bản cũ chỉ có `::-webkit-slider-thumb` nên
 * Firefox mất hoàn toàn kiểu núm kéo.
 *
 * Đo lại sau khi sửa: 8/8 input `touch-action: none`, cao 24px, rãnh vẫn 8px.
 *
 * KHÔNG khoá bằng cách mô phỏng kéo: `TouchEvent` tổng hợp bằng JS không kích
 * hoạt hành vi gốc của `input[type=range]` — đã thử, giá trị không đổi, và kết
 * quả đó không kết luận được điều gì. Spec này khoá RÀNG BUỘC ở tầng class.
 */
@Component({
  standalone: true,
  imports: [OlRange],
  template: `
    <ol-range label="Đơn" [value]="50" />
    <ol-range label="Đôi" [dualRange]="true" [minValue]="20" [maxValue]="80" />
  `,
})
class Host {}

describe('OlRange — kéo được bằng ngón tay', () => {
  let f: ComponentFixture<Host>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    f = TestBed.createComponent(Host);
    el = f.nativeElement as HTMLElement;
    f.detectChanges();
  });

  const inputs = () => [...el.querySelectorAll('input[type=range]')] as HTMLInputElement[];

  it('đối chứng dương: đơn 1 input, đôi 2 input', () => {
    expect(inputs().length).toBe(3);
  });

  it('MỌI input có touch-none — không để trình duyệt nuốt cử chỉ kéo', () => {
    for (const i of inputs()) {
      expect([...i.classList]).toContain('touch-none');
    }
  });

  it('vùng chạm cao h-6 (24px), không phải h-2', () => {
    for (const i of inputs()) {
      const cls = [...i.classList];
      expect(cls).toContain('h-6');
      // `h-2` chính là lỗi cũ — 8px, quá nhỏ cho ngón tay
      expect(cls).not.toContain('h-2');
    }
  });

  /**
   * Rãnh nhìn thấy là `<div>` RIÊNG, không phải chính input. Nâng vùng chạm
   * lên 24px không được làm rãnh dày lên theo — nếu không giao diện đổi hẳn.
   */
  it('rãnh nhìn thấy vẫn h-2 — chỉ vùng chạm rộng ra', () => {
    const ranh = [...el.querySelectorAll('.bg-neutral-tertiary-medium')] as HTMLElement[];
    expect(ranh.length).toBeGreaterThan(0); // đối chứng dương
    for (const r of ranh) expect([...r.classList]).toContain('h-2');
  });

  it('núm kéo có kiểu cho CẢ webkit và moz', () => {
    for (const i of inputs()) {
      const cls = i.className;
      expect(cls).toContain('[&::-webkit-slider-thumb]:w-5');
      // thiếu nhánh moz thì Firefox mất hoàn toàn kiểu núm
      expect(cls).toContain('[&::-moz-range-thumb]:w-5');
      expect(cls).toContain('[&::-moz-range-thumb]:rounded-full');
    }
  });

  it('dual range vẫn giữ pointer-events-none ở rãnh, auto ở núm', () => {
    const dual = inputs().slice(1);
    for (const i of dual) {
      const cls = i.className;
      expect(cls).toContain('pointer-events-none');
      expect(cls).toContain('[&::-webkit-slider-thumb]:pointer-events-auto');
    }
  });
});
