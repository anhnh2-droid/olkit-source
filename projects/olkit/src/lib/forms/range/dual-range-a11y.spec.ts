import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { OlRange } from './range.component';

/**
 * Hai tay trượt của `dualRange` phải có TÊN riêng (BUG-025).
 *
 * Nhánh `dualRange` trước đây không có `[id]`, không `aria-label`, không
 * `aria-describedby`; `<label for>` ở trên trỏ vào `inputId()` mà không input
 * nào ở nhánh đó mang id đó. Đo `/range-slider`: **4/8 tay trượt không có
 * tên** trong cây trợ năng. Người dùng bàn phím nghe "slider" trống trơn,
 * không biết đang kéo đầu nào của khoảng.
 *
 * Lỗi này KHÔNG thấy được bằng mắt — nhãn "Khoảng giá" vẫn hiện đẹp phía
 * trên, chỉ là nó không nối tới input nào.
 */
describe('ol-range dual — tên cho hai tay trượt', () => {
  afterEach(() => TestBed.resetTestingModule());

  const render = async (comp: unknown) => {
    await TestBed.configureTestingModule({ imports: [comp as never] }).compileComponents();
    const f = TestBed.createComponent(comp as never);
    f.detectChanges();
    return f.nativeElement as HTMLElement;
  };

  const thumbs = (el: HTMLElement) =>
    [...el.querySelectorAll('input[type="range"]')] as HTMLInputElement[];

  it('có label: hai tay trượt lấy tên ghép nhãn + vai trò', async () => {
    @Component({
      standalone: true,
      imports: [OlRange],
      template: `<ol-range [dualRange]="true" label="Khoảng giá" />`,
    })
    class Host {}

    const el = await render(Host);
    const [min, max] = thumbs(el);
    expect(thumbs(el).length).toBe(2);
    expect(min.getAttribute('aria-label')).toBe('Khoảng giá — giá trị nhỏ nhất');
    expect(max.getAttribute('aria-label')).toBe('Khoảng giá — giá trị lớn nhất');

    // Hai id phải KHÁC nhau. Trùng id là DOM hỏng và `label[for]` nối bừa.
    expect(min.id).toBeTruthy();
    expect(max.id).toBeTruthy();
    expect(min.id).not.toBe(max.id);
  });

  it('không label nhưng có ariaLabel: vẫn ghép được', async () => {
    @Component({
      standalone: true,
      imports: [OlRange],
      template: `<ol-range [dualRange]="true" ariaLabel="Mức điểm" />`,
    })
    class Host {}

    const [min, max] = thumbs(await render(Host));
    expect(min.getAttribute('aria-label')).toBe('Mức điểm — giá trị nhỏ nhất');
    expect(max.getAttribute('aria-label')).toBe('Mức điểm — giá trị lớn nhất');
  });

  /**
   * KHÔNG có gì cả thì vẫn phải có tên — khác với các component khác, ở đây
   * để trống là quay về đúng lỗi gốc. `<label for>` chỉ nối được MỘT trong
   * hai tay trượt, nên tay còn lại buộc phải tự có tên.
   */
  it('không truyền gì: vẫn có tên trần, KHÔNG để trống', async () => {
    @Component({
      standalone: true,
      imports: [OlRange],
      template: `<ol-range [dualRange]="true" />`,
    })
    class Host {}

    const [min, max] = thumbs(await render(Host));
    expect(min.getAttribute('aria-label')).toBe('Giá trị nhỏ nhất');
    expect(max.getAttribute('aria-label')).toBe('Giá trị lớn nhất');
  });

  it('nhãn hiển thị trỏ vào tay trượt MIN khi ở chế độ dual', async () => {
    @Component({
      standalone: true,
      imports: [OlRange],
      template: `<ol-range [dualRange]="true" label="Khoảng giá" />`,
    })
    class Host {}

    const el = await render(Host);
    const forId = el.querySelector('label')!.getAttribute('for');
    expect(forId).toBeTruthy();
    // Trỏ vào phần tử CÓ THẬT — trỏ vào id không tồn tại thì cây trợ năng
    // vẫn "không tên" y như trước khi sửa.
    expect(el.querySelector(`[id="${forId}"]`)).toBeTruthy();
    expect(thumbs(el)[0].id).toBe(forId);
  });

  /**
   * ĐỐI CHỨNG: chế độ ĐƠN không được đổi. Ở đó `<label for>` đã nối đúng vào
   * ô nhập duy nhất, thêm `aria-label` là tạo hai nguồn tên chọi nhau.
   */
  it('chế độ đơn: KHÔNG sinh aria-label, giữ label[for] như cũ', async () => {
    @Component({
      standalone: true,
      imports: [OlRange],
      template: `<ol-range label="Âm lượng" />`,
    })
    class Host {}

    const el = await render(Host);
    const ts = thumbs(el);
    expect(ts.length).toBe(1);
    expect(ts[0].hasAttribute('aria-label')).toBe(false);
    expect(el.querySelector('label')!.getAttribute('for')).toBe(ts[0].id);
  });

  it('helperText: cả hai tay trượt cùng trỏ vào phần mô tả', async () => {
    @Component({
      standalone: true,
      imports: [OlRange],
      template: `<ol-range
        [dualRange]="true"
        label="Khoảng giá"
        helperText="Đơn vị: nghìn đồng"
      />`,
    })
    class Host {}

    const el = await render(Host);
    const [min, max] = thumbs(el);
    const id = min.getAttribute('aria-describedby');
    expect(id).toBeTruthy();
    expect(max.getAttribute('aria-describedby')).toBe(id);
    expect(el.querySelector(`[id="${id}"]`)!.textContent).toContain('nghìn đồng');
  });
});
