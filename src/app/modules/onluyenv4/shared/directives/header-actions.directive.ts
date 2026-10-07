import { Directive, OnDestroy, TemplateRef, inject } from '@angular/core';
import { HeaderSlotStore } from '../../core/services/header-slot.store';

/**
 * `<ng-template appHeaderActions>` — màn đưa template lên header.
 * Nút riêng của màn, chèn vào cụm phải header `full`.
 * Đăng ký lúc tạo, gỡ lúc huỷ (`HeaderSlotStore`).
 */
@Directive({ selector: 'ng-template[appHeaderActions]', standalone: true })
export class HeaderActionsDirective implements OnDestroy {
  private readonly store = inject(HeaderSlotStore);
  private readonly template = inject<TemplateRef<unknown>>(TemplateRef);

  constructor() {
    this.store.registerActions(this.template);
  }

  ngOnDestroy(): void {
    this.store.releaseActions(this.template);
  }
}
