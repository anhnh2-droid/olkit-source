import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';

export type DrawerPlacement = 'left' | 'right' | 'top' | 'bottom';

@Component({
  selector: 'fb-drawer',
  standalone: true,
  templateUrl: './drawer.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrawerComponent {
  readonly isOpen = model<boolean>(false);
  readonly placement = input<DrawerPlacement>('left');
  readonly backdrop = input<boolean>(true);

  readonly closed = output<void>();

  close(): void {
    // Logic to be implemented
  }
}
