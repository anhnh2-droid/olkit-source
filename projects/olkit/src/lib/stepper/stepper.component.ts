import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  input,
  model,
  output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlStepItem } from './step-item.component';
import { OlBadge } from '../badge/badge.component';
import { OlIcon } from '../icon/icon.component';

export type StepperVariant =
  'default' | 'only-icons' | 'icons-text' | 'with-dots' | 'vertical' | 'cards';

export type StepperOrientation = 'horizontal' | 'vertical';
export type StepperBreakpoint = 'desktop' | 'mobile';

@Component({
  selector: 'ol-stepper',
  standalone: true,
  imports: [CommonModule, OlIcon, OlBadge],
  templateUrl: './stepper.component.html',
  // Thẻ tuỳ biến mặc định là `display: inline`, bề rộng chạy theo NỘI DUNG —
  // nên `w-full` của khối gốc bên trong tính theo chính nó, không theo cha.
  // Đo /stepper ở khung 360px: host rộng 256px trong khi cha rộng 306px — hụt 50px. Cùng quy ước
  // với họ form (18 component đang dùng `block w-full`).
  host: {
    class: 'block w-full',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlStepper {
  readonly currentStep = model<number>(0);
  readonly variant = input<StepperVariant>('default');
  readonly orientation = input<StepperOrientation>('horizontal');
  readonly breakpoint = input<StepperBreakpoint>('desktop');
  readonly linear = input<boolean>(false);
  readonly clickable = input<boolean>(true);

  readonly stepChange = output<number>();

  readonly steps = contentChildren(OlStepItem);

  readonly isVertical = computed(() => {
    return (
      this.orientation() === 'vertical' ||
      this.variant() === 'vertical' ||
      this.variant() === 'cards'
    );
  });

  readonly isHorizontal = computed(() => !this.isVertical());

  readonly isMobile = computed(() => this.breakpoint() === 'mobile');

  goToStep(index: number): void {
    if (!this.clickable()) return;

    const list = this.steps();
    if (index < 0 || index >= list.length) return;

    const targetStep = list[index];
    if (targetStep.effectiveState() === 'disabled') return;

    if (this.linear()) {
      // In linear mode, can only jump to completed steps or current + 1
      if (index > this.currentStep() + 1) return;
    }

    this.currentStep.set(index);
    this.stepChange.emit(index);
  }

  next(): void {
    const nextIdx = this.currentStep() + 1;
    if (nextIdx < this.steps().length) {
      const target = this.steps()[nextIdx];
      if (target && target.effectiveState() !== 'disabled') {
        this.currentStep.set(nextIdx);
        this.stepChange.emit(nextIdx);
      }
    }
  }

  prev(): void {
    const prevIdx = this.currentStep() - 1;
    if (prevIdx >= 0) {
      this.currentStep.set(prevIdx);
      this.stepChange.emit(prevIdx);
    }
  }
}
