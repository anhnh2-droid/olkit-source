import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import {
  OlDataTable,
  fitViewportHeight,
  fitScroller,
  measureFitArea,
} from './data-table.component';
import type { DataTableColumn, DataTableDensity } from './data-table.types';

interface School {
  id: number;
  name: string;
  city: string;
}

const ROWS: School[] = [
  { id: 1, name: 'Trường THPT Chuyên Nguyễn Huệ – Phân hiệu Hà Đông', city: 'Hà Nội' },
  { id: 2, name: 'Trường Tiểu học Kim Đồng', city: 'Hải Phòng' },
];

@Component({
  imports: [OlDataTable],
  template: `
    <ol-data-table
      ariaLabel="Trường"
      [columns]="columns()"
      [rows]="rows"
      rowKey="id"
      [paginated]="false"
      [cardBreakpoint]="0"
      [bordered]="bordered()"
      [cellOverflow]="overflow()"
      [density]="density()"
      [height]="height()"
    />
  `,
})
class Host {
  readonly rows = ROWS;
  readonly columns = signal<DataTableColumn<School>[]>([
    { key: 'name', label: 'Tên trường' },
    { key: 'city', label: 'Tỉnh' },
  ]);
  readonly bordered = signal(true);
  readonly overflow = signal<'wrap' | 'truncate'>('wrap');
  readonly density = signal<DataTableDensity>('default');
  readonly height = signal<number | null>(null);
}

async function render() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const host = fixture.nativeElement as HTMLElement;
  const box = () => host.querySelector('ol-data-table > div') as HTMLElement;
  const cells = () => Array.from(host.querySelectorAll<HTMLElement>('tbody td'));
  const update = async (fn: (h: Host) => void) => {
    fn(fixture.componentInstance);
    fixture.detectChanges();
    await fixture.whenStable();
  };
  return { fixture, host, box, cells, update };
}

describe('fitViewportHeight — khung bảng chạm đáy khung nhìn', () => {
  const desktop = { width: 1440, height: 900 };

  it('cao = innerHeight − đỉnh − phần dưới khung', () => {
    expect(fitViewportHeight(233, 17, desktop, 768, 360)).toBe(650);
  });

  it('hẹp hơn minWidth → null (cuộn cả trang)', () => {
    expect(fitViewportHeight(233, 17, { width: 767, height: 900 }, 768, 360)).toBeNull();
    expect(fitViewportHeight(233, 17, { width: 768, height: 900 }, 768, 360)).toBe(650);
  });

  it('không thấp hơn minHeight khi đầu trang cao', () => {
    expect(fitViewportHeight(700, 17, { width: 1024, height: 768 }, 768, 360)).toBe(360);
  });

  it('làm tròn lên phần bị chiếm — đỉnh lẻ px không làm trang lòi 1px cuộn', () => {
    expect(fitViewportHeight(232.6, 17, desktop, 768, 360)).toBe(650);
  });
});

describe('measureFitArea — bảng trong khối cuộn riêng', () => {
  it('đo theo khối cuộn, cộng đệm và phần tử phía sau, bỏ qua khoảng trống', () => {
    const main = document.createElement('main');
    main.style.overflowY = 'auto';
    main.innerHTML =
      '<section style="padding-bottom: 8px"><div id="box"></div><p id="after"></p></section>';
    document.body.append(main);
    const box = main.querySelector<HTMLElement>('#box')!;
    const at = (el: Element, top: number, height: number) =>
      (el.getBoundingClientRect = () => new DOMRect(0, top, 100, height));
    at(main, 10, 880);
    at(box, 60, 300);
    at(main.querySelector('#after')!, 370, 20);
    // Khối cha giãn hết khối cuộn: 480px trống bên dưới KHÔNG tính vào `below`.
    at(main.querySelector('section')!, 10, 880);
    Object.defineProperty(main, 'clientHeight', { value: 880 });
    expect(fitScroller(box)).toBe(main);
    expect(measureFitArea(box, main)).toEqual({ top: 50, below: 38, height: 880 });
    main.remove();
  });
});

describe('fitScroller — bỏ qua khối chỉ cuộn ngang', () => {
  it('khối cao theo nội dung không phải khối cuộn dọc', () => {
    const wrap = document.createElement('div');
    // Trình duyệt tính `overflow-x: auto` thành `overflow-y: auto`; jsdom thì không.
    wrap.style.overflowY = 'auto';
    wrap.innerHTML = '<div id="box" style="min-height: 10px"></div>';
    document.body.append(wrap);
    const box = wrap.querySelector<HTMLElement>('#box')!;
    Object.defineProperty(wrap, 'clientHeight', { get: () => parseFloat(box.style.minHeight) });
    expect(fitScroller(box)).toBeNull();
    expect(box.style.minHeight).toBe('10px');
    wrap.remove();
  });
});

