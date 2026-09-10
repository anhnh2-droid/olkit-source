import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  effect,
  inject,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';

import { PositioningService } from '../shared/services/positioning.service';

export type PopoverPlacement = 'top' | 'bottom' | 'left' | 'right';
export type PopoverTrigger = 'click' | 'hover';

@Component({
  selector: 'ol-popover',
  standalone: true,
  templateUrl: './popover.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PopoverComponent {
  private readonly positioning = inject(PositioningService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly host = inject(ElementRef<HTMLElement>);

  private readonly triggerRef = viewChild<ElementRef<HTMLElement>>('triggerEl');
  private readonly panelRef = viewChild<ElementRef<HTMLElement>>('panel');

  readonly title = input<string>('');
  readonly placement = input<PopoverPlacement>('bottom');
  readonly trigger = input<PopoverTrigger>('click');
  readonly offset = input<number>(8);
  readonly closeOnOutsideClick = input<boolean>(true);
  readonly closeOnEscape = input<boolean>(true);
  readonly isOpen = model<boolean>(false);

  readonly opened = output<void>();
  readonly closed = output<void>();

  private cleanupAutoUpdate: (() => void) | null = null;

  constructor() {
    // Định vị thật bằng floating-ui: có flip + shift nên không bị cắt ở mép
    // viewport. Trước đây placement được khai nhưng KHÔNG dùng — panel luôn
    // hardcode "mt-2", tức luôn mở xuống dưới bất kể input.
    effect(() => {
      const open = this.isOpen();
      const reference = this.triggerRef()?.nativeElement;
      const floating = this.panelRef()?.nativeElement;

      this.stopAutoUpdate();
      if (!open || !reference || !floating) return;

      const options = {
        placement: this.placement(),
        offset: this.offset(),
        flip: true,
        shift: true,
      };

      void this.positioning.computeAndApply(reference, floating, options);

      // Giữ đúng vị trí khi cuộn trang hoặc đổi kích thước cửa sổ.
      this.cleanupAutoUpdate = this.positioning.autoUpdate(
        reference,
        floating,
        (coordinates) => this.positioning.applyPosition(floating, coordinates),
        options
      );
    });

    // Escape đóng popover
    effect((onCleanup) => {
      if (!this.isOpen() || !this.closeOnEscape()) return;
      const onKeydown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          this.close();
          this.triggerRef()?.nativeElement.focus();
        }
      };
      document.addEventListener('keydown', onKeydown);
      onCleanup(() => document.removeEventListener('keydown', onKeydown));
    });

    // Click ra ngoài đóng popover
    effect((onCleanup) => {
      if (!this.isOpen() || !this.closeOnOutsideClick()) return;
      const onPointerDown = (event: Event) => {
        const target = event.target as Node | null;
        if (target && !this.host.nativeElement.contains(target)) this.close();
      };
      document.addEventListener('pointerdown', onPointerDown, true);
      onCleanup(() => document.removeEventListener('pointerdown', onPointerDown, true));
    });

    this.destroyRef.onDestroy(() => this.stopAutoUpdate());
  }

  toggle(): void {
    this.isOpen() ? this.close() : this.open();
  }

  open(): void {
    if (this.isOpen()) return;
    this.isOpen.set(true);
    this.opened.emit();
  }

  close(): void {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    this.closed.emit();
  }

  onTriggerEnter(): void {
    if (this.trigger() === 'hover') this.open();
  }

  onTriggerLeave(): void {
    if (this.trigger() === 'hover') this.close();
  }

  onTriggerClick(): void {
    if (this.trigger() === 'click') this.toggle();
  }

  private stopAutoUpdate(): void {
    this.cleanupAutoUpdate?.();
    this.cleanupAutoUpdate = null;
  }
}
