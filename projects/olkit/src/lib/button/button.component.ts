import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

export type ButtonColor =
  | 'default'
  | 'brand'
  | 'primary'
  | 'alternative'
  | 'secondary'
  | 'tertiary'
  | 'ghost'
  | 'success'
  | 'green'
  | 'danger'
  | 'red'
  | 'warning'
  | 'yellow'
  | 'purple'
  | 'dark'
  | 'light';

export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

@Component({
  selector: 'ol-button',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './button.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'inline-flex shrink-0',
  },
})
export class ButtonComponent {
  readonly color = input<ButtonColor>('brand');
  readonly size = input<ButtonSize>('md');
  readonly pill = input<boolean>(false);
  readonly outline = input<boolean>(false);
  readonly iconOnly = input<boolean>(false);
  readonly loading = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly type = input<'button' | 'submit' | 'reset'>('button');

  readonly btnClick = output<MouseEvent>();

  readonly buttonClasses = computed(() => {
    const c = this.color();
    const s = this.size();
    const isPill = this.pill();
    const isOutline = this.outline();
    const isIconOnly = this.iconOnly();
    const isDisabled = this.disabled() || this.loading();

    const classes: string[] = [
      'inline-flex',
      'items-center',
      'justify-center',
      'gap-1.5',
      'font-medium',
      'text-center',
      'whitespace-nowrap',
      'shrink-0',
      'leading-none',
      'transition-all',
      'duration-150',
      'focus:outline-none',
      'focus:ring-2',
      'select-none',
      'shadow-xs',
      'cursor-pointer',
      'border',
    ];

    // Corner radius (Figma standard 12px = rounded-base, Pill = rounded-full)
    if (isPill) {
      classes.push('rounded-full');
    } else {
      classes.push('rounded-base');
    }

    // Sizes (Matching Figma Dimensions: xs=32px, sm=36px, md=40px, lg=44px, xl=48px)
    if (isIconOnly) {
      switch (s) {
        case 'xs':
          classes.push('w-8', 'h-8', 'p-1.5', 'text-xs');
          break;
        case 'sm':
          classes.push('w-9', 'h-9', 'p-2', 'text-sm');
          break;
        case 'lg':
          classes.push('w-11', 'h-11', 'p-2.5', 'text-base');
          break;
        case 'xl':
          classes.push('w-12', 'h-12', 'p-3', 'text-base');
          break;
        case 'md':
        default:
          classes.push('w-10', 'h-10', 'p-2', 'text-sm');
          break;
      }
    } else {
      switch (s) {
        case 'xs':
          classes.push('px-3.5', 'py-1.5', 'text-xs', 'h-8');
          break;
        case 'sm':
          classes.push('px-4', 'py-2', 'text-sm', 'h-9');
          break;
        case 'lg':
          classes.push('px-5', 'py-2.5', 'text-base', 'h-11');
          break;
        case 'xl':
          classes.push('px-6', 'py-3', 'text-base', 'h-12');
          break;
        case 'md':
        default:
          classes.push('px-4.5', 'py-2.5', 'text-sm', 'h-10');
          break;
      }
    }

    // Disabled state (Figma exact match: #F3F4F6 bg, #99A1AF text)
    if (isDisabled) {
      classes.push(
        'bg-[#F3F4F6]',
        'text-[#99A1AF]',
        'border-transparent',
        'shadow-none',
        'cursor-not-allowed',
        'pointer-events-none',
        'dark:bg-slate-800',
        'dark:text-slate-500',
      );
      return classes.join(' ');
    }

    // Colors & Outline Modes (Matching Figma Ôn Luyện Design System)
    if (isOutline) {
      switch (c) {
        case 'green':
        case 'success':
          classes.push(
            'text-[#007A55]',
            'border',
            'border-[#007A55]',
            'hover:bg-[#007A55]',
            'hover:text-white',
            'active:bg-[#006045]',
            'focus:ring-emerald-300',
            'dark:border-emerald-500',
            'dark:text-emerald-400',
            'dark:hover:bg-emerald-600',
            'dark:hover:text-white',
          );
          break;
        case 'red':
        case 'danger':
          classes.push(
            'text-[#C70036]',
            'border',
            'border-[#C70036]',
            'hover:bg-[#C70036]',
            'hover:text-white',
            'active:bg-[#A50036]',
            'focus:ring-rose-300',
            'dark:border-rose-500',
            'dark:text-rose-400',
            'dark:hover:bg-rose-600',
            'dark:hover:text-white',
          );
          break;
        case 'yellow':
        case 'warning':
          classes.push(
            'text-[#FF5A1F]',
            'border',
            'border-[#FF5A1F]',
            'hover:bg-[#FF5A1F]',
            'hover:text-white',
            'active:bg-[#D03801]',
            'focus:ring-orange-300',
            'dark:border-orange-500',
            'dark:text-orange-400',
            'dark:hover:bg-orange-600',
            'dark:hover:text-white',
          );
          break;
        case 'purple':
          classes.push(
            'text-purple-700',
            'border',
            'border-purple-600',
            'hover:bg-purple-600',
            'hover:text-white',
            'focus:ring-purple-300',
            'dark:border-purple-400',
            'dark:text-purple-400',
            'dark:hover:bg-purple-600',
            'dark:hover:text-white',
          );
          break;
        case 'dark':
          classes.push(
            'text-[#1E2939]',
            'border',
            'border-[#1E2939]',
            'hover:bg-[#1E2939]',
            'hover:text-white',
            'focus:ring-slate-400',
            'dark:border-slate-600',
            'dark:text-slate-200',
            'dark:hover:bg-slate-700',
            'dark:hover:text-white',
          );
          break;
        case 'alternative':
        case 'secondary':
        case 'light':
          classes.push(
            'text-heading',
            'bg-white',
            'border',
            'border-default',
            'hover:bg-neutral-secondary',
            'active:bg-neutral-tertiary',
            'focus:ring-brand-100',
            'dark:bg-slate-900',
            'dark:border-slate-700',
            'dark:text-slate-200',
            'dark:hover:bg-slate-800',
          );
          break;
        case 'brand':
        case 'primary':
        case 'default':
        default:
          classes.push(
            'text-brand-700',
            'border',
            'border-brand-700',
            'hover:bg-brand-700',
            'hover:text-white',
            'active:bg-brand-800',
            'focus:ring-brand-200',
            'dark:border-brand-400',
            'dark:text-brand-400',
            'dark:hover:bg-brand-700',
            'dark:hover:text-white',
          );
          break;
      }
    } else {
      // Solid variants
      switch (c) {
        case 'ghost':
          classes.push(
            'text-body',
            'bg-transparent',
<<<<<<< Updated upstream
            'hover:bg-neutral-secondary',
            'active:bg-neutral-tertiary',
            'focus:ring-brand-100',
=======
            'border-transparent',
            'hover:bg-[#F3F4F6]',
            'active:bg-[#E5E7EB]',
            'focus:ring-slate-200',
>>>>>>> Stashed changes
            'dark:text-slate-300',
            'dark:hover:bg-slate-800',
          );
          break;
        case 'tertiary':
        case 'alternative':
        case 'secondary':
          // White Button in Figma (border-default, text-heading, hover bg-neutral-secondary)
          classes.push(
            'text-heading',
            'bg-white',
            'border',
            'border-default',
            'hover:bg-neutral-secondary',
            'active:bg-neutral-tertiary',
            'focus:ring-brand-100',
            'dark:bg-slate-900',
            'dark:text-slate-100',
            'dark:border-slate-700',
            'dark:hover:bg-slate-800',
          );
          break;
        case 'light':
          classes.push(
            'text-slate-900',
            'bg-slate-100',
            'border-transparent',
            'hover:bg-slate-200',
            'active:bg-slate-300',
            'focus:ring-slate-200',
            'dark:bg-slate-800',
            'dark:text-white',
            'dark:hover:bg-slate-700',
          );
          break;
        case 'dark':
          classes.push(
            'text-white',
            'bg-[#1E2939]',
            'border-transparent',
            'hover:bg-[#101828]',
            'active:bg-[#0B111A]',
            'focus:ring-slate-500',
            'dark:bg-slate-800',
            'dark:hover:bg-slate-700',
          );
          break;
        case 'green':
        case 'success':
          // Figma Green: #007A55, hover #006045, active #004D37
          classes.push(
            'text-white',
            'bg-[#007A55]',
            'border-transparent',
            'hover:bg-[#006045]',
            'active:bg-[#004D37]',
            'focus:ring-emerald-300',
            'dark:bg-emerald-600',
            'dark:hover:bg-emerald-700',
          );
          break;
        case 'red':
        case 'danger':
          // Figma Crimson Red: #C70036, hover #A50036, active #85002C
          classes.push(
            'text-white',
            'bg-[#C70036]',
            'border-transparent',
            'hover:bg-[#A50036]',
            'active:bg-[#85002C]',
            'focus:ring-rose-300',
            'dark:bg-rose-600',
            'dark:hover:bg-rose-700',
          );
          break;
        case 'yellow':
        case 'warning':
          // Figma Orange: #FF5A1F, hover #D03801, active #B43403
          classes.push(
            'text-white',
            'bg-[#FF5A1F]',
            'border-transparent',
            'hover:bg-[#D03801]',
            'active:bg-[#B43403]',
            'focus:ring-orange-300',
            'dark:bg-orange-600',
            'dark:hover:bg-orange-700',
          );
          break;
        case 'purple':
          classes.push(
            'text-white',
            'bg-purple-600',
            'border-transparent',
            'hover:bg-purple-700',
            'active:bg-purple-800',
            'focus:ring-purple-300',
            'dark:bg-purple-600',
            'dark:hover:bg-purple-700',
          );
          break;
        case 'brand':
        case 'primary':
        case 'default':
        default:
          // Figma Brand Primary (Onluyen - Prime / Brand 700: #2B4182, hover 800: #203165, active 900: #152147)
          classes.push(
            'text-white',
            'bg-brand-700',
            'border-transparent',
            'hover:bg-brand-800',
            'active:bg-brand-900',
            'focus:ring-brand-200',
            'dark:bg-brand-700',
            'dark:hover:bg-brand-800',
          );
          break;
      }
    }

    return classes.join(' ');
  });

  handleClick(event: MouseEvent): void {
    if (!this.disabled() && !this.loading()) {
      this.btnClick.emit(event);
    }
  }
}
