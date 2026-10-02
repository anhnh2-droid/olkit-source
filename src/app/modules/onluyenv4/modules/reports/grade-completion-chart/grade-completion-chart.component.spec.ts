import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { buildClassesReport } from '../../../common/models/report-builder';
import { GradeBar, GradeCompletionChartComponent } from './grade-completion-chart.component';

/** Cột của Khối 10 ở Học kỳ I — dựng y như `ReportsComponent.gradeCharts`. */
function grade10Bars(selectedId: string | null = null): GradeBar[] {
  return buildClassesReport('sem_1')
    .classes.filter((c) => c.grade === 10)
    .map((c) => ({
      id: c.classId,
      name: c.name,
      completionPct: c.completionPct,
      avgScore: c.avgScore,
      selected: c.classId === selectedId,
    }));
}

describe('GradeCompletionChartComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [GradeCompletionChartComponent],
      providers: [provideZonelessChangeDetection()],
    });
  });

  function render(bars: GradeBar[], decimalSeparator?: string) {
    const fixture = TestBed.createComponent(GradeCompletionChartComponent);
    fixture.componentRef.setInput('label', 'Khối 10');
    fixture.componentRef.setInput('bars', bars);
    if (decimalSeparator !== undefined) {
      fixture.componentRef.setInput('decimalSeparator', decimalSeparator);
    }
    fixture.detectChanges();
    return fixture;
  }

  const buttons = (el: HTMLElement) => [...el.querySelectorAll<HTMLButtonElement>('button')];

  it('đối chứng dương: tiêu đề có tên khối, mỗi lớp một nút cột', () => {
    const bars = grade10Bars();
    const el = render(bars).nativeElement as HTMLElement;
    expect(el.querySelector('h2')?.textContent).toContain('Thực hiện nhiệm vụ · Khối 10');
    expect(bars).toHaveLength(5);
    expect(buttons(el).map((b) => b.textContent?.trim().split(/\s+/).pop())).toEqual(
      bars.map((b) => b.name),
    );
  });

  it('nhãn đọc màn hình có % hoàn thành và điểm TB dấu phẩy', () => {
    const bars = grade10Bars();
    const first = bars[0];
    const label = buttons(render(bars).nativeElement)[0].getAttribute('aria-label');
    const score = first.avgScore!.toFixed(1).replace('.', ',');
    expect(label).toBe(
      `Lớp ${first.name}: hoàn thành ${first.completionPct}%, điểm trung bình ${score}`,
    );
  });

  /** Hai trục chung một lưới: 7,5 điểm vẽ ở 75% chiều cao. */
  it('cột hoàn thành cao đúng %, cột điểm cao điểm × 10 %', () => {
    const bars = grade10Bars();
    const btn = buttons(render(bars).nativeElement)[0];
    const pctBar = btn.querySelector<HTMLElement>('.bg-brand')!;
    const scoreBar = btn.querySelector<HTMLElement>('.bg-warning')!;
    expect(pctBar.style.height).toBe(`${bars[0].completionPct}%`);
    expect(parseFloat(scoreBar.style.height)).toBeCloseTo(bars[0].avgScore! * 10);
  });

  it('lớp chưa có điểm hiện "—" và cột điểm cao 0, không bịa 0 điểm', () => {
    const bars = grade10Bars();
    bars[1] = { ...bars[1], avgScore: null };
    const btn = buttons(render(bars).nativeElement)[1];
    expect(btn.getAttribute('aria-label')).toContain('điểm trung bình —');
    expect(btn.querySelector<HTMLElement>('.bg-warning')!.style.height).toBe('0%');
    expect(btn.querySelector('.bg-warning')?.textContent?.trim()).toBe('—');
  });

  it('chỉ lớp đang chọn có aria-pressed="true"; bấm cột phát id lớp', () => {
    const fixture = render(grade10Bars('cls_10a3'));
    const all = buttons(fixture.nativeElement);
    expect(all.map((b) => b.getAttribute('aria-pressed'))).toEqual([
      'false',
      'false',
      'true',
      'false',
      'false',
    ]);

    const emitted: string[] = [];
    fixture.componentInstance.barSelect.subscribe((id) => emitted.push(id));
    all[1].click();
    expect(emitted).toEqual(['cls_10a2']);
  });

  it('dấu thập phân theo môn: "." thì nhãn dùng dấu chấm', () => {
    const bars = grade10Bars();
    const label = buttons(render(bars, '.').nativeElement)[0].getAttribute('aria-label');
    expect(label).toContain(`điểm trung bình ${bars[0].avgScore!.toFixed(1)}`);
  });
});
