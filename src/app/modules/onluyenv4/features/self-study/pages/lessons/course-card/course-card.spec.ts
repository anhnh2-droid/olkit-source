import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';
import type { CourseItem } from '../../../../../shared/models/course.types';
import { CourseCard } from './course-card';

const course = (thumbnailUrl: string | null): CourseItem => ({
  id: 'math',
  subjectId: 'TOANTHPT',
  name: 'Giáo dục kinh tế và Pháp luật 12',
  thumbnailUrl,
});

describe('CourseCard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CourseCard],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    });
  });

  function render(thumbnailUrl: string | null = 'assets/images/courses/math.svg') {
    const fixture = TestBed.createComponent(CourseCard);
    fixture.componentRef.setInput('course', course(thumbnailUrl));
    fixture.detectChanges();
    return fixture;
  }

  const img = (fixture: ReturnType<typeof render>) =>
    fixture.nativeElement.querySelector('img') as HTMLImageElement | null;

  it('đối chứng dương: hiện tên khoá học và ảnh bìa', () => {
    const fixture = render();
    expect(fixture.nativeElement.textContent).toContain('Giáo dục kinh tế và Pháp luật 12');
    expect(img(fixture)?.getAttribute('src')).toBe('assets/images/courses/math.svg');
  });

  it('ảnh bìa tải chậm (lazy) để trang không nạp cả 12 ảnh cùng lúc', () => {
    expect(img(render())?.getAttribute('loading')).toBe('lazy');
  });

  it('thiếu ảnh bìa → ô dự phòng, KHÔNG dựng thẻ img', () => {
    const fixture = render(null);
    expect(img(fixture)).toBeNull();
    expect(fixture.nativeElement.querySelector('ol-icon')).not.toBeNull();
  });

  it('ảnh 404 → rơi về ô dự phòng thay vì để ảnh vỡ', () => {
    const fixture = render('assets/images/courses/khong-ton-tai.svg');
    img(fixture)!.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(img(fixture)).toBeNull();
    expect(fixture.nativeElement.querySelector('ol-icon')).not.toBeNull();
  });

  it('cả thẻ là một liên kết tới màn khoá mẫu — MỌI môn chung một đường dẫn', () => {
    const link = render().nativeElement.querySelector('a') as HTMLAnchorElement;
    expect(link.getAttribute('href')).toBe('/onluyenv4/self-study/lessons/course-detail');
  });

  it('tên khoá giữ đúng hai dòng để các thẻ cùng hàng cao bằng nhau', () => {
    const title = render().nativeElement.querySelector('h3') as HTMLElement;
    expect(title.className).toContain('line-clamp-2');
    expect(title.className).toContain('min-h-11');
    // Flex item bị blockify và nuốt mất `-webkit-box` của line-clamp: <h3> phải
    // nằm trong một lớp block, KHÔNG được là con trực tiếp của khối flex `ol-card`.
    expect((title.parentElement as HTMLElement).className).not.toContain('flex');
    // Tên đầy đủ phải đọc được khi bị cắt.
    expect(title.getAttribute('title')).toContain('Giáo dục kinh tế và Pháp luật 12');
  });
});
