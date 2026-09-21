import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DocBlockIndexComponent, type DocBlockEntry } from './doc-block-index.component';

/**
 * Mục lục cho trang Blocks: lưới thẻ + lọc theo nhóm + đếm số lượng.
 *
 * Học từ reui `/blocks`: 6 nhóm lớn, 56 danh mục, mỗi mục hiện số đếm. Khác ở
 * chỗ reui dùng 224 ảnh thumbnail tĩnh; ở đây KHÔNG dùng ảnh — thẻ chỉ dẫn tới
 * khối demo thật trên cùng trang, nên không bao giờ lệch với thứ đang chạy.
 */
describe('DocBlockIndexComponent', () => {
  let fixture: ComponentFixture<DocBlockIndexComponent>;
  let el: HTMLElement;

  const sampleEntries: DocBlockEntry[] = [
    { id: 'empty-1', group: 'Trạng thái', label: 'Trạng thái rỗng', icon: 'folder' },
    { id: 'empty-2', group: 'Trạng thái', label: 'Rỗng trong thẻ', icon: 'folder' },
    { id: 'hero-1', group: 'Tiếp thị', label: 'Mở đầu trang', icon: 'star' },
  ];

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  const cards = () => [...el.querySelectorAll('a[href^="#"]')];
  const filterButtons = () => [...el.querySelectorAll('button')];

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DocBlockIndexComponent] }).compileComponents();
    fixture = TestBed.createComponent(DocBlockIndexComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('không có mục thì không dựng lưới rỗng', () => {
    expect(el.querySelector('a')).toBeNull();
  });

  it('dựng đủ thẻ, mỗi thẻ trỏ tới đúng neo của khối', () => {
    setInputs({ entries: sampleEntries });
    expect(cards().length).toBe(3);
    expect(cards().map((a) => a.getAttribute('href'))).toEqual(['#empty-1', '#empty-2', '#hero-1']);
  });

  /** Học từ reui: mỗi nhóm hiện số đếm ngay cạnh tên. */
  it('nút lọc gồm Tất cả và từng nhóm, kèm số đếm đúng', () => {
    setInputs({ entries: sampleEntries });
    const labels = filterButtons().map((b) => b.textContent?.replace(/\s+/g, ' ').trim());
    expect(labels).toEqual(['Tất cả 3', 'Trạng thái 2', 'Tiếp thị 1']);
  });

  it('bấm lọc thì chỉ còn thẻ của nhóm đó', () => {
    setInputs({ entries: sampleEntries });
    filterButtons()[1].click();
    fixture.detectChanges();

    expect(cards().length).toBe(2);
    expect(cards().map((a) => a.getAttribute('href'))).toEqual(['#empty-1', '#empty-2']);
  });

  it('bấm Tất cả thì hiện lại hết', () => {
    setInputs({ entries: sampleEntries });
    filterButtons()[2].click();
    fixture.detectChanges();
    expect(cards().length).toBe(1);

    filterButtons()[0].click();
    fixture.detectChanges();
    expect(cards().length).toBe(3);
  });

  it('nút đang chọn đánh dấu bằng aria-pressed', () => {
    setInputs({ entries: sampleEntries });
    expect(filterButtons()[0].getAttribute('aria-pressed')).toBe('true');

    filterButtons()[1].click();
    fixture.detectChanges();
    expect(filterButtons()[0].getAttribute('aria-pressed')).toBe('false');
    expect(filterButtons()[1].getAttribute('aria-pressed')).toBe('true');
  });

  it('thẻ hiện tên và icon của mục', () => {
    setInputs({ entries: sampleEntries });
    expect(cards()[0].textContent).toContain('Trạng thái rỗng');
    expect(cards()[0].querySelector('ol-icon')).not.toBeNull();
  });

  it('mục không khai icon thì không dựng thẻ icon rỗng', () => {
    setInputs({ entries: [{ id: 'a', group: 'N', label: 'Không icon' }] });
    expect(cards()[0].querySelector('ol-icon')).toBeNull();
  });

  it('không dùng màu thô', () => {
    setInputs({ entries: sampleEntries });
    const raw = [...el.querySelectorAll('*')]
      .flatMap((n) => [...n.classList])
      .filter((c) =>
        /^(?:(?:dark|hover|focus):)*(?:bg|text|border|divide)-(?:gray|slate|zinc|red|green|blue|amber|yellow|purple|indigo|emerald)-\d{2,3}$/.test(
          c,
        ),
      );
    expect([...new Set(raw)]).toEqual([]);
  });
});
