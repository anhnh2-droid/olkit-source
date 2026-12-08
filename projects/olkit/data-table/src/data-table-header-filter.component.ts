import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
  type TemplateRef,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { OlIcon } from '@edmicro/olkit-icons';
import { OlPopover } from '@edmicro/olkit/popover';

import type { DataTableFilterContext } from './data-table-templates';
import type { DataTableColumn } from './data-table.types';

/**
 * Nút phễu trong tiêu đề cột + bảng nổi lọc (`ol-popover`) chứa template
 * `olDataTableFilter` của app. Nội bộ của `ol-data-table` (vẫn export để test
 * và app dựng tiêu đề riêng dùng lại).
 *
 * Vì sao dùng `ol-popover` chứ không tự vẽ như menu dòng: popover đã có treo
 * ra body, flip/shift, Escape qua ngăn xếp lớp nổi (chỉ lớp trên cùng đóng —
 * bảng nằm trong ngăn kéo thì Esc đóng bảng nổi lọc, KHÔNG đóng ngăn kéo),
 * bấm ngoài theo cây logic (ô `ol-select` trong bảng nổi không làm nó đóng)
 * và Tab vào/ra panel.
 *
 * "Ẩn cột" là một nút ở CUỐI bảng nổi lọc (như ds-admin `ColumnHeader`), không
 * phải nút riêng trong tiêu đề: tiêu đề hẹp (cột 90px) không chứa nổi hai nút
 * 32px cạnh nhãn. Cột không có template lọc thì ẩn qua menu Cột của toolbar.
 */
@Component({
  selector: 'ol-data-table-header-filter',
  standalone: true,
  imports: [NgTemplateOutlet, OlIcon, OlPopover],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'inline-flex shrink-0 normal-case tracking-normal font-normal',
    '[attr.data-ol-data-table-filter]': 'column().key',
  },
  template: `
    <ol-popover
      [title]="'Lọc theo ' + column().label"
      [headingLevel]="headingLevel()"
      [(isOpen)]="open"
      [class]="popoverClass()"
    >
      <span trigger [class]="triggerClass()" data-ol-data-table-filter-button>
        <ol-icon name="data_table_filter" size="xs" aria-hidden="true" />
        @if (active()) {
          <span
            class="absolute end-1 top-1 size-2 rounded-full bg-brand ring-2 ring-brand-softer"
            aria-hidden="true"
            data-ol-data-table-filter-dot
          ></span>
        }
      </span>
      <div class="flex flex-col gap-3 text-start" data-ol-data-table-filter-panel>
        <ng-container *ngTemplateOutlet="template(); context: context()" />
        @if (hideable()) {
          <div class="-mx-4 -mb-3 border-t border-default px-1 py-1">
            <button
              type="button"
              [class]="hideButtonClass()"
              data-ol-data-table-hide-column
              (click)="onHide()"
            >
              <ol-icon name="data_table_hide" size="sm" aria-hidden="true" />
              Ẩn cột
            </button>
          </div>
        }
      </div>
    </ol-popover>
  `,
})
export class OlDataTableHeaderFilter {
  private readonly host: ElementRef<HTMLElement>;

  readonly column = input.required<DataTableColumn>();
  readonly template = input.required<TemplateRef<DataTableFilterContext>>();
  readonly values = input<readonly unknown[]>([]);
  readonly options = input<readonly unknown[]>([]);
  /** Cột không `required` → có mục "Ẩn cột". */
  readonly hideable = input<boolean>(false);
  /** Khối hẹp (cảm ứng): nút 44px thay vì 32px. */
  readonly touch = input<boolean>(false);
  readonly headingLevel = input<1 | 2 | 3 | 4 | 5 | 6>(3);

  /** Ghi giá trị lọc mới của cột (mảng rỗng = bỏ lọc). */
  readonly valuesChange = output<readonly unknown[]>();
  /** Bấm "Ẩn cột" (bảng nổi đã đóng). */
  readonly hide = output<void>();

  protected readonly open = signal(false);
  private readonly popover = viewChild.required(OlPopover);

  protected readonly active = computed(() => this.values().length > 0);

  constructor() {
    this.host = inject(ElementRef);

    // `ol-popover` tự vẽ nút trigger, không nhận `aria-label` từ ngoài: ghi
    // thẳng lên nút đó sau mỗi lượt vẽ. Popover gắn `aria-expanded` +
    // `aria-haspopup` — nút mở bảng nổi đã có `aria-expanded` thì KHÔNG thêm
    // `aria-pressed` (hai trạng thái chồng nhau, vai trò nút thành mơ hồ:
    // bật/tắt hay mở bảng nổi). "Đang lọc" đi qua `aria-description`.
    afterRenderEffect({
      write: () => {
        const button = this.triggerButton();
        if (!button) return;
        const active = this.active();
        const count = this.values().length;
        button.setAttribute('aria-label', `Lọc cột ${this.column().label}`);
        if (active) button.setAttribute('aria-description', `Đang lọc ${count} giá trị`);
        else button.removeAttribute('aria-description');
      },
    });
  }

  private triggerButton(): HTMLButtonElement | null {
    return this.host.nativeElement.querySelector<HTMLButtonElement>(
      ':scope > ol-popover > div > button',
    );
  }

  protected readonly context = computed<DataTableFilterContext>(() => ({
    $implicit: this.values(),
    column: this.column(),
    options: this.options(),
    setValues: (values) => this.valuesChange.emit([...(values ?? [])]),
    clear: () => this.valuesChange.emit([]),
    close: () => this.close(),
  }));

  /** Đóng bảng nổi và trả tiêu điểm về nút phễu. */
  close(): void {
    this.popover().close();
    this.triggerButton()?.focus();
  }

  protected onHide(): void {
    this.popover().close();
    this.hide.emit();
  }

  /**
   * Nút trigger của `ol-popover` là `button.p-0` bọc nội dung — vòng focus
   * mặc định của nó (`ring-brand-subtle`) chỉ ~1,4:1 trên nền tiêu đề, nên
   * thêm outline brand như nút sắp xếp. Bám đúng `> div > button` để không
   * dính vào nút trong panel (panel vẽ trong host trước khi treo ra body).
   */
  protected readonly popoverClass = computed(() =>
    [
      'inline-flex',
      '[&>div]:flex',
      '[&>div>button]:flex [&>div>button]:rounded-base',
      '[&>div>button:focus-visible]:outline-2 [&>div>button:focus-visible]:outline-offset-0 [&>div>button:focus-visible]:outline-brand',
      // Bù chiều cao nút vào đệm của `th`: tiêu đề giữ 40px ở khối rộng.
      '-my-2',
    ].join(' '),
  );

  protected readonly triggerClass = computed(() =>
    [
      'relative inline-flex items-center justify-center rounded-base transition-colors',
      'hover:bg-neutral-tertiary-medium hover:text-heading',
      this.active() ? 'text-fg-brand' : 'text-body-subtle',
      this.touch() ? 'size-11' : 'size-8',
    ].join(' '),
  );

  protected readonly hideButtonClass = computed(() =>
    [
      'flex w-full items-center gap-2 rounded-base px-3 text-sm text-body transition-colors',
      'hover:bg-neutral-tertiary-medium hover:text-heading',
      'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand',
      this.touch() ? 'min-h-11' : 'min-h-9',
    ].join(' '),
  );
}
