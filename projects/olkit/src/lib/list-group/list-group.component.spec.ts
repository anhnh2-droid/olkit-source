import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ListGroupComponent, type ListGroupType } from './list-group.component';
import { ListGroupItemComponent } from './list-group-item.component';

/**
 * Spec khoá trục `Type` của Figma `ol-list-group` (#1149:70444):
 * Divider · Default · Card · CTA.
 *
 *   divider  đường kẻ ngăn giữa các mục (mặc định)
 *   default  không kẻ, các mục cách nhau 16px
 *   card     đệm 24px, các phần cách nhau 24px
 *   cta      như `default`
 *
 * Mục con đọc kiểu từ vỏ bọc ngoài (cùng khuôn `ol-accordion-item`), nên chỉ
 * `divider` mới gắn `border-b`.
 */
@Component({
  standalone: true,
  imports: [ListGroupComponent, ListGroupItemComponent],
  template: `
    <ol-list-group [type]="type">
      <ol-list-group-item>Một</ol-list-group-item>
      <ol-list-group-item>Hai</ol-list-group-item>
    </ol-list-group>
  `,
})
class Host {
  type: ListGroupType = 'divider';
}

describe('ListGroupComponent — trục Type theo Figma', () => {
  beforeEach(() => {
    // Cấu hình MỘT lần mỗi test; gọi lại giữa chừng sẽ ném
    // "Cannot configure the test module when ... already been instantiated".
    TestBed.configureTestingModule({ imports: [Host] });
  });

  const dung = (type: ListGroupType) => {
    const f = TestBed.createComponent(Host);
    f.componentInstance.type = type;
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;
    return {
      vo: el.querySelector('ul') as HTMLElement,
      mucDau: el.querySelector('li') as HTMLElement,
    };
  };

  it('divider (mặc định) — mục có đường kẻ ngăn, vỏ không dùng gap', () => {
    const { vo, mucDau } = dung('divider');

    expect([...mucDau.classList]).toContain('border-b');
    expect([...mucDau.classList]).toContain('last:border-b-0');
    expect([...vo.classList]).not.toContain('gap-4');
    expect([...vo.classList]).not.toContain('p-6');
  });

  it('default — không đường kẻ, các mục cách nhau 16px', () => {
    const { vo, mucDau } = dung('default');

    expect([...mucDau.classList]).not.toContain('border-b');
    expect([...vo.classList]).toEqual(expect.arrayContaining(['flex', 'flex-col', 'gap-4']));
  });

  it('card — đệm 24px và khoảng cách 24px', () => {
    const { vo, mucDau } = dung('card');

    expect([...mucDau.classList]).not.toContain('border-b');
    expect([...vo.classList]).toEqual(expect.arrayContaining(['flex', 'flex-col', 'gap-6', 'p-6']));
  });

  it('cta — như default', () => {
    const { vo, mucDau } = dung('cta');

    expect([...mucDau.classList]).not.toContain('border-b');
    expect([...vo.classList]).toContain('gap-4');
  });

  it('không kiểu nào còn tên màu thô', () => {
    for (const type of ['divider', 'default', 'card', 'cta'] as ListGroupType[]) {
      const { vo, mucDau } = dung(type);
      const tho = [...vo.classList, ...mucDau.classList].filter((c) =>
        /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
          c,
        ),
      );
      expect({ type, mauTho: tho }).toEqual({ type, mauTho: [] });
    }
  });
});
