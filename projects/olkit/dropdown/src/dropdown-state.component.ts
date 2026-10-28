import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type DropdownStateType = 'loading' | 'empty' | 'no-results';

/**
 * Trạng thái của menu khi KHÔNG có mục nào để hiện — Figma `ol-dropdown`
 * Type=Đang tải (5266:29107) · Rỗng (5266:29111) · Không có kết quả (5266:29114).
 *
 * Figma ghi: "Menu lấy dữ liệu từ máy chủ phải có đủ bốn trạng thái. Thiếu
 * Đang tải / Rỗng / Không có kết quả là lỗi hay gặp nhất ở ô tìm kiếm gợi ý."
 *
 * Đệm 24/16px, căn giữa. Đang tải: ba thanh xương cao 10px (thanh cuối ngắn
 * ~70%), cách 10px. Hai trạng thái chữ: tiêu đề 14px đậm vừa `text-heading`,
 * dòng phụ 12px `text-body-subtle`, cách 8px.
 *
 * `role="status"`: trình đọc màn hình báo khi danh sách vừa lọc ra rỗng —
 * người dùng gõ tìm không nhìn thấy menu thì vẫn biết không có kết quả.
 */
@Component({
  selector: 'ol-dropdown-state',
  standalone: true,
  template: `
    <div role="status" aria-live="polite" [class]="boxClasses()">
      @switch (type()) {
        @case ('loading') {
          <span class="sr-only">{{ resolvedHeading() }}</span>
          <span class="block h-2.5 w-full animate-pulse rounded-sm bg-neutral-quaternary"></span>
          <span class="block h-2.5 w-full animate-pulse rounded-sm bg-neutral-quaternary"></span>
          <span class="block h-2.5 w-2/3 animate-pulse rounded-sm bg-neutral-quaternary"></span>
        }
        @case ('empty') {
          <p class="text-sm font-medium text-heading">{{ resolvedHeading() }}</p>
          <p class="text-xs text-body-subtle">{{ resolvedDescription() }}</p>
        }
        @case ('no-results') {
          <p class="text-sm font-medium text-heading">{{ resolvedHeading() }}</p>
          <p class="text-xs text-body-subtle">{{ resolvedDescription() }}</p>
        }
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class OlDropdownState {
  readonly type = input<DropdownStateType>('empty');
  /** Tiêu đề — bỏ trống thì dùng câu mặc định theo `type`. */
  readonly heading = input<string>('');
  /** Dòng phụ — bỏ trống thì dùng câu mặc định theo `type`. */
  readonly description = input<string>('');
  /** Từ khoá vừa tìm — chèn vào câu mặc định của `no-results`. */
  readonly query = input<string>('');

  protected readonly boxClasses = computed(() =>
    this.type() === 'loading'
      ? 'flex flex-col items-center gap-2.5 px-4 py-6'
      : 'flex flex-col items-center gap-2 px-4 py-6 text-center',
  );

  protected readonly resolvedHeading = computed(() => {
    if (this.heading()) return this.heading();
    switch (this.type()) {
      case 'loading':
        return 'Đang tải…';
      case 'empty':
        return 'Chưa có mục nào';
      case 'no-results':
        return this.query() ? `Không tìm thấy “${this.query()}”` : 'Không tìm thấy kết quả';
    }
  });

  protected readonly resolvedDescription = computed(() => {
    if (this.description()) return this.description();
    switch (this.type()) {
      case 'loading':
        return '';
      case 'empty':
        return 'Danh sách sẽ hiện khi có dữ liệu.';
      case 'no-results':
        return 'Thử từ khoá khác hoặc bỏ bớt bộ lọc.';
    }
  });
}
