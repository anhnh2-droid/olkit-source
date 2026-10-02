import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import type { ResumeTest } from '../../../../common/models/test.types';
import { TestSessionStore } from '../../../../common/services/test-session.store';
import { ResumeTestCardComponent } from './resume-test-card.component';

describe('ResumeTestCardComponent', () => {
  /** Đề đang làm của học sinh mẫu — 13/22 câu, lấy thẳng từ store. */
  let resume: ResumeTest;

  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [ResumeTestCardComponent],
      providers: [provideZonelessChangeDetection()],
    });
    resume = TestBed.inject(TestSessionStore).resumeTest()!;
  });

  function render(test: ResumeTest = resume) {
    const fixture = TestBed.createComponent(ResumeTestCardComponent);
    fixture.componentRef.setInput('test', test);
    fixture.detectChanges();
    return fixture;
  }

  const bar = (el: HTMLElement) => el.querySelector('[role="progressbar"]') as HTMLElement;

  it('đối chứng dương: hiện môn, số phút còn lại, tên đề và "13/22 câu"', () => {
    const text = render().nativeElement.textContent as string;
    expect(text).toContain('Đề đang làm');
    expect(text).toContain(resume.subjectName);
    expect(text).toContain(`${resume.remainingMinutes}`);
    expect(text).toContain(resume.title);
    expect(text).toContain('13/22 câu');
  });

  it('thanh tiến độ làm tròn phần trăm câu đã làm: 13/22 → 59', () => {
    const el: HTMLElement = render().nativeElement;
    expect(bar(el).getAttribute('aria-valuenow')).toBe('59');
    expect(bar(el).getAttribute('aria-label')).toBe('13/22 câu');
  });

  it('đề chưa có câu nào (total 0) thì tiến độ 0, không chia cho 0', () => {
    const el: HTMLElement = render({ ...resume, answered: 0, total: 0 }).nativeElement;
    expect(bar(el).getAttribute('aria-valuenow')).toBe('0');
    expect(el.textContent).toContain('0/0 câu');
  });

  it('bấm "Làm tiếp" phát resume đúng một lần', () => {
    const fixture = render();
    let count = 0;
    fixture.componentInstance.resume.subscribe(() => count++);
    const button = (fixture.nativeElement as HTMLElement).querySelector(
      'button',
    ) as HTMLButtonElement;
    expect(button.textContent).toContain('Làm tiếp');
    button.click();
    expect(count).toBe(1);
  });
});
