import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  forwardRef,
  inject,
  input,
  model,
} from '@angular/core';
import { OlInput } from '../forms/input/input.component';
import { OlIcon } from '../icon/icon.component';
import { OlDropdown } from './dropdown.component';

/**
 * Ô tìm ở đầu menu — Figma `ol-dropdown-header` Type=Form (1149:39893): một
 * `ol-input` cỡ sm có icon tìm, đặt trên danh sách (`ol-dropdown` Type=Users,
 * Type=With scroll).
 *
 * Component KHÔNG tự lọc: mục trong menu do nơi dùng chiếu vào, có thể lấy từ
 * máy chủ, nên nơi dùng lọc theo `query` rồi hiện `ol-dropdown-state` khi rỗng
 * hoặc đang tải.
 *
 * Bàn phím: ↓ xuống mục đầu, Enter chọn mục đầu còn bấm được. Esc do
 * `ol-dropdown` lo (đóng + trả tiêu điểm về nút mở).
 *
 * `sticky`: menu dài có `menuClass="max-h-… overflow-y-auto"` thì ô tìm đứng
 * yên trên đỉnh khi cuộn danh sách. `-top-2 -mt-2 pt-2` phủ luôn đệm 8px của
 * menu, để mục cuộn qua không lộ ra phía trên ô tìm.
 */
@Component({
  selector: 'ol-dropdown-search',
  standalone: true,
  imports: [OlInput, OlIcon],
  template: `
    <div class="sticky -top-2 z-10 -mt-2 bg-neutral-primary pt-2" (keydown)="onKeydown($event)">
      <ol-input
        size="sm"
        [leftIcon]="true"
        [clearable]="true"
        [placeholder]="placeholder()"
        [ariaLabel]="ariaLabel() || placeholder()"
        [(value)]="query"
      >
        <ol-icon leftIcon name="magnifer" size="sm" />
      </ol-input>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class OlDropdownSearch {
  readonly query = model<string>('');
  readonly placeholder = input<string>('Tìm kiếm');
  readonly ariaLabel = input<string>('');
  /** Mở menu thì đưa tiêu điểm vào ô tìm — người mở menu có ô tìm là để gõ. */
  readonly autofocus = input<boolean>(true);
  /** Đóng menu thì xoá từ khoá, lần mở sau thấy lại đủ danh sách. */
  readonly clearOnClose = input<boolean>(true);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly dropdown = inject(
    forwardRef(() => OlDropdown),
    { optional: true },
  );

  constructor() {
    effect(() => {
      const open = this.dropdown?.isOpen();
      if (open === undefined) return;
      if (open && this.autofocus()) {
        // Menu vừa bỏ `hidden` trong cùng lượt vẽ — chờ một nhịp mới focus được.
        setTimeout(() => this.field()?.focus());
      } else if (!open && this.clearOnClose()) {
        this.query.set('');
      }
    });
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key !== 'ArrowDown' && event.key !== 'Enter') return;
    const first = this.firstItem();
    if (!first) return;
    event.preventDefault();
    if (event.key === 'ArrowDown') first.focus();
    else first.click();
  }

  private field(): HTMLInputElement | null {
    return this.host.nativeElement.querySelector('input');
  }

  /**
   * Mục đầu còn bấm được trong CÙNG menu — bỏ qua mục khoá. Tính cả
   * `menuitemcheckbox`/`menuitemradio` (menu chọn nhiều, chọn một).
   */
  private firstItem(): HTMLElement | null {
    const menu = this.host.nativeElement.closest('[role="menu"]');
    return (
      menu?.querySelector<HTMLElement>(
        ':is([role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]):not([aria-disabled="true"])',
      ) ?? null
    );
  }
}
