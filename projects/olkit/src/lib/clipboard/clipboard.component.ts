import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';

@Component({
  selector: 'fb-clipboard',
  standalone: true,
  templateUrl: './clipboard.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClipboardComponent {
  readonly targetValue = input<string>('');
  readonly copied = signal<boolean>(false);

  copy(): void {
    // Logic to be implemented
  }
}
