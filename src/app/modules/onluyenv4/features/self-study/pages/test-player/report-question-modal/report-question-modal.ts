import { ChangeDetectionStrategy, Component, model, output, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlCheckbox } from '@edmicro/olkit/checkbox';
import { OlSelect, type SelectOption } from '@edmicro/olkit/select';
import { OlTextarea } from '@edmicro/olkit/forms-textarea';
import { OlModal, OlModalHeader } from '@edmicro/olkit/modal';
import type { ReportQuestionBody } from '../../../../../shared/models/test.types';

/** Nội dung người dùng gửi — trang ghép thêm `stepId`, `numberQuestion`. */
export type ReportDraft = Pick<ReportQuestionBody, 'error' | 'contentReport'>;

/**
 * "Báo lỗi câu hỏi" — Figma Kiểm tra KHÔNG vẽ; dựng theo MODAL-09 của đặc tả
 * (`docs-ol-web/16-ui-spec`). Loại lỗi đúng enum `postReport.error` của API.
 */
@Component({
  selector: 'app-report-question-modal',
  standalone: true,
  imports: [OlModal, OlSelect, OlTextarea, OlButton],
  templateUrl: './report-question-modal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReportQuestionModal {
  readonly isOpen = model<boolean>(false);
  readonly send = output<ReportDraft>();

  protected readonly errorTypes: SelectOption[] = [
    { label: 'Nội dung câu hỏi', value: 0 },
    { label: 'Đáp án', value: 1 },
    { label: 'Hình ảnh', value: 2 },
    { label: 'Học liệu', value: 3 },
  ];
  protected readonly errorType = signal<0 | 1 | 2 | 3>(0);
  protected readonly content = signal<string>('');

  protected submit(): void {
    this.send.emit({ error: this.errorType(), contentReport: this.content().trim() });
  }

  protected reset(): void {
    this.errorType.set(0);
    this.content.set('');
  }
}
