import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { COLOR_SCHEME_KEY } from '../../shared/models/color-scheme';
import { ColorSchemeService } from './color-scheme.service';
import { StorageService } from './storage.service';

/**
 * Sáng / Tối / Hệ thống: gắn đúng lớp `.dark`, nhớ lựa chọn, "Hệ thống" đổi
 * theo cài đặt máy ngay lúc đang mở trang.
 */
describe('ColorSchemeService', () => {
  let listeners: ((e: MediaQueryListEvent) => void)[];
  let systemDark: boolean;
  let original: PropertyDescriptor | undefined;

  const html = () => document.documentElement;
  const create = () => {
    const service = TestBed.inject(ColorSchemeService);
    TestBed.tick();
    return service;
  };

  beforeEach(() => {
    localStorage.clear();
    html().classList.remove('dark');
    listeners = [];
    systemDark = false;
    // jsdom không có `matchMedia` — gán thẳng (spyOn cần hàm có sẵn).
    original = Object.getOwnPropertyDescriptor(window, 'matchMedia');
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: () =>
        ({
          matches: systemDark,
          addEventListener: (_: string, fn: (e: MediaQueryListEvent) => void) => listeners.push(fn),
          removeEventListener: () => undefined,
        }) as unknown as MediaQueryList,
    });
  });

  afterEach(() => {
    if (original) Object.defineProperty(window, 'matchMedia', original);
    else delete (window as { matchMedia?: unknown }).matchMedia;
    html().classList.remove('dark');
  });

  it('đối chứng dương: chưa chọn gì thì theo hệ thống; máy tối → có lớp dark', () => {
    systemDark = true;
    const s = create();

    expect(s.mode()).toBe('system');
    expect(s.isDark()).toBe(true);
    expect(html().classList.contains('dark')).toBe(true);
  });

  it('chọn Tối / Sáng thì gắn / gỡ lớp dark và lưu lựa chọn', () => {
    const s = create();

    s.setMode('dark');
    TestBed.tick();
    expect(html().classList.contains('dark')).toBe(true);
    expect(TestBed.inject(StorageService).get(COLOR_SCHEME_KEY)).toBe('dark');

    s.setMode('light');
    TestBed.tick();
    expect(html().classList.contains('dark')).toBe(false);
  });

  it('đọc lại lựa chọn đã lưu khi tải trang', () => {
    TestBed.inject(StorageService).set(COLOR_SCHEME_KEY, 'dark');
    const s = create();
    expect(s.mode()).toBe('dark');
    expect(html().classList.contains('dark')).toBe(true);
  });

  it('giá trị lưu hỏng thì về "Hệ thống"', () => {
    TestBed.inject(StorageService).set(COLOR_SCHEME_KEY, 'tim');
    expect(create().mode()).toBe('system');
  });

  it('"Hệ thống": máy đổi sang tối lúc đang mở trang thì đổi theo', () => {
    const s = create();
    expect(html().classList.contains('dark')).toBe(false);

    listeners.forEach((fn) => fn({ matches: true } as MediaQueryListEvent));
    TestBed.tick();

    expect(s.isDark()).toBe(true);
    expect(html().classList.contains('dark')).toBe(true);
  });

  it('đã chọn Sáng thì máy đổi sang tối cũng KHÔNG đổi', () => {
    const s = create();
    s.setMode('light');
    listeners.forEach((fn) => fn({ matches: true } as MediaQueryListEvent));
    TestBed.tick();

    expect(html().classList.contains('dark')).toBe(false);
  });
});
