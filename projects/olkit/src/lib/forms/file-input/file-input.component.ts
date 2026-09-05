import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'fb-file-input',
  standalone: true,
  templateUrl: './file-input.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FileInputComponent {
  readonly label = input<string>('Upload file');
  readonly helperText = input<string>('');
  readonly disabled = input<boolean>(false);

  // Logic to be implemented
}
