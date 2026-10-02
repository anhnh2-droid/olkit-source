import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { TestItem, TestStatus } from '../../../../common/models/test.types';
import { TestCardComponent } from './test-card.component';

const test = (status: TestStatus): TestItem => ({
  testId: 'x',
  title: 'Đề kiểm tra cuối học kì 1 - THPT Chu Văn An',
  subjectId: 'TOANTHPT',
  duration: 90,
  status,
  hashtags: [],
  isAccess: true,
});

describe('TestCardComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TestCardComponent],
      providers: [provideZonelessChangeDetection()],
    });
  });

  function render(status: TestStatus) {
    const fixture = TestBed.createComponent(TestCardComponent);
    fixture.componentRef.setInput('test', test(status));
    fixture.detectChanges();
    return fixture;
  }

  it('đối chứng dương: hiện tên đề và thời lượng', () => {
    const text = render(TestStatus.Todo).nativeElement.textContent as string;
    expect(text).toContain('THPT Chu Văn An');
    expect(text).toContain('90′');
  });

  it.each([
    [TestStatus.Todo, 'Làm ngay'],
    [TestStatus.Doing, 'Tiếp tục'],
    [TestStatus.Finish, 'Xem kết quả'],
  ])('trạng thái %s → nút "%s"', (status, label) => {
    const button = render(status).nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button.textContent).toContain(label);
  });

  it('bấm nút phát chính đề đó', () => {
    const fixture = render(TestStatus.Todo);
    let opened: TestItem | null = null;
    fixture.componentInstance.open.subscribe((t) => (opened = t));
    (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();
    expect(opened!.testId).toBe('x');
  });
});
