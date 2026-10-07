import { DestroyRef, TemplateRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HeaderSlotStore } from './header-slot.store';

const tpl = () => ({}) as TemplateRef<unknown>;

/** Một DestroyRef giả — gọi `destroy()` để chạy các hàm đã đăng ký. */
function fakeDestroyRef() {
  const fns: (() => void)[] = [];
  return {
    ref: { onDestroy: (fn: () => void) => (fns.push(fn), () => {}) } as unknown as DestroyRef,
    destroy: () => fns.forEach((f) => f()),
  };
}

describe('HeaderSlotStore', () => {
  let store: HeaderSlotStore;
  beforeEach(() => {
    TestBed.configureTestingModule({});
    store = TestBed.inject(HeaderSlotStore);
  });

  it('đối chứng dương: đăng ký thì có, gỡ đúng thứ thì hết', () => {
    const a = tpl();
    store.registerActions(a);
    expect(store.actions()).toBe(a);
    store.releaseActions(a);
    expect(store.actions()).toBeNull();
  });

  it('gỡ một template KHÁC không xoá template đang giữ (màn mới đăng ký trước khi màn cũ huỷ)', () => {
    const oldTpl = tpl();
    const newTpl = tpl();
    store.registerContent(oldTpl);
    store.registerContent(newTpl);
    store.releaseContent(oldTpl);
    expect(store.content()).toBe(newTpl);
  });

  it('setBack: có ngay, tự gỡ khi màn huỷ; màn mới đã khai thì màn cũ huỷ không xoá', () => {
    const first = fakeDestroyRef();
    const spec1 = { label: 'A', onBack: vi.fn() };
    store.setBack(spec1, first.ref);
    expect(store.back()).toBe(spec1);

    const second = fakeDestroyRef();
    const spec2 = { label: 'B', onBack: vi.fn() };
    store.setBack(spec2, second.ref);
    first.destroy();
    expect(store.back()).toBe(spec2);

    second.destroy();
    expect(store.back()).toBeNull();
  });

  it('setCrumb: có ngay, tự gỡ khi màn huỷ', () => {
    const d = fakeDestroyRef();
    const label = () => 'Nguyễn Văn An';
    store.setCrumb(label, d.ref);
    expect(store.crumb()?.()).toBe('Nguyễn Văn An');
    d.destroy();
    expect(store.crumb()).toBeNull();
  });
});
