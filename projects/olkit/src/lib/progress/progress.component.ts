import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type ProgressColor = 'blue' | 'red' | 'green' | 'yellow' | 'purple' | 'indigo';
export type ProgressSize = 'sm' | 'md' | 'lg' | 'xl';

@Component({
  selector: 'ol-progress',
  standalone: true,
  templateUrl: './progress.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressComponent {
  readonly progress = input<number>(0);
  readonly color = input<ProgressColor>('blue');
  readonly size = input<ProgressSize>('md');

  /**
   * Chiều cao thanh theo size. Phải gom vào chuỗi thay vì [class.h-1.5]
   * trên template: Angular cắt phần sau dấu chấm nên [class.h-1.5] render
   * ra "h-1" (4px thay vì 6px) và [class.h-2.5] ra "h-2" (8px thay vì 10px).
   */
  readonly heightClass = computed(() => {
    switch (this.size()) {
      case 'sm':
        return 'h-1.5';
      case 'lg':
        return 'h-4';
      case 'xl':
        return 'h-6';
      default:
        return 'h-2.5';
    }
  });
  readonly label = input<string>('');
  readonly showProgress = input<boolean>(false);
}
