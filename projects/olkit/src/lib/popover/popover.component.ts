import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

@Component({
  selector: 'fb-popover',
  standalone: true,
  templateUrl: './popover.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PopoverComponent {
  readonly title = input<string>('');
  readonly isOpen = model<boolean>(false);

  toggle(): void {
    // Logic to be implemented
  }
}
