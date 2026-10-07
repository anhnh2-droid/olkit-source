import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { HeaderSlotStore } from '../../core/services/header-slot.store';
import { HeaderActionsDirective } from './header-actions.directive';

@Component({
  standalone: true,
  imports: [HeaderActionsDirective],
  template: `@if (show()) {
    <ng-template appHeaderActions><span>nội dung</span></ng-template>
  }`,
})
class Host {
  readonly show = signal(true);
}

describe('HeaderActionsDirective', () => {
  it('tạo thì đăng ký template vào HeaderSlotStore, huỷ thì gỡ', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const store = TestBed.inject(HeaderSlotStore);
    expect(store.actions()).not.toBeNull();
    fixture.componentInstance.show.set(false);
    fixture.detectChanges();
    expect(store.actions()).toBeNull();
  });
});
