import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button';
import { OlCard } from '@edmicro/olkit/card';
import { OlRange } from '@edmicro/olkit/forms-range';
import { OlSelect, type SelectOption } from '@edmicro/olkit/select';
import { OL_PATTERN_TYPES } from '@edmicro/olkit/pattern';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import {
  solar_alt_arrow_left_linear,
  solar_alt_arrow_right_linear,
  solar_close_circle_linear,
  solar_palette_2_linear,
} from '@edmicro/olkit-icons/solar';
import { HomePatternStore } from '../../../core/services/home-pattern.store';
import type { HomePatternChoice } from '../../../shared/models/home-pattern.types';

/**
 * Bộ chọn TẠM để thử hoạ tiết nền trang chủ (người dùng 2026-10-07: "thử
 * các pattern ở màn trang chủ"). Chỉ hiện ở trang chủ. Chốt kiểu xong thì gỡ
 * component này, ghi kiểu đã chốt vào `HOME_PATTERN_DEFAULT`.
 */
@Component({
  selector: 'app-pattern-picker',
  standalone: true,
  imports: [OlButton, OlCard, OlIcon, OlRange, OlSelect],
  templateUrl: './pattern-picker.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideOlIcons({
      solar_alt_arrow_left_linear,
      solar_alt_arrow_right_linear,
      solar_close_circle_linear,
      solar_palette_2_linear,
    }),
  ],
})
export class PatternPicker {
  private readonly store = inject(HomePatternStore);

  readonly open = signal(false);
  readonly setting = this.store.setting;

  readonly options: SelectOption[] = [
    { label: 'Môn học (hiện tại)', value: 'subjects' },
    ...OL_PATTERN_TYPES.map((t) => ({ label: t, value: t })),
  ];

  /** Độ đậm theo phần trăm cho thanh trượt (1–40%). */
  readonly opacityPercent = computed(() => Math.round(this.setting().opacity * 100));
  readonly isSubjects = computed(() => this.setting().type === 'subjects');

  selectType(value: unknown): void {
    if (typeof value === 'string') this.store.setType(value as HomePatternChoice);
  }

  setOpacityPercent(value: number): void {
    this.store.setOpacity(value / 100);
  }

  /** Chuyển sang kiểu kế / trước trong danh sách — thử nhanh không phải mở ô chọn. */
  step(delta: number): void {
    const values = this.options.map((o) => o.value as HomePatternChoice);
    const i = values.indexOf(this.setting().type);
    this.store.setType(values[(i + delta + values.length) % values.length]);
  }

  reset(): void {
    this.store.reset();
  }
}
