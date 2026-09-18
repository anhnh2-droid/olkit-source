import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlIcon } from '../icon/icon.component';
import { OlAvatar } from '../avatar/avatar.component';

export type BadgeTheme =
  | 'brand'
  | 'gray'
  | 'white'
  | 'danger'
  | 'warning'
  | 'success'
  | 'default'
  | 'dark'
  | 'red'
  | 'yellow'
  | 'green';

export type BadgeSize = 'xs' | 'sm' | 'lg';
export type BadgeShape = 'square' | 'pill';
/**
 * Figma `ol-badge` #1146:22250 trục `Type` = `Default | With avatar | With dot |
 * With loader | With secondary text` — **không có `icon`**. "Only icon" ở Figma
 * là một TRỤC RIÊNG (`Only icon = False|True`), không phải giá trị của `Type`.
 *
 * Template cũng không có nhánh nào cho `type="icon"`, và component đã có input
 * `leftIcon`/`rightIcon` riêng để gắn icon. Đã xoá.
 */
export type BadgeType = 'default' | 'dot' | 'avatar' | 'loader' | 'secondary';

@Component({
  selector: 'ol-badge',
  standalone: true,
  imports: [CommonModule, OlIcon, OlAvatar],
  templateUrl: './badge.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    // KHÔNG có `min-w-0`: nó cho badge co xuống DƯỚI bề rộng nội dung ngay cả
    // khi cha còn chỗ trống, nên chữ bị `truncate` cắt oan. Đo /card ngày
    // 2026-09-15: badge "Master" rộng 51px trong khi chữ cần 40px mà chỉ được
    // 37px (đệm 6+6), cha vẫn thừa 8px — hiện ra "Maste…". Gỡ đi thì badge
    // 53,9px và chữ đủ 40px.
    //
    // `max-w-full` một mình đã đủ chặn tràn: thử khung 60px với chữ dài, có
    // hay không có `min-w-0` badge đều dừng đúng 60px.
    class: 'inline-flex align-middle max-w-full',
  },
})
export class OlBadge {
  readonly theme = input<BadgeTheme>('gray');
  readonly color = input<BadgeTheme>('gray'); // alias for theme
  readonly size = input<BadgeSize>('sm');
  readonly shape = input<BadgeShape>('square');
  readonly rounded = input<boolean>(false); // alias for shape === 'pill'
  readonly type = input<BadgeType>('default');

  readonly dot = input<boolean>(false);
  readonly leftIcon = input<string | null>(null);
  readonly rightIcon = input<string | null>(null);
  readonly avatar = input<string | null>(null);
  readonly avatarText = input<string | null>(null);
  readonly secondaryText = input<string | null>(null);
  readonly loading = input<boolean>(false);
  readonly removable = input<boolean>(false);
  readonly href = input<string | null>(null);

  readonly dismiss = output<MouseEvent>();

  readonly normalizedTheme = computed<string>(() => {
    // `theme` và `color` đều khai mặc định 'gray', nhưng Angular CHỈ dùng giá
    // trị mặc định khi input không được bind — bind ra `undefined` thì đè mất.
    // Playground `/badge` bind `[theme]="$any(pgState()['theme'])"` với
    // `pgState` thiếu khoá `color`, nên `.toLowerCase()` nổ ngay lúc tải trang.
    //
    // Giữ nguyên ý cũ — "theme thắng trừ khi nó là giá trị mặc định" — nhưng
    // chặn undefined ở cả hai nhánh.
    const t = this.theme();
    const c = this.color();
    const raw = (t && t !== 'gray' ? t : (c ?? 'gray')).toLowerCase();
    switch (raw) {
      case 'red':
        return 'danger';
      case 'green':
        return 'success';
      case 'yellow':
        return 'warning';
      case 'default':
        return 'brand';
      case 'dark':
        return 'gray';
      default:
        return raw;
    }
  });

  readonly isPill = computed<boolean>(() => {
    return this.shape() === 'pill' || this.rounded();
  });

