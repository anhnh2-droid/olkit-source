import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { OlTabs, type TabsVariant } from './tabs.component';
import { OlTabItem } from './tab-item.component';

/**
 * Spec khoá bảng màu 11 biến thể của `ol-tabs` theo Figma `ol-tabs`
 * (#1149:80530, trục Type có 7 kiểu × Mobile).
 *
 * Màu bound đọc từ Figma:
 *   Button / Button group    nền #F9FAFB (bg-neutral-secondary-medium)
 *                            chữ #101828 (text-heading)
 *   Pills / Vertical pills   nền #2B4182 (bg-brand) · chữ trắng
 *   chưa chọn                chữ #4A5565 (text-body)
 *
 * Trước đây bốn biến thể button/boxed/button-group/vertical-list dùng
 * `bg-gray-100` (#F3F4F6) — LỆCH SẮC ĐỘ thật so với #F9FAFB của Figma.
 */
@Component({
  standalone: true,
  imports: [OlTabs, OlTabItem],
  template: `
    <ol-tabs [variant]="variant()" [selectedIndex]="0">
      <ol-tab-item label="Một">A</ol-tab-item>
      <ol-tab-item label="Hai">B</ol-tab-item>
    </ol-tabs>
  `,
})
class Host {
  // Dùng signal thay thuộc tính thường: thuộc tính khai `variant: TabsVariant`
  // vẫn bị suy ra `string` khi bind vào `input<TabsVariant>` (TS2322).
  readonly variant = signal<TabsVariant>('default');
}

describe('OlTabs — bảng màu theo Figma', () => {
  const render = (variant: TabsVariant) => {
    const f = TestBed.createComponent(Host);
    f.componentInstance.variant.set(variant);
    f.detectChanges();
    const buttons = [
      ...(f.nativeElement as HTMLElement).querySelectorAll('button'),
    ] as HTMLElement[];
    return { selected: buttons[0], unselected: buttons[1], all: buttons };
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [Host] });
  });

  it('default — mục đang chọn dùng text-fg-brand, mục thường dùng text-body', () => {
    const { selected, unselected } = render('default');
    expect([...selected.classList]).toContain('text-fg-brand');
    expect([...unselected.classList]).toContain('text-body');
  });

  it('button / boxed — nền #F9FAFB theo Figma, KHÔNG dùng bg-gray-100', () => {
    for (const variant of ['button', 'boxed'] as TabsVariant[]) {
      const { selected } = render(variant);
      expect({
        variant,
        hasToken: [...selected.classList].includes('bg-neutral-secondary-medium'),
      }).toEqual({
        variant,
        hasToken: true,
      });
      expect({ variant, rawColors: [...selected.classList].includes('bg-gray-100') }).toEqual({
        variant,
        rawColors: false,
      });
    }
  });

  it('pills / vertical-pills — nền brand, chữ trắng', () => {
    for (const variant of ['pills', 'vertical-pills'] as TabsVariant[]) {
      const { selected } = render(variant);
      const c = [...selected.classList];
      expect({
        variant,
        hasBrandBg: c.includes('bg-brand'),
        hasWhiteText: c.includes('text-white'),
      }).toEqual({
        variant,
        hasBrandBg: true,
        hasWhiteText: true,
      });
    }
  });

  it('không biến thể nào còn tên màu thô hay cặp dark: viết tay', () => {
    const VARIANTS: TabsVariant[] = [
      'default',
      'border-bottom',
      'underline',
      'pills',
      'button',
      'boxed',
      'button-group',
      'vertical',
      'vertical-pills',
      'vertical-list',
    ];
    for (const variant of VARIANTS) {
      const { all } = render(variant);
      const classes = all.flatMap((n) => [...n.classList]);
      const rawColors = classes.filter((c) =>
        /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
          c,
        ),
      );
      const dark = classes.filter((c) => c.startsWith('dark:'));
      expect({ variant, rawColors: [...new Set(rawColors)], dark: [...new Set(dark)] }).toEqual({
        variant,
        rawColors: [],
        dark: [],
      });
    }
  });

  /**
   * Figma `ol-tab-item` (#1149:80596) khai bo theo `Type`: `Border bottom` 0px,
   * `Default` 6px, `Pill` và `User select` **12px**. Không variant nào 24px,
   * nên `rounded-xl` ở nhánh button/boxed/vertical là sai gấp đôi.
   */
  it('không variant nào dùng rounded-xl/2xl (24px) — Figma cao nhất là 12px', () => {
    const variants: TabsVariant[] = [
      'default',
      'underline',
      'border-bottom',
      'pills',
      'button',
      'boxed',
      'button-group',
      'vertical',
      'vertical-pills',
      'vertical-list',
    ];
    const broken = variants.filter((v) => {
      const f = TestBed.createComponent(Host);
      f.componentInstance.variant.set(v);
      f.detectChanges();
      const html = (f.nativeElement as HTMLElement).innerHTML;
      return html.includes('rounded-xl') || html.includes('rounded-2xl');
    });
    expect(broken).toEqual([]);
  });
});

