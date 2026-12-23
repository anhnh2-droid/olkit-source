import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlPagination, PaginationType } from './pagination.component';

/**
 * `withDropdown` — ô chọn số dòng mỗi trang là CỜ RIÊNG, gắn vào mọi type.
 * Trước đây nó chỉ có ở type `with-dropdown` (bố cục text-buttons cố định).
 */
describe('OlPagination — withDropdown', () => {
  let f: ComponentFixture<OlPagination>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlPagination] }).compileComponents();
    f = TestBed.createComponent(OlPagination);
    el = f.nativeElement as HTMLElement;
  });

  const render = async (inputs: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(inputs)) f.componentRef.setInput(k, v);
    f.detectChanges();
    await f.whenStable();
    f.detectChanges();
  };
  const sizeSelect = () =>
    el.querySelector<HTMLSelectElement>('select[aria-label="Số dòng mỗi trang"]');

  it('đối chứng: mặc định không có ô chọn cỡ trang', async () => {
    await render({});
    expect(sizeSelect()).toBeNull();
  });

  const TYPES: PaginationType[] = [
    'default',
    'arrows',
    'dropdown-buttons',
    'text-buttons',
    'two-buttons',
    'buttons-helper',
    'with-input',
    'simple-input',
  ];

  for (const type of TYPES) {
    it(`type="${type}" + withDropdown: vẫn giữ bố cục của type, thêm ô chọn cỡ trang`, async () => {
      await render({ type, withDropdown: true, total: 200, pageSize: 20 });
      expect(f.componentInstance.layoutType()).toBe(type);
      expect(sizeSelect()).not.toBeNull();
      expect(sizeSelect()!.value).toBe('20');
    });
  }

  it('đổi cỡ trang ở type bất kỳ: cập nhật pageSize, về trang 1, phát (pageChange)', async () => {
    const emitted: number[] = [];
    f.componentInstance.pageChange.subscribe((p) => emitted.push(p));
    await render({ type: 'arrows', withDropdown: true, total: 200, pageIndex: 4 });
    const s = sizeSelect()!;
    s.value = '50';
    s.dispatchEvent(new Event('change'));
    f.detectChanges();
    expect(f.componentInstance.pageSize()).toBe(50);
    expect(f.componentInstance.effectivePageIndex()).toBe(1);
    expect(emitted).toEqual([1]);
  });

  it('type="with-dropdown" (bí danh) = text-buttons + ô chọn — hiển thị như cũ', async () => {
    await render({ type: 'with-dropdown' });
    expect(f.componentInstance.layoutType()).toBe('text-buttons');
    expect(el.textContent).toContain('Trang trước');
    expect(sizeSelect()).not.toBeNull();
  });

  it('showSizeChanger (bí danh cũ) cũng thêm ô chọn vào type đang đặt', async () => {
    await render({ type: 'two-buttons', showSizeChanger: true });
    expect(f.componentInstance.layoutType()).toBe('two-buttons');
    expect(sizeSelect()).not.toBeNull();
  });

  it('chỉ MỘT ô chọn cỡ trang, kể cả khi bật cả ba đường (type + cờ + bí danh)', async () => {
    await render({ type: 'with-dropdown', withDropdown: true, showSizeChanger: true });
    expect(el.querySelectorAll('select[aria-label="Số dòng mỗi trang"]')).toHaveLength(1);
  });

  describe('appearance="ghost" (chân bảng quản trị)', () => {
    const combobox = () => el.querySelector<HTMLElement>('ol-select [role="combobox"]');

    it('ô chọn cỡ trang là `ol-select` như mọi ô chọn khác, không phải `<select>` gốc', async () => {
      await render({ appearance: 'ghost', withDropdown: true, total: 500, pageSize: 50 });
      expect(sizeSelect()).toBeNull();
      expect(combobox()!.getAttribute('aria-label')).toBe('Số dòng mỗi trang');
      expect(combobox()!.textContent).toContain('50 mỗi trang');
    });

    it('nút trang và ô chọn cùng cao 36px', async () => {
      await render({ appearance: 'ghost', withDropdown: true, total: 500, pageSize: 50 });
      expect(combobox()!.classList).toContain('min-h-9');
      const buttons = [...el.querySelectorAll('nav button')];
      expect(buttons.length).toBeGreaterThan(3);
      for (const b of buttons) {
        expect(b.classList).toContain('h-9');
        expect(b.classList).toContain('min-w-9');
      }
    });

    it('chọn cỡ trang khác: cập nhật pageSize, về trang 1', async () => {
      const emitted: number[] = [];
      f.componentInstance.pageChange.subscribe((p) => emitted.push(p));
      await render({ appearance: 'ghost', withDropdown: true, total: 500, pageIndex: 4 });
      expect(emitted).toEqual([]);
      combobox()!.click();
      await render({});
      const option = [...document.querySelectorAll<HTMLElement>('[role="option"]')].find((o) =>
        o.textContent?.includes('50 mỗi trang'),
      )!;
      option.click();
      await render({});
      expect(f.componentInstance.pageSize()).toBe(50);
      expect(f.componentInstance.effectivePageIndex()).toBe(1);
      expect(emitted).toEqual([1]);
    });
  });
});
