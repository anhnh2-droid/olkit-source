import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OlCarousel } from './carousel.component';
import { OlCarouselSlide } from './carousel-slide.component';

/**
 * `ol-carousel-slide` từng là component RỖNG (`// Logic to be implemented`) và
 * chưa bao giờ được dùng — docs phải chiếu `<div>` thô vào thay.
 *
 * Bản cũ dựng `<div class="absolute inset-0 …">` kèm `opacity-100/0` theo input
 * `active` — kiểu chồng lớp của carousel đời trước. Khi `ol-carousel` chuyển
 * sang track trượt ngang (`translateX` + `[&>*]:w-full`) thì hai cơ chế xung
 * khắc. Đo /carousel (2026-09-16), chiếu 3 slide vào track:
 *
 *   host    left 385 · 1439 · 2493   (xếp ngang ĐÚNG)
 *   ruột    left 385 · 385  · 385    (CHỒNG NHAU)
 *
 * `absolute inset-0` neo theo tổ tiên `position: relative` gần nhất — khung
 * ngoài của carousel, KHÔNG phải host.
 */
@Component({
  standalone: true,
  imports: [OlCarousel, OlCarouselSlide],
  template: `
    <ol-carousel [activeIndex]="0">
      <ol-carousel-slide><p>Một</p></ol-carousel-slide>
      <ol-carousel-slide><p>Hai</p></ol-carousel-slide>
      <ol-carousel-slide><p>Ba</p></ol-carousel-slide>
    </ol-carousel>
  `,
})
class Host {}

describe('OlCarouselSlide', () => {
  let fixture: ComponentFixture<Host>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    fixture = TestBed.createComponent(Host);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  const slides = () => [...el.querySelectorAll('ol-carousel-slide')] as HTMLElement[];
  const track = () => el.querySelector('[data-track]') as HTMLElement;

  it('mọi slide đều nằm TRONG track — track trượt cần đủ slide xếp ngang', () => {
    expect(slides().length).toBe(3);
    for (const s of slides()) {
      expect(s.parentElement).toBe(track());
    }
  });

  it('nội dung chiếu qua được, không slide nào trống', () => {
    const texts = slides().map((s) => (s.textContent || '').trim());
    expect(texts).toEqual(['Một', 'Hai', 'Ba']);
  });

  /**
   * BẪY: thẻ tuỳ biến mặc định `display: inline`, mà `[&>*]:w-full` của track
   * chỉ ép BỀ RỘNG — không ép nổi chiều cao. Thiếu `block h-full` thì host cao
   * 0 và slide trống trơn. Ràng buộc này vô hình: build xanh, test đếm phần tử
   * vẫn xanh, chỉ đo DOM mới thấy.
   */
  it('BẪY: host mang `block h-full` — thiếu là slide cao 0', () => {
    for (const s of slides()) {
      const cls = [...s.classList];
      expect(cls).toContain('block');
      expect(cls).toContain('h-full');
    }
  });

  /**
   * Slide KHÔNG được tự định vị: track quyết định vị trí bằng `translateX`.
   * `absolute` làm ruột bung khỏi luồng và neo theo khung ngoài — đó chính là
   * lỗi của bản cũ.
   */
  it('slide KHÔNG tự định vị absolute và KHÔNG tự đặt opacity', () => {
    for (const s of slides()) {
      const cls = [...s.classList];
      expect(cls).not.toContain('absolute');
      expect(cls).not.toContain('opacity-0');
      expect(cls).not.toContain('opacity-100');
      // ruột cũng không được absolute
      const innerEl = s.firstElementChild as HTMLElement | null;
      if (innerEl) expect([...innerEl.classList]).not.toContain('absolute');
    }
  });

  it('carousel tự đếm được số slide chiếu vào', () => {
    // 3 slide -> 3 nút chỉ báo, không cần truyền slideCount
    expect(el.querySelectorAll('[aria-current]').length).toBe(3);
  });
});
