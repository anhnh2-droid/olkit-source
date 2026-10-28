import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type OlBottomNavPosition = 'fixed' | 'relative';

@Component({
  selector: 'ol-bottom-nav',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './bottom-nav.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlBottomNav {
  readonly bordered = input<boolean>(true);
  readonly shadow = input<boolean>(true);
  readonly safeArea = input<boolean>(true);
  readonly position = input<OlBottomNavPosition>('fixed');

  readonly navClasses = computed(() => {
    const classes = [
      'left-0 right-0 z-sticky w-full bg-neutral-primary-soft/95 backdrop-blur-md',
      this.position() === 'fixed' ? 'fixed bottom-0' : 'relative',
    ];
    if (this.bordered()) {
      classes.push('border-t border-default');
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
