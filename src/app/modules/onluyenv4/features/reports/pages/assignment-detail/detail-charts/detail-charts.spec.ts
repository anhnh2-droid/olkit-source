import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { DetailCharts } from './detail-charts';

describe('DetailCharts', () => {
  it('đối chứng dương: tạo được component', () => {
    const fixture = TestBed.createComponent(DetailCharts);
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
  });
});