describe('OlDataTable — bordered, cellOverflow, mật độ gọn', () => {
  it('bordered (mặc định) có viền + bo góc; [bordered]="false" bỏ cả hai, khung vẫn cắt góc', async () => {
    const { box, update } = await render();
    expect(box().className).toContain('border-default');
    expect(box().className).toContain('rounded-base');
    await update((h) => h.bordered.set(false));
    expect(box().className).not.toContain('border-default');
    expect(box().className).not.toContain('rounded-base');
    expect(box().className).toContain('overflow-clip');
  });

  it('khung luôn antialiased (chữ mịn)', async () => {
    const { box } = await render();
    expect(box().className).toContain('antialiased');
  });

  it('wrap (mặc định) xuống dòng; truncate một dòng cắt "…"; cột wrap riêng thắng bảng', async () => {
    const { cells, update } = await render();
    expect(cells()[0].className).toContain('break-words');
    expect(cells()[0].className).not.toContain('truncate');

    await update((h) => h.overflow.set('truncate'));
    expect(cells()[0].className).toContain('truncate');
    expect(cells()[0].className).not.toContain('break-words');

    await update((h) =>
      h.columns.set([
        { key: 'name', label: 'Tên trường', wrap: true },
        { key: 'city', label: 'Tỉnh' },
      ]),
    );
    expect(cells()[0].className).toContain('break-words');
    expect(cells()[1].className).toContain('truncate');
  });

  it('truncate: rê chuột vào ô bị cắt gắn title = chữ đủ; ô không cắt thì không có title', async () => {
    const { cells, update } = await render();
    await update((h) => h.overflow.set('truncate'));
    const [name, city] = cells();
    // jsdom không dàn trang: giả lập ô tên bị tràn, ô tỉnh vừa.
    Object.defineProperty(name, 'scrollWidth', { configurable: true, value: 400 });
    Object.defineProperty(name, 'clientWidth', { configurable: true, value: 200 });
    name.dispatchEvent(new Event('pointerenter'));
    expect(name.getAttribute('title')).toBe(ROWS[0].name);

    city.dispatchEvent(new Event('pointerenter'));
    expect(city.hasAttribute('title')).toBe(false);
  });

  it('wrap: rê chuột không gắn title dù ô tràn', async () => {
    const { cells } = await render();
    const name = cells()[0];
    Object.defineProperty(name, 'scrollWidth', { configurable: true, value: 400 });
    Object.defineProperty(name, 'clientWidth', { configurable: true, value: 200 });
    name.dispatchEvent(new Event('pointerenter'));
    expect(name.hasAttribute('title')).toBe(false);
  });

  it('mật độ gọn: ô 12px hai bên, chữ 13px; mật độ thường giữ px-4 text-sm', async () => {
    const { host, cells, update } = await render();
    expect(cells()[0].className).toContain('px-4');
    expect(cells()[0].className).toContain('text-sm');
    await update((h) => h.density.set('compact'));
    expect(cells()[0].className).toContain('px-3');
    expect(cells()[0].className).toContain('text-[0.8125rem]');
    const th = host.querySelector('thead th') as HTMLElement;
    expect(th.className).toContain('px-3');
  });

  it('height có giá trị: khung cao đúng px, thân cuộn trong khung', async () => {
    const { box, update } = await render();
    expect(box().style.height).toBe('');
    await update((h) => h.height.set(480));
    expect(box().style.height).toBe('480px');
    expect(box().querySelector('[data-ol-data-table-scroller]')?.className).toContain(
      'overflow-auto',
    );
  });
});

describe('fitViewport — đổi cỡ cửa sổ', () => {
  @Component({
    imports: [OlDataTable],
    template: `
      <main>
        <ol-data-table
          ariaLabel="Trường"
          [columns]="columns"
          [rows]="rows"
          rowKey="id"
          [paginated]="false"
          [cardBreakpoint]="0"
          [fitViewport]="true"
        />
      </main>
    `,
  })
  class FitHost {
    readonly rows = ROWS;
    readonly columns: DataTableColumn<School>[] = [{ key: 'name', label: 'Tên trường' }];
  }

  const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));

  it('khung bao ngoài thành khối cuộn sau khi mở trang (điện thoại → máy tính bảng) thì đo lại theo khối đó, và ngược lại', async () => {
    const fixture = TestBed.createComponent(FitHost);
    document.body.append(fixture.nativeElement);
    const main = (fixture.nativeElement as HTMLElement).querySelector('main')!;
    const box = () => main.querySelector<HTMLElement>('ol-data-table > div')!;
    Object.defineProperty(main, 'clientHeight', { value: 555 });
    const settle = async () => {
      await fixture.whenStable();
      await frame();
      await frame();
      await fixture.whenStable();
    };

    await settle();
    expect(box().style.height).toBe(`${window.innerHeight}px`);

    main.style.overflowY = 'auto';
    window.dispatchEvent(new Event('resize'));
    await settle();
    expect(box().style.height).toBe('555px');

    main.style.overflowY = '';
    window.dispatchEvent(new Event('resize'));
    await settle();
    expect(box().style.height).toBe(`${window.innerHeight}px`);
    fixture.nativeElement.remove();
  });
});
