import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { ResultSidebar, type ResultSidebarModel } from './result-sidebar';

const MODEL: ResultSidebarModel = {
  score10: '8.0',
  sections: [
    { id: 's1', name: 'Phần 1', correct: 20, total: 22, earnedPoints: 40, totalPoints: 44 },
    { id: 's2', name: 'Phần 2', correct: 1, total: 2, earnedPoints: 3, totalPoints: 4 },
  ],
  stats: [
    { label: 'Số câu đúng', value: '21' },
    { label: 'Số câu sai', value: '2' },
    { label: 'Tổng số câu', value: '24' },
    { label: 'Điểm số', value: '43/48 điểm' },
    { label: 'Thời gian', value: '41 phút' },
    { label: 'Tốc độ', value: '0.6 câu/phút' },
    { label: 'Độ chính xác', value: '88%' },
  ],
  grids: [
    {
      id: 's1',
      name: 'Phần 1',
      cells: [
        { stepId: 't~0', number: 1, status: 'correct' },
        { stepId: 't~1', number: 2, status: 'wrong' },
        { stepId: 't~2', number: 3, status: 'unanswered' },
      ],
    },
    {
      id: 's2',
      name: 'Phần 2',
      cells: [
        { stepId: 't~22', number: 23, status: 'correct' },
        { stepId: 't~23', number: 24, status: 'wrong' },
      ],
    },
  ],
};

describe('ResultSidebar', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ResultSidebar],
      providers: [provideZonelessChangeDetection()],
    });
  });

  function render(model: ResultSidebarModel = MODEL, currentStepId = '') {
    const fixture = TestBed.createComponent(ResultSidebar);
    fixture.componentRef.setInput('model', model);
    fixture.componentRef.setInput('currentStepId', currentStepId);
    fixture.detectChanges();
    return fixture;
  }

  it('đối chứng dương: điểm lớn, điểm theo phần, thống kê, lưới 2 phần, legend, 3 link in', () => {
    const el: HTMLElement = render().nativeElement;
    expect(el.textContent).toContain('8.0');
    expect(el.textContent).toContain('/ 10');
    expect(el.textContent).toContain('Điểm theo phần'); // class uppercase chỉ đổi hiển thị
    expect(el.textContent).toContain('Phần 1');
    expect(el.textContent).toContain('40/44');
    expect(el.textContent).toContain('3/4');
    expect(el.querySelectorAll('ol-progress')).toHaveLength(2);
    expect(el.textContent).toContain('Thống kê'); // class uppercase chỉ đổi hiển thị
    expect(el.textContent).toContain('Số câu đúng');
    expect(el.textContent).toContain('43/48 điểm');
    expect(el.textContent).toContain('41 phút');
    expect(el.textContent).toContain('0.6 câu/phút');
    expect(el.textContent).toContain('88%');
    expect(el.textContent).toContain('Làm đúng');
    expect(el.textContent).toContain('Làm sai');
    expect(el.textContent).toContain('Bỏ qua');
    expect(el.textContent).toContain('In đề');
    expect(el.textContent).toContain('In đề và lời giải');
    expect(el.textContent).toContain('In đề và bảng đáp án');
  });

  it('lưới câu hỏi: 5 ô, nhãn trạng thái đúng/sai/chưa làm theo từng ô', () => {
    const el: HTMLElement = render().nativeElement;
    const aria = [...el.querySelectorAll('[role="listitem"] button')].map((b) =>
      b.getAttribute('aria-label'),
    );
    expect(aria).toHaveLength(5);
    expect(aria[0]).toBe('Câu 1, đúng');
    expect(aria[1]).toBe('Câu 2, sai');
    expect(aria[2]).toBe('Câu 3, chưa làm');
    expect(aria[3]).toBe('Câu 23, đúng');
    expect(aria[4]).toBe('Câu 24, sai');
  });

  it('bấm ô trong lưới phát select đúng stepId', () => {
    const fixture = render();
    let selected = '';
    fixture.componentInstance.select.subscribe((id) => (selected = id));
    const buttons = fixture.nativeElement.querySelectorAll('[role="listitem"] button');
    (buttons[1] as HTMLElement).click();
    expect(selected).toBe('t~1');
  });

  it('bấm "In đề" phát print đúng loại', () => {
    const fixture = render();
    let kind = '';
    fixture.componentInstance.print.subscribe((k) => (kind = k));
    const btn = [...fixture.nativeElement.querySelectorAll('button')].find((b: HTMLElement) =>
      b.textContent?.includes('In đề và lời giải'),
    ) as HTMLElement;
    btn.click();
    expect(kind).toBe('with-solutions');
  });

  it('thanh tiến trình theo phần: một màu cam duy nhất, cỡ base — không tô đỏ theo ngưỡng điểm', () => {
    const el: HTMLElement = render().nativeElement;
    const progresses = [...el.querySelectorAll('ol-progress')];
    expect(progresses).toHaveLength(2);
    for (const p of progresses) {
      // Màu cam (warning) cho mọi phần — kể cả phần 40/44 và 3/4.
      expect(p.querySelector('[class*="bg-warning-surface"]')).not.toBeNull();
      expect(p.querySelector('[class*="bg-danger-surface"]')).toBeNull();
      expect(p.querySelector('[class*="bg-success-surface"]')).toBeNull();
      // size="base" → thanh cao 10px (h-2.5), không còn h-1.5 của size sm.
      expect(p.querySelector('[class*="h-2.5"]')).not.toBeNull();
      expect(p.querySelector('[class*="h-1.5"]')).toBeNull();
    }
  });
});
