import { Directive, OnDestroy, TemplateRef, inject } from '@angular/core';
import { HeaderSlotStore } from '../../core/services/header-slot.store';

/**
 * `<ng-template appHeaderContent>` — màn đưa template lên header.
 * Ruột header thay trọn khi route khai `header: { variant: 'custom' }` (thanh làm bài).
 * Đăng ký lúc tạo, gỡ lúc huỷ (`HeaderSlotStore`).
 */
@Directive({ selector: 'ng-template[appHeaderContent]', standalone: true })
export class HeaderContentDirective implements OnDestroy {
  private readonly store = inject(HeaderSlotStore);
  private readonly template = inject<TemplateRef<unknown>>(TemplateRef);

  constructor() {
    this.store.registerContent(this.template);
  }

  ngOnDestroy(): void {
    this.store.releaseContent(this.template);
  }
}
