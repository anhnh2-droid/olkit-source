import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  inject,
  input,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { StepperComponent } from './stepper.component';

export type StepState = 'initial' | 'active' | 'completed' | 'error' | 'disabled';
let nextStepId = 0;

@Component({
  selector: 'ol-step-item',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './step-item.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block w-full',
  },
})
export class StepItemComponent {
  readonly stepId = input<string>(`ol-step-${++nextStepId}`);
  readonly title = input<string>('');
  readonly subtitle = input<string>('');
  readonly description = input<string>('');
  readonly icon = input<string | null>(null);
  readonly state = input<StepState | null>(null);
  readonly disabled = input<boolean>(false);
  readonly badge = input<string | null>(null);

  private readonly parentStepper = inject(
    forwardRef(() => StepperComponent),
    { optional: true },
  );

  readonly stepIndex = computed(() => {
    if (!this.parentStepper) return 0;
    return this.parentStepper.steps().indexOf(this);
  });

  readonly effectiveState = computed<StepState>(() => {
    if (this.disabled()) return 'disabled';
    if (this.state()) return this.state()!;
    if (!this.parentStepper) return 'initial';

    const current = this.parentStepper.currentStep();
    const idx = this.stepIndex();

    if (idx < current) return 'completed';
    if (idx === current) return 'active';
    return 'initial';
  });

  readonly isActive = computed(() => {
    if (!this.parentStepper) return false;
    return this.parentStepper.currentStep() === this.stepIndex();
  });

  readonly effectiveSubtitle = computed(() => {
    return this.subtitle() || this.description();
  });
}
