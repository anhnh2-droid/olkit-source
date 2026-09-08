import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'ol-bottom-nav',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './bottom-nav.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BottomNavComponent {
  readonly bordered = input<boolean>(true);
  readonly shadow = input<boolean>(true);
  readonly safeArea = input<boolean>(true);
  readonly position = input<'fixed' | 'relative'>('fixed');

  readonly navClasses = computed(() => {
    const classes = [
      'left-0 right-0 z-40 w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md',
      this.position() === 'fixed' ? 'fixed bottom-0' : 'relative',
    ];
    if (this.bordered()) {
      classes.push('border-t border-gray-200 dark:border-slate-800');
    }
    if (this.shadow()) {
      classes.push('shadow-lg');
    }
    if (this.safeArea()) {
      classes.push('pb-safe');
    }
    return classes.join(' ');
  });
}
