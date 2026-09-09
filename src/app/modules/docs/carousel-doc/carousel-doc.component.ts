import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  CarouselComponent,
  BadgeComponent,
  IconComponent,
} from '@edmicro/olkit';
import { DocApiProperty, DocApiTableComponent } from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-carousel-doc',
  standalone: true,
  imports: [
    CommonModule,
    CarouselComponent,
    BadgeComponent,
    IconComponent,
    DocApiTableComponent,
  ],
  templateUrl: './carousel-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CarouselDocComponent {
  readonly currentSlide = signal<number>(0);

  readonly standardCarouselCode = `<ol-carousel [(activeIndex)]="currentSlide" [slideCount]="3" [indicators]="true" [controls]="true">
  <div class="w-full h-full flex items-center justify-center rounded-2xl bg-linear-to-r from-brand-900 via-brand-700 to-indigo-800 text-white p-8">
    <div class="max-w-md space-y-2 text-center sm:text-left">
      <ol-badge theme="yellow" size="xs">Khóa học nổi bật 2026</ol-badge>
      <h3 class="text-2xl font-bold">Luyện Thi THPT Quốc Gia Toàn Diện</h3>
      <p class="text-xs text-blue-100">Bám sát cấu trúc đề minh họa mới nhất từ Bộ Giáo Dục.</p>
    </div>
  </div>
</ol-carousel>`;

  readonly standardCarouselTs = `import { Component, signal } from '@angular/core';
import { CarouselComponent, CarouselSlideComponent, BadgeComponent, ButtonComponent, IconComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-carousel-demo',
  standalone: true,
  imports: [CarouselComponent, BadgeComponent, IconComponent],
  templateUrl: './carousel-demo.component.html'
})
export class CarouselDemoComponent {
  readonly currentSlide = signal(0);
}`;

  readonly carouselApiProperties: DocApiProperty[] = [
    {
      name: 'activeIndex',
      type: 'model<number>',
      default: '0',
      description: 'Chỉ số slide hiện tại đang hiển thị.',
    },
    {
      name: 'slideCount',
      type: 'input<number>',
      default: '3',
      description: 'Tổng số lượng slide trong băng chuyền.',
    },
    {
      name: 'indicators',
      type: 'input<boolean>',
      default: 'true',
      description: 'Hiển thị các chấm chuyển đổi slide ở đáy.',
    },
    {
      name: 'controls',
      type: 'input<boolean>',
      default: 'true',
      description: 'Hiển thị nút điều hướng qua lại ở hai bên.',
    },
  ];
}
