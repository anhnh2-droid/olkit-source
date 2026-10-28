import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlButtonGroup } from './button-group.component';
import { OlButton } from '../button/button.component';

/**
 * Nhóm nút DỌC có bề rộng các nút KHÔNG bằng nhau, viền hai bên so le.
 *
 * Trục ngang của `flex-col` là trục PHỤ, mà `align-items` mặc định `normal`
 * để mỗi con co theo nội dung. Host `inline-flex` thì co theo nút RỘNG NHẤT,
 * nên nút chữ ngắn hơn hụt vào.
 *
 * Đo 2026-09-17 trên `/button-group`: nhóm ["Ngày", "Tuần"] ra **61.1 và
 * 58.9px — lệch 2.2px**, trong khi hai thẻ bọc `ol-button` đều 61.1 (chính
 * `<button>` bên trong mới không giãn hết). Nhóm cùng trang KHÔNG lệch chỉ vì
 * docs tự truyền `w-48` — tức người dùng phải tự chống lỗi.
 *
 * Cần CẢ HAI mảnh, mỗi mảnh một tầng:
 *   · `items-stretch`              → thẻ bọc kéo hết bề rộng nhóm
 *   · `[&>ol-button>button]:w-full` → `<button>` kéo hết thẻ bọc
 * Thiếu mảnh thứ hai, đo lại vẫn lệch đúng 2.2px — đã thử.
 *
 * BẪY: `w-full` KHÔNG được kèm `!`. Nút CHỈ ICON mang `w-9` (36px) và phải
 * giữ hình vuông; bản thử đầu dùng `!` nên đè luôn `w-9` — nhóm icon dọc
 * thành **40×36, mất tính vuông**, trong khi trước đó đúng 36×36. Một bản sửa
 * gây hồi quy ở nhánh khác. Bỏ `!` thì `w-9` vẫn thắng.
 *
 * Đo lại sau khi sửa: 4/4 nhóm dọc lệch 0 · nhóm icon dọc 36×36 vuông ·
 * 17/17 nhóm icon ngang vẫn vuông · 18 nhóm ngang vẫn có nút rộng khác nhau
 * (đúng — nút ngang phải co theo chữ).
 */
@Component({
  standalone: true,
  imports: [OlButtonGroup, OlButton],
  template: `
    <ol-button-group orientation="vertical">
      <ol-button>Ngày</ol-button>
      <ol-button>Tuần</ol-button>
    </ol-button-group>
    <ol-button-group orientation="horizontal">
      <ol-button>Ngày</ol-button>
      <ol-button>Tuần</ol-button>
    </ol-button-group>
  `,
})
class Host {}

describe('OlButtonGroup dọc — mọi nút rộng bằng nhau', () => {
  let f: ComponentFixture<Host>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    f = TestBed.createComponent(Host);
    el = f.nativeElement as HTMLElement;
    f.detectChanges();
  });

  const groups = () => [...el.querySelectorAll('ol-button-group')] as HTMLElement[];
  const verticalGroup = () => groups()[0];
  const horizontalGroup = () => groups()[1];

  it('đối chứng dương: dựng đủ 2 nhóm, mỗi nhóm 2 nút', () => {
    expect(groups().length).toBe(2);
    for (const g of groups()) expect(g.querySelectorAll('button').length).toBe(2);
  });

  /**
   * Khoá CLASS chứ không khoá px: jsdom không dựng bố cục nên
   * `getBoundingClientRect` trả 0. Phép đo px thật đã làm trên Chrome, ghi ở
   * đầu file.
   */
  it('nhóm dọc có items-stretch — thẻ bọc kéo hết bề rộng', () => {
    expect([...verticalGroup().classList]).toContain('items-stretch');
  });

  it('nhóm dọc ép `<button>` bên trong w-full — thiếu là vẫn lệch', () => {
    expect([...verticalGroup().classList]).toContain('[&>ol-button>button]:w-full');
  });

  /**
   * Nếu ai thêm `!` vào luật này, nút chỉ-icon mất hình vuông mà mọi test
   * đếm phần tử vẫn xanh — chỉ đo px trên trình duyệt mới thấy.
   */
  it('BẪY: luật w-full KHÔNG mang `!` — nút chỉ icon phải giữ w-9', () => {
    const cls = [...verticalGroup().classList];
    expect(cls).not.toContain('[&>ol-button>button]:w-full!');
    expect(cls.some((c) => c.startsWith('[&>ol-button>button]:w-full') && c.endsWith('!'))).toBe(
      false,
    );
  });

  it('nhóm NGANG không nhận hai luật đó — nút ngang phải co theo chữ', () => {
    const cls = [...horizontalGroup().classList];
    expect(cls).not.toContain('items-stretch');
    expect(cls).not.toContain('[&>ol-button>button]:w-full');
  });

  it('nhóm dọc vẫn giữ flex-col và khoảng chồng viền', () => {
    const cls = [...verticalGroup().classList];
    expect(cls).toContain('flex-col');
    expect(cls).toContain('-space-y-px');
  });
});
