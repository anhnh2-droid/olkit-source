import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { OlTabs } from './tabs.component';
import { OlTabItem } from './tab-item.component';

/**
 * `ol-tab-item` khai HAI input cho cùng một thứ — `subtitle` và `helper`, chú
 * thích trong mã ghi rõ "alias for subtitle" — rồi gộp chúng bằng
 * `displaySubtitle()`.
 *
 * Nhưng `tabs.component.html` render thẳng `item.helper()` chứ không đọc
 * `displaySubtitle()`. Hậu quả: đặt `subtitle="..."` thì KHÔNG hiện gì, đặt
 * `helper="..."` mới hiện — hai bí danh của nhau mà chỉ một cái chạy.
 *
 * Phụ đề chỉ render ở nhánh có `avatar`, nên host dưới đây bắt buộc phải đặt
 * avatar; thiếu nó thì cả hai mục đều "xanh" vì chẳng có gì render cả.
 */
@Component({
  standalone: true,
  imports: [OlTabs, OlTabItem],
  template: `
    <ol-tabs variant="pills" [selectedIndex]="0">
      <ol-tab-item label="Một" avatar="a.png" [subtitle]="subtitleValue()" [helper]="helperValue()">
        A
      </ol-tab-item>
    </ol-tabs>
  `,
})
class Host {
  readonly subtitleValue = signal('');
  readonly helperValue = signal('');
}

describe('OlTabItem — subtitle và helper là bí danh của nhau', () => {
  const renderLabels = (subtitleValue: string, helperValue: string) => {
    const f = TestBed.createComponent(Host);
    f.componentInstance.subtitleValue.set(subtitleValue);
    f.componentInstance.helperValue.set(helperValue);
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;
    return [...el.querySelectorAll('span')]
      .map((s) => s.textContent?.trim() ?? '')
      .filter((t) => t.length > 0);
  };

  it('ĐỐI CHỨNG DƯƠNG: helper hiện được', () => {
    // Thiếu mục này thì mục dưới "xanh vì không render gì" cũng không ai biết.
    expect(renderLabels('', 'Đang dạy lớp 12A')).toContain('Đang dạy lớp 12A');
  });

  it('subtitle cũng phải hiện — nó là bí danh, không phải input chết', () => {
    expect(renderLabels('Chủ nhiệm 11B', '')).toContain('Chủ nhiệm 11B');
  });

  it('đặt cả hai thì subtitle thắng, theo thứ tự của displaySubtitle()', () => {
    const labels = renderLabels('Chủ nhiệm 11B', 'Đang dạy lớp 12A');
    expect(labels).toContain('Chủ nhiệm 11B');
    expect(labels).not.toContain('Đang dạy lớp 12A');
  });
});
