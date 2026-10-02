import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { OlIconShape } from '@edmicro/olkit';
import { beforeEach, describe, expect, it } from 'vitest';
import { HomeroomKpiCardComponent } from './homeroom-kpi-card.component';

/**
 * Thẻ số liệu màn Báo cáo bài tập: ô icon màu + nhãn · số lớn + đơn vị · ghi chú.
 *
 * Đơn vị và ghi chú là tuỳ chọn — thẻ "Tỉ lệ nộp" không có đơn vị, nên chuỗi
 * rỗng phải BỎ HẲN phần tử chứ không để lại một `<span>` trống chiếm khoảng cách.
 */
describe('HomeroomKpiCardComponent', () => {
  let fixture: ComponentFixture<HomeroomKpiCardComponent>;
  let el: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HomeroomKpiCardComponent],
      providers: [provideZonelessChangeDetection()],
    });
    fixture = TestBed.createComponent(HomeroomKpiCardComponent);
    el = fixture.nativeElement;
    fixture.componentRef.setInput('icon', 'solar:clipboard-list-bold-duotone');
    fixture.componentRef.setInput('label', 'Bài đã giao');
    fixture.componentRef.setInput('value', '85');
  });

  const render = () => fixture.detectChanges();
  const valueSpan = () => el.querySelector('p.mt-3 > span') as HTMLElement;
  const unitSpan = () => el.querySelector('p.mt-3 > span + span');
  const note = () => el.querySelector('p.mt-1');

  it('đối chứng dương: hiện đủ nhãn, số, đơn vị và ghi chú', () => {
    fixture.componentRef.setInput('unit', 'bài');
    fixture.componentRef.setInput('note', '8 môn · 01/09 – 30/09');
    render();
    expect(el.textContent).toContain('Bài đã giao');
    expect(valueSpan().textContent!.trim()).toBe('85');
    expect(unitSpan()?.textContent!.trim()).toBe('bài');
    expect(note()?.textContent!.trim()).toBe('8 môn · 01/09 – 30/09');
  });

  it('đơn vị và ghi chú rỗng thì không dựng phần tử nào cho chúng', () => {
    fixture.componentRef.setInput('value', '72%');
    render();
    expect(valueSpan().textContent!.trim()).toBe('72%');
    expect(el.querySelectorAll('p.mt-3 > span')).toHaveLength(1);
    expect(unitSpan()).toBeNull();
    expect(note()).toBeNull();
  });

  it('valueClass tô màu số lớn, mặc định là text-fg-brand', () => {
    render();
    expect(valueSpan().classList).toContain('text-fg-brand');

    fixture.componentRef.setInput('valueClass', 'text-fg-danger');
    render();
    expect(valueSpan().classList).toContain('text-fg-danger');
    expect(valueSpan().classList).not.toContain('text-fg-brand');
    // Class tĩnh của số lớn vẫn giữ khi gộp với [class].
    expect(valueSpan().classList).toContain('text-xl');
  });

  it('ol-icon-shape nhận đúng icon và màu, ô vuông cỡ sm', () => {
    fixture.componentRef.setInput('icon', 'solar:danger-triangle-bold-duotone');
    fixture.componentRef.setInput('iconColor', 'red');
    render();
    const shape = fixture.debugElement.query(By.directive(OlIconShape))
      .componentInstance as OlIconShape;
    expect(shape.icon()).toBe('solar:danger-triangle-bold-duotone');
    expect(shape.color()).toBe('red');
    expect(shape.type()).toBe('square');
    expect(shape.size()).toBe('sm');
  });

  it('không truyền iconColor thì ô icon màu brand', () => {
    render();
    const shape = fixture.debugElement.query(By.directive(OlIconShape))
      .componentInstance as OlIconShape;
    expect(shape.color()).toBe('brand');
  });
});
