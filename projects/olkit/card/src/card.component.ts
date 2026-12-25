import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type CardVariant = 'default' | 'flat' | 'outline' | 'interactive' | 'selected' | 'disabled';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';
export type CardShadow = 'none' | 'xs' | 'sm' | 'md' | 'lg';
export type CardRadius = 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

@Component({
  selector: 'ol-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.block]': 'fullHeight()', '[class.h-full]': 'fullHeight()' },
})
export class OlCard {
  readonly variant = input<CardVariant>('default');
  readonly padding = input<CardPadding>('md');
  readonly shadow = input<CardShadow>('xs');
  readonly rounded = input<CardRadius>('xl');
  readonly horizontal = input<boolean>(false);
  readonly imgSrc = input<string | null>(null);
  readonly imgAlt = input<string>('');
  readonly href = input<string | null>(null);
  readonly interactive = input<boolean>(false);
  readonly selected = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  /** Cao hết khung chứa, để các thẻ trong một hàng lưới bằng nhau. */
  readonly fullHeight = input<boolean>(false);

  /**
   * `flat` và `outline` đều được bảng API mô tả là "không bóng" — gộp một chỗ
   * để năm binding bóng không phải lặp lại điều kiện.
   */
  readonly noShadow = computed(() => this.variant() === 'flat' || this.variant() === 'outline');
}
