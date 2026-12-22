import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { PracticeLockedModal } from './practice-locked-modal';

describe('PracticeLockedModal', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [PracticeLockedModal],
      providers: [provideZonelessChangeDetection()],
    });
  });

  function render(courseName = 'Tin học 12', isOpen = true) {
    const fixture = TestBed.createComponent(PracticeLockedModal);
    fixture.componentRef.setInput('courseName', courseName);
    fixture.componentRef.setInput('isOpen', isOpen);
    fixture.detectChanges();
    return fixture;
  }

  /** `ol-modal` dựng nội dung vào body qua overlay, nên đọc cả document. */
  const text = () => document.body.textContent ?? '';

  const buttonByText = (label: string) =>
    [...document.body.querySelectorAll('button')].find((b) =>
      b.textContent?.includes(label),
    ) as HTMLButtonElement;

  it('gọi ĐÚNG TÊN môn vừa bấm', () => {
    render();
    expect(text()).toContain('Tin học 12');
  });

  it('không có tên thì nói chung chung, không in ra câu có chỗ trống', () => {
    render('');
    expect(text()).toContain('Phần tự luyện của môn này');
    expect(text()).not.toContain('""');
  });

  /**
   * Hộp này KHÔNG chép chữ của `app-course-locked-modal`: người học vừa bấm
   * vào một ngân hàng câu hỏi, không phải một khoá video — xem chú thích lớp.
   */
  it('nói về tự luyện, không nói "bài giảng"', () => {
    render();
    expect(text()).toContain('chưa thể luyện tập');
    expect(text()).toContain('ngân hàng câu hỏi tự luyện');
    expect(text()).not.toContain('toàn bộ bài giảng');
  });

  it('nút "Xem gói học tập" PHÁT sự kiện, không tự điều hướng', () => {
    const fixture = render();
    let fired = 0;
    fixture.componentInstance.viewPackages.subscribe(() => fired++);
    buttonByText('Xem gói học tập').click();
    expect(fired).toBe(1);
    expect(fixture.componentInstance.isOpen()).toBe(true);
  });

  it('nút "Đóng" đóng hộp', () => {
    const fixture = render();
    buttonByText('Đóng').click();
    fixture.detectChanges();
    expect(fixture.componentInstance.isOpen()).toBe(false);
  });
});
