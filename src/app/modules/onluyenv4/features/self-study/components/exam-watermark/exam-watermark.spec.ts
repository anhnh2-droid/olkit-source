import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { ExamWatermark } from './exam-watermark';

describe('ExamWatermark', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ExamWatermark],
      providers: [provideZonelessChangeDetection()],
    });
  });

  it('đối chứng dương: nền SVG lặp có chữ hs1, không chặn thao tác, ẩn với trợ năng', () => {
    const fixture = TestBed.createComponent(ExamWatermark);
    fixture.detectChanges();
    const div = fixture.nativeElement.querySelector('div') as HTMLElement;
    expect(div.className).toContain('pointer-events-none');
    expect(div.getAttribute('aria-hidden')).toBe('true');
    expect(div.style.backgroundImage).toContain('data:image/svg+xml');
    expect(decodeURIComponent(div.style.backgroundImage)).toContain('hs1');
  });

  it('đổi chữ watermark theo input', () => {
    const fixture = TestBed.createComponent(ExamWatermark);
    fixture.componentRef.setInput('text', 'hs99');
    fixture.detectChanges();
    const div = fixture.nativeElement.querySelector('div') as HTMLElement;
    expect(decodeURIComponent(div.style.backgroundImage)).toContain('hs99');
  });
});
