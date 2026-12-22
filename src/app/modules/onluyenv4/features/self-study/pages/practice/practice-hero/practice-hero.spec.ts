import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { PracticeHero } from './practice-hero';

describe('PracticeHero', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [PracticeHero],
      providers: [provideZonelessChangeDetection()],
    });
  });

  function render(gradeLabel = 'Lớp 12') {
    const fixture = TestBed.createComponent(PracticeHero);
    fixture.componentRef.setInput('gradeLabel', gradeLabel);
    fixture.detectChanges();
    return fixture;
  }

  const host = (fixture: ReturnType<typeof render>) => fixture.nativeElement as HTMLElement;

  it('có tiêu đề màn và chip khối lớp', () => {
    const fixture = render();
    expect(host(fixture).querySelector('h1')?.textContent?.trim()).toBe('Tự luyện');
    expect(host(fixture).textContent).toContain('Lớp 12');
  });

  it('đổi khối lớp thì chip đổi theo', () => {
    expect(host(render('Lớp 11')).textContent).toContain('Lớp 11');
  });

  /**
   * Hàng ba ô số liệu (môn đang mở · chuyên đề · câu đã luyện) đã BỎ theo yêu
   * cầu người dùng 2026-12-16. Gác để không ai dựng lại nửa chừng.
   */
  it('KHÔNG còn hàng ô số liệu', () => {
    const fixture = render();
    expect(host(fixture).querySelector('ul')).toBeNull();
    expect(host(fixture).querySelector('dl')).toBeNull();
  });

  /**
   * Dòng mô tả dưới tiêu đề cũng BỎ (người dùng, 2026-12-16, lượt thứ hai).
   * Đếm `<p>`: còn đúng một thẻ là dòng nhãn "Tự học" trên tiêu đề.
   */
  it('KHÔNG còn dòng mô tả dưới tiêu đề', () => {
    const doan = [...host(render()).querySelectorAll('p')];
    expect(doan.length).toBe(1);
    expect(doan[0].textContent?.trim()).toBe('Tự học');
  });

  /**
   * Khối này nền SÁNG dùng token ngữ nghĩa, khác `app-lessons-hero` phải ghim
   * bậc màu số vì khối kia buộc tối ở cả hai chế độ — xem chú thích lớp.
   *
   * Đọc qua `classList` chứ KHÔNG `className.toContain`: chuỗi
   * "bg-brand-softer" cũng chứa "bg-brand-soft", nên phép kiểm dạng chuỗi vẫn
   * XANH sau khi ai đó lùi màu về bậc nhạt cũ.
   */
  it('nền dùng token lật theo chế độ, đậm một bậc so với bản đầu', () => {
    const section = host(render()).querySelector('section') as HTMLElement;
    expect(section.classList.contains('bg-brand-soft')).toBe(true);
    expect(section.classList.contains('bg-brand-softer')).toBe(false);
    expect(section.className).not.toContain('from-brand-800');
  });
});
