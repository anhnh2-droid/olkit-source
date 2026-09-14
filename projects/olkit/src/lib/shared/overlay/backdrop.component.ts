import { Component, input, output, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Standalone Backdrop Component
 * Hiển thị overlay backdrop với animation fade in/out và dark mode support
 */
@Component({
  selector: 'ol-backdrop',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    `
      @import '../styles/animations.css';
    `,
  ],
  template: `
    @if (visible()) {
      <div
        class="fixed inset-0 z-modal-backdrop"
        [class]="backdropClasses()"
        [style.opacity]="visible() ? opacity() : 0"
        (click)="backdropClick.emit($event)"
        animate.enter="backdrop-enter"
        animate.leave="backdrop-leave"
      ></div>
    }
  `,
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
    // Token `--bg-overlay-backdrop` dùng chung với ol-modal và ol-drawer; nó cố
    // ý giữ cùng giá trị ở cả hai chế độ nên không cần cặp `dark:` viết tay.
    const classes = ['bg-overlay-backdrop', this.customClass()];
    return classes.filter(Boolean).join(' ');
  });
}
