import { ChangeDetectionStrategy, Component, input, model, output, signal } from '@angular/core';
import { OlButton, OlModal, OlSelect, OlTextarea, type SelectOption } from '@edmicro/olkit';
import type { ReportQuestionBody } from '../../../../../data/api.types';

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
  template: `
    <ol-modal [(isOpen)]="isOpen" title="Báo lỗi câu hỏi" size="sm" (closed)="reset()">
      <div class="flex flex-col gap-4">
        <ol-select
          label="Loại lỗi"
          [options]="errorTypes"
          [value]="errorType()"
          [searchable]="false"
          [clearable]="false"
          (valueChange)="errorType.set($event)"
        />
        <ol-textarea
          label="Mô tả"
          placeholder="Ví dụ: đáp án B và C giống nhau"
          [rows]="4"
          [maxLength]="500"
          [showCharCount]="true"
          [value]="content()"
          (valueChange)="content.set($event)"
        />
      </div>
      <div footer>
        <ol-button color="secondary" (btnClick)="isOpen.set(false)">Huỷ</ol-button>
        <ol-button
          color="brand"
          [loading]="sending()"
          [disabled]="!content().trim()"
          (btnClick)="submit()"
        >
          Gửi báo lỗi
        </ol-button>
      </div>
    </ol-modal>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReportQuestionModalComponent {
  readonly isOpen = model<boolean>(false);
  readonly sending = input<boolean>(false);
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
