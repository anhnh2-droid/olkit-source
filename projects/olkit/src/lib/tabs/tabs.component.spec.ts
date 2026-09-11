import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TabsComponent, type TabsVariant } from './tabs.component';
import { TabItemComponent } from './tab-item.component';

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
  imports: [TabsComponent, TabItemComponent],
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

describe('TabsComponent — bảng màu theo Figma', () => {
  const dung = (variant: TabsVariant) => {
    const f = TestBed.createComponent(Host);
    f.componentInstance.variant.set(variant);
    f.detectChanges();
    const nut = [...(f.nativeElement as HTMLElement).querySelectorAll('button')] as HTMLElement[];
    return { chon: nut[0], chuaChon: nut[1], tatCa: nut };
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [Host] });
  });

  it('default — mục đang chọn dùng text-fg-brand, mục thường dùng text-body', () => {
    const { chon, chuaChon } = dung('default');
    expect([...chon.classList]).toContain('text-fg-brand');
    expect([...chuaChon.classList]).toContain('text-body');
  });

  it('button / boxed — nền #F9FAFB theo Figma, KHÔNG dùng bg-gray-100', () => {
    for (const variant of ['button', 'boxed'] as TabsVariant[]) {
      const { chon } = dung(variant);
      expect({ variant, co: [...chon.classList].includes('bg-neutral-secondary-medium') }).toEqual({
        variant,
        co: true,
      });
      expect({ variant, tho: [...chon.classList].includes('bg-gray-100') }).toEqual({
        variant,
        tho: false,
      });
    }
  });

  it('pills / vertical-pills — nền brand, chữ trắng', () => {
    for (const variant of ['pills', 'vertical-pills'] as TabsVariant[]) {
      const { chon } = dung(variant);
      const c = [...chon.classList];
      expect({ variant, nen: c.includes('bg-brand'), chu: c.includes('text-white') }).toEqual({
        variant,
        nen: true,
        chu: true,
      });
    }
  });

  it('không biến thể nào còn tên màu thô hay cặp dark: viết tay', () => {
    const BIEN_THE: TabsVariant[] = [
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
    for (const variant of BIEN_THE) {
      const { tatCa } = dung(variant);
      const cls = tatCa.flatMap((n) => [...n.classList]);
      const tho = cls.filter((c) =>
        /^(?:(?:dark|hover|focus):)*(?:bg|text|border)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo)-\d{2,3}$/.test(
          c,
        ),
      );
      const dark = cls.filter((c) => c.startsWith('dark:'));
      expect({ variant, tho: [...new Set(tho)], dark: [...new Set(dark)] }).toEqual({
        variant,
        tho: [],
        dark: [],
      });
    }
  });
});
