import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';

/**
 * Màu cảnh báo — khớp property `Color` của ol-alert trên Figma
 * (node 1146:15151): Success · Info · Warning · Default · Danger.
 * `neutral` ứng với `Default` bên Figma.
 */
export type AlertType = 'info' | 'success' | 'warning' | 'danger' | 'neutral';

/**
 * Bố cục — khớp property `Type` của Figma: Default · Complex · Small · Border top.
 * Trước đây code không có trục này nên 3 trong 4 bố cục Figma không dựng được.
 */
export type AlertLayout = 'default' | 'complex' | 'small' | 'border-top';

/**
 * Kiểu tô màu. Figma chỉ dựng `subtle`; ba kiểu còn lại là mở rộng của code,
 * giữ lại vì đã có nơi dùng và có test khoá.
 */
export type AlertVariant = 'subtle' | 'solid' | 'bordered' | 'accent-left';

export type AlertRounded = 'none' | 'sm' | 'md' | 'lg' | 'full';

/** Giữ cho mã cũ import được. Dùng AlertType cho code mới. */
export type AlertColor = AlertType;

const DEFAULT_ICONS: Record<AlertType, string> = {
  info: 'info-circle',
  success: 'check-circle',
  warning: 'danger-circle',
  danger: 'danger-triangle',
  neutral: 'info-circle',
};

/** Màu theo Figma: mọi Type dùng chung một bộ token, chỉ khác bố cục. */
const SUBTLE_COLORS: Record<AlertType, string[]> = {
  success: ['bg-success-soft', 'text-fg-success-strong', 'border-success-subtle'],
  warning: ['bg-warning-soft', 'text-fg-warning-strong', 'border-warning-subtle'],
  danger: ['bg-danger-soft', 'text-fg-danger-strong', 'border-danger-subtle'],
  info: ['bg-brand-softer', 'text-fg-brand-strong', 'border-brand-subtle'],
  neutral: ['bg-neutral-secondary-medium', 'text-heading', 'border-default-medium'],
};

const ICON_COLORS: Record<AlertType, string> = {
  success: 'text-fg-success',
  warning: 'text-fg-warning',
  danger: 'text-fg-danger',
  info: 'text-fg-brand',
  neutral: 'text-body',
};

const RADIUS: Record<AlertRounded, string> = {
  none: '',
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  full: 'rounded-full',
};

@Component({
  selector: 'ol-alert',
  standalone: true,
  imports: [CommonModule, OlIcon],
  templateUrl: './alert.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideOlIcons({
      close:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 6L6 18M6 6l12 12"/></svg>',
      'info-circle':
        '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"> <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.5"/> <path d="M12 16V12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/> <circle cx="12" cy="8.5" r="1" fill="currentColor"/> </svg>',
      'check-circle':
        '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"> <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.5"/> <path d="M8.5 12.5L10.5 14.5L15.5 9.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/> </svg>',
      'danger-circle':
        '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"> <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.5"/> <path d="M12 7V13" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/> <circle cx="12" cy="16" r="1" fill="currentColor"/> </svg>',
      'danger-triangle':
        '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"> <path d="M12 2L2 20H22L12 2Z" stroke="currentColor" stroke-width="1.5"/> <path d="M12 9V13" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/> <circle cx="12" cy="16" r="1" fill="currentColor"/> </svg>',
    }),
  ],
})
export class OlAlert {
  readonly type = input<AlertType>('info');

  /**
   * Bậc thẻ tiêu đề (`<h1>`..`<h6>`). Mặc định **4** để giữ nguyên hành vi cũ.
   *
   * Trước đây `<h4>` bị khoá cứng, nên đặt component sau `<h2>` của trang là
   * nhảy bậc và nơi gọi không sửa được — đo DOM 10 trang docs ra 29 chỗ.
   */
  readonly headingLevel = input<1 | 2 | 3 | 4 | 5 | 6>(4);
  /** Bố cục theo Figma. Mặc định `default`. */
  readonly layout = input<AlertLayout>('default');
  readonly variant = input<AlertVariant>('subtle');
  readonly title = input<string>('');
  readonly icon = input<string | boolean>(true);
  readonly dismissible = input<boolean>(false);
  readonly rounded = input<AlertRounded>('lg');
  /** Nhãn tròn ở đầu, chỉ dùng cho layout `small` (Figma Type=Small). */
  readonly badge = input<string>('');

