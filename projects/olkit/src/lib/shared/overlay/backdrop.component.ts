import {
  Component,
  input,
  output,
  computed,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { trigger, transition, style, animate } from '@angular/animations';

/**
 * Standalone Backdrop Component
 * Hiển thị overlay backdrop với animation fade in/out và dark mode support
 */
@Component({
  selector: 'ol-backdrop',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (visible()) {
      <div
        class="fixed inset-0 z-40 transition-opacity duration-300"
        [class]="backdropClasses()"
        [style.opacity]="visible() ? opacity() : 0"
        (click)="backdropClick.emit($event)"
        @fadeInOut
      ></div>
    }
  `,
  animations: [
    trigger('fadeInOut', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('300ms ease-out', style({ opacity: '*' })),
      ]),
      transition(':leave', [
        animate('300ms ease-in', style({ opacity: 0 })),
      ]),
    ]),
  ],
})
export class BackdropComponent {
  /**
   * Input signal kiểm soát visibility của backdrop
   */
  public visible = input<boolean>(false);

  /**
   * Input signal cho opacity của backdrop (default: 0.6)
   */
  public opacity = input<number>(0.6);

  /**
   * Input signal cho custom CSS classes
   */
  public customClass = input<string>('');

  /**
   * Output event khi click vào backdrop
   */
  public backdropClick = output<MouseEvent>();

  /**
   * Computed signal tạo backdrop classes với dark mode support
   */
  protected backdropClasses = computed(() => {
    const classes = [
      'bg-slate-900/60',
      'dark:bg-slate-900/80',
      this.customClass(),
    ];
    return classes.filter(Boolean).join(' ');
  });
}
