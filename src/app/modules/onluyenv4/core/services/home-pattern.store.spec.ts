import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { HOME_PATTERN_DEFAULT } from '../../shared/models/home-pattern.types';
import { HomePatternStore } from './home-pattern.store';

describe('HomePatternStore', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  it('đối chứng dương: mặc định là hoạ tiết cũ (môn học)', () => {
    expect(TestBed.inject(HomePatternStore).setting()).toEqual(HOME_PATTERN_DEFAULT);
  });

  it('đổi kiểu + độ đậm thì lưu; store mới đọc lại đúng', () => {
    const store = TestBed.inject(HomePatternStore);
    store.setType('tech');
    store.setOpacity(0.15);
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    expect(TestBed.inject(HomePatternStore).setting()).toEqual({ type: 'tech', opacity: 0.15 });
  });

  it('độ đậm kẹp trong 0–1; giá trị lưu lạ (kiểu đã gỡ) thì về mặc định', () => {
    const store = TestBed.inject(HomePatternStore);
    store.setOpacity(5);
    expect(store.setting().opacity).toBe(1);
    localStorage.setItem(
      'onluyenv4.home-pattern',
      JSON.stringify({ type: 'khong-co', opacity: 0.1 }),
    );
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    expect(TestBed.inject(HomePatternStore).setting()).toEqual(HOME_PATTERN_DEFAULT);
  });
});