  readonly onDismiss = output<void>();

  readonly visible = signal(true);

  readonly showIcon = computed(() => this.icon() !== false);

  readonly iconName = computed(() => {
    const v = this.icon();
    return typeof v === 'string' && v ? v : DEFAULT_ICONS[this.type()];
  });

  readonly alertClasses = computed(() => {
    const t = this.type();
    const v = this.variant();
    const l = this.layout();

    const classes: string[] = ['relative', 'border'];

    // Bố cục theo Figma Type
    switch (l) {
      case 'small':
        // Dải hẹp, bo tròn hoàn toàn, nội dung một dòng.
        classes.push('inline-flex', 'items-center', 'p-1', 'pe-4', 'text-sm', 'rounded-full');
        break;
      case 'border-top':
        // Viền dày ở cạnh trên, góc dưới bo còn góc trên vuông.
        classes.push('flex', 'flex-col', 'p-4', 'border-t-4', 'rounded-b-lg', 'rounded-t-none');
        break;
      case 'complex':
        // Có tiêu đề, nội dung và hàng nút hành động.
        classes.push('flex', 'flex-col', 'gap-3', 'p-4', RADIUS[this.rounded()]);
        break;
      default:
        classes.push('p-4', RADIUS[this.rounded()]);
        break;
    }

    if (v === 'accent-left') classes.push('border-l-4');
    if (v === 'solid') classes.push('shadow-sm');

    this.applyColors(classes, t, v);

    return classes.filter(Boolean).join(' ');
  });

  /**
   * Bốn bố cục Figma đổi bằng class chứ không đổi cây DOM, vì ng-content chỉ
   * nhận nội dung một lần lúc khởi tạo — đặt trong @if/@switch sẽ mất nội dung.
   */
  readonly headerRowClasses = computed(() => {
    switch (this.layout()) {
      case 'small':
        return 'flex items-center gap-0 w-full';
      case 'complex':
        return 'flex items-center justify-between gap-3';
      default:
        return 'flex items-start gap-3';
    }
  });

  /** Khối chứa tiêu đề và nội dung. */
  readonly bodyClasses = computed(() =>
    this.layout() === 'small' ? 'flex-1 min-w-0 text-sm font-medium' : 'flex-1 min-w-0',
  );

  readonly contentClasses = computed(() =>
    this.layout() === 'small' ? 'truncate' : 'text-sm leading-relaxed',
  );

  /** Hàng nút hành động: complex tách hẳn xuống dưới, small thì ẩn. */
  readonly actionRowClasses = computed(() => {
    switch (this.layout()) {
      case 'small':
        return 'contents';
      case 'complex':
        return 'flex items-center gap-2';
      default:
        return 'flex items-center gap-2 empty:hidden mt-3';
    }
  });

  /**
   * Nền solid nào SÁNG đến mức chữ/icon phải tối.
   *
   * Một nguồn quyết định cho cả ba nơi (`applySolidColors`, `iconClasses`,
   * `closeButtonClasses`). Trước đây mỗi nơi tự viết `text-white`, nên khi sửa
   * phần chữ cho `warning` thì icon và nút đóng bị bỏ quên — icon trắng trên
   * nền `#FFC022` tương phản **1.64**, gần như không nhìn thấy.
   */
  private readonly solidHasLightBg = computed(() => this.type() === 'warning');

  /**
   * Nền solid nào SÁNG LÊN ở chế độ tối đến mức phải lật chữ. Chỉ `success`:
   * đo được trắng 3.65 / đen 5.75 trên nền `#009966`. `danger` ở dark vẫn tối
   * (trắng 6.03) nên giữ nguyên.
   */
  private readonly solidHasLightBgInDark = computed(() => this.type() === 'success');

  readonly iconClasses = computed(() => {
    const classes = ['shrink-0'];
    if (this.variant() === 'solid') {
      classes.push(this.solidHasLightBg() ? 'text-fg-black' : 'text-white');
      if (this.solidHasLightBgInDark()) classes.push('dark:text-fg-black');
      return classes.join(' ');
    }
    classes.push(ICON_COLORS[this.type()]);
    return classes.join(' ');
  });

