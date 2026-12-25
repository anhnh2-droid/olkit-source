import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlAutocomplete, type AutocompleteState } from './autocomplete.component';

/**
 * Spec khoá VIỀN của autocomplete theo trục `state` và trạng thái mở.
 *
 *   default (đóng)  border-default-medium   #E5E7EB (sáng) · gray-700 (tối)
 *   error           border-danger    #EC003F
 *   success         border-success   #007A55
 *   đang mở         border-brand     #2B4182
 *
 * Bốn class phải LOẠI TRỪ nhau. Trước đây `border-default` nằm trong chuỗi
 * `class` tĩnh nên khi mở hoặc khi lỗi vẫn còn viền xám chồng lên, và trình
 * duyệt chọn theo thứ tự luật CSS — ô mất viền brand lúc mở và viền đỏ lúc lỗi.
 */
describe('OlAutocomplete — viền loại trừ theo state và trạng thái mở', () => {
  let fixture: ComponentFixture<OlAutocomplete>;
  let el: HTMLElement;

  const BORDERS = [
    'border-default-medium',
    'border-brand',
    'border-danger',
    'border-success',
  ] as const;

  /** Thẻ box mang viền (div ngoài cùng của ô nhập). */
  const box = () => el.querySelector('div.relative.flex.items-center') as HTMLElement;

  const currentBorders = () => {
    const found = [...box().classList];
    return BORDERS.filter((v) => found.includes(v));
  };

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlAutocomplete] }).compileComponents();
    fixture = TestBed.createComponent(OlAutocomplete);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  const EXPECTED: Record<AutocompleteState, string> = {
    default: 'border-default-medium',
    error: 'border-danger',
    success: 'border-success',
  };

  for (const [state, expected] of Object.entries(EXPECTED) as [AutocompleteState, string][]) {
    it(`state=${state} (đóng) mang đúng MỘT class viền: ${expected}`, () => {
      setInputs({ state: state });
      expect({ state, borders: currentBorders() }).toEqual({ state, borders: [expected] });
    });
  }

  it('đang mở thì viền brand, không còn viền mặc định', () => {
    fixture.componentInstance.isOpen.set(true);
    fixture.detectChanges();

    const found = currentBorders();
    expect(found).toContain('border-brand');
    expect(found).not.toContain('border-default');
  });

  it('không bao giờ có hai class viền cùng lúc ở mọi tổ hợp', () => {
    for (const state of Object.keys(EXPECTED) as AutocompleteState[]) {
      for (const open of [false, true]) {
        setInputs({ state: state });
        fixture.componentInstance.isOpen.set(open);
        fixture.detectChanges();

        expect({ state, open, borderCount: currentBorders().length }).toEqual({
          state,
          open,
          borderCount: 1,
        });
      }
    }
  });
});

/**
 * `groupBy` là input KHAI RA MÀ KHÔNG AI ĐỌC. Nó đi cùng bộ với `labelKey` và
 * `valueKey` — đều là TÊN KHOÁ trên mỗi phần tử, nên bám đúng lối đó: giá trị
 * của khoá ấy là tên nhóm.
 *
 * Figma chưa vẽ node danh sách có nhóm, nên đây là chiều MÃ ĐI TRƯỚC.
 * Nhóm giữ đúng THỨ TỰ XUẤT HIỆN đầu tiên trong `options`, không tự sắp xếp —
 * nơi gọi đã sắp thì sắp lại là phá ý định của họ.
 */
describe('OlAutocomplete — groupBy gom nhóm gợi ý', () => {
  const DATA = [
    { label: 'Toán 10', mon: 'Toán' },
    { label: 'Văn 10', mon: 'Ngữ văn' },
    { label: 'Toán 11', mon: 'Toán' },
    { label: 'Văn 11', mon: 'Ngữ văn' },
  ];

  const build = (inputs: Record<string, unknown>) => {
    const f = TestBed.createComponent(OlAutocomplete);
    for (const [k, v] of Object.entries(inputs)) f.componentRef.setInput(k, v);
    f.detectChanges();
    return f;
  };

  it('không đặt groupBy thì một nhóm rỗng tên, giữ nguyên danh sách phẳng', () => {
    const groups = build({ options: DATA }).componentInstance.groupedOptions();
    expect(groups.length).toBe(1);
    expect(groups[0].name).toBe('');
    expect(groups[0].items.length).toBe(4);
  });

  it('đặt groupBy thì gom theo giá trị khoá đó', () => {
    const groups = build({ options: DATA, groupBy: 'mon' }).componentInstance.groupedOptions();
    expect(groups.map((g) => g.name)).toEqual(['Toán', 'Ngữ văn']);
    expect(groups.map((g) => g.items.length)).toEqual([2, 2]);
  });

  it('nhóm theo THỨ TỰ xuất hiện đầu tiên, không sắp xếp lại', () => {
    const reordered = [DATA[1], DATA[0], DATA[3]];
    const groups = build({ options: reordered, groupBy: 'mon' }).componentInstance.groupedOptions();
    // "Ngữ văn" đứng trước vì xuất hiện trước, dù xếp chữ cái thì "Toán" sau
    expect(groups.map((g) => g.name)).toEqual(['Ngữ văn', 'Toán']);
  });

  it('lọc theo chữ vẫn chạy, nhóm rỗng thì biến mất', () => {
    const f = build({ options: DATA, groupBy: 'mon' });
    f.componentInstance.searchQuery.set('Toán 1');
    f.detectChanges();
    const groups = f.componentInstance.groupedOptions();
    // ĐỐI CHỨNG DƯƠNG: vẫn còn nhóm Toán với 2 mục
    expect(groups.map((g) => g.name)).toEqual(['Toán']);
    expect(groups[0].items.length).toBe(2);
  });
});

