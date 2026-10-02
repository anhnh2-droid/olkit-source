import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { PlaceholderPageComponent } from './placeholder-page.component';

/**
 * Màn "Đang xây dựng" dùng chung cho mọi mục menu chưa dựng.
 *
 * Tên màn đọc từ `data.title` của route — khoá cả nhánh có tên lẫn nhánh
 * route quên khai `title` (phải ra chữ mặc định, không phải chuỗi rỗng).
 */
describe('PlaceholderPageComponent', () => {
  function render(data: Record<string, unknown>) {
    TestBed.configureTestingModule({
      imports: [PlaceholderPageComponent],
      providers: [{ provide: ActivatedRoute, useValue: { snapshot: { data } } }],
    });
    const fixture = TestBed.createComponent(PlaceholderPageComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('đối chứng dương: tên màn lấy từ data.title của route', () => {
    const fixture = render({ title: 'Ngân hàng câu hỏi' });

    expect(fixture.componentInstance.title()).toBe('Ngân hàng câu hỏi');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Ngân hàng câu hỏi');
  });

  it('route không khai title thì về chữ mặc định "Đang xây dựng"', () => {
    const fixture = render({});

    expect(fixture.componentInstance.title()).toBe('Đang xây dựng');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Đang xây dựng');
  });

  it('luôn có dòng mô tả để phân biệt "chưa làm" với "vỡ"', () => {
    const el = render({ title: 'Lịch thi' }).nativeElement as HTMLElement;

    expect(el.querySelector('ol-empty')).toBeTruthy();
    expect(el.textContent).toContain('Màn hình này đang được xây dựng.');
  });
});
