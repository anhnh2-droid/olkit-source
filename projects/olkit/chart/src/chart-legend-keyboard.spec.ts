import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlChart } from './chart.component';

/**
 * Mục chú giải của `ol-chart` bấm để ẩn/hiện một chuỗi dữ liệu — một hành động
 * thật, không phải trang trí. Bản cũ dựng `<div (click)>`: đo 2026-09-17 ra
 * **0 phần tử tab tới được trong toàn biểu đồ**, trong khi 2 mục chú giải bấm
 * được bằng chuột.
 *
 * Bốn khối legend (pie · line/bar · radar · scatter) đều cùng lỗi.
 *
 * `aria-pressed` chứ không phải `aria-selected`: đây là nút BẬT/TẮT hai trạng
 * thái, không phải lựa chọn trong một nhóm.
 */
@Component({
  standalone: true,
  imports: [OlChart],
  template: `<ol-chart type="line" [series]="s" [showLegend]="true" />`,
})
class Host {
  s = [
    { name: 'A', data: [1, 2, 3] },
    { name: 'B', data: [3, 2, 1] },
  ];
}

describe('OlChart — chú giải dùng được bằng bàn phím', () => {
  let f: ComponentFixture<Host>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    f = TestBed.createComponent(Host);
    el = f.nativeElement as HTMLElement;
    f.detectChanges();
  });

  const legend = () =>
    [...el.querySelectorAll('button')].filter((b) => /^[AB]$/.test((b.textContent || '').trim()));

  it('đối chứng dương: chú giải thật sự hiện đủ 2 mục', () => {
    expect(legend().length).toBe(2);
  });

  it('mỗi mục là <button>, tab tới được', () => {
    for (const b of legend()) {
      expect(b.tagName).toBe('BUTTON');
      expect(b.getAttribute('tabindex')).not.toBe('-1');
    }
  });

  it('aria-pressed phản ánh chuỗi đang hiện hay đã ẩn', () => {
    expect(legend().map((b) => b.getAttribute('aria-pressed'))).toEqual(['true', 'true']);
  });

  it('bấm thì chuỗi bị ẩn và aria-pressed đảo', () => {
    legend()[0].click();
    f.detectChanges();
    expect(legend()[0].getAttribute('aria-pressed')).toBe('false');
    expect(legend()[1].getAttribute('aria-pressed')).toBe('true');
  });

  it('bấm lại thì hiện lại', () => {
    legend()[0].click();
    f.detectChanges();
    legend()[0].click();
    f.detectChanges();
    expect(legend()[0].getAttribute('aria-pressed')).toBe('true');
  });

  it('nhận tiêu điểm thật', () => {
    document.body.appendChild(el);
    legend()[0].focus();
    expect(document.activeElement).toBe(legend()[0]);
    el.remove();
  });
});
