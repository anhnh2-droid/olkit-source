import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlTable } from './table.component';

/**
 * Spec khoá `ol-table` (Figma trang ⤷ Tables).
 * Vỏ bảng cuộn ngang được, chữ đi qua token `text-body-subtle`.
 */
describe('OlTable', () => {
  let fixture: ComponentFixture<OlTable>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlTable] }).compileComponents();
    fixture = TestBed.createComponent(OlTable);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('vỏ cho phép cuộn ngang để bảng rộng không vỡ bố cục', () => {
    const wrapper = el.firstElementChild as HTMLElement;
    expect([...wrapper.classList]).toContain('overflow-x-auto');
  });

  it('chữ trong bảng đi qua token', () => {
    const table = el.querySelector('table') as HTMLElement;
    expect([...table.classList]).toContain('text-body-subtle');
  });

  it('không còn tên màu thô', () => {
    const rawColors = [...el.querySelectorAll('*')]
      .flatMap((n) => [...n.classList])
      .filter((c) =>
        /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
          c,
        ),
      );
    expect([...new Set(rawColors)]).toEqual([]);
  });
});

/**
 * `striped` và `hoverable` từng là input KHAI RA MÀ TEMPLATE KHÔNG ĐỌC — class
 * chỉ có chú thích `// Logic to be implemented`, trong khi bảng API trang docs
 * mô tả đủ tác dụng và playground có sẵn hai công tắc. Bật lên không có gì xảy
 * ra, mà build/test/guard đều xanh vì không ai gác chiều "docs hứa, mã không
 * làm". Cùng họ với lỗi `ol-footer.container`.
 *
 * Token lấy từ Figma `ol-table-row` #5223:30499, trục `Trạng thái`:
 *
 * | Trạng thái | hex    | biến Figma                      |
 * |------------|--------|---------------------------------|
 * | Mặc định   | #ffffff| bg-white                        |
 * | Sọc        | #f9fafb| bg-neutral-secondary-medium     |
 * | Di chuột   | #f3f4f6| bg-neutral-tertiary             |
 * | Đã chọn    | #f5f8ff| bg-brand-softer                 |
 *
 * Sọc và di chuột là HAI màu khác nhau — mã mẫu trong trang docs trước đây
 * dùng `hover:bg-brand-soft/60`, tức màu của trạng thái "Đã chọn" pha mờ.
 *
 * Hàng `<tr>` do nơi gọi truyền qua `ng-content`, không phải con của component,
 * nên không đặt class thẳng lên `<tr>` được. Dùng biến thể con của Tailwind v4
 * trên chính thẻ `<table>`.
 */
describe('OlTable — striped và hoverable', () => {
  const buildTable = (props: Partial<{ striped: boolean; hoverable: boolean }>) => {
    const f = TestBed.createComponent(OlTable);
    for (const [k, v] of Object.entries(props)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return (f.nativeElement as HTMLElement).querySelector('table') as HTMLElement;
  };

  it('striped=false thì không có luật kẻ sọc nào', () => {
    const cls = [...buildTable({ striped: false }).classList];
    expect(cls.filter((c) => c.includes('nth-child(even)'))).toEqual([]);
    // ĐỐI CHỨNG DƯƠNG: bảng vẫn render và vẫn mang class nền tảng
    expect(cls).toContain('w-full');
  });

  it('striped=true tô hàng chẵn bằng token của Figma', () => {
    const cls = [...buildTable({ striped: true }).classList];
    expect(cls).toContain('[&_tbody_tr:nth-child(even)]:bg-neutral-secondary-medium');
  });

  it('hoverable=false thì không có luật hover nào', () => {
    const cls = [...buildTable({ hoverable: false }).classList];
    expect(cls.filter((c) => c.includes('hover:'))).toEqual([]);
    expect(cls).toContain('w-full');
  });

  it('hoverable=true tô hàng đang rê chuột bằng token riêng, KHÁC màu sọc', () => {
    const cls = [...buildTable({ hoverable: true }).classList];
    expect(cls).toContain('[&_tbody_tr]:hover:bg-neutral-tertiary');
    // hai trạng thái không được dùng chung một token
    expect(cls).not.toContain('[&_tbody_tr]:hover:bg-neutral-secondary-medium');
  });

  it('bật cả hai thì có đủ hai luật', () => {
    const cls = [...buildTable({ striped: true, hoverable: true }).classList];
    expect(cls).toContain('[&_tbody_tr:nth-child(even)]:bg-neutral-secondary-medium');
    expect(cls).toContain('[&_tbody_tr]:hover:bg-neutral-tertiary');
  });
});

/**
 * Trục `Type` của Figma `ol-table` #1149:87477 có BA giá trị, code mới làm một:
 * `Striped rows` (đã có qua `striped`), `Striped columns`, `With table caption`.
 *
 * Đo variant `Striped rows`: ô dữ liệu cao 56px, ô tiêu đề 44px, đệm ngang
 * 20px, nền sọc `#f9fafb`, viền ngoài 1px `#e5e7eb`, bo 12px — CẢ BA variant
 * đều có viền, tức viền là cố định chứ không phải tuỳ chọn. Vì vậy `bordered`
 * và `compact` mà bảng API trang docs từng công bố KHÔNG có nguồn thiết kế và
 * chưa bao giờ tồn tại trong mã; đã bỏ khỏi bảng API thay vì tự bịa số đo.
 */
describe('OlTable — trục Type của Figma', () => {
  const buildTable = (props: Record<string, unknown>) => {
    const f = TestBed.createComponent(OlTable);
    for (const [k, v] of Object.entries(props)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f.nativeElement as HTMLElement;
  };

  it('stripedColumns tô cột chẵn, KHÁC luật tô hàng', () => {
    const table = buildTable({ stripedColumns: true }).querySelector('table')!;
    const cls = [...table.classList];
    expect(cls).toContain('[&_tbody_td:nth-child(even)]:bg-neutral-secondary-medium');
    // không được kéo theo luật sọc hàng
    expect(cls).not.toContain('[&_tbody_tr:nth-child(even)]:bg-neutral-secondary-medium');
  });

  it('caption sinh thẻ <caption> thật, rỗng thì không sinh', () => {
    const withCaption = buildTable({ caption: 'Bảng điểm học kỳ I' });
    const captionEl = withCaption.querySelector('caption');
    expect(captionEl).not.toBeNull();
    expect(captionEl!.textContent).toContain('Bảng điểm học kỳ I');
    // ĐỐI CHỨNG ÂM: không truyền thì không có thẻ rỗng lơ lửng
    expect(buildTable({}).querySelector('caption')).toBeNull();
  });

  it('caption đứng ĐẦU trong <table> — HTML đòi vậy', () => {
    const table = buildTable({ caption: 'X' }).querySelector('table')!;
    expect(table.firstElementChild?.tagName).toBe('CAPTION');
  });
});
