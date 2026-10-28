import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlTabs } from './tabs.component';
import { OlTabItem } from './tab-item.component';

/**
 * Ở chế độ mobile, `ol-tabs` đổi sang một `<select>`. Bản cũ dùng
 * `[value]="currentIndex()"` — KHÔNG phải binding hai chiều: Angular đặt thuộc
 * tính DOM ngay, lúc các `<option>` do `@for` sinh chưa tồn tại, nên trình
 * duyệt hoàn nguyên về mục đầu.
 *
 * Đo 2026-09-17 với `[selectedIndex]="2"`: tab đang chọn là **"Ba"** mà ô chọn
 * hiện **"Một"**. Build xanh, không cảnh báo. Cùng bẫy với `ol-pagination` —
 * nay có guard `npm run check:select` chặn ở tầng nguồn.
 *
 * Lỗi thứ hai cùng thẻ: `(change)="selectTab($event.target.selectedIndex)"`
 * lấy VỊ TRÍ trong danh sách DOM, trùng với chỉ số tab chỉ khi mọi tab đều
 * được vẽ. `[value]` của option mới là nguồn đúng.
 */
@Component({
  standalone: true,
  imports: [OlTabs, OlTabItem],
  template: `
    <ol-tabs [mobile]="true" [selectedIndex]="idx()">
      <ol-tab-item label="Một">A</ol-tab-item>
      <ol-tab-item label="Hai">B</ol-tab-item>
      <ol-tab-item label="Ba">C</ol-tab-item>
      <ol-tab-item label="Bốn">D</ol-tab-item>
    </ol-tabs>
  `,
})
class Host {
  /**
   * `signal`, KHÔNG phải thuộc tính thường. `selectedIndex` là `model()` và
   * `ol-tabs` chạy `OnPush`: gán `host.idx = 0` trên một thuộc tính thường thì
   * binding không bao giờ cập nhật xuống, và test sẽ đổ tội cho component vì
   * một lỗi nằm trong chính nó. Đã mắc khi viết spec này — đo hai lần cạnh
   * nhau mới tách được: thuộc tính thường giữ nguyên 2, signal xuống đúng 0.
   */
  idx = signal(2);
}

describe('OlTabs — ô chọn ở chế độ mobile', () => {
  let f: ComponentFixture<Host>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    f = TestBed.createComponent(Host);
    el = f.nativeElement as HTMLElement;
    f.detectChanges();
    await f.whenStable();
    f.detectChanges();
  });

  const select = () => el.querySelector('select') as HTMLSelectElement;

  it('đối chứng dương: mobile thật sự dựng <select> với đủ option', () => {
    expect(select()).toBeTruthy();
    expect(el.querySelectorAll('option').length).toBe(4);
  });

  it('ô chọn hiện ĐÚNG tab đang chọn, không phải mục đầu', () => {
    expect(select().value).toBe('2');
    expect(select().options[select().selectedIndex].textContent?.trim()).toBe('Ba');
  });

  it('theo kịp khi tab đổi từ bên ngoài', async () => {
    f.componentInstance.idx.set(0);
    f.detectChanges();
    await f.whenStable();
    f.detectChanges();
    expect(select().value).toBe('0');
    expect(select().options[select().selectedIndex].textContent?.trim()).toBe('Một');
  });

  it('chọn trong ô thì tab đổi theo', async () => {
    const s = select();
    s.value = '3';
    s.dispatchEvent(new Event('change'));
    f.detectChanges();
    await f.whenStable();
    f.detectChanges();
    expect(s.value).toBe('3');
    expect(s.options[s.selectedIndex].textContent?.trim()).toBe('Bốn');
  });

  it('ô chọn có tên khả truy cập', () => {
    expect(select().getAttribute('aria-label')).toBeTruthy();
  });
});
