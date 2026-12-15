import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { OlIcon, OlIconShape } from '@edmicro/olkit-icons';
import type { OlHeaderSize } from '@edmicro/olkit/core';
import { OlDrawerHeader } from './drawer-header.component';

/**
 * Spec khoá thang `size` và cách căn hàng của `ol-drawer-header`.
 *
 * Thang dùng chung với `ol-modal-header` (`OL_HEADER_SIZE_CLASSES` của core).
 * `base`: khung icon `lg` (48px), tiêu đề `text-xl font-bold`, mô tả
 * `text-sm`, nút đóng `h-9 w-9`, X cỡ `sm`.
 */
describe('OlDrawerHeader', () => {
  let fixture: ComponentFixture<OlDrawerHeader>;
  let el: HTMLElement;

  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  const row = () => el.querySelector('div') as HTMLElement;
  const classesOf = (selector: string) => [...el.querySelector(selector)!.classList];
  const iconShapeSize = () =>
    (fixture.debugElement.query(By.directive(OlIconShape)).componentInstance as OlIconShape).size;
  const closeIconSize = () =>
    (fixture.debugElement.query(By.css('button ol-icon')).componentInstance as OlIcon).size;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlDrawerHeader] }).compileComponents();
    fixture = TestBed.createComponent(OlDrawerHeader);
    el = fixture.nativeElement as HTMLElement;
    setInputs({ heading: 'Tiêu đề', description: 'Mô tả', icon: 'lucide_x' });
  });

  describe('thang size', () => {
    it('mặc định base: thang chung với ol-modal-header', () => {
      expect(iconShapeSize()).toBe('lg');
      expect(classesOf('h2').sort()).toEqual([
        'font-bold',
        'min-w-0',
        'text-heading',
        'text-xl',
        'truncate',
      ]);
      expect(classesOf('p')).toContain('text-sm');
      expect(classesOf('button')).toEqual(expect.arrayContaining(['h-9', 'w-9']));
      expect(closeIconSize()).toBe('sm');
    });

    const cases: [OlHeaderSize, string, string, string, string, string][] = [
      ['sm', 'base', 'text-lg', 'text-sm', 'h-8', 'xs'],
      ['lg', 'xl', 'text-2xl', 'text-base', 'h-10', 'sm'],
    ];
    for (const [size, shape, heading, description, closeH, closeIcon] of cases) {
      it(`size=${size} đổi cả khung icon, chữ và nút đóng`, () => {
        setInputs({ size });
        expect(iconShapeSize()).toBe(shape);
        expect(classesOf('h2').sort()).toEqual(
          ['font-bold', 'min-w-0', heading, 'text-heading', 'truncate'].sort(),
        );
        expect(classesOf('p')).toContain(description);
        expect(classesOf('button')).toEqual(
          expect.arrayContaining([closeH, closeH.replace('h-', 'w-')]),
        );
        expect(classesOf('button')).not.toContain('h-9');
        expect(closeIconSize()).toBe(closeIcon);
      });
    }

    it('headingLevel khác vẫn nhận class theo size', () => {
      setInputs({ size: 'lg', headingLevel: 4 });
      expect(classesOf('h4')).toContain('text-2xl');
    });
  });

  describe('căn hàng', () => {
    it('chỉ có tiêu đề thì căn giữa (items-center)', () => {
      setInputs({ description: '' });
      expect(row().classList).toContain('items-center');
      expect(row().classList).not.toContain('items-start');
    });

    it('có mô tả thì căn đầu (items-start) để mô tả dài xuống dòng', () => {
      expect(row().classList).toContain('items-start');
      expect(row().classList).not.toContain('items-center');
    });

    it('helperText (cũ) cũng tính là có mô tả', () => {
      setInputs({ description: '', helperText: 'Mô tả cũ' });
      expect(row().classList).toContain('items-start');
    });
  });

  describe('iconColor', () => {
    const iconShapeColor = () =>
      (fixture.debugElement.query(By.directive(OlIconShape)).componentInstance as OlIconShape)
        .color;

    it('mặc định white — như trước khi có iconColor', () => {
      expect(iconShapeColor()).toBe('white');
    });

    it('brand truyền xuống ol-icon-shape', () => {
      setInputs({ iconColor: 'brand' });
      expect(iconShapeColor()).toBe('brand');
    });
  });

  describe('slot headingSuffix', () => {
    it('không lắp gì thì gói suffix rỗng (`empty:hidden` gỡ khỏi flex)', () => {
      const suffix = el.querySelector('h2')!.nextElementSibling as HTMLElement;
      expect(suffix.classList).toContain('empty:hidden');
      expect(suffix.matches(':empty')).toBe(true);
    });

    it('không có heading thì không dựng hàng tiêu đề', () => {
      setInputs({ heading: '' });
      expect(el.querySelector('.gap-2')).toBeNull();
    });
  });
});

@Component({
  standalone: true,
  imports: [OlDrawerHeader],
  template: `
    <ol-drawer-header heading="Tiêu đề">
      <span headingSuffix id="badge">Mới</span>
      <p id="body">Nội dung thêm</p>
    </ol-drawer-header>
  `,
})
class HostSuffix {}

describe('OlDrawerHeader — lắp headingSuffix', () => {
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [HostSuffix] }).compileComponents();
    const f = TestBed.createComponent(HostSuffix);
    f.detectChanges();
    el = f.nativeElement as HTMLElement;
  });

  it('[headingSuffix] nằm trong hàng tiêu đề, ngay sau thẻ h', () => {
    const badge = el.querySelector('#badge')!;
    const headingRow = el.querySelector('h2')!.parentElement!;
    expect(headingRow.contains(badge)).toBe(true);
    expect(el.querySelector('h2')!.nextElementSibling!.contains(badge)).toBe(true);
  });

  it('nội dung không gắn headingSuffix vẫn ở dưới tiêu đề, không vào slot suffix', () => {
    const body = el.querySelector('#body')!;
    const headingRow = el.querySelector('h2')!.parentElement!;
    expect(headingRow.contains(body)).toBe(false);
    expect(
      headingRow.compareDocumentPosition(body) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
});
