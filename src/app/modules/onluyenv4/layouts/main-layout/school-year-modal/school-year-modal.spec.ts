import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NotifyService } from '../../../core/services/notify.service';
import { SchoolYearStore } from '../../../core/services/school-year.store';
import { SchoolYearModal } from './school-year-modal';

@Component({
  standalone: true,
  imports: [SchoolYearModal],
  template: `<app-school-year-modal [(isOpen)]="open" />`,
})
class Host {
  readonly open = signal(false);
}

describe('SchoolYearModal', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let store: SchoolYearStore;
  const notify = { success: vi.fn(), error: vi.fn(), info: vi.fn() };

  const el = () => fixture.nativeElement as HTMLElement;
  const modal = () => fixture.debugElement.children[0].componentInstance as SchoolYearModal;
  const button = (text: string) =>
    [...el().querySelectorAll('button')].find(
      (b) => b.textContent?.trim() === text,
    ) as HTMLButtonElement;
  const render = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };

  beforeEach(async () => {
    notify.success.mockReset();
    TestBed.configureTestingModule({
      imports: [Host],
      providers: [provideZonelessChangeDetection(), { provide: NotifyService, useValue: notify }],
    });
    store = TestBed.inject(SchoolYearStore);
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    host.open.set(true);
    await render();
  });

  afterEach(() => document.querySelector('.ol-overlay-container')?.remove());

  it('đối chứng dương: 5 năm học dạng radio, năm đang dùng được chọn sẵn', () => {
    const radios = [...el().querySelectorAll<HTMLInputElement>('input[type="radio"]')];
    expect(radios).toHaveLength(5);
    expect(el().textContent).toContain(store.options[0].label);
    expect(el().textContent).toContain('Năm học hiện tại');
    expect(modal().draft()).toBe(store.start());
  });

  it('chọn năm khác rồi Áp dụng: store đổi, báo thành công, đóng', async () => {
    const target = store.options[2];
    modal().draft.set(target.start);
    button('Áp dụng').click();
    await render();
    expect(store.label()).toBe(target.label);
    expect(notify.success).toHaveBeenCalledWith(`Đã chuyển sang niên khoá ${target.label}.`);
    expect(host.open()).toBe(false);
  });

  it('Huỷ: store giữ nguyên; mở lại thì nháp về năm đang dùng', async () => {
    const before = store.start();
    modal().draft.set(store.options[3].start);
    button('Huỷ').click();
    await render();
    expect(store.start()).toBe(before);

    host.open.set(true);
    await render();
    expect(modal().draft()).toBe(before);
  });
});
