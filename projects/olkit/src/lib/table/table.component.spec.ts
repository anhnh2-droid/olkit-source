import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TableComponent } from './table.component';

/**
 * Spec khoá `ol-table` (Figma trang ⤷ Tables).
 * Vỏ bảng cuộn ngang được, chữ đi qua token `text-body-subtle`.
 */
describe('TableComponent', () => {
  let fixture: ComponentFixture<TableComponent>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TableComponent] }).compileComponents();
    fixture = TestBed.createComponent(TableComponent);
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
