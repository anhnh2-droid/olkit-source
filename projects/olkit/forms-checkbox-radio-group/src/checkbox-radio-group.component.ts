import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Xếp dọc, xếp ngang, hay lưới nhiều cột. */
export type ChoiceGroupLayout = 'stack' | 'row' | 'grid';

/**
 * Khung nhóm các `ol-checkbox-radio-form` — khớp Figma
 * `ol-checkbox-radio-group` (#1149:55022).
 *
 * Figma khai đúng **một** trục `Type` với 10 giá trị và **không property nào
 * khác**, tức đây là khung trưng bày chứ không phải một API — hệt
 * `ol-toggle-group`. Mười giá trị ấy chỉ khác nhau ở cách xếp:
 *
 *   xếp dọc     `Default` · `Cards` · `Card + Icon` · `Advanced` ·
 *               `With numbers` · `With avatar` · `With description`
 *   xếp ngang   `Only icons` · `Small cards grid`
 *   lưới        `Big cards grid`
 *
 * Phần còn lại của mười giá trị đó là nội dung từng thẻ, do
 * `ol-checkbox-radio-form` quyết định, không phải việc của khung.
 *
 * Nên ở đây chỉ giữ đúng phần component hoá được: hướng xếp, số cột, khoảng
 * cách 16px, và vai trò nhóm mà bộ đọc màn hình cần.
 */
export type OlCheckboxRadioGroupRole = 'group' | 'radiogroup';

@Component({
  selector: 'ol-checkbox-radio-group',
  standalone: true,
  template: `
    @if (label()) {
      <p class="mb-2 text-sm font-medium text-heading">{{ label() }}</p>
    }

    <div [attr.role]="role()" [attr.aria-label]="label() || null" [class]="listClasses()">
      <ng-content />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlCheckboxRadioGroup {
  /** Tiêu đề nhóm. Rỗng thì không render, nhưng nhóm vẫn giữ vai trò. */
  readonly label = input<string>('');

  readonly layout = input<ChoiceGroupLayout>('stack');

  /** Số cột khi `layout='grid'`. Figma `Big cards grid` để 2 cột. */
  readonly columns = input<number>(2);

  /** `radiogroup` khi các thẻ bên trong chỉ chọn được một. */
  readonly role = input<OlCheckboxRadioGroupRole>('group');

  /**
   * Tên class phải viết NGUYÊN VĂN trong mã. Tailwind v4 quét mã nguồn dạng
   * chữ để sinh CSS, nên `grid-cols-${n}` ghép lúc chạy sẽ không có luật nào
   * được sinh ra — class có trong DOM mà không có CSS, trông y như đúng.
   */
  private static readonly COLUMN_CLASSES: Record<number, string> = {
    1: 'grid-cols-1',
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-4',
    5: 'grid-cols-5',
    6: 'grid-cols-6',
  };

  readonly listClasses = computed(() => {
    if (this.layout() === 'row') return 'flex flex-wrap gap-4';
    if (this.layout() === 'grid') {
      const cols = OlCheckboxRadioGroup.COLUMN_CLASSES[this.columns()] ?? 'grid-cols-2';
      return `grid gap-4 ${cols}`;
    }
    return 'flex flex-col gap-4';
  });
}
