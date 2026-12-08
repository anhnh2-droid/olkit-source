import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CourseVideo } from './course-video';

describe('CourseVideo', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CourseVideo],
      providers: [provideZonelessChangeDetection()],
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function render(inputs: Partial<Record<string, unknown>> = {}) {
    const fixture = TestBed.createComponent(CourseVideo);
    const defaults = {
      title: 'Lý thuyết trọng tâm về tính đơn điệu',
      kind: 'video',
      posterUrl: 'assets/images/courses/math.svg',
      durationSeconds: 1003,
    };
    for (const [key, value] of Object.entries({ ...defaults, ...inputs }))
      fixture.componentRef.setInput(key, value);
    fixture.detectChanges();
    return fixture;
  }

  const el = (fixture: ReturnType<typeof render>) => fixture.nativeElement as HTMLElement;

  it('đối chứng dương: ảnh nền, nút phát và đồng hồ đầy đủ', () => {
    const fixture = render();
    expect(el(fixture).querySelector('img')?.getAttribute('src')).toBe(
      'assets/images/courses/math.svg',
    );
    expect(el(fixture).textContent).toContain('0:00 / 16:43');
  });

  it('thiếu ảnh nền vẫn giữ khung 16:9, không dựng thẻ img rỗng', () => {
    const fixture = render({ posterUrl: null });
    expect(el(fixture).querySelector('img')).toBeNull();
    expect(el(fixture).querySelector('ol-aspect-ratio')).not.toBeNull();
  });

  it('bấm phát thì đồng hồ chạy và thanh tiến trình tiến theo', () => {
    vi.useFakeTimers();
    const fixture = render();
    (el(fixture).querySelector('button') as HTMLButtonElement).click();

    vi.advanceTimersByTime(5000);
    fixture.detectChanges();
    expect(el(fixture).textContent).toContain('0:05 / 16:43');
  });

  it('bấm lần hai thì dừng — đồng hồ đứng yên', () => {
    vi.useFakeTimers();
    const fixture = render();
    const play = () => (el(fixture).querySelector('button') as HTMLButtonElement).click();

    play();
    vi.advanceTimersByTime(3000);
    play();
    vi.advanceTimersByTime(10_000);
    fixture.detectChanges();
    expect(el(fixture).textContent).toContain('0:03 / 16:43');
  });

  it('hết video thì tự dừng, đồng hồ KHÔNG vượt quá thời lượng', () => {
    vi.useFakeTimers();
    const fixture = render({ durationSeconds: 3 });
    (el(fixture).querySelector('button') as HTMLButtonElement).click();

    vi.advanceTimersByTime(30_000);
    fixture.detectChanges();
    expect(el(fixture).textContent).toContain('0:03 / 0:03');
  });

  it('đổi sang mục khác thì đồng hồ về 0 — không mang giờ của mục cũ sang', () => {
    vi.useFakeTimers();
    const fixture = render();
    (el(fixture).querySelector('button') as HTMLButtonElement).click();
    vi.advanceTimersByTime(8000);
    fixture.detectChanges();

    fixture.componentRef.setInput('title', 'Dạng 1. Xét tính đơn điệu của hàm số');
    fixture.componentRef.setInput('durationSeconds', 600);
    fixture.detectChanges();
    expect(el(fixture).textContent).toContain('0:00 / 10:00');
  });

  it('mục tự luyện KHÔNG dựng trình phát — nút phát chết là nói dối người học', () => {
    const fixture = render({ kind: 'practice', durationSeconds: 0 });
    expect(el(fixture).querySelector('button')).toBeNull();
    expect(el(fixture).textContent).toContain('Mục Tự luyện đang được xây dựng');
  });

  /**
   * Nhánh "chưa dựng" nay gánh CẢ SÁU loại không có trình phát, nên nó phải
   * gọi đúng tên loại đang mở. Viết cứng "Phần tự luyện" như bản trước thì
   * một bài kiểm tra cũng bị gọi là phần tự luyện.
   */
  it.each([
    ['quiz', 'Kiểm tra'],
    ['document', 'Tài liệu'],
    ['interactive', 'Tương tác'],
    ['speaking', 'Speaking'],
    ['media', 'Media'],
  ] as const)('loại %s gọi đúng tên của nó, không gọi là tự luyện', (kind, label) => {
    const text = el(render({ kind, durationSeconds: 0 })).textContent ?? '';
    expect(text).toContain(`Mục ${label} đang được xây dựng`);
    expect(text).not.toContain('Tự luyện');
  });

  it('nút phát có tên trợ năng kèm tên mục — nút chỉ có icon thì đọc ra nút trống', () => {
    const label = (el(render()).querySelector('button') as HTMLButtonElement).getAttribute(
      'aria-label',
    );
    expect(label).toBe('Phát: Lý thuyết trọng tâm về tính đơn điệu');
  });
});