/**
 * Cụm điều khiển bên phải có ĐÚNG MỘT ô, đổi vai theo trạng thái.
 *
 * Trước đây nút xoá và `chevron-down` CÙNG hiện — đo /autocomplete ngày
 * 2026-09-16 đếm 3 phần tử chen trong cụm 44px, cộng spinner khi `loading` là
 * bốn. Nay `@if / @else if / @else` nên mỗi lúc chỉ một thứ, và ô rộng cố
 * định `w-7` để khung không nhảy khi icon đổi vai.
 */
describe('OlAutocomplete — cụm điều khiển một ô', () => {
  let fixture: ComponentFixture<OlAutocomplete>;
  let el: HTMLElement;

  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({ imports: [OlAutocomplete] }).compileComponents();
    fixture = TestBed.createComponent(OlAutocomplete);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  const controlSlot = () => el.querySelector('div.ms-auto');

  it('rỗng: chỉ có chevron-down', () => {
    const c = controlSlot();
    expect(c).toBeTruthy();
    expect(c!.children.length).toBe(1);
    expect(c!.querySelector('ol-icon')?.getAttribute('name')).toBe('chevron_down');
    expect(c!.querySelector('button')).toBeNull();
  });

  it('đang tải: chỉ có spinner, KHÔNG có chevron', () => {
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();
    const c = controlSlot()!;
    expect(c.children.length).toBe(1);
    expect(c.querySelector('ol-spinner')).toBeTruthy();
    expect(c.querySelector('ol-icon[name="chevron-down"]')).toBeNull();
  });

  it('có giá trị: chỉ có nút xoá, KHÔNG có chevron', () => {
    fixture.componentRef.setInput('value', { id: 1, label: 'Toán' });
    fixture.detectChanges();
    const c = controlSlot()!;
    expect(c.children.length).toBe(1);
    expect(c.querySelector('button[aria-label="Xoá toàn bộ lựa chọn"]')).toBeTruthy();
    expect(c.querySelector('ol-icon[name="chevron-down"]')).toBeNull();
  });
});

describe('OlAutocomplete — chữ trong ô theo [value]', () => {
  const options = [
    { value: 'a', label: 'Phân hệ A' },
    { value: 'b', label: 'Phân hệ B' },
  ];
  const setup = () => {
    const f = TestBed.createComponent(OlAutocomplete);
    f.componentRef.setInput('options', options);
    return f;
  };
  const text = (f: ComponentFixture<OlAutocomplete>) => f.componentInstance.searchQuery();

  it('truyền [value] thì hiện nhãn; đổi, xóa giá trị thì chữ đổi theo', () => {
    const f = setup();
    f.componentRef.setInput('value', 'a');
    f.detectChanges();
    expect(text(f)).toBe('Phân hệ A');
    f.componentRef.setInput('value', 'b');
    f.detectChanges();
    expect(text(f)).toBe('Phân hệ B');
    f.componentRef.setInput('value', null);
    f.detectChanges();
    expect(text(f)).toBe('');
  });

  it('danh sách về sau giá trị: nhãn hiện khi có danh sách', () => {
    const f = TestBed.createComponent(OlAutocomplete);
    f.componentRef.setInput('value', 'a');
    f.detectChanges();
    f.componentRef.setInput('options', options);
    f.detectChanges();
    expect(text(f)).toBe('Phân hệ A');
  });

  it('đang gõ tìm mà danh sách đổi: không đè chữ đang gõ', () => {
    const f = setup();
    f.componentRef.setInput('value', 'a');
    f.detectChanges();
    f.componentInstance.onSearchChange('ph');
    f.componentRef.setInput('options', [...options]);
    f.detectChanges();
    expect(text(f)).toBe('ph');
  });
});
