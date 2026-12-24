import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type OlKbdSize = 'sm' | 'base';

@Component({
  selector: 'ol-kbd',
  standalone: true,
  templateUrl: './kbd.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlKbd {
  /** `sm`: cao 20px, đặt vừa trong nút, tooltip và ô tìm. */
  readonly size = input<OlKbdSize>('base');

  protected readonly sizeClasses = computed(() =>
    this.size() === 'sm'
      ? 'inline-flex h-5 min-w-5 items-center justify-center rounded px-1'
      : 'rounded-base px-2 py-1.5',
  );
}
