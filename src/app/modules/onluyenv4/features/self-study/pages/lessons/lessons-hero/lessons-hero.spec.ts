import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { LessonsHero } from './lessons-hero';

describe('LessonsHero', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [LessonsHero],
      providers: [provideZonelessChangeDetection()],
    });
  });

  function render(gradeLabel = 'Lớp 12') {
    const fixture = TestBed.createComponent(LessonsHero);
    fixture.componentRef.setInput('gradeLabel', gradeLabel);
    fixture.detectChanges();
    return fixture;
  }

  const el = (fixture: ReturnType<typeof render>) => fixture.nativeElement as HTMLElement;
  const chip = (fixture: ReturnType<typeof render>) =>
    el(fixture).querySelector('span.rounded-full') as HTMLElement;

  it('đối chứng dương: tiêu đề là h1, kèm nhãn nhóm và khối lớp', () => {
    const fixture = render();
    expect(el(fixture).querySelector('h1')?.textContent?.trim()).toBe('Bài giảng');
    expect(el(fixture).textContent).toContain('Tự học');
    expect(chip(fixture).textContent).toContain('Lớp 12');
  });

  /**
   * Đầu trang chỉ có tiêu đề và khối lớp (user 2026-12-01: bỏ dòng đếm khoá
   * học). Ca này gác việc dòng phụ bị thêm lại: khối chứa tiêu đề KHÔNG được
   * có đoạn văn nào ngoài nhãn nhóm.
   */
  it('không có dòng mô tả dưới tiêu đề', () => {
    const paragraphs = [...el(render()).querySelectorAll('p')];
    expect(paragraphs.map((p) => p.textContent?.trim())).toEqual(['Tự học']);
  });

  it('đổi khối lớp thì chip đổi theo', () => {
    expect(chip(render('Lớp 10')).textContent).toContain('Lớp 10');
  });

  /**
   * Nền khối phải TỐI ở cả hai chế độ để chữ trắng luôn đọc được — nên dùng
   * bậc màu số, không dùng token ngữ nghĩa (`bg-brand*` lật sáng/tối).
   */
  it('nền là bậc màu số và tối ở cả hai chế độ', () => {
    const section = el(render()).querySelector('section') as HTMLElement;
    expect(section.className).toContain('from-brand-800');
    expect(section.className).toContain('to-brand-600');
    expect(section.className).toContain('dark:from-brand-900');
    expect(section.className).toContain('dark:to-brand-700');
  });

  /**
   * Chip KHÔNG được là `ol-badge`: mọi màu của nó là token ngữ nghĩa nên ở
   * chế độ tối sẽ thành tối-trên-tối. Nền trắng + chữ brand-700 ghim cứng.
   */
  it('chip khối lớp ghim màu, không dùng ol-badge', () => {
    const fixture = render();
    expect(el(fixture).querySelector('ol-badge')).toBeNull();
    expect(chip(fixture).className).toContain('bg-white');
    expect(chip(fixture).className).toContain('text-brand-700');
    // Không được kèm biến thể `dark:` nào cho hai màu này — lật là mất tương phản.
    expect(chip(fixture).className).not.toContain('dark:bg-');
    expect(chip(fixture).className).not.toContain('dark:text-');
  });

  it('hoạ tiết là trang trí: ẩn với trình đọc màn hình và không ăn cú bấm', () => {
    const svg = el(render()).querySelector('svg') as SVGElement;
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('class')).toContain('pointer-events-none');
  });

  it('nội dung nằm TRÊN lớp hoạ tiết, không bị nó phủ', () => {
    const title = el(render()).querySelector('h1') as HTMLElement;
    const content = title.closest('div.relative');
    expect(content).not.toBeNull();
  });
});
