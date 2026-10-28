import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlGalleryItem } from './gallery-item.component';

/**
 * `ol-gallery-item` từng dựng `<div (click)>` kèm `cursor-pointer` — mời người
 * dùng bấm nhưng đo 2026-09-17 ra **0 phần tử tab tới được**. Bàn phím và
 * trình đọc màn hình hoàn toàn không dùng nổi: không tiêu điểm, không
 * Enter/Space, không vai trò ngữ nghĩa.
 *
 * `<button>` cho sẵn cả ba thứ đó. Chắp `tabindex="0"` + `(keydown.enter)` vào
 * `<div>` thì phải tự làm lại từng phần và vẫn sót Space.
 */
@Component({
  standalone: true,
  imports: [OlGalleryItem],
  template: `
    <ol-gallery-item
      src="a.png"
      alt="Ảnh A"
      title="Tiêu đề"
      (itemClick)="clickCount = clickCount + 1"
    />
  `,
})
class Host {
  clickCount = 0;
}

describe('OlGalleryItem — dùng được bằng bàn phím', () => {
  let f: ComponentFixture<Host>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    f = TestBed.createComponent(Host);
    el = f.nativeElement as HTMLElement;
    f.detectChanges();
  });

  const btn = () => el.querySelector('button') as HTMLButtonElement;

  it('gốc là <button>, không phải <div>', () => {
    expect(btn()).toBeTruthy();
    expect(el.querySelector('ol-gallery-item')!.firstElementChild!.tagName).toBe('BUTTON');
  });

  it('tab tới được — đối chứng dương kèm số đếm', () => {
    const tabbable = [...el.querySelectorAll('button,a[href],input,[tabindex]')].filter(
      (x) => x.getAttribute('tabindex') !== '-1',
    );
    expect(tabbable.length).toBe(1);
  });

  it('nhận tiêu điểm thật', () => {
    document.body.appendChild(el);
    btn().focus();
    expect(document.activeElement).toBe(btn());
    el.remove();
  });

  it('có tên khả truy cập, ưu tiên title rồi tới alt', () => {
    expect(btn().getAttribute('aria-label')).toBe('Tiêu đề');
  });

  it('bấm vẫn phát itemClick như cũ', () => {
    btn().click();
    expect(f.componentInstance.clickCount).toBe(1);
  });

  it('ảnh và lớp phủ vẫn nằm trong nút', () => {
    expect(btn().querySelectorAll('img').length).toBe(1);
    expect(btn().textContent).toContain('Tiêu đề');
  });

  /** `<button>` canh giữa mặc định — thiếu `text-left` là lớp phủ lệch. */
  it('BẪY: giữ text-left và w-full để không thừa hưởng mặc định của button', () => {
    const cls = [...btn().classList];
    expect(cls).toContain('text-left');
    expect(cls).toContain('w-full');
  });
});
