import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type OlKbdSize = 'sm' | 'base';
export type OlKbdTone = 'default' | 'inherit';

@Component({
  selector: 'ol-kbd',
  standalone: true,
  templateUrl: './kbd.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlKbd {
  /** `sm`: cao 20px, không viền, đặt vừa trong nút, tooltip và ô tìm. */
  readonly size = input<OlKbdSize>('base');

  /** `inherit`: phím nằm trên nền màu đậm (nút chính): nền trắng mờ, chữ theo nút. */
  readonly tone = input<OlKbdTone>('default');

  protected readonly classes = computed(() => {
    const onColor = this.tone() === 'inherit';
    if (this.size() === 'sm') {
      return `inline-flex h-5 min-w-5 items-center justify-center rounded-sm px-1 font-sans text-xs font-medium leading-none ${
        onColor ? 'bg-white/20 text-inherit' : 'bg-neutral-tertiary text-body-subtle'
      }`;
    }
    return `rounded-base border px-2 py-1.5 font-mono text-xs font-semibold ${
      onColor
        ? 'border-white/30 bg-white/20 text-inherit'
        : 'border-default-medium bg-neutral-tertiary text-heading'
    }`;
  });
}
