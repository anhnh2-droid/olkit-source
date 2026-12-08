import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CoursePlayerBar } from './course-player-bar';

describe('CoursePlayerBar', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CoursePlayerBar],
      providers: [provideZonelessChangeDetection()],
    });
  });

  function render(lessonTitle = 'Lý thuyết trọng tâm về tính đơn điệu') {
    const fixture = TestBed.createComponent(CoursePlayerBar);
    fixture.componentRef.setInput('lessonTitle', lessonTitle);
    fixture.detectChanges();
    return fixture;
  }

  it('đối chứng dương: hiện nút Thoát, tên mục và công tắc mục lục', () => {
    const el = render().nativeElement as HTMLElement;
    expect(el.textContent).toContain('Thoát');
    expect(el.textContent).toContain('Lý thuyết trọng tâm về tính đơn điệu');
    expect(el.querySelector('ol-toggle')).not.toBeNull();
  });

  it('bấm Thoát phát sự kiện cho trang cha', () => {
    const fixture = render();
    const spy = vi.fn();
    fixture.componentInstance.exit.subscribe(spy);
    (fixture.nativeElement as HTMLElement).querySelector('button')?.click();
    expect(spy).toHaveBeenCalledOnce();
  });

  /**
   * `ol-toggle` nối giá trị qua `ngModel`, mà `ngModel` ghi xuống DOM ở
   * microtask SAU lượt dựng — thiếu `whenStable()` thì ô nhập còn đang ở giá
   * trị mặc định `false` và ca này đỏ oan ngay dòng đầu.
   */
  it('công tắc hai chiều: đổi ở component thì ô nhập đổi theo', async () => {
    const fixture = render();
    const input = () =>
      (fixture.nativeElement as HTMLElement).querySelector(
        'input[type="checkbox"]',
      ) as HTMLInputElement | null;
    await fixture.whenStable();
    expect(input()?.checked).toBe(true);

    fixture.componentInstance.outlineOpen.set(false);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(input()?.checked).toBe(false);
  });

  it('tên mục có `title` để rê chuột đọc được khi bị cắt bớt', () => {
    const pill = (render().nativeElement as HTMLElement).querySelector('p');
    expect(pill?.getAttribute('title')).toBe('Lý thuyết trọng tâm về tính đơn điệu');
    expect(pill?.className).toContain('truncate');
  });

  it('công tắc có tên trợ năng — nhãn chữ bên cạnh bị ẩn ở màn hẹp', () => {
    const toggle = (render().nativeElement as HTMLElement).querySelector('ol-toggle');
    expect(toggle?.querySelector('input')?.getAttribute('aria-label')).toBe('Xem mục lục');
  });
});
