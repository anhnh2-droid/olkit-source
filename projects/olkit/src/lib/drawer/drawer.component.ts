import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';

import { FocusTrapService } from '../shared/services/focus-trap.service';
import { IconComponent } from '../icon/icon.component';

/** Cạnh màn hình mà drawer trượt vào. Khớp Figma: Default/Navigation menu/
 *  With forms/Advanced/With alert/With list dùng cạnh trái–phải, Bottom dùng
 *  cạnh dưới. */
export type DrawerPlacement = 'left' | 'right' | 'top' | 'bottom';

/** Bề rộng (với left/right) hoặc chiều cao (với top/bottom). */
export type DrawerSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

@Component({
  selector: 'ol-drawer',
  standalone: true,
  imports: [IconComponent],
  templateUrl: './drawer.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrawerComponent {
  private readonly focusTrap = inject(FocusTrapService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');

  readonly isOpen = model<boolean>(false);
  readonly placement = input<DrawerPlacement>('left');
  readonly size = input<DrawerSize>('md');
  readonly backdrop = input<boolean>(true);
  readonly closeOnBackdrop = input<boolean>(true);
  readonly closeOnEscape = input<boolean>(true);
  readonly showClose = input<boolean>(true);
  /** Nhãn cho trình đọc màn hình khi drawer không có tiêu đề nhìn thấy được. */
  readonly ariaLabel = input<string>('Drawer');

  readonly closed = output<void>();

  constructor() {
    // Escape đóng drawer — chỉ gắn listener khi đang mở.
    effect((onCleanup) => {
      if (!this.isOpen() || !this.closeOnEscape()) return;
      const onKeydown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          this.close();
        }
      };
      document.addEventListener('keydown', onKeydown);
      onCleanup(() => document.removeEventListener('keydown', onKeydown));
    });

    // Giữ focus trong drawer khi mở, trả focus về chỗ cũ khi đóng.
    effect(() => {
      const el = this.panel()?.nativeElement;
      if (this.isOpen() && el) {
        this.focusTrap.trap(el);
      } else {
        this.focusTrap.release();
      }
    });

    this.destroyRef.onDestroy(() => this.focusTrap.release());
  }

  /** Lớp định vị + kích thước theo cạnh trượt vào. */
  readonly panelClasses = computed(() => {
    const place = this.placement();
    const size = this.size();
    const classes: string[] = [];

    const horizontal = place === 'left' || place === 'right';
    const SIZE_X: Record<DrawerSize, string> = {
      sm: 'w-64',
      md: 'w-80',
      lg: 'w-96',
      xl: 'w-[32rem]',
      full: 'w-screen',
    };
    const SIZE_Y: Record<DrawerSize, string> = {
      sm: 'h-48',
      md: 'h-64',
      lg: 'h-96',
      xl: 'h-[32rem]',
      full: 'h-screen',
    };

    if (horizontal) {
      classes.push('top-0', 'h-screen', SIZE_X[size]);
      classes.push(place === 'left' ? 'left-0' : 'right-0');
      classes.push(place === 'left' ? 'border-e' : 'border-s');
    } else {
      classes.push('left-0', 'right-0', 'w-full', SIZE_Y[size]);
      classes.push(place === 'top' ? 'top-0' : 'bottom-0');
      classes.push(place === 'top' ? 'border-b' : 'border-t');
    }

    return classes.join(' ');
  });

  /** Hướng trượt khi ẩn — dùng cho animation vào/ra. */
  readonly hiddenTransform = computed(() => {
    switch (this.placement()) {
      case 'left':
        return '-translate-x-full';
      case 'right':
        return 'translate-x-full';
      case 'top':
        return '-translate-y-full';
      default:
        return 'translate-y-full';
    }
  });

  open(): void {
    if (this.isOpen()) return;
    this.isOpen.set(true);
  }

  close(): void {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    this.closed.emit();
  }

  toggle(): void {
    this.isOpen() ? this.close() : this.open();
  }

  onBackdropClick(): void {
    if (this.closeOnBackdrop()) this.close();
  }
}
