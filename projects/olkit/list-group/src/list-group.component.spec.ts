import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { OlListGroup, type ListGroupType } from './list-group.component';
import { OlListGroupItem } from './list-group-item.component';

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
  imports: [OlListGroup, OlListGroupItem],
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

describe('OlListGroup — trục Type theo Figma', () => {
  beforeEach(() => {
    // Cấu hình MỘT lần mỗi test; gọi lại giữa chừng sẽ ném
    // "Cannot configure the test module when ... already been instantiated".
    TestBed.configureTestingModule({ imports: [Host] });
  });

  const render = (type: ListGroupType) => {
    const f = TestBed.createComponent(Host);
    f.componentInstance.type = type;
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;
    return {
      wrapper: el.querySelector('ul') as HTMLElement,
      firstItem: el.querySelector('li') as HTMLElement,
    };
  };

  it('divider (mặc định) — mục có đường kẻ ngăn, vỏ không dùng gap', () => {
    const { wrapper, firstItem } = render('divider');

    expect([...firstItem.classList]).toContain('border-b');
    // `last:border-b-0` KHÔNG được nằm trên `<li>`: `<li>` là con duy nhất của
    // thẻ `<ol-list-group-item>` nên nó khớp mọi mục và xoá sạch đường kẻ (đo
    // ra `borderBottomWidth: 0px` trên toàn bộ mục). Luật đúng nằm ở `<ul>`.
    expect([...firstItem.classList]).not.toContain('last:border-b-0');
    expect([...wrapper.classList]).toContain('[&>ol-list-group-item:last-child>li]:border-b-0');
    expect([...wrapper.classList]).not.toContain('gap-4');
    expect([...wrapper.classList]).not.toContain('p-6');
  });

  it('default — không đường kẻ, các mục cách nhau 16px', () => {
    const { wrapper, firstItem } = render('default');

    expect([...firstItem.classList]).not.toContain('border-b');
    expect([...wrapper.classList]).toEqual(expect.arrayContaining(['flex', 'flex-col', 'gap-4']));
  });

  it('card — đệm 24px và khoảng cách 24px', () => {
    const { wrapper, firstItem } = render('card');

    expect([...firstItem.classList]).not.toContain('border-b');
    expect([...wrapper.classList]).toEqual(
      expect.arrayContaining(['flex', 'flex-col', 'gap-6', 'p-6']),
    );
  });

  it('cta — như default', () => {
    const { wrapper, firstItem } = render('cta');

    expect([...firstItem.classList]).not.toContain('border-b');
    expect([...wrapper.classList]).toContain('gap-4');
  });

  it('không kiểu nào còn tên màu thô', () => {
    for (const type of ['divider', 'default', 'card', 'cta'] as ListGroupType[]) {
      const { wrapper, firstItem } = render(type);
      const rawColors = [...wrapper.classList, ...firstItem.classList].filter((c) =>
        /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
          c,
        ),
      );
      expect({ type, mauTho: rawColors }).toEqual({ type, mauTho: [] });
    }
  });
});