  /** Nhãn tròn của layout `small`. */
  readonly badgeClasses = computed(() => {
    const base = 'text-xs font-semibold px-2.5 py-1 rounded-full me-3 shrink-0';
    switch (this.type()) {
      case 'success':
        return `${base} bg-success-medium text-fg-success-strong`;
      case 'warning':
        return `${base} bg-warning-medium text-fg-warning-strong`;
      case 'danger':
        return `${base} bg-danger-medium text-fg-danger-strong`;
      case 'info':
        return `${base} bg-brand-soft text-fg-brand-strong`;
      default:
        return `${base} bg-neutral-quaternary text-heading`;
    }
  });

  readonly closeButtonClasses = computed(() => {
    const base =
      'ms-auto -mx-1.5 -my-1.5 rounded-lg p-1.5 inline-flex items-center justify-center shrink-0 transition-colors focus:outline-hidden focus:ring-2 cursor-pointer';

    if (this.variant() === 'solid') {
      // Nền sáng (warning) phải dùng hệ màu tối, xem `solidHasLightBg`.
      return this.solidHasLightBg()
        ? `${base} text-fg-black hover:text-fg-black hover:bg-black/10 focus:ring-black/40`
        : `${base} text-white/80 hover:text-white hover:bg-white/20 focus:ring-white/50`;
    }

    switch (this.type()) {
      case 'success':
        return `${base} text-fg-success hover:bg-success-medium focus:ring-success-subtle`;
      case 'warning':
        return `${base} text-fg-warning hover:bg-warning-medium focus:ring-warning-subtle`;
      case 'danger':
        return `${base} text-fg-danger hover:bg-danger-medium focus:ring-danger-subtle`;
      case 'info':
        return `${base} text-fg-brand hover:bg-brand-soft focus:ring-brand-subtle`;
      case 'neutral':
      default:
        return `${base} text-body hover:bg-neutral-tertiary hover:text-heading`;
    }
  });

  private applyColors(classes: string[], t: AlertType, v: AlertVariant): void {
    if (v === 'solid') {
      this.applySolidColors(classes, t);
    } else if (v === 'bordered') {
      this.applyBorderedColors(classes, t);
    } else {
      // subtle và accent-left dùng chung bảng màu Figma
      classes.push(...SUBTLE_COLORS[t]);
    }
  }

  private applySolidColors(classes: string[], t: AlertType): void {
    const i = classes.indexOf('border');
    if (i > -1) classes.splice(i, 1);
    classes.push('border-transparent');

    switch (t) {
      case 'warning':
        // Nền vàng tươi nên chữ phải tối, không dùng trắng (1.64:1).
        classes.push('text-fg-black', 'bg-warning-surface');
        break;
      case 'success':
        // Ở CHẾ ĐỘ TỐI nền sáng lên (Figma cố ý: bg-success dark = emerald-600
        // #009966 vs sáng emerald-700 #007A55) nên chữ trắng chỉ đạt 3.65,
        // trong khi chữ đen đạt 5.75. Lật bằng biến thể `dark:` — `computed()`
        // không đọc được theme.
        classes.push('text-white', 'dark:text-fg-black', 'bg-success-surface');
        break;
      case 'danger':
        classes.push('text-white', 'bg-danger-surface');
        break;
      case 'info':
        classes.push('text-white', 'bg-brand');
        break;
      case 'neutral':
        classes.push('text-white', 'bg-dark');
        break;
    }
  }

  private applyBorderedColors(classes: string[], t: AlertType): void {
    classes.push('bg-neutral-primary', 'border-2');

    switch (t) {
      case 'success':
        classes.push('text-fg-success-strong', 'border-success');
        break;
      case 'warning':
        classes.push('text-fg-warning-strong', 'border-warning');
        break;
      case 'danger':
        classes.push('text-fg-danger-strong', 'border-danger');
        break;
      case 'info':
        classes.push('text-fg-brand-strong', 'border-brand');
        break;
      case 'neutral':
        classes.push('text-heading', 'border-default-medium');
        break;
    }
  }

  dismiss(): void {
    this.visible.set(false);
    // Chờ hiệu ứng biến mất chạy xong rồi mới báo ra ngoài.
    setTimeout(() => this.onDismiss.emit(), 300);
  }

  show(): void {
    this.visible.set(true);
  }

  toggle(): void {
    this.visible.update((v) => !v);
  }
}