  readonly badgeClasses = computed(() => {
    const t = this.normalizedTheme();
    const s = this.size();
    const isPill = this.isPill();

    const classes: string[] = [
      'inline-flex',
      'items-center',
      'justify-center',
      'font-medium',
      'border',
      /*
       * KHÔNG dùng `leading-none` (line-height: 1). Chữ cỡ 12px cần ~16px mới
       * chứa đủ cả phần trên và phần DƯỚI đường cơ sở; line-height bằng đúng
       * font-size thì đuôi các chữ g, y, p bị cắt — và `truncate` ở thẻ chữ có
       * `overflow: hidden` nên cắt thật, không chỉ tràn.
       *
       * Figma `ol-badge` quy định line-height RỜI khỏi font-size:
       *   Size=sm  font 12 -> line-height 16
       *   Size=lg  font 14 -> line-height 20
       * Token `text-xs`/`text-sm` đã mang sẵn đúng hai cặp đó
       * (`--text-xs--line-height` = 1/0.75 = 16px), nên chỉ cần BỎ
       * `leading-none` là khớp Figma, không phải khai thêm gì.
       */
      'select-none',
      'whitespace-nowrap',
      'max-w-full',
      'min-w-0',
      'overflow-hidden',
    ];

    // Bo góc: Figma ol-badge dùng 6px, tức --radius-sm. Trước đây dùng
    // rounded-md (12px) — comment cũ ghi nhầm "6px = rounded-md".
    if (isPill) {
      classes.push('rounded-full');
    } else {
      classes.push('rounded-sm');
    }

    /*
     * Thang cỡ. Figma `ol-badge` trục Size = `sm | lg` (đọc 2026-09-15,
     * 84 biến thể): sm cao 20px, lg cao 28px — cách nhau 8px.
     *
     * `xs` cao 16px, chữ 10px. Trước đây nó khai trong union mà KHÔNG có
     * nhánh nào xử lý — truyền vào rơi thẳng xuống `else` và render y hệt
     * `sm`, tức 63 lượt docs đang gọi một cỡ không tồn tại.
     *
     * Nay đã vẽ thêm 42 biến thể `Size=xs` vào Figma (2026-09-15) nên trục
     * Size là `sm | lg | xs`, và `xs` có nguồn thiết kế thật.
     */
    switch (s) {
      case 'lg':
        classes.push('text-sm', 'py-1', 'px-1.5', 'gap-1.5', 'h-7');
        break;
      case 'xs':
        classes.push('text-[10px]', 'py-0', 'px-1', 'gap-0.5', 'h-4');
        break;
      default:
        classes.push('text-xs', 'py-0.5', 'px-1.5', 'gap-1', 'h-5');
        break;
    }

    // Themes (Exact Figma color codes)
    switch (t) {
      case 'brand':
        classes.push('bg-brand-softer', 'border-brand-subtle', 'text-fg-brand-strong');
        break;
      case 'danger':
        classes.push('bg-danger-soft', 'border-danger-subtle', 'text-fg-danger-strong');
        break;
      case 'warning':
        classes.push('bg-warning-soft', 'border-warning-subtle', 'text-fg-warning');
        break;
      case 'success':
        classes.push('bg-success-soft', 'border-success-subtle', 'text-fg-success-strong');
        break;
      case 'white':
        classes.push('bg-neutral-primary-soft', 'border-default', 'text-heading');
        break;
      case 'gray':
      default:
        // Figma Theme=Gray: nền bg-neutral-secondary, viền border-default-medium
        classes.push('bg-neutral-secondary', 'border-default-medium', 'text-heading');
        break;
    }

    return classes.join(' ');
  });

  /**
   * Chấm tròn của Type=With dot. Figma bind cho chấm ĐÚNG token màu chữ của
   * theme đó (không phải một thang màu riêng) — trừ Success là ngoại lệ dùng
   * bg-success-strong. Chấm cần kênh NỀN nên viết `bg-fg-*`: class đó lấy
   * biến `--text-*` qua `--color-fg-*`, đúng giá trị Figma bind.
   */
  readonly dotClasses = computed(() => {
    const t = this.normalizedTheme();
    switch (t) {
      case 'brand':
        return 'bg-fg-brand-strong';
      case 'danger':
        return 'bg-fg-danger-strong';
      case 'warning':
        return 'bg-fg-warning';
      case 'success':
        return 'bg-success-strong';
      case 'white':
      case 'gray':
      default:
        return 'bg-heading';
    }
  });

  onDismiss(event: MouseEvent): void {
    event.stopPropagation();
    this.dismiss.emit(event);
  }
}
