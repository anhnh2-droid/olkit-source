import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { SafeHtml } from '@angular/platform-browser';
import { OlIconService } from './icon.service';

export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | number;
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

export type IconVariant = 'linear' | 'bold' | 'line-duotone' | 'file-type' | 'brand' | 'custom' | string;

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
        [style.stroke-width]="strokeWidth()"
        [style.color]="isCustomColor() ? color() : null"
        [innerHTML]="svg"
      ></span>
    } @else {
      <!-- Fallback / Loading placeholder -->
      <span
        [class]="containerClasses()"
        [style.width]="customPixelSize()"
        [style.height]="customPixelSize()"
        [style.color]="isCustomColor() ? color() : null"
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
export class IconComponent {
  private readonly iconService = inject(OlIconService);

  readonly name = input.required<string>();
  readonly size = input<IconSize>('md');
  readonly color = input<IconColor>('current');
  readonly variant = input<IconVariant>('linear');
  readonly strokeWidth = input<string | number | null>(null);

  private readonly asyncSvg = signal<SafeHtml | null>(null);

  readonly svgContent = computed<SafeHtml | null>(() => {
    const n = this.name();
    const v = this.variant();
    const sync = this.iconService.getIconSync(n, v);
    if (sync) return sync;
    return this.asyncSvg();
  });

  constructor() {
    effect(() => {
      const n = this.name();
      const v = this.variant();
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
    const sz = this.size();
    return typeof sz === 'number';
  });

  readonly customPixelSize = computed(() => {
    const sz = this.size();
    if (typeof sz === 'number') {
      return `${sz}px`;
    }
    return null;
  });

  readonly sizeClasses = computed(() => {
    if (this.isNumericSize()) return '';

    switch (this.size()) {
      case 'xs':
        return 'w-3.5 h-3.5';
      case 'sm':
        return 'w-4 h-4';
      case 'md':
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
    const c = this.color();
    return typeof c === 'string' && (c.startsWith('#') || c.startsWith('rgb') || c.startsWith('hsl'));
  });

  readonly isMulticolor = computed(() => {
    const n = this.name().split(':').at(-1) ?? this.name();
    return (
      n.startsWith('file-') ||
      n === 'docx' ||
      n === 'pdf' ||
      n === 'xlsx' ||
      n === 'pptx' ||
      n === 'audio' ||
      n === 'video' ||
      n === 'photo' ||
      n === 'zip' ||
      n === '3d' ||
      n === 'onluyen-ai' ||
      n === 'onluyen-logo'
    );
  });

  readonly colorClasses = computed(() => {
    if (this.isMulticolor() || this.isCustomColor()) return '';

    switch (this.color()) {
      case 'current':
        return 'text-current';
      case 'white':
        return 'text-white';
      case 'primary':
        return 'text-gray-900 dark:text-white';
      case 'secondary':
        return 'text-gray-600 dark:text-gray-300';
      case 'brand':
        return 'text-brand-600 dark:text-brand-400';
      case 'muted':
        return 'text-gray-400 dark:text-gray-500';
      case 'success':
        return 'text-green-600 dark:text-green-400';
      case 'danger':
        return 'text-red-600 dark:text-red-400';
      case 'warning':
        return 'text-orange-500 dark:text-orange-400';
      case 'purple':
        return 'text-purple-600 dark:text-purple-400';
      case 'pink':
        return 'text-pink-500 dark:text-pink-400';
      case 'cyan':
        return 'text-cyan-500 dark:text-cyan-400';
      case 'indigo':
        return 'text-indigo-600 dark:text-indigo-400';
      default:
        return this.color().startsWith('text-') ? this.color() : 'text-current';
    }
  });

  readonly containerClasses = computed(() => {
    return `inline-flex items-center justify-center shrink-0 ${this.sizeClasses()} ${this.colorClasses()}`;
  });
}
