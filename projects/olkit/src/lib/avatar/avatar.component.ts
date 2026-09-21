import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { OlIcon } from '../icon/icon.component';
import { CommonModule } from '@angular/common';

export type AvatarSize = '2xs' | 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl';
export type AvatarShape = 'rounded' | 'circle';
export type AvatarStatus = 'online' | 'offline' | 'alternative' | 'busy' | 'away';

export type OlAvatarStatusPosition = 'bottom-right' | 'top-right';

@Component({
  selector: 'ol-avatar',
  standalone: true,
  imports: [CommonModule, OlIcon],
  templateUrl: './avatar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlAvatar {
  readonly src = input<string>('');
  readonly alt = input<string>('');
  readonly text = input<string>('');
  readonly initials = input<string>('');
  readonly size = input<AvatarSize>('base');
  readonly shape = input<AvatarShape>('circle');
  readonly bordered = input<boolean>(false);
  readonly status = input<AvatarStatus | null>(null);
  readonly statusPosition = input<OlAvatarStatusPosition>('bottom-right');
  readonly removable = input<boolean>(false);

  // Group label props
  readonly name = input<string>('');
  readonly helper = input<string>('');
  readonly showHelper = input<boolean>(true);

  readonly remove = output<MouseEvent>();

  /**
   * Cỡ icon placeholder, tính theo px để BÁM cỡ avatar.
   *
   * Trước đây template ghi cứng `size="sm"` (16px) nên icon đứng yên ở mọi cỡ
   * avatar — đo /avatar ngày 2026-09-16: 17 avatar có icon cho ra SÁU tỷ lệ
   * khác nhau, từ 0,889 (avatar 18px) xuống 0,250 (avatar 64px).
   *
   * Figma KHÔNG có tỷ lệ để chép: biến thể `Type=Placeholder` dùng chữ viết
   * tắt ("PH") chứ không phải icon. Nên lấy tỷ lệ 0,5 của cỡ `base` hiện tại
   * làm chuẩn và áp cho cả thang — đó là cỡ dùng nhiều nhất, và là tỷ lệ duy
   * nhất trong sáu cái trông cân đối.
   *
   * Dùng SỐ px chứ không phải tên cỡ: thang `IconSize` (14·16·20·24·32·40·48)
   * quá thưa ở đầu nhỏ, ép `xs` (avatar 18px) phải lấy icon 14px — tỷ lệ 0,778.
   */
  protected readonly iconPx = computed(() => {
    const SIZE_PX: Record<AvatarSize, number> = {
      '2xs': 14,
      xs: 18,
      sm: 24,
      base: 32,
      lg: 44,
      xl: 56,
      '2xl': 64,
    };
    return Math.round(SIZE_PX[this.size()] * 0.5);
  });

  onRemoveClick(event: MouseEvent): void {
    event.stopPropagation();
    this.remove.emit(event);
  }
}
