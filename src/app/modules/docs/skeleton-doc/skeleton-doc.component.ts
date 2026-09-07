import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SkeletonComponent, IconComponent } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import { DocApiProperty, DocApiTableComponent } from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-skeleton-doc',
  standalone: true,
  imports: [CommonModule, SkeletonComponent, IconComponent, DocExampleComponent, DocApiTableComponent],
  templateUrl: './skeleton-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkeletonDocComponent {
  readonly commonTs = `import { Component } from '@angular/core';
import { SkeletonComponent } from '@edmicro/olkit';

@Component({
  standalone: true,
  imports: [SkeletonComponent],
  template: \`<ol-skeleton />\`
})
export class MySkeletonComponent {}`;

  readonly skeletonCode = `<!-- Skeleton văn bản tiêu chuẩn -->
<ol-skeleton />`;

  readonly cardSkeletonCode = `<!-- Skeleton cho khối thẻ bài tập (Card Skeleton) -->
<div class="p-4 border border-default rounded-xl bg-neutral-primary animate-pulse space-y-4 max-w-sm">
  <div class="h-32 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
  <div class="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
  <div class="space-y-2">
    <div class="h-3 bg-gray-200 dark:bg-gray-700 rounded"></div>
    <div class="h-3 bg-gray-200 dark:bg-gray-700 rounded w-5/6"></div>
  </div>
</div>`;

  readonly skeletonApiProperties: DocApiProperty[] = [
    {
      name: 'animate-pulse',
      type: 'CSS Animation',
      default: 'true',
      description: 'Hiệu ứng nhấp nháy chuyển màu mượt mà biểu thị trạng thái đang tải dữ liệu.',
    },
  ];
}
