import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DocVariantMatrixComponent } from './doc-variant-matrix.component';

/**
 * Ma trận variant: bảng hai chiều cho thấy HẾT tổ hợp, thay cho vài ví dụ rời.
 *
 * reui KHÔNG có thứ này — trang component của nó chỉ liệt kê ví dụ kèm số đếm.
 * Nên component này tự thiết kế, lấy nhu cầu từ ba chỗ đang viết tay trong
 * docs: `icon-shape-doc` (6 size × 7 màu), `tabs-doc` (4 type × 4 state),
 * `buttons-doc`.
 */
describe('DocVariantMatrixComponent', () => {
  let fixture: ComponentFixture<DocVariantMatrixComponent>;
  let el: HTMLElement;

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DocVariantMatrixComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(DocVariantMatrixComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('không có trục thì không dựng bảng rỗng', () => {
    expect(el.querySelector('table')).toBeNull();
  });

  it('dựng đủ hàng và cột theo hai trục', () => {
    setInputs({
      rowLabel: 'Size',
      rows: ['xs', 'sm', 'base'],
      columns: ['Brand', 'Gray'],
    });
    // cột đầu là nhãn trục hàng
    const headers = [...el.querySelectorAll('thead th')].map((t) => t.textContent?.trim());
    expect(headers).toEqual(['Size', 'Brand', 'Gray']);
    expect(el.querySelectorAll('tbody tr').length).toBe(3);
    // mỗi hàng: 1 ô nhãn (th, đúng ngữ nghĩa cho bộ đọc màn hình) + 2 ô nội dung
    expect(el.querySelectorAll('tbody tr:first-child th').length).toBe(1);
    expect(el.querySelectorAll('tbody tr:first-child td').length).toBe(2);
  });

  it('ô nhãn hàng hiện đúng giá trị trục', () => {
    setInputs({ rows: ['xs', 'sm'], columns: ['A'] });
    const rowLabels = [...el.querySelectorAll('tbody th')].map((t) => t.textContent?.trim());
    expect(rowLabels).toEqual(['xs', 'sm']);
  });

  /** Chú thích phụ dưới nhãn hàng — icon-shape cần ghi "16px (icon 10)". */
  it('hint hiện dưới nhãn hàng, không có thì không dựng thẻ rỗng', () => {
    setInputs({ rows: ['xs'], columns: ['A'] });
    expect(el.querySelector('tbody th small')).toBeNull();

    setInputs({ rowHints: { xs: '16px (icon 10)' } });
    expect(el.querySelector('tbody th small')?.textContent?.trim()).toBe('16px (icon 10)');
  });

  it('tiêu đề và mô tả chỉ dựng khi được truyền', () => {
    setInputs({ rows: ['a'], columns: ['b'] });
    // `h3`, KHÔNG phải `h4`: ma trận nằm dưới `h2` của mục, h4 thì nhảy bậc.
    expect(el.querySelector('h3')).toBeNull();

    setInputs({ title: 'Hình tròn', description: '42 biến thể' });
    expect(el.querySelector('h3')?.textContent?.trim()).toBe('Hình tròn');
    expect(el.textContent).toContain('42 biến thể');
  });

  /**
   * Bảng rộng phải cuộn ngang được. Ma trận 7 cột của icon-shape tràn khỏi
   * khung ở khổ hẹp; không có khung cuộn thì cột cuối bị cắt mất.
   */
  it('bọc bảng trong khung cuộn ngang', () => {
    setInputs({ rows: ['a'], columns: ['b'] });
    const wrapper = el.querySelector('table')?.parentElement;
    expect([...(wrapper?.classList ?? [])]).toContain('overflow-x-auto');
  });

  /** Quy ước repo: dùng token semantic, không dùng bậc số màu. */
  it('không dùng màu thô', () => {
    setInputs({ title: 'x', rows: ['a', 'b'], columns: ['c', 'd'], rowHints: { a: 'ghi chú' } });
    const raw = [...el.querySelectorAll('*')]
      .flatMap((n) => [...n.classList])
      .filter((c) =>
        /^(?:(?:dark|hover|focus):)*(?:bg|text|border|divide)-(?:gray|slate|zinc|red|green|blue|amber|yellow|purple|indigo|emerald)-\d{2,3}$/.test(
          c,
        ),
      );
    expect([...new Set(raw)]).toEqual([]);
  });

  it('nội dung mỗi ô do nơi gọi quyết định qua template truyền vào', async () => {
    @Component({
      standalone: true,
      imports: [DocVariantMatrixComponent],
      template: `
        <app-doc-variant-matrix [rows]="['xs', 'sm']" [columns]="['Brand', 'Gray']">
          <ng-template #cell let-row let-col="col">
            <span class="o">{{ row }}/{{ col }}</span>
          </ng-template>
        </app-doc-variant-matrix>
      `,
    })
    class Host {}

    const host = TestBed.createComponent(Host);
    host.detectChanges();
    const hostEl = host.nativeElement as HTMLElement;
    const cells = [...hostEl.querySelectorAll('.o')].map((s) => s.textContent?.trim());
    expect(cells).toEqual(['xs/Brand', 'xs/Gray', 'sm/Brand', 'sm/Gray']);
  });
});
