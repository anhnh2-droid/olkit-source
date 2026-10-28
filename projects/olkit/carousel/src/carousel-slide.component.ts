import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Một slide trong `ol-carousel`.
 *
 * Component này CHỈ là vỏ ngữ nghĩa — `ol-carousel` dựng track trượt ngang
 * (`translateX` + `[&>*]:w-full [&>*]:shrink-0`) nên bề rộng và vị trí do track
 * quyết định, slide không tự đặt.
 *
 * BẢN CŨ SAI: template là `<div class="absolute inset-0 …">` kèm `opacity-100/0`
 * theo input `active` — kiểu chồng lớp của carousel đời trước. Khi `ol-carousel`
 * chuyển sang track trượt thì hai cơ chế xung khắc. Đo trên /carousel
 * (2026-09-16), chiếu 3 slide vào track:
 *
 *   host    left 385 · 1439 · 2493   (xếp ngang ĐÚNG)
 *   ruột    left 385 · 385  · 385    (CHỒNG NHAU)
 *
 * `absolute inset-0` neo theo tổ tiên `position: relative` gần nhất — đó là
 * khung ngoài của carousel, KHÔNG phải host. Nên cả ba nội dung đè lên nhau ở
 * vị trí slide đầu. Vì vậy docs phải chiếu `<div>` thô vào và component này
 * chưa bao giờ được dùng (0 lượt).
 *
 * `host: { class: 'block h-full' }` là BẮT BUỘC: thẻ tuỳ biến mặc định
 * `display: inline`, mà `[&>*]:w-full` của track không ép nổi chiều cao — đo
 * bản thiếu class: host cao 0, slide trống trơn.
 */
@Component({
  selector: 'ol-carousel-slide',
  standalone: true,
  templateUrl: './carousel-slide.component.html',
  host: { class: 'block h-full' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OlCarouselSlide {}
