import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  Injector,
  Input,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { SafeHtml } from '@angular/platform-browser';
import { OL_ICONS, OlIconService } from './icon.service';

/**
 * Tên icon dùng snake_case (ưu tiên), colon:kebab (tương thích), hoặc tên ngắn (alias).
 * Ví dụ:
 *   - Cách 1 (Khuyên dùng): `name="solar_home_2_linear"`
 *   - Cách 2 (Tương thích): `name="solar:home-2-linear"`
 *   - Cách 3 (Tên ngắn): `name="home"` (nếu đã đăng ký alias)
 *
 * Icon nhiều màu — không được áp class màu đè lên.
 * Nguồn: src/assets/iconify/olkit/catalog.json (metadata.isMulticolor).
 * Chỉ 11 icon nên nhúng thẳng, thay cho icon-metadata.ts 2,4 MB vốn sinh
 * hỏng: 443 mục olkit có isMulticolor nhưng bản TS mất sạch (0/10.860).
 */
const MULTICOLOR_ICONS = new Set<string>([
  '3d',
  'audio',
  'docx',
  'onluyen-ai',
  'onluyen-logo',
  'pdf',
  'photo',
  'pptx',
  'video',
  'xlsx',
  'zip',
]);

export type IconSize = 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl' | number;
export type IconColor =
  | 'current'
  | 'brand'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'danger'
  | 'warning'
  | 'white'
  | 'muted'
  | string;

export type IconVariant =
  'linear' | 'bold' | 'line-duotone' | 'file-type' | 'brand' | 'custom' | string;