describe('OlTabs — bí danh activeTab phải có tác dụng', () => {
  /**
   * Bản cũ kiểm `typeof sel === 'number'` rồi trả luôn. Nhưng `selectedIndex`
   * khai `model<number>(0)` nên điều kiện đó LUÔN đúng — `activeTab` không bao
   * giờ được đọc.
   *
   * Hệ quả: đặt `activeTab = 2` ra tab 0, và **đường chọn theo ID**
   * (`activeTab = 'tab-c'`) — tính năng RIÊNG của bí danh này — chưa bao giờ
   * chạy. Cùng lỗi với `currentPage` của `ol-pagination`.
   */
  const currentIndexOf = (props: Record<string, unknown>) => {
    const f = TestBed.createComponent(Host);
    const tabs = f.debugElement.query(By.directive(OlTabs));
    f.detectChanges();
    for (const [k, v] of Object.entries(props)) {
      (tabs.componentInstance as Record<string, { set: (x: unknown) => void }>)[k].set(v);
    }
    f.detectChanges();
    return (tabs.componentInstance as { currentIndex: () => number }).currentIndex();
  };

  it('ĐỐI CHỨNG DƯƠNG: selectedIndex vẫn là đường chính', () => {
    expect(currentIndexOf({ selectedIndex: 1 })).toBe(1);
    expect(currentIndexOf({})).toBe(0);
  });

  it('activeTab dạng SỐ phải có tác dụng', () => {
    expect(currentIndexOf({ activeTab: 1 })).toBe(1);
  });

  it('cả hai cùng đặt (selectTab) thì không xung đột', () => {
    expect(currentIndexOf({ selectedIndex: 1, activeTab: 1 })).toBe(1);
  });

  it('activeTab dạng CHUỖI không khớp id nào thì về 0, không ném', () => {
    expect(() => currentIndexOf({ activeTab: 'khong-he-co' })).not.toThrow();
    expect(currentIndexOf({ activeTab: 'khong-he-co' })).toBe(0);
  });

  it('variant="segmented" vẽ thanh pill nền xám và tab đang chọn nền trắng nổi', () => {
    @Component({
      standalone: true,
      imports: [OlTabs, OlTabItem],
      template: `
        <ol-tabs variant="segmented" size="sm">
          <ol-tab-item tabId="a" label="Tổng quan">A</ol-tab-item>
          <ol-tab-item tabId="b" label="Giáo viên">B</ol-tab-item>
        </ol-tabs>
      `,
    })
    class SegmentedHost {}

    const f = TestBed.createComponent(SegmentedHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const track = el.querySelector('[role="tablist"]')?.parentElement;
    expect(track?.className).toContain('bg-neutral-secondary-medium');
    expect(track?.className).toContain('rounded-full');
    const active = el.querySelector('[role="tab"][aria-selected="true"]');
    expect(active?.className).toContain('bg-neutral-primary');
    expect(active?.className).toContain('rounded-full');
  });
});
