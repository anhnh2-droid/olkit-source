import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlEmpty } from './empty.component';

/**
 * Spec khoá `ol-empty` (Figma trang ⤷ Tables).
 *
 * Kiểm tra toàn diện:
 *   - Hai cỡ: sm (cho bên trong dropdown) và base (cho giữa trang)
 *   - Tiêu đề (title), mô tả (description), icon-shape
 *   - Chiếu các nút hành động qua slot [actions]
 *   - Token màu ngữ nghĩa
 */
describe('OlEmpty — ol-empty', () => {
  let fixture: ComponentFixture<OlEmpty>;
  let el: HTMLElement;

  const wrapper = () => el.querySelector('div') as HTMLElement;
  const setInputs = (props: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(props)) fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OlEmpty] }).compileComponents();
    fixture = TestBed.createComponent(OlEmpty);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('không truyền gì thì khung vẫn dựng nhưng rỗng chữ', () => {
    expect(wrapper()).not.toBeNull();
    expect(el.querySelector('p')).toBeNull();
    expect(el.querySelector('ol-icon-shape')).toBeNull();
  });

  it('cỡ base canh giữa, đệm 64/24px theo Figma', () => {
    expect([...wrapper().classList]).toEqual(
      expect.arrayContaining([
        'flex',
        'flex-col',
        'items-center',
        'text-center',
        'gap-2',
        'py-16',
        'px-6',
      ]),
    );
  });

  it('cỡ sm bám theo bản đang chạy trong ol-autocomplete: đệm 12px, chữ nhỏ', () => {
    setInputs({ size: 'sm', title: 'Không có kết quả' });

    expect([...wrapper().classList]).toEqual(expect.arrayContaining(['gap-1.5', 'p-3']));
    expect([...wrapper().classList]).not.toContain('py-16');
    expect([...(el.querySelector('p') as HTMLElement).classList]).toContain('text-sm');
  });

  it('tiêu đề cỡ base đậm hơn và to hơn cỡ sm', () => {
    setInputs({ title: 'Chưa có dữ liệu' });
    expect([...(el.querySelector('p') as HTMLElement).classList]).toEqual(
      expect.arrayContaining(['text-lg', 'font-semibold', 'text-heading']),
    );
  });

  it('icon đi qua ol-icon-shape, cỡ đổi theo size', () => {
    setInputs({ icon: 'inbox' });
    expect(el.querySelector('ol-icon-shape')).not.toBeNull();
    expect(fixture.componentInstance.iconSize()).toBe('lg');

    setInputs({ size: 'sm' });
    expect(fixture.componentInstance.iconSize()).toBe('sm');
  });

  it('mô tả bị chặn bề ngang để không thành một dòng dài', () => {
    setInputs({ title: 'Chưa có dữ liệu', description: 'Hãy thêm mục đầu tiên.' });

    const desc = [...el.querySelectorAll('p')].find((p) =>
      p.textContent?.includes('Hãy thêm mục đầu tiên'),
    );
    expect([...desc!.classList]).toEqual(
      expect.arrayContaining(['max-w-sm', 'text-sm', 'text-body-subtle']),
    );
  });

  it('không còn tên màu thô', () => {
    setInputs({ icon: 'inbox', title: 'Chưa có dữ liệu', description: 'Mô tả' });

    const rawColors = [...el.querySelectorAll('*')]
      .flatMap((n) => [...n.classList])
      .filter((c) =>
        /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
          c,
        ),
      );
    expect([...new Set(rawColors)]).toEqual([]);
  });

  it('chiếu nút hành động qua slot [actions]', async () => {
    @Component({
      standalone: true,
      imports: [OlEmpty],
      template: `
        <ol-empty title="Chưa có khoá học">
          <button actions type="button" class="btn-create">Tạo khoá học mới</button>
        </ol-empty>
      `,
    })
    class TestHostActionComponent {}

    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [TestHostActionComponent],
    }).compileComponents();
    const hostFixture = TestBed.createComponent(TestHostActionComponent);
    hostFixture.detectChanges();

    const hostEl = hostFixture.nativeElement as HTMLElement;
    const actionBtn = hostEl.querySelector('.btn-create');
    expect(actionBtn).toBeTruthy();
    expect(actionBtn?.textContent).toContain('Tạo khoá học mới');
  });
});
