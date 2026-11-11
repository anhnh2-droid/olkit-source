import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { DetailStudentTable } from './detail-student-table';

describe('DetailStudentTable', () => {
  it('đối chứng dương: tạo được component', () => {
    const fixture = TestBed.createComponent(DetailStudentTable);
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
  });
});
