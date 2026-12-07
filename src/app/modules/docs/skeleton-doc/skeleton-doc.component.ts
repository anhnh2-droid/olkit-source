import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { OlSkeleton } from '@edmicro/olkit/skeleton';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_info } from '@edmicro/olkit-icons/lucide';
import { DocVariantMatrixComponent } from '../../../common/doc-variant-matrix/doc-variant-matrix.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-skeleton-doc',
  standalone: true,
  imports: [
    CommonModule,
    OlSkeleton,
    OlIcon,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocVariantMatrixComponent,
    DocWhenToUseComponent,
  ],
  templateUrl: './skeleton-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_info })],
})
export class SkeletonDocComponent {
  /**
   * `rounded` của `ol-skeleton` có giá trị `'xl'` = **24px**, bậc mà Figma không
   * dùng ở node nào (vòng 13–14 đã dọn khỏi thư viện). Bày đủ để thấy, nhưng
   * ma trận ghi rõ đừng chọn nó cho khung chờ của thẻ.
   */
  readonly playgroundControls: PlaygroundControl[] = [
    {
      name: 'type',
      type: 'select',
      options: ['text', 'avatar', 'card', 'button', 'image', 'custom'],
      value: 'text',
      default: 'text',
    },
    {
      name: 'rounded',
      type: 'select',
      options: ['none', 'sm', 'md', 'lg', 'xl', 'full'],
      value: 'md',
      default: 'md',
    },
    {
      name: 'animation',
      type: 'select',
      options: ['pulse', 'wave', 'none'],
      value: 'pulse',
      default: 'pulse',
    },
    {
      name: 'width',
      type: 'text',
      value: '',
      default: '',
      hint: "Ví dụ '12rem' — bỏ trống là tự co",
    },
    { name: 'height', type: 'text', value: '', default: '' },
    {
      name: 'aspectRatio',
      type: 'select',
      options: ['16/9', '4/3'],
      value: '16/9',
      default: '16/9',
    },
  ];

  /**
   * Suy từ `playgroundControls`, KHÔNG viết tay: hai danh sách lệch nhau thì
   * khoá thiếu ra `undefined`, và binding `$any(...)` trong template đẩy
   * `undefined` ĐÈ MẤT giá trị mặc định của input — Angular chỉ dùng default
   * khi input KHÔNG được bind. Xem BUG-009.
   */
  readonly pgState = signal<Record<string, string | number | boolean>>(
    Object.fromEntries(this.playgroundControls.map((c) => [c.name, c.value])),
  );

  readonly matrixTypes = ['text', 'avatar', 'card', 'button', 'image', 'custom'];
  readonly matrixAnimations = ['pulse', 'wave', 'none'];
  readonly matrixRadii = ['none', 'sm', 'md', 'lg', 'xl', 'full'];

  readonly typeHints: Record<string, string> = {
    text: 'Dòng chữ — mặc định',
    avatar: 'Ô tròn thay ảnh đại diện',
    card: 'Khối thẻ có ảnh và vài dòng',
    button: 'Khối cỡ một nút bấm',
    image: 'Khung ảnh theo tỉ lệ',
    custom: 'Tự đặt width và height',
  };

  // TS Code Snippets
  readonly basicTs = `import { Component } from '@angular/core';
import { OlSkeleton } from '@edmicro/olkit/skeleton';

@Component({
  selector: 'app-skeleton-basic-demo',
  standalone: true,
  imports: [OlSkeleton],
  template: \`
    <div class="max-w-md space-y-2">
      <ol-skeleton type="text" width="100%" />
      <ol-skeleton type="text" width="80%" />
      <ol-skeleton type="text" width="60%" />
    </div>
  \`,
})
export class SkeletonBasicDemoComponent {}`;

  readonly typesTs = `import { Component } from '@angular/core';
import { OlSkeleton } from '@edmicro/olkit/skeleton';

@Component({
  selector: 'app-skeleton-types-demo',
  standalone: true,
  imports: [OlSkeleton],
  template: \`
    <div class="flex items-center gap-4">
      <ol-skeleton type="avatar" rounded="full" />
      <div class="space-y-2 flex-1">
        <ol-skeleton type="text" width="40%" />
        <ol-skeleton type="text" width="70%" />
      </div>
    </div>
  \`,
})
export class SkeletonTypesDemoComponent {}`;

