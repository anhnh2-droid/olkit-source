import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { TeacherBanner, type BannerSlideView } from './teacher-banner';

const SLIDES: BannerSlideView[] = [
  {
    id: 'ai-plan',
    tag: 'Mới',
    title: 'Xây dựng kế hoạch bài dạy đáp ứng Khung năng lực AI',
    description: 'Bài giảng, đề và câu hỏi theo chương trình.',
    action: 'Khám phá kho',
    route: '/onluyenv4/material-builder',
  },
  {
    id: 'exam-bank',
    tag: 'Bộ đề mới',
    title: '100 đề thi học kì 2 năm học 2025-2026',
    description: 'Đề chuẩn cấu trúc, có đáp án và ma trận.',
    action: 'Xem bộ đề',
    route: '/onluyenv4/assessments',
  },
];

describe('TeacherBanner', () => {
  async function setup(slides: BannerSlideView[] = SLIDES) {
    await TestBed.configureTestingModule({
      imports: [TeacherBanner],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
    const fixture = TestBed.createComponent(TeacherBanner);
    fixture.componentRef.setInput('slides', slides);
    fixture.detectChanges();
    return fixture;
  }

  it('đối chứng dương: vẽ đủ 2 slide với tiêu đề khác nhau', async () => {
    const fixture = await setup();
    const titles = fixture.nativeElement.querySelectorAll('[data-testid="banner-title"]');
    expect(titles.length).toBe(2);
    expect(titles[0].textContent).toContain('Khung năng lực AI');
    expect(titles[1].textContent).toContain('100 đề thi');
  });

  it('không có slide thì ẩn cả banner', async () => {
    const fixture = await setup([]);
    expect(fixture.nativeElement.querySelector('[data-testid="teacher-banner"]')).toBeNull();
  });

  it('bấm CTA phát slide đã chọn để trang điều hướng', async () => {
    const fixture = await setup();
    const emitted: BannerSlideView[] = [];
    fixture.componentInstance.selectSlide.subscribe((slide) => emitted.push(slide));
    // `ol-button` phát `btnClick` từ thẻ `<button>` bên trong, không phải host.
    const hosts = fixture.nativeElement.querySelectorAll('ol-button');
    expect(hosts.length).toBeGreaterThanOrEqual(2);
    hosts[0].querySelector('button')?.click();
    fixture.detectChanges();
    expect(emitted[0]?.id).toBe('ai-plan');
  });

  it('slide dùng nền tối của token brand để chấm trắng của lib hiện rõ', async () => {
    const fixture = await setup();
    const title = fixture.nativeElement.querySelector('[data-testid="banner-title"]');
    // Nền tối nằm ở div slide chứa tiêu đề (badge brand vẫn dùng bg-brand-softer).
    const slide = title.closest('div');
    expect(slide.classList.contains('bg-brand-strong')).toBe(true);
    expect(slide.classList.contains('bg-brand-softer')).toBe(false);
  });

  it('tiêu đề 24px chữ trắng, CTA dùng nút sáng trên nền tối', async () => {
    const fixture = await setup();
    const title = fixture.nativeElement.querySelector('[data-testid="banner-title"]');
    expect(title.classList.contains('text-2xl')).toBe(true);
    expect(title.classList.contains('text-white')).toBe(true);
    const cta = fixture.nativeElement.querySelector('ol-button button');
    expect(cta?.className).toContain('bg-neutral-tertiary');
  });
});