@Component({
  selector: 'ol-icon',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (svgContent(); as svg) {
      <span
        [class]="containerClasses()"
        [style.width]="customPixelSize()"
        [style.height]="customPixelSize()"
        [style.stroke-width]="strokeWidth"
        [style.color]="isCustomColor() ? color : null"
        [innerHTML]="svg"
      ></span>
    } @else {
      <!-- Fallback / Loading placeholder -->
      <span
        [class]="containerClasses()"
        [style.width]="customPixelSize()"
        [style.height]="customPixelSize()"
        [style.color]="isCustomColor() ? color : null"
      ></span>
    }
  `,
  styles: [
    `
      :host {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        vertical-align: middle;
        line-height: 1;
        flex-shrink: 0;
      }
      :host ::ng-deep svg {
        width: 100%;
        height: 100%;
        display: block;
        shape-rendering: geometricPrecision;
        text-rendering: geometricPrecision;
      }
    `,
  ],
  host: {
    class: 'inline-flex items-center justify-center shrink-0 leading-none align-middle',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlIcon {
  private readonly iconService: OlIconService;

  @Input({ required: true })
  set name(value: string) {
    this._name.set(value);
  }
  get name(): string {
    return this._name();
  }
  private readonly _name = signal<string>('');

  @Input()
  set size(value: IconSize) {
    this._size.set(value);
  }
  get size(): IconSize {
    return this._size();
  }
  private readonly _size = signal<IconSize>('base');

  @Input()
  set color(value: IconColor) {
    this._color.set(value);
  }
  get color(): IconColor {
    return this._color();
  }
  private readonly _color = signal<IconColor>('current');

  @Input()
  set variant(value: IconVariant) {
    this._variant.set(value);
  }
  get variant(): IconVariant {
    return this._variant();
  }
  private readonly _variant = signal<IconVariant>('linear');

  @Input()
  set strokeWidth(value: string | number | null) {
    this._strokeWidth.set(value);
  }
  get strokeWidth(): string | number | null {
    return this._strokeWidth();
  }
  private readonly _strokeWidth = signal<string | number | null>(null);

  private readonly asyncSvg = signal<SafeHtml | null>(null);

  readonly svgContent = computed<SafeHtml | null>(() => {
    const n = this._name();
    const v = this._variant();
    const sync = this.iconService.getIconSync(n, v);
    if (sync) return sync;
    return this.asyncSvg();
  });

  constructor() {
    this.iconService = inject(OlIconService);

    // Thu thập OL_ICONS từ injector hiện tại và tất cả các tầng injector cha (tránh bị shadowing khi component con tự provide)
    let currentInjector: Injector | null = inject(Injector);
    const seenGroups = new Set<unknown>();

    while (currentInjector) {
      try {
        const groups = currentInjector.get(OL_ICONS, null, { optional: true, self: true });
        if (groups && Array.isArray(groups)) {
          for (const group of groups) {
            if (group && typeof group === 'object' && !seenGroups.has(group)) {
              seenGroups.add(group);
              this.iconService.registerParents(group as Record<string, string>);
              this.iconService.register(group as Record<string, string>);
            }
          }
        }
      } catch {}

      const parentInj: any =
        (currentInjector as any).parent || (currentInjector as any)._parent || null;
      if (!parentInj || parentInj === currentInjector) break;
      currentInjector = parentInj;
    }

    // Fallback inject trực tiếp thông thường
    const directLocal = inject(OL_ICONS, { optional: true });
    if (directLocal && Array.isArray(directLocal)) {
      for (const group of directLocal) {
        if (group && !seenGroups.has(group)) {
          seenGroups.add(group);
          this.iconService.registerParents(group as Record<string, string>);
          this.iconService.register(group as Record<string, string>);
        }
      }
    }

    effect(() => {
      const n = this._name();
      const v = this._variant();
      const sync = this.iconService.getIconSync(n, v);
      if (!sync) {
        this.asyncSvg.set(null);
        this.iconService.getIcon(n, v).subscribe((svg) => {
          this.asyncSvg.set(svg);
        });
      }
    });
  }

  readonly isNumericSize = computed(() => {
    const sz = this._size();
    return typeof sz === 'number';
  });

  readonly customPixelSize = computed(() => {
    const sz = this._size();
    if (typeof sz === 'number') {
      return `${sz}px`;
    }
    return null;
  });

  readonly sizeClasses = computed(() => {
    if (this.isNumericSize()) return '';

    switch (this._size()) {
      case 'xs':
        return 'w-3.5 h-3.5';
      case 'sm':
        return 'w-4 h-4';
      case 'base':
        return 'w-5 h-5';
      case 'lg':
        return 'w-6 h-6';
      case 'xl':
        return 'w-8 h-8';
      case '2xl':
        return 'w-10 h-10';
      case '3xl':
        return 'w-12 h-12';
      default:
        return 'w-5 h-5';
    }
  });

  readonly isCustomColor = computed(() => {
    const c = this._color();
    return (
      typeof c === 'string' && (c.startsWith('#') || c.startsWith('rgb') || c.startsWith('hsl'))
    );
  });

  readonly isMulticolor = computed(() => {
    const n = this._name();
    if (!n) return false;
    return MULTICOLOR_ICONS.has(
      n
        .trim()
        .toLowerCase()
        .replace(/^olkit:/, ''),
    );
  });

  readonly colorClasses = computed(() => {
    if (this.isMulticolor() || this.isCustomColor()) return '';

    switch (this._color()) {
      case 'current':
        return 'text-current';
      case 'white':
        return 'text-white';
      case 'primary':
        return 'text-heading';
      case 'secondary':
        return 'text-body';
      // Token fg-* tự đổi theo chế độ sáng/tối nên không cần cặp `dark:` viết tay.
      case 'brand':
        return 'text-fg-brand';
      case 'muted':
        return 'text-fg-disabled';
      case 'success':
        return 'text-fg-success';
      case 'danger':
        return 'text-fg-danger';
      case 'warning':
        return 'text-fg-warning';
      case 'purple':
        return 'text-fg-purple';
      case 'pink':
        return 'text-fg-pink';
      case 'cyan':
        return 'text-fg-cyan';
      case 'indigo':
        return 'text-fg-indigo';
      default: {
        const c = this._color();
        return typeof c === 'string' && c.startsWith('text-') ? c : 'text-current';
      }
    }
  });

  readonly containerClasses = computed(() => {
    return `inline-flex items-center justify-center shrink-0 ${this.sizeClasses()} ${this.colorClasses()}`;
  });
}
