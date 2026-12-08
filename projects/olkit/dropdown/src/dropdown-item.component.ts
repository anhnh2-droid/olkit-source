import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  HostBinding,
  inject,
  input,
  output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { OlIcon } from '@edmicro/olkit-icons';
import { OlDropdown } from './dropdown.component';

@Component({
  selector: 'ol-dropdown-item',
  standalone: true,
  imports: [CommonModule, RouterModule, OlIcon],
  templateUrl: './dropdown-item.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlDropdownItem {
  @HostBinding('class') get hostClasses() {
    const isHorizontal = this.parentDropdown?.displayMode() === 'horizontal';
    return isHorizontal ? 'block w-fit' : 'block w-full';
  }
  readonly routerLink = input<string | any[] | null>(null);
  readonly href = input<string | null>(null);
  readonly icon = input<string | null>(null);
  readonly label = input<string | null>(null);
  readonly secondaryText = input<string | null>(null);
  readonly kbd = input<string | null>(null);
  readonly suffixIcon = input<string | null>(null);
  readonly selected = input<boolean>(false);
  readonly active = input<boolean>(false);
  readonly danger = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly customClass = input<string>('');

  readonly itemClick = output<MouseEvent>();

  private readonly parentDropdown = inject(
    forwardRef(() => OlDropdown),
    { optional: true },
  );

  readonly isItemActive = computed(() => this.selected() || this.active());

  /**
   * Hình học theo Figma `ol-dropdown-item` (node 1149:39652, đo 2026-09-28):
   * lề 8px bốn cạnh (`px-2 py-2`, cao 36px), icon 16px cách chữ 6px, bo 8px
   * (`rounded` = `--radius: 8px`), chữ 14px medium. Bản trước `px-3` (12px),
   * icon cách chữ 10px, bo 6px.
   *
   * Độ đậm nằm TRONG từng nhánh, không gắn vô điều kiện — hai class cùng thuộc
   * tính thì thắng thua theo thứ tự luật CSS, không theo thứ tự trong chuỗi.
   *
   * Trạng thái đang chọn: Figma KHÔNG vẽ (chỉ có Initial / Hover / Disabled).
   * Bản trước tự đặt `bg-brand-softer` (#F5F8FF trên nền trắng — gần như không
   * thấy, báo 2026-09-28). Nay `bg-brand-soft` (#E3EAFF) + chữ brand đậm.
   */
  readonly itemClasses = computed(() => {
    const isHorizontal = this.parentDropdown?.displayMode() === 'horizontal';
    return [
      `${isHorizontal ? 'w-fit' : 'w-full'} flex items-center justify-between gap-3 px-2 py-2 text-sm rounded transition-colors cursor-pointer text-left whitespace-nowrap shrink-0`,
      this.danger()
        ? 'font-medium text-fg-danger hover:bg-danger-soft'
        : this.isItemActive()
          ? 'font-semibold bg-brand-soft text-fg-brand-strong'
          : 'font-medium text-body hover:text-heading hover:bg-neutral-tertiary-medium',
      this.disabled() ? 'opacity-40 pointer-events-none cursor-not-allowed' : '',
      this.customClass(),
    ]
      .filter(Boolean)
      .join(' ');
  });

  handleClick(event: MouseEvent): void {
    if (this.disabled()) return;
    this.itemClick.emit(event);
    if (
      this.parentDropdown &&
      (this.parentDropdown.autoClose() === true || this.parentDropdown.autoClose() === 'inside')
    ) {
      this.parentDropdown.hide();
    }
  }
}
