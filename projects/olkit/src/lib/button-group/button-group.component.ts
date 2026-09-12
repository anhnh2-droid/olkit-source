import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type ButtonGroupOrientation = 'horizontal' | 'vertical';
export type ButtonGroupSize = 'xs' | 'sm' | 'base' | 'l';
export type ButtonGroupColor = 'gray' | 'white' | 'brand';

@Component({
  selector: 'ol-button-group',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './button-group.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'containerClasses()',
    role: 'group',
  },
})
export class ButtonGroupComponent {
  readonly orientation = input<ButtonGroupOrientation>('horizontal');
  readonly size = input<ButtonGroupSize>('sm');
  readonly color = input<ButtonGroupColor>('white');
  readonly shadow = input<boolean>(true);
  readonly fullWidth = input<boolean>(false);

  readonly containerClasses = computed(() => {
    const isVertical = this.orientation() === 'vertical';
    const isFull = this.fullWidth();
    const hasShadow = this.shadow();

    const classes: string[] = [
      'relative',
      'isolate',
      isFull ? 'flex w-full' : 'inline-flex',
      isVertical ? 'flex-col -space-y-px' : 'flex-row -space-x-px',
      'rounded-md',
    ];

    if (hasShadow) {
      classes.push('shadow-xs');
    }

    if (isVertical) {
      // Vertical corner radiuses
      classes.push(
        '[&>*:first-child]:rounded-t-md [&>*:first-child]:rounded-b-none',
        '[&>*:first-child_button]:rounded-t-md [&>*:first-child_button]:rounded-b-none',
        '[&>*:last-child]:rounded-b-md [&>*:last-child]:rounded-t-none',
        '[&>*:last-child_button]:rounded-b-md [&>*:last-child_button]:rounded-t-none',
        '[&>*:not(:first-child):not(:last-child)]:rounded-none',
        '[&>*:not(:first-child):not(:last-child)_button]:rounded-none',
        '[&>*:only-child]:rounded-md',
        '[&>*:only-child_button]:rounded-md',
      );
    } else {
      // Horizontal corner radiuses
      classes.push(
        '[&>*:first-child]:rounded-s-md [&>*:first-child]:rounded-e-none',
        '[&>*:first-child_button]:rounded-s-md [&>*:first-child_button]:rounded-e-none',
        '[&>*:last-child]:rounded-e-md [&>*:last-child]:rounded-s-none',
        '[&>*:last-child_button]:rounded-e-md [&>*:last-child_button]:rounded-s-none',
        '[&>*:not(:first-child):not(:last-child)]:rounded-none',
        '[&>*:not(:first-child):not(:last-child)_button]:rounded-none',
        '[&>*:only-child]:rounded-md',
        '[&>*:only-child_button]:rounded-md',
      );
    }

    // Layer elevation on hover & focus
    classes.push(
      '[&>*]:hover:z-10',
      '[&>*]:focus-within:z-20',
      '[&>*_button]:hover:z-10',
      '[&>*_button]:focus:z-20',
    );

    return classes.join(' ');
  });
}
