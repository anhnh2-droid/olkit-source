import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { TestItem, TestStatus } from '../../../../../shared/models/test.types';
import { TestCard } from './test-card';

const test = (status: TestStatus, duration = 90): TestItem => ({
  testId: 'x',
  title: 'Đề kiểm tra cuối học kì 1 - THPT Chu Văn An',
  subjectId: 'TOANTHPT',
  duration,
  status,
  hashtags: [],
  isAccess: true,
});

describe('TestCard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TestCard],
      providers: [provideZonelessChangeDetection()],
    });
  });

  function render(status: TestStatus, duration?: number) {
    const fixture = TestBed.createComponent(TestCard);
    fixture.componentRef.setInput('test', test(status, duration));
    fixture.detectChanges();
    return fixture;
  }

  const badge = (fixture: ReturnType<typeof render>) =>
    fixture.nativeElement.querySelector('span.rounded-full') as HTMLElement;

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

  it.each([
    [45, 'bg-emerald-500'],
    [60, 'bg-orange-500'],
    [90, 'bg-purple-500'],
    [120, 'bg-pink-500'],
  ])('thời lượng %s phút → nhãn màu %s, cùng bậc 500', (duration, cls) => {
    expect(badge(render(TestStatus.Todo, duration)).className).toContain(cls);
  });

  it('nhãn đúng kích thước file SVG: cao 21px, chữ 14px, đệm 6px, icon 14px', () => {
    const pill = badge(render(TestStatus.Todo, 120));
    expect(pill.className).toContain('h-[21px]');
    expect(pill.className).toContain('text-sm');
    expect(pill.className).toContain('px-1.5');
    expect(pill.className).toContain('gap-1.5');
    // ol-card bọc nội dung bằng flex-col: thiếu self-start là pill bị stretch full chiều rộng thẻ.
    expect(pill.className).toContain('self-start');
  });

  it('thời lượng ngoài 4 giá trị của dữ liệu rơi về gray-500', () => {
    expect(badge(render(TestStatus.Todo, 30)).className).toContain('bg-gray-500');
  });

  it('bấm nút phát chính đề đó', () => {
    const fixture = render(TestStatus.Todo);
    let opened: TestItem | null = null;
    fixture.componentInstance.open.subscribe((t) => (opened = t));
    (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();
    expect(opened!.testId).toBe('x');
  });
});
