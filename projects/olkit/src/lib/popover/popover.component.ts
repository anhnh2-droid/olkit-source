import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

export type PopoverPlacement = 'top' | 'bottom' | 'left' | 'right';

@Component({
  selector: 'ol-popover',
  standalone: true,
  templateUrl: './popover.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PopoverComponent {
  readonly title = input<string>('');
  readonly placement = input<PopoverPlacement>('bottom');
  readonly isOpen = model<boolean>(false);

  toggle(): void {
    this.isOpen.update((v) => !v);
  }

  close(): void {
    this.isOpen.set(false);
  }
}

