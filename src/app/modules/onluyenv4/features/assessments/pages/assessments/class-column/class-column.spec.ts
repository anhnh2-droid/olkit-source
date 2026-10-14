import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import type { AssessmentClass } from '../../../../../shared/models/assessment.types';
import { ClassColumn } from './class-column';

const NOW = new Date(2026, 9, 14, 9, 0);

function render(klass: AssessmentClass) {
  const fixture = TestBed.createComponent(ClassColumn);
  fixture.componentRef.setInput('klass', klass);
  fixture.componentRef.setInput('now', NOW);
  fixture.detectChanges();
  return fixture;
}

const task = (id: string) => ({
  id,
  title: 'Bài ' + id,
  source: 'library' as const,
  sourceLabel: 'Thư viện câu hỏi',
  assignedAt: NOW,
  dueAt: NOW,
  submitted: 1,
  total: 5,
  graded: null,
  durationMinutes: null,
  questionCount: 20,
  retake: false,
  bilingual: false,
  audience: 'all' as const,
  showResult: 'after-submit' as const,
});

describe('ClassColumn', () => {
  it('đầu cột "Lớp <tên>", môn nằm trong aria-label', () => {
    const el: HTMLElement = render({
      id: 'a',
      name: '12-T',
      grade: 12,
      subject: 'Ngữ văn',
      tasks: [task('1'), task('2')],
    }).nativeElement;
    expect(el.querySelector('h2')?.textContent?.trim()).toBe('Lớp 12-T');
    expect(el.querySelector('section')?.getAttribute('aria-label')).toBe('Lớp 12-T · Ngữ văn');
    expect(el.querySelectorAll('app-assignment-card').length).toBe(2);
  });

  it('lớp chưa giao bài: hiện ol-empty, không có thẻ', () => {
    const el: HTMLElement = render({
      id: 'b',
      name: '6-A',
      grade: 6,
      subject: 'Địa lí',
      tasks: [],
    }).nativeElement;
    expect(el.querySelector('ol-empty')).not.toBeNull();
    expect(el.querySelector('app-assignment-card')).toBeNull();
  });

  it('nút "DS bài đã giao" phát openList', () => {
    const fixture = render({ id: 'a', name: '12-T', grade: 12, subject: 'Toán', tasks: [] });
    let opened = 0;
    fixture.componentInstance.openList.subscribe(() => opened++);
    (fixture.nativeElement as HTMLElement).querySelector('button')!.click();
    expect(opened).toBe(1);
  });

  it('xen kẽ màu: cột thường #F0F9FF, cột alt #CFECFF', () => {
    const plain = render({ id: 'a', name: '12-T', grade: 12, subject: 'Toán', tasks: [] });
    expect(plain.nativeElement.querySelector('section').className).toContain('bg-[#f0f9ff]');
    plain.componentRef.setInput('alt', true);
    plain.detectChanges();
    expect(plain.nativeElement.querySelector('section').className).toContain('bg-[#cfecff]');
  });
});
