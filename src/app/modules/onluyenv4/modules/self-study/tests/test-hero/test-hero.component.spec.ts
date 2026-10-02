import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { RESUME_TEST_ID } from '../../../../common/models/test-builder';
import type { ResumeTest } from '../../../../common/models/test.types';
import { TestSessionStore } from '../../../../common/services/test-session.store';
import { TestHeroComponent } from './test-hero.component';

describe('TestHeroComponent', () => {
  let resume: ResumeTest;

  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [TestHeroComponent],
      providers: [provideZonelessChangeDetection()],
    });
    resume = TestBed.inject(TestSessionStore).resumeTest()!;
  });

  function render(test: ResumeTest | null) {
    const fixture = TestBed.createComponent(TestHeroComponent);
    fixture.componentRef.setInput('resumeTest', test);
    fixture.detectChanges();
    return fixture;
  }

  it('đối chứng dương: có tiêu đề hero và thẻ "Đề đang làm" mang tên đề', () => {
    const el: HTMLElement = render(resume).nativeElement;
    expect(el.querySelector('h1')?.textContent).toContain('Đề thi sát cấu trúc');
    const card = el.querySelector('app-resume-test-card');
    expect(card).not.toBeNull();
    expect(card!.textContent).toContain(resume.title);
  });

  it('không có đề đang làm thì bỏ thẻ, phần chữ hero vẫn còn', () => {
    const el: HTMLElement = render(null).nativeElement;
    expect(el.querySelector('app-resume-test-card')).toBeNull();
    expect(el.querySelector('button')).toBeNull();
    expect(el.querySelector('h1')?.textContent).toContain('Đề thi sát cấu trúc');
  });

  it('bấm "Làm tiếp" phát testId của đề đang làm', () => {
    const fixture = render(resume);
    const emitted: string[] = [];
    fixture.componentInstance.resume.subscribe((id) => emitted.push(id));
    (
      (fixture.nativeElement as HTMLElement).querySelector(
        'app-resume-test-card button',
      ) as HTMLButtonElement
    ).click();
    expect(emitted).toEqual([RESUME_TEST_ID]);
  });
});
