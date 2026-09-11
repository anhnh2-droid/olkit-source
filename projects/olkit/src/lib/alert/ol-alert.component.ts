import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../icon/icon.component';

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

export type AlertRounded = 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full';

/** Giữ cho mã cũ import được. Dùng AlertType cho code mới. */
export type AlertColor = AlertType;

const ICON_MAC_DINH: Record<AlertType, string> = {
  info: 'info-circle',
  success: 'check-circle',
  warning: 'exclamation-circle',
  danger: 'exclamation-triangle',
  neutral: 'info-circle',
};

/** Màu theo Figma: mọi Type dùng chung một bộ token, chỉ khác bố cục. */
const MAU_SUBTLE: Record<AlertType, string[]> = {
  success: ['bg-success-soft', 'text-success-strong', 'border-success-subtle'],
  warning: ['bg-warning-soft', 'text-warning-strong', 'border-warning-subtle'],
  danger: ['bg-danger-soft', 'text-danger-strong', 'border-danger-subtle'],
  info: ['bg-brand-softer', 'text-brand-strong', 'border-brand-subtle'],
  neutral: ['bg-gray-50', 'text-gray-800', 'border-gray-200'],
};

const MAU_ICON: Record<AlertType, string> = {
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
  info: 'text-brand',
  neutral: 'text-body',
};

const RADIUS: Record<AlertRounded, string> = {
  none: '',
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  full: 'rounded-full',
};

@Component({
  selector: 'ol-alert',
  standalone: true,
  imports: [CommonModule, IconComponent],
  templateUrl: './ol-alert.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlAlertComponent {
  readonly type = input<AlertType>('info');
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
    return typeof v === 'string' && v ? v : ICON_MAC_DINH[this.type()];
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

    this.apDungMau(classes, t, v);

    return classes.filter(Boolean).join(' ');
  });

  /**
   * Bốn bố cục Figma đổi bằng class chứ không đổi cây DOM, vì ng-content chỉ
   * nhận nội dung một lần lúc khởi tạo — đặt trong @if/@switch sẽ mất nội dung.
   */
  readonly hangDauClasses = computed(() => {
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
  readonly thanClasses = computed(() =>
    this.layout() === 'small' ? 'flex-1 min-w-0 text-sm font-medium' : 'flex-1 min-w-0'
  );

  readonly noiDungClasses = computed(() =>
    this.layout() === 'small' ? 'truncate' : 'text-sm leading-relaxed'
  );

  /** Hàng nút hành động: complex tách hẳn xuống dưới, small thì ẩn. */
  readonly hangHanhDongClasses = computed(() => {
    switch (this.layout()) {
      case 'small':
        return 'contents';
      case 'complex':
        return 'flex items-center gap-2';
      default:
        return 'flex items-center gap-2 empty:hidden mt-3';
    }
  });

  readonly iconClasses = computed(() => {
    const classes = ['shrink-0'];
    if (this.variant() === 'solid') {
      classes.push('text-white', 'dark:text-white');
      return classes.join(' ');
    }
    classes.push(MAU_ICON[this.type()]);
    return classes.join(' ');
  });

  /** Nhãn tròn của layout `small`. */
  readonly badgeClasses = computed(() => {
    const base = 'text-xs font-semibold px-2.5 py-1 rounded-full me-3 shrink-0';
    switch (this.type()) {
      case 'success':
        return `${base} bg-success-medium text-success-strong`;
      case 'warning':
        return `${base} bg-warning-medium text-warning-strong`;
      case 'danger':
        return `${base} bg-danger-medium text-danger-strong`;
      case 'info':
        return `${base} bg-brand-soft text-brand-strong`;
      default:
        return `${base} bg-neutral-quaternary text-heading`;
    }
  });

  readonly closeButtonClasses = computed(() => {
    const base =
      'ms-auto -mx-1.5 -my-1.5 rounded-lg p-1.5 inline-flex items-center justify-center shrink-0 transition-colors focus:outline-hidden focus:ring-2 cursor-pointer';

    if (this.variant() === 'solid') {
      return `${base} text-white/80 hover:text-white hover:bg-white/20 focus:ring-white/50`;
    }

    switch (this.type()) {
      case 'success':
        return `${base} text-success hover:bg-success-medium focus:ring-success-subtle`;
      case 'warning':
        return `${base} text-warning hover:bg-warning-medium focus:ring-warning-subtle`;
      case 'danger':
        return `${base} text-danger hover:bg-danger-medium focus:ring-danger-subtle`;
      case 'info':
        return `${base} text-brand hover:bg-brand-soft focus:ring-brand-subtle`;
      case 'neutral':
      default:
        return `${base} text-body hover:bg-gray-100 focus:ring-gray-200 dark:hover:bg-gray-700 dark:hover:text-white`;
    }
  });

  private apDungMau(classes: string[], t: AlertType, v: AlertVariant): void {
    if (v === 'solid') {
      this.mauSolid(classes, t);
    } else if (v === 'bordered') {
      this.mauBordered(classes, t);
    } else {
      // subtle và accent-left dùng chung bảng màu Figma
      classes.push(...MAU_SUBTLE[t]);
      if (t === 'neutral') {
        classes.push('dark:bg-gray-800', 'dark:text-gray-100', 'dark:border-gray-700');
      }
    }
  }

  private mauSolid(classes: string[], t: AlertType): void {
    const i = classes.indexOf('border');
    if (i > -1) classes.splice(i, 1);
    classes.push('border-transparent');

    switch (t) {
      case 'warning':
        // Nền vàng tươi nên chữ phải tối, không dùng trắng (1.64:1).
        classes.push('text-black', 'bg-yellow-400', 'dark:bg-yellow-500');
        break;
      case 'success':
        classes.push('text-white', 'bg-success-surface', 'dark:bg-success-surface');
        break;
      case 'danger':
        classes.push('text-white', 'bg-danger-surface', 'dark:bg-danger-surface');
        break;
      case 'info':
        classes.push('text-white', 'bg-brand-700', 'dark:bg-brand-600');
        break;
      case 'neutral':
        classes.push('text-white', 'bg-gray-600', 'dark:bg-gray-600');
        break;
    }
  }

  private mauBordered(classes: string[], t: AlertType): void {
    classes.push('bg-white', 'dark:bg-gray-900', 'border-2');

    switch (t) {
      case 'success':
        classes.push('text-success-strong', 'border-success');
        break;
      case 'warning':
        classes.push('text-warning-strong', 'border-warning');
        break;
      case 'danger':
        classes.push('text-danger-strong', 'border-danger');
        break;
      case 'info':
        classes.push('text-brand-strong', 'border-brand');
        break;
      case 'neutral':
        classes.push('text-gray-800', 'border-gray-500', 'dark:text-gray-100', 'dark:border-gray-600');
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
