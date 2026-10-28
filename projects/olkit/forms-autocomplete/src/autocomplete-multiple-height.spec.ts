import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlAutocomplete } from './autocomplete.component';

/**
 * Chế độ `multiple` làm ô nhập CAO HƠN ô đơn chọn, nên hai ô cạnh nhau trong
 * cùng một hàng lưới lệch thấy rõ.
 *
 * Nguyên nhân: multiple dùng `p-1.5` — đệm MỌI PHÍA 6px — thay cho `px-3.5`
 * vốn chỉ đệm ngang. Đệm dọc 6+6 cộng vào nội dung 34px thành 46px, vượt
 * `min-h-10` (40px).
 *
 * Đo trên Chrome (cổng 4291, `/autocomplete`), 2026-09-17:
 *
 *            trước      sau
 *   đơn chọn  40px      40px
 *   đa chọn   46px      40px    ← lệch 6px
 *
 * Hai lỗi kích thước đi kèm, cùng gốc "để phần tử tự co theo nội dung":
 *   · nút xoá chung đo ra **22×32** — không vuông, vùng bấm lệch khỏi tâm ô
 *     `w-7`. Nay `size-6` (24×24).
 *   · nút xoá trong từng thẻ không đặt cỡ. Nay `size-4` (16×16).
 *   · thẻ tự co theo chữ nên mỗi thẻ cao một kiểu. Nay `h-6` cố định.
 *
 * Đo sau khi sửa với **8 thẻ**: ô vẫn cao 40px, rộng đúng bằng khung cha,
 * không tràn ngang.
 */
@Component({
  standalone: true,
  imports: [OlAutocomplete],
  template: `
    <ol-autocomplete
      [options]="opts"
      [multiple]="false"
      [value]="singleValue()"
      placeholder="Đơn chọn"
    />
    <ol-autocomplete
      [options]="opts"
      [multiple]="true"
      [value]="multiValue()"
      placeholder="Đa chọn"
    />
  `,
})
class Host {
  opts = [
    { label: 'Toán học 12', value: 'toan' },
    { label: 'Vật lý 12', value: 'ly' },
    { label: 'Hoá học 12', value: 'hoa' },
  ];
  singleValue = signal<string | null>(null);
  multiValue = signal<string[]>(['toan', 'ly']);
}

describe('OlAutocomplete multiple — không được cao hơn đơn chọn', () => {
  let f: ComponentFixture<Host>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    f = TestBed.createComponent(Host);
    el = f.nativeElement as HTMLElement;
    f.detectChanges();
  });

  const ac = () => [...el.querySelectorAll('ol-autocomplete')];
  const box = (i: number) => ac()[i].querySelector('input')!.closest('div') as HTMLElement;

  it('đối chứng dương: dựng đủ 2 ô và ô đa chọn có thẻ', () => {
    expect(ac().length).toBe(2);
    expect(ac()[1].querySelectorAll('[class*="bg-brand-softer"]').length).toBe(2);
  });

  /**
   * Khoá CLASS chứ không khoá px: jsdom không dựng bố cục nên
   * `getBoundingClientRect` trả 0 cho mọi thứ. Phép đo px thật đã làm trên
   * Chrome và ghi ở đầu file.
   */
  it('multiple dùng đệm DỌC nhỏ, không phải p-1.5 mọi phía', () => {
    const cls = box(1).className;
    expect(cls).toContain('py-1');
    // Trái = lề cỡ base (12px) như ô đơn — icon kính lúp là phần tử đầu.
    // Phải chừa 36px (12 + icon 16 + 8) cho cụm nút ✕/⌄ — nằm NGOÀI luồng
    // (absolute), để trong luồng thì nó cùng ô gõ rớt thành một dòng trống.
    expect(cls.split(/\s+/)).toContain('ps-3');
    expect(cls.split(/\s+/)).toContain('pe-9');
    // `p-1.5` đệm mọi phía — chính là lỗi cũ
    expect(cls.split(/\s+/)).not.toContain('p-1.5');
  });

  it('cả hai ô cùng min-h-10 — cùng chiều cao nền', () => {
    for (const i of [0, 1]) expect(box(i).className).toContain('min-h-10');
  });

  it('thẻ có chiều cao CỐ ĐỊNH, không co theo chữ', () => {
    const chip = ac()[1].querySelector('[class*="bg-brand-softer"]') as HTMLElement;
    expect([...chip.classList]).toContain('h-6');
    // đệm dọc py-0.5 cũ làm thẻ cao theo nội dung
    expect([...chip.classList]).not.toContain('py-0.5');
  });

  it('nút xoá trong thẻ vuông (size-4)', () => {
    const clearBtn = ac()[1].querySelector(
      '[class*="bg-brand-softer"] button',
    ) as HTMLButtonElement | null;
    expect(clearBtn).toBeTruthy();
    expect([...clearBtn!.classList]).toContain('size-4');
    expect([...clearBtn!.classList]).toContain('inline-flex');
  });

  /**
   * Bản cũ ẩn icon kính lúp khi `multiple` đã có giá trị:
   * `@if (!multiple() || !value() || value()?.length === 0)`. Chọn một thẻ là
   * icon biến mất, xoá hết thẻ thì nó quay lại.
   *
   * Đo 2026-09-17 trên `/autocomplete`: ô đơn chọn 1 icon `magnifer`, ô đa
   * chọn **0 icon** khi có 2 thẻ.
   *
   * Figma không có cơ sở cho việc ẩn: `ol-autocomplete-examples` (#1149:53126)
   * có **6/6 Type đều mang `search` trong `ol-input`**, không Type nào bỏ.
   */
  it('icon kính lúp hiện ở CẢ hai chế độ, kể cả khi đã chọn thẻ', () => {
    for (const i of [0, 1]) {
      const children = [...box(i).children];
      const iIn = children.findIndex((c) => c.tagName === 'INPUT');
      const leadingIcons = children
        .slice(0, iIn < 0 ? children.length : iIn)
        .filter((c) => c.tagName === 'OL-ICON');
      expect(leadingIcons.length).toBe(1);
      expect(leadingIcons[0].getAttribute('name')).toBe('magnifer');
    }
    // đối chứng dương: ô thứ hai THẬT SỰ đang có thẻ
    expect(ac()[1].querySelectorAll('[class*="bg-brand-softer"]').length).toBe(2);
  });

  it('icon kính lúp có shrink-0 — nhiều thẻ không ép bẹp nó', () => {
    const icon = box(1).querySelector(':scope > ol-icon') as HTMLElement;
    expect([...icon.classList]).toContain('shrink-0');
  });

  it('flex-wrap đi kèm content-center — nhiều dòng thẻ vẫn căn giữa', () => {
    const cls = box(1).className;
    expect(cls).toContain('flex-wrap');
    expect(cls).toContain('content-center');
  });
});
