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
  /**
   * Tên đọc được cho nút của một bước.
   *
   * Nút bước chỉ chiếu icon ở 3/4 nhánh (`completed` -> check, `error` ->
   * info-circle, có `icon` riêng -> icon đó); chỉ nhánh cuối mới có số thứ tự
   * làm chữ. `ol-icon` không tự sinh tên đọc được nên **bước càng hoàn thành
   * thì càng mất tên** — ngược hẳn mong đợi.
   *
   * Đo `/stepper` bằng accessibility tree: **39/61 nút câm** (BUG-013 mục 1).
   *
   * Nhãn gồm số thứ tự + tiêu đề (nếu có) + trạng thái, để người dùng trình
   * đọc màn hình biết đang ở đâu mà không phải đoán từ icon.
   */
  stepAriaLabel(i: number): string {
    const step = this.steps()[i];
    const title = step?.title?.() ?? '';
    const parts = [`Bước ${i + 1}`];
    if (title) parts.push(title);

    switch (step?.effectiveState?.()) {
      case 'completed':
        parts.push('đã hoàn thành');
        break;
      case 'active':
        parts.push('đang thực hiện');
        break;
      case 'error':
        parts.push('có lỗi');
        break;
      case 'disabled':
        parts.push('chưa mở');
        break;
    }
    return parts.join(' — ');
  }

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
