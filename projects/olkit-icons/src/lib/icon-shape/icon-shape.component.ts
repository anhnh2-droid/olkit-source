import { ChangeDetectionStrategy, Component, computed, Input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlIcon } from '../icon/icon.component';

export type IconShapeSize = 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl';
export type IconShapeColor = 'brand' | 'white' | 'dark' | 'red' | 'gray' | 'green' | 'yellow';
export type IconShapeType = 'circle' | 'square';

@Component({
  selector: 'ol-icon-shape',
  standalone: true,
  imports: [CommonModule, OlIcon],
  templateUrl: './icon-shape.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlIconShape {
  @Input()
  set icon(value: string) {
    this._icon.set(value);
  }
  get icon(): string {
    return this._icon();
  }
  readonly _icon = signal<string>('');

  @Input()
  set size(value: IconShapeSize) {
    this._size.set(value);
  }
  get size(): IconShapeSize {
    return this._size();
  }
  readonly _size = signal<IconShapeSize>('base');

  @Input()
  set color(value: IconShapeColor) {
    this._color.set(value);
  }
  get color(): IconShapeColor {
    return this._color();
  }
  readonly _color = signal<IconShapeColor>('brand');

  @Input()
  set type(value: IconShapeType) {
    this._type.set(value);
  }
  get type(): IconShapeType {
    return this._type();
  }
  readonly _type = signal<IconShapeType>('circle');

  readonly iconSize = computed<number>(() => {
    switch (this._size()) {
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
