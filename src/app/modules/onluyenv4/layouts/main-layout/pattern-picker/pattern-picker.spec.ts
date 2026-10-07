import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { HomePatternStore } from '../../../core/services/home-pattern.store';
import { PatternPicker } from './pattern-picker';

describe('PatternPicker', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ imports: [PatternPicker] });
  });

  const mount = () => {
    const fixture = TestBed.createComponent(PatternPicker);
    fixture.detectChanges();
    return { fixture, cmp: fixture.componentInstance, el: fixture.nativeElement as HTMLElement };
  };

  it('đối chứng dương: gập là một nút "Hoạ tiết"; mở ra có ô chọn 21 kiểu (môn học + 20)', () => {
    const { fixture, cmp, el } = mount();
    expect(el.textContent).toContain('Hoạ tiết');
    cmp.open.set(true);
    fixture.detectChanges();
    expect(el.textContent).toContain('Thử hoạ tiết nền');
    expect(cmp.options).toHaveLength(21);
    expect(cmp.options[0].value).toBe('subjects');
  });

  it('‹ › đổi kiểu vòng tròn; chọn kiểu kit thì hiện thanh độ đậm', () => {
    const { fixture, cmp, el } = mount();
    const store = TestBed.inject(HomePatternStore);
    cmp.open.set(true);
    fixture.detectChanges();
    expect(el.querySelector('ol-range')).toBeNull(); // môn học: không chỉnh độ đậm
    cmp.step(1);
    fixture.detectChanges();
    expect(store.setting().type).toBe('lines');
    expect(el.querySelector('ol-range')).toBeTruthy();
    cmp.step(-1);
    cmp.step(-1);
    expect(store.setting().type).toBe('technology-top');
  });

  it('thanh độ đậm theo %, "Về hoạ tiết cũ" đặt lại', () => {
    const { cmp } = mount();
    const store = TestBed.inject(HomePatternStore);
    cmp.selectType('tech');
    cmp.setOpacityPercent(20);
    expect(store.setting()).toEqual({ type: 'tech', opacity: 0.2 });
    cmp.reset();
    expect(store.setting().type).toBe('subjects');
  });
});
