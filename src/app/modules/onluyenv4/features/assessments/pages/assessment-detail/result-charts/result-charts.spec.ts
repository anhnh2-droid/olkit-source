import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { answerBreakdown, assessmentStudents } from '../../../../../core/data/assessments-data';
import { AssessmentStore } from '../../../../../core/services/assessment.store';
import { ResultCharts } from './result-charts';

describe('ResultCharts', () => {
  function render() {
    const task = TestBed.inject(AssessmentStore).find('m-1')!.task;
    const fixture = TestBed.createComponent(ResultCharts);
    fixture.componentRef.setInput('students', assessmentStudents(task));
    fixture.componentRef.setInput('submitted', task.submitted);
    fixture.componentRef.setInput('total', task.total);
    fixture.componentRef.setInput('breakdown', answerBreakdown(task));
    fixture.detectChanges();
    return fixture.componentInstance;
  }

  it('tỉ lệ nộp bài = đã nộp / sĩ số', () => {
    const c = render();
    expect(c.submitRate()).toBe(20);
    expect(c.submitSubtitle()).toBe('Đã nộp 1/5 học sinh được giao');
  });

  it('biểu đồ theo học sinh: một cột mỗi học sinh', () => {
    const c = render();
    expect(c.rateSeries()[0].data).toHaveLength(c.names().length);
  });

  it('biểu đồ đúng sai: bốn nhóm theo thứ tự Figma', () => {
    expect(
      render()
        .breakdownSeries()
        .map((s) => s.name),
    ).toEqual(['Làm đúng', 'Làm sai', 'Đúng một phần', 'Bỏ qua']);
  });
});
