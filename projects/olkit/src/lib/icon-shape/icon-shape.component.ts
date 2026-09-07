import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../icon/icon.component';

export type IconShapeSize = 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl';
export type IconShapeColor = 'brand' | 'white' | 'dark' | 'red' | 'gray' | 'green' | 'yellow';
export type IconShapeType = 'circle' | 'square';

@Component({
  selector: 'ol-icon-shape',
  standalone: true,
  imports: [CommonModule, IconComponent],
  templateUrl: './icon-shape.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconShapeComponent {
  readonly icon = input<string>('');
  readonly size = input<IconShapeSize>('base');
  readonly color = input<IconShapeColor>('brand');
  readonly type = input<IconShapeType>('circle');

  readonly iconSize = computed<number>(() => {
    switch (this.size()) {
      case 'xs':
        return 10;
      case 'sm':
        return 16;
      case 'base':
        return 20;
      case 'lg':
        return 28;
      case 'xl':
        return 36;
      case '2xl':
        return 56;
      default:
        return 20;
    }
  });
}
