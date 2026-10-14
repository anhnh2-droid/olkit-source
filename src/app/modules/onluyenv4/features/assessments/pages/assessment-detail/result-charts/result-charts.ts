import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { OlChart, type ChartSeries } from '@edmicro/olkit';
import type {
  AnswerBreakdown,
  AssessmentStudentResult,
} from '../../../../../shared/models/assessment.types';
import {
  averageCorrectRate,
  submissionRate,
} from '../../../../../shared/utils/assessment-students';

/**
 * Ba biểu đồ màn Quản lý bài — Figma `889:15322` + `764:10759`.
 *
 * - Tỉ lệ làm đúng theo học sinh (cột) · Tỉ lệ nộp bài (gauge) — cùng hàng
 *   trên khối rộng, xếp dọc trên khối hẹp.
 * - Tỉ lệ đúng sai theo môn (cột chồng, 4 nhóm) — hết bề ngang.
 *
 * `ol-chart` không vẽ được đường trung bình đứt nét đè lên cột như Figma →
 * ghi trung bình lớp ở dòng phụ đề (xem `docs/pages/assessments.md` mục Còn nợ).
 */
@Component({
  selector: 'app-result-charts',
  standalone: true,
  imports: [OlChart],
  templateUrl: './result-charts.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResultCharts {
  readonly students = input.required<AssessmentStudentResult[]>();
  readonly submitted = input.required<number>();
  readonly total = input.required<number>();
  readonly breakdown = input.required<AnswerBreakdown>();

  readonly names = computed(() => this.students().map((s) => s.name));
  readonly rateSeries = computed<ChartSeries[]>(() => [
    {
      name: 'Tỉ lệ làm đúng',
      data: this.students().map((s) => s.correctRate),
      color: 'var(--color-brand)',
    },
  ]);
  readonly rateSubtitle = computed(() => `Trung bình lớp: ${averageCorrectRate(this.students())}%`);

  readonly submitRate = computed(() => submissionRate(this.submitted(), this.total()));
  readonly submitSubtitle = computed(
    () => `Đã nộp ${this.submitted()}/${this.total()} học sinh được giao`,
  );

  readonly breakdownSeries = computed<ChartSeries[]>(() => {
    const b = this.breakdown();
    return [
      { name: 'Làm đúng', data: b.correct, color: 'var(--color-violet-500)' },
      { name: 'Làm sai', data: b.wrong, color: 'var(--color-sky-400)' },
      { name: 'Đúng một phần', data: b.partial, color: 'var(--color-pink-400)' },
      { name: 'Bỏ qua', data: b.skipped, color: 'var(--color-rose-700)' },
    ];
  });
}