  readonly animationsTs = `import { Component } from '@angular/core';
import { OlSkeleton } from '@edmicro/olkit/skeleton';

@Component({
  selector: 'app-skeleton-animations-demo',
  standalone: true,
  imports: [OlSkeleton],
  template: \`
    <div class="space-y-3">
      <ol-skeleton type="text" animation="pulse" width="100%" />
      <ol-skeleton type="text" animation="wave" width="100%" />
      <ol-skeleton type="text" animation="none" width="100%" />
    </div>
  \`,
})
export class SkeletonAnimationsDemoComponent {}`;

  readonly cardSkeletonTs = `import { Component } from '@angular/core';
import { OlSkeleton } from '@edmicro/olkit/skeleton';
import { lucide_info } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-skeleton-card-demo',
  standalone: true,
  imports: [OlSkeleton],
  template: \`
    <div class="p-4 border border-default rounded-md bg-neutral-primary space-y-4 max-w-sm">
      <ol-skeleton type="card" height="120px" rounded="lg" />
      <ol-skeleton type="text" width="75%" />
      <div class="space-y-2">
        <ol-skeleton type="text" width="100%" />
        <ol-skeleton type="text" width="85%" />
      </div>
      <div class="flex justify-end">
        <ol-skeleton type="button" width="90px" height="36px" rounded="md" />
      </div>
    </div>
  \`,
})
export class SkeletonCardDemoComponent {}`;

  // HTML Snippets
  readonly basicCode = `<!-- Skeleton văn bản tiêu chuẩn -->
<div class="max-w-md space-y-2">
  <ol-skeleton type="text" width="100%" />
  <ol-skeleton type="text" width="80%" />
  <ol-skeleton type="text" width="60%" />
</div>`;

  readonly typesCode = `<!-- Các kiểu Skeleton: Avatar, Text, Button, Card -->
<div class="flex items-center gap-4">
  <ol-skeleton type="avatar" rounded="full" />
  <div class="space-y-2 flex-1">
    <ol-skeleton type="text" width="40%" />
    <ol-skeleton type="text" width="70%" />
  </div>
</div>`;

  readonly animationsCode = `<!-- Hiệu ứng chuyển động (pulse, wave, none) -->
<div class="space-y-3 max-w-md">
  <div>
    <span class="text-xs text-body-subtle mb-1 block">Pulse (nhấp nháy):</span>
    <ol-skeleton type="text" animation="pulse" width="100%" />
  </div>
  <div>
    <span class="text-xs text-body-subtle mb-1 block">Wave (lượn sóng):</span>
    <ol-skeleton type="text" animation="wave" width="100%" />
  </div>
  <div>
    <span class="text-xs text-body-subtle mb-1 block">None (tĩnh):</span>
    <ol-skeleton type="text" animation="none" width="100%" />
  </div>
</div>`;

  readonly cardSkeletonCode = `<!-- Skeleton cho khối thẻ bài tập / bài giảng (Card Skeleton) -->
<div class="p-4 border border-default rounded-md bg-neutral-primary space-y-4 max-w-sm">
  <ol-skeleton type="card" height="120px" rounded="lg" />
  <ol-skeleton type="text" width="75%" />
  <div class="space-y-2">
    <ol-skeleton type="text" width="100%" />
    <ol-skeleton type="text" width="85%" />
  </div>
  <div class="flex justify-end">
    <ol-skeleton type="button" width="90px" height="36px" rounded="md" />
  </div>
</div>`;

  // API Reference Metadata
  readonly skeletonApiProperties: DocApiProperty[] = [
    {
      name: 'type',
      type: "'text' | 'avatar' | 'card' | 'button' | 'image' | 'custom'",
      default: "'text'",
      description: 'Kiểu dáng thành phần giữ chỗ (dòng chữ, ảnh đại diện, thẻ hoặc nút bấm).',
    },
    {
      name: 'width',
      type: 'string',
      default: "''",
      description: 'Chiều rộng tùy chỉnh (ví dụ: "100%", "200px", "60%").',
    },
    {
      name: 'height',
      type: 'string',
      default: "''",
      description: 'Chiều cao tùy chỉnh (ví dụ: "16px", "120px", "40px").',
    },
    {
      name: 'rounded',
      type: "'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full'",
      default: "'md'",
      description: 'Độ bo tròn các góc của khung xương.',
    },
    {
      name: 'animation',
      type: "'pulse' | 'wave' | 'none'",
      default: "'pulse'",
      description:
        'Hiệu ứng hoạt họa đang tải (pulse: nhấp nháy, wave: lượn sóng ngang, none: đứng yên).',
    },
    {
      name: 'aspectRatio',
      type: "'16/9' | '4/3'",
      default: "'16/9'",
      description: 'Tỷ lệ khung hình áp dụng khi type="image".',
    },
  ];
}
