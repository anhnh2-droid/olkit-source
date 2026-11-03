import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { OlBadge } from '@edmicro/olkit/badge';
import { OlButton } from '@edmicro/olkit/button';
import { OlCarousel, OlCarouselSlide } from '@edmicro/olkit/carousel';
import type { BannerSlide } from '../../../../../shared/models/home-teacher.types';

/** Slide banner kèm đích điều hướng do trang gắn vào. */
export type BannerSlideView = BannerSlide & { route: string };

@Component({
  selector: 'app-teacher-banner',
  standalone: true,
  imports: [OlCarousel, OlCarouselSlide, OlBadge, OlButton],
  templateUrl: './teacher-banner.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeacherBanner {
  /** Các slide — carousel tự đếm số slide để vẽ chỉ báo. */
  readonly slides = input.required<BannerSlideView[]>();

  /** Bấm CTA của slide — trang điều hướng theo `route` của slide. */
  readonly selectSlide = output<BannerSlideView>();
}
