import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { OlIcon } from '../../icon/icon.component';
import {
  FIELD_ASTERISK,
  FIELD_LABEL,
  FIELD_LABEL_GAP,
  FIELD_MIN_HEIGHT,
  type FieldSize,
} from './field-tokens';

/**
 * Nhãn PHÍA TRÊN ô nhập — dùng chung cho mọi ô của họ form.
 *
 * Trước đây tám component tự chép tay cùng một đoạn markup (khối `div` +
 * `<label>` + dấu `*` + icon trợ giúp), và nó trôi thành ba phiên bản:
 * `inline-flex … mb-1.5` (input, textarea, select, autocomplete, timepicker),
 * `block mb-1.5` (tag-input), `flex` trong khung `gap-1.5` (datepicker, khoảng
 * ngày). Class lấy từ `FIELD_LABEL` / `FIELD_LABEL_GAP` / `FIELD_ASTERISK` —
 * ba token sinh ra để dùng chung nhưng chưa ô nào dùng.
 *
 * Nhãn NỔI (trong khung) là việc của `OlFieldFrame`; hai thứ loại trừ nhau.
 *
 * `beside`: nhãn đứng BÊN TRÁI ô (host đặt `labelPosition="left"`, khung
 * ngoài là lưới `FIELD_LABEL_BESIDE`). Hàng nhãn cao bằng ô theo cỡ để chữ
 * căn giữa dọc với ô một dòng; chữ dài xuống dòng trong cột nhãn.
 */
@Component({
  selector: 'ol-field-label',
  standalone: true,
  imports: [OlIcon],
  template: `
    <div [class]="rowClasses()">
      <label [attr.for]="forId() || null" [attr.id]="labelId() || null" [class]="labelClasses">
        <span>{{ text() }}</span>
        @if (required()) {
          <span [class]="asteriskClasses">*</span>
        }
        @if (helpIcon()) {
          <span
            class="inline-flex cursor-help items-center text-body-subtle hover:text-heading"
            [title]="helpTooltip() || 'Trợ giúp'"
          >
            <ol-icon name="question-circle" size="xs" />
          </span>
        }
      </label>
    </div>
  `,
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlFieldLabel {
  readonly text = input.required<string>();
  /** Id ô nhập — `<label for>`. */
  readonly forId = input<string>('');
  /** Id của nhãn — cho combobox `div` nối `aria-labelledby` (không nhận `for`). */
  readonly labelId = input<string>('');
  readonly required = input<boolean>(false);
  /** Icon `?` cạnh nhãn, kèm `helpTooltip` khi rê chuột. */
  readonly helpIcon = input<boolean>(false);
  readonly helpTooltip = input<string>('');
  /**
   * Bỏ lề dưới — cho host đặt nhãn trong khung `flex-col gap-1.5` (datepicker,
   * khoảng ngày): khung đã tạo khoảng cách, thêm `mb-1.5` là thành 12px.
   */
  readonly flush = input<boolean>(false);
  /** Nhãn bên trái ô, cùng hàng. */
  readonly beside = input<boolean>(false);
  /** Cỡ ô — chỉ dùng khi `beside`, để hàng nhãn cao bằng ô. */
  readonly size = input<FieldSize>('base');

  protected readonly labelClasses = FIELD_LABEL;
  protected readonly asteriskClasses = FIELD_ASTERISK;
  protected readonly rowClasses = computed(() => {
    if (this.beside()) return `flex items-center ${FIELD_MIN_HEIGHT[this.size()]}`;
    return `flex items-center justify-between${this.flush() ? '' : ` ${FIELD_LABEL_GAP}`}`;
  });
}
