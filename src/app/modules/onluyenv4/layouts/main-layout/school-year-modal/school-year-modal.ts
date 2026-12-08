import { ChangeDetectionStrategy, Component, effect, inject, model, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlCheckboxRadioGroup } from '@edmicro/olkit/forms-checkbox-radio-group';
import { OlRadio } from '@edmicro/olkit/radio';
import { OlModal, OlModalHeader } from '@edmicro/olkit/modal';
import { NotifyService } from '../../../core/services/notify.service';
import { SchoolYearStore } from '../../../core/services/school-year.store';

/**
 * Popup "Đổi niên khoá" — chọn một trong 5 năm học gần nhất. Lưu vào
 * `SchoolYearStore` (ô niên khoá trên menu đổi theo); bấm Huỷ thì giữ nguyên.
 *
 * Lựa chọn tạm giữ trong `draft` cho tới khi bấm "Áp dụng" — mở lại popup
 * thì `draft` về đúng niên khoá đang dùng.
 */
@Component({
  selector: 'app-school-year-modal',
  standalone: true,
  imports: [OlModal, OlRadio, OlCheckboxRadioGroup, OlButton],
  templateUrl: './school-year-modal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SchoolYearModal {
  private readonly store = inject(SchoolYearStore);
  private readonly notify = inject(NotifyService);

  readonly isOpen = model(false);
  readonly options = this.store.options;
  readonly draft = signal<number>(this.store.start());

  constructor() {
    effect(() => {
      if (this.isOpen()) this.draft.set(this.store.start());
    });
  }

  apply(): void {
    this.store.select(this.draft());
    this.notify.success(`Đã chuyển sang niên khoá ${this.store.label()}.`);
    this.isOpen.set(false);
  }

  cancel(): void {
    this.isOpen.set(false);
  }
}
