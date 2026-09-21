import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { OlListGroup } from './list-group/list-group.component';
import { OlSeparator } from './separator/separator.component';
import { OlStepper } from './stepper/stepper.component';
import { OlTree } from './tree/tree.component';

/**
 * Bốn khối BỐ CỤC này có `w-full` ngay ở phần tử gốc của template, nhưng host
 * không khai `class` — mà thẻ tuỳ biến mặc định là `display: inline`, bề rộng
 * chạy theo NỘI DUNG. Hậu quả: `w-full` của khối gốc tính theo chính host chứ
 * không theo cha.
 *
 * Đo ở khung 360px trước khi sửa:
 *
 *   ol-separator   272px / cha 304px  — hụt 32
 *   ol-stepper     256px / cha 306px  — hụt 50
 *   ol-tree        272px / cha 306px  — hụt 34
 *   ol-list-group  con ol-list-group-item hụt 2
 *
 * Cùng quy ước với họ form (xem `forms/host-w-full.spec.ts`), 18 component
 * đang dùng `block w-full`.
 */
const LAYOUT_BLOCKS = [
  ['ol-separator', OlSeparator],
  ['ol-stepper', OlStepper],
  ['ol-tree', OlTree],
  ['ol-list-group', OlListGroup],
] as const;

describe('Khối bố cục — host block w-full', () => {
  for (const [tagName, componentType] of LAYOUT_BLOCKS) {
    it(`${tagName} khai host block w-full`, () => {
      const f = TestBed.createComponent(componentType as never);
      f.detectChanges();
      const cls = (f.nativeElement as HTMLElement).className.split(/\s+/);
      expect(cls).toContain('block');
      expect(cls).toContain('w-full');
    });
  }

  it('ĐỐI CHỨNG DƯƠNG: đọc được class host, không phải chuỗi rỗng', () => {
    // Thiếu mục này thì một lỗi khiến className luôn rỗng cũng làm mọi
    // `toContain` ở trên đỏ — nhưng nếu ai đổi sang `not.toContain` thì lại
    // xanh oan. Chốt rằng phép đọc thật sự trả về nội dung.
    const f = TestBed.createComponent(OlTree as never);
    f.detectChanges();
    expect((f.nativeElement as HTMLElement).className.trim().length).toBeGreaterThan(0);
  });
});
