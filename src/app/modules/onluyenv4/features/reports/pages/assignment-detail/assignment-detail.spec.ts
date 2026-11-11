import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { AssignmentDetail } from './assignment-detail';

describe('AssignmentDetail', () => {
  it('đối chứng dương: tạo được component', () => {
    const fixture = TestBed.createComponent(AssignmentDetail);
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
  });
});
