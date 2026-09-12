import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { IconComponent } from '../../icon/icon.component';

/**
 * Nhãn cho ô nhập — khớp Figma `ol-label` (#1149:94727), trục
 * `Type=[Default | Required & icon | Two texts]`.
 *
 * Đo từ Figma: chữ chính 14px Medium `colors/text/text-heading`; dấu sao 14px
 * `colors/text/text-fg-danger` cách chữ 2px; icon trợ giúp 14px; chữ gợi ý
 * 12px Regular `colors/text/text-body-subtle`; khoảng cách giữa các nhóm 4px.
 *
 * Vì sao có component này: 13 component form đang tự dựng khối nhãn riêng, chia
 * ba lối class khác nhau (`inline-flex gap-1`, `block mb-1.5`, `block mb-2`).
 * `ol-label` gom một lối, các component kia dùng lại.
 *
 * Ba variant Figma tương ứng với tổ hợp input chứ không phải một trục riêng:
 *   Default           chỉ `label`
 *   Required & icon   thêm `required`/`showAsterisk` và `labelIcon`
 *   Two texts         thêm `hint`
 *
 * Figma còn một component set thứ hai, `ol-label-choice` (#1149:55119), dùng
 * cho checkbox/radio/toggle. Đo ra thì nó KHÔNG phải họ nhãn khác: cùng token,
 * cùng cỡ chữ, cùng khoảng cách (4px giữa nhóm chữ và icon, 2px giữa nhãn và
 * dấu sao). Khác đúng hai chỗ — không có `hint`, và thêm hai variant
 * `With number` / `With avatar`. Nên gộp vào đây thay vì dựng component mới:
 * con số đi qua input `number`, ảnh đại diện đi qua slot `[avatar]` để khỏi
 * nhân bản 12 input của `ol-avatar` (cùng lối với slot `[tags]` của
 * `ol-helper`). Figma đặt ảnh 18px, cách nhãn 10px.
 */
@Component({
  selector: 'ol-label',
  standalone: true,
  imports: [IconComponent],
  templateUrl: './label.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LabelComponent {
  /** Chữ chính. Rỗng thì không render gì. */
  readonly label = input<string>('');

  /** Id của ô nhập, đổ vào thuộc tính `for` để bấm nhãn là focus được ô. */
  readonly for = input<string>('');

  /**
   * Hai input cùng bật dấu sao, giữ cả hai vì mã hiện tại dùng lẫn lộn:
   * `required` mang nghĩa ràng buộc, `showAsterisk` chỉ là hiển thị.
   */
  readonly required = input<boolean>(false);
  readonly showAsterisk = input<boolean>(false);

  /** Icon dấu hỏi cuối nhãn (Figma: `question-circle` 14px). */
  readonly labelIcon = input<boolean>(false);
  /**
   * Tên icon, đổi được. Figma có property `Label icon style` dạng
   * INSTANCE_SWAP nên icon không cố định — code cứng một tên là thiếu so với
   * thiết kế.
   */
  readonly labelIconName = input<string>('question-circle');
  /** Chữ hiện khi rê chuột lên icon. */
  readonly labelTooltip = input<string>('');

  /** Chữ gợi ý bên phải — Figma variant `Two texts`, 12px, màu nhạt hơn. */
  readonly hint = input<string>('');

  /**
   * Con số bên phải — Figma `ol-label-choice` variant `With number` (14px
   * Regular `text-body`). Khung ở đó là `SPACE_BETWEEN` chứ không phải cách
   * nhau một khoảng cố định, nên có số thì nhãn giãn hết bề ngang.
   *
   * Nhận cả chuỗi lẫn số; `null` là không có. Dùng `!= null` để số 0 vẫn hiện.
   */
  readonly number = input<string | number | null>(null);

  readonly showAsteriskComputed = computed(() => this.required() || this.showAsterisk());
  readonly hasNumber = computed(() => this.number() != null && this.number() !== '');
}
