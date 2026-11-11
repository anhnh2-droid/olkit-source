import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { TeacherGreeting, teacherIsoWeek } from './teacher-greeting';

describe('TeacherGreeting', () => {
  async function setup(date: Date) {
    await TestBed.configureTestingModule({
      imports: [TeacherGreeting],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
    const fixture = TestBed.createComponent(TeacherGreeting);
    fixture.componentRef.setInput('displayName', 'Nguyễn Thị Lan');
    fixture.componentRef.setInput('today', date);
    fixture.detectChanges();
    return fixture;
  }

  it('lời chào dùng tên truyền vào, không ghim tên artboard', async () => {
    const fixture = await setup(new Date(2026, 10, 3));
    expect(
      fixture.nativeElement.querySelector('[data-testid="greeting-title"]').textContent,
    ).toContain('Nguyễn Thị Lan');
  });

  it('pill ngày tính từ ngày truyền vào, số tuần theo ISO', async () => {
    const fixture = await setup(new Date(2026, 10, 3));
    expect(
      fixture.nativeElement.querySelector('[data-testid="greeting-date"]').textContent,
    ).toContain('03/11/2026');
    expect(
      fixture.nativeElement.querySelector('[data-testid="greeting-week"]').textContent,
    ).toContain('Tuần 45');
  });

  it('số tuần ISO: thứ Năm đầu năm là tuần 1, thứ Hai 29/12/2025 vẫn là tuần 1 của 2026', () => {
    expect(teacherIsoWeek(new Date(2026, 0, 1))).toBe(1);
    expect(teacherIsoWeek(new Date(2025, 11, 29))).toBe(1);
    expect(teacherIsoWeek(new Date(2026, 0, 5))).toBe(2);
    expect(teacherIsoWeek(new Date(2026, 10, 3))).toBe(45);
  });
});
