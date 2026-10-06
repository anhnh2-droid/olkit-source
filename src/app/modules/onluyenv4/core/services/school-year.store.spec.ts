import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { currentSchoolYearStart, schoolYearLabel } from '../../shared/utils/school-year';
import { SchoolYearStore } from './school-year.store';

describe('SchoolYearStore', () => {
  let store: SchoolYearStore;
  beforeEach(() => {
    TestBed.configureTestingModule({});
    store = TestBed.inject(SchoolYearStore);
  });

  it('đối chứng dương: mặc định là năm học hiện tại', () => {
    expect(store.start()).toBe(currentSchoolYearStart());
    expect(store.label()).toBe(schoolYearLabel(currentSchoolYearStart()));
  });

  it('chọn năm trong danh sách thì nhãn đổi theo', () => {
    const prev = store.options[1];
    store.select(prev.start);
    expect(store.label()).toBe(prev.label);
  });

  it('năm ngoài danh sách bị bỏ qua', () => {
    const before = store.start();
    store.select(1990);
    expect(store.start()).toBe(before);
  });
});
