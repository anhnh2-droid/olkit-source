import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  inject,
  input,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { OlBreadcrumb, BreadcrumbSeparator } from './breadcrumb.component';
import { OlIcon } from '../icon/icon.component';

export type BreadcrumbItemStatus = 'initial' | 'hover' | 'active';

@Component({
  selector: 'ol-breadcrumb-item',
  standalone: true,
  imports: [CommonModule, RouterModule, OlIcon],
  templateUrl: './breadcrumb-item.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlBreadcrumbItem {
  readonly label = input<string>('');
  readonly routerLink = input<string | any[] | null>(null);
  readonly href = input<string | null>(null);
  readonly icon = input<string | null>(null);
  readonly current = input<boolean>(false);
  readonly active = input<boolean>(false);
  readonly status = input<BreadcrumbItemStatus>('initial');
  readonly showSeparator = input<boolean>(true);
  readonly separator = input<BreadcrumbSeparator | null>(null);

  /**
   * Chặng không bấm được — ví dụ cấp cha mà người dùng chưa có quyền xem.
   *
   * VƯỢT FIGMA CÓ CHỦ Ý (2026-09-23): `ol-breadcrumb-item` #1148:31348 chỉ vẽ
   * ba Status — Initial · Hover · Active. Không có Disabled. Đây là mở rộng
   * theo yêu cầu, không phải đọc sót thiết kế; đừng gỡ khi đối chiếu Figma.
   *
   * Khác `current`: `current` là trang ĐANG đứng (mục cuối, có `aria-current`),
   * còn `disabled` là chặng có tồn tại nhưng không đi tới được.
   */
  readonly disabled = input<boolean>(false);

  private readonly parentBreadcrumb = inject(
    forwardRef(() => OlBreadcrumb),
    {
      optional: true,
    },
  );

  readonly isCurrent = computed(
    () => this.current() || this.active() || this.status() === 'active',
  );

  readonly effectiveSeparator = computed<BreadcrumbSeparator>(() => {
    return this.separator() || this.parentBreadcrumb?.separator() || 'chevron';
  });

  /**
   * `disabled` phải chặn ở ĐÂY, không chỉ đổi màu: còn sinh thẻ `<a href>` thì
   * vẫn bấm được, vẫn Tab tới được, vẫn mở bằng chuột giữa — tô mờ chỉ làm
   * người dùng tưởng nó hỏng.
   */
  readonly isLink = computed(
    () =>
      !this.isCurrent() && !this.disabled() && (this.routerLink() !== null || this.href() !== null),
  );
}
