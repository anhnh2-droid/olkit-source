import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { OlButton } from '@edmicro/olkit/button';
import { OlGallery, OlGalleryItem } from '@edmicro/olkit/gallery';
import { OlSkeleton } from '@edmicro/olkit/skeleton';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_info } from '@edmicro/olkit-icons/lucide';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';

@Component({
  selector: 'app-gallery-doc',
  standalone: true,
  imports: [
    CommonModule,
    OlGallery,
    OlGalleryItem,
    OlIcon,
    OlButton,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocWhenToUseComponent,
    OlSkeleton,
  ],
  templateUrl: './gallery-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_info })],
})
export class GalleryDocComponent {
  readonly selectedItemTitle = signal<string>('Chưa chọn ảnh nào');

  onItemClick(title: string): void {
    this.selectedItemTitle.set(title);
  }

  // Code snippets
  readonly gallery3ColsHtml = `<div class="max-w-3xl">
  <ol-gallery [cols]="3" gap="md">
    <ol-gallery-item
      src="https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=600&q=80"
      title="Kinh nghiệm học Toán 9+"
      subtitle="Bộ tài liệu thủ khoa 2026"
      ratio="square"
    ></ol-gallery-item>

    <ol-gallery-item
      src="https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=600&q=80"
      title="Sơ đồ tư duy Hóa học 12"
      subtitle="Chuyên đề Este - Lipit"
      ratio="square"
    ></ol-gallery-item>

    <ol-gallery-item
      src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80"
      title="Góc học tập trực tuyến"
      subtitle="Lớp học trực tuyến chất lượng cao"
      ratio="square"
    ></ol-gallery-item>
  </ol-gallery>
</div>`;

  readonly gallery3ColsTs = `import { Component } from '@angular/core';
import { OlGallery, OlGalleryItem } from '@edmicro/olkit/gallery';

@Component({
  selector: 'app-gallery-square-demo',
  standalone: true,
  imports: [OlGallery, OlGalleryItem],
  templateUrl: './gallery-square-demo.component.html'
})
export class GallerySquareDemoComponent {}`;

  readonly galleryVideoHtml = `<div class="max-w-4xl">
  <ol-gallery [cols]="2" gap="md">
    <ol-gallery-item
      src="https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=800&q=80"
      title="Video chữa đề thi thử THPT Quốc Gia"
      subtitle="Thời lượng: 45 phút • Giáo viên: Thầy Hoàng Long"
      ratio="video"
    ></ol-gallery-item>

    <ol-gallery-item
      src="https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=800&q=80"
      title="Livestream giải đáp thắc mắc chuyên đề"
      subtitle="Thời lượng: 60 phút • 1.2k học sinh tham gia"
      ratio="video"
    ></ol-gallery-item>
  </ol-gallery>
</div>`;

  readonly galleryVideoTs = `import { Component } from '@angular/core';
import { OlGallery, OlGalleryItem } from '@edmicro/olkit/gallery';

@Component({
  selector: 'app-gallery-video-demo',
  standalone: true,
  imports: [OlGallery, OlGalleryItem],
  templateUrl: './gallery-video-demo.component.html'
})
export class GalleryVideoDemoComponent {}`;

  readonly galleryPortraitHtml = `<div class="max-w-3xl">
  <ol-gallery [cols]="3" gap="md">
    <ol-gallery-item
      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80"
      title="Nguyễn Thu Hà - Thủ khoa 29.5 điểm"
      subtitle="Học sinh trường THPT Chuyên Hà Nội - Amsterdam"
      ratio="portrait"
    ></ol-gallery-item>

    <ol-gallery-item
      src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80"
      title="Trần Minh Đức - Điểm 10 môn Toán"
      subtitle="Học sinh trường THPT Chuyên Lam Sơn"
      ratio="portrait"
    ></ol-gallery-item>

    <ol-gallery-item
      src="https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80"
      title="Lê Hoàng Yến - Điểm 10 môn Tiếng Anh"
      subtitle="Học sinh trường THPT Chuyên Lê Hồng Phong"
      ratio="portrait"
    ></ol-gallery-item>
  </ol-gallery>
</div>`;

  readonly galleryPortraitTs = `import { Component } from '@angular/core';
import { OlGallery, OlGalleryItem } from '@edmicro/olkit/gallery';

@Component({
  selector: 'app-gallery-portrait-demo',
  standalone: true,
  imports: [OlGallery, OlGalleryItem],
  templateUrl: './gallery-portrait-demo.component.html'
})
export class GalleryPortraitDemoComponent {}`;

  readonly galleryInteractiveHtml = `<div class="space-y-3 max-w-3xl">
  <ol-gallery [cols]="3" gap="sm">
    <ol-gallery-item
      src="https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=600&q=80"
      title="Tài liệu Đại số 12"
      subtitle="Nhấp để chọn"
      (itemClick)="onItemClick('Tài liệu Đại số 12')"
    ></ol-gallery-item>

    <ol-gallery-item
      src="https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=600&q=80"
      title="Tài liệu Hình học 12"
      subtitle="Nhấp để chọn"
      (itemClick)="onItemClick('Tài liệu Hình học 12')"
    ></ol-gallery-item>

    <ol-gallery-item
      src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80"
      title="Đề thi thử tổng hợp"
      subtitle="Nhấp để chọn"
      (itemClick)="onItemClick('Đề thi thử tổng hợp')"
    ></ol-gallery-item>
  </ol-gallery>

  <div class="text-xs text-fg-brand font-medium">
    Ảnh đang chọn: {{ selectedItemTitle() }}
  </div>
</div>`;

  readonly galleryInteractiveTs = `import { Component, signal } from '@angular/core';
import { OlGallery, OlGalleryItem } from '@edmicro/olkit/gallery';
import { lucide_info } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-gallery-interactive-demo',
  standalone: true,
  imports: [OlGallery, OlGalleryItem],
  templateUrl: './gallery-interactive-demo.component.html'
})
export class GalleryInteractiveDemoComponent {
  readonly selectedItemTitle = signal<string>('Chưa chọn ảnh nào');

  onItemClick(title: string): void {
    this.selectedItemTitle.set(title);
  }
}`;

  readonly emptyStateHtml = `<!-- Trạng thái RỖNG -->
<div class="max-w-md mx-auto flex flex-col items-center justify-center p-10 text-center bg-neutral-primary rounded-lg border border-default shadow-sm">
  <div class="w-14 h-14 mb-3 rounded-full bg-neutral-tertiary flex items-center justify-center">
    <ol-icon name="photo" size="base" class="text-fg-disabled" />
  </div>
  <h3 class="text-base font-bold text-heading mb-1">Thư viện ảnh trống</h3>
  <p class="text-xs text-body-subtle mb-4">
    Tài liệu và hình ảnh hoạt động sẽ hiển thị ở đây khi được tải lên.
  </p>
  <ol-button color="brand" size="sm">Tải ảnh lên ngay</ol-button>
</div>

<!-- Trạng thái ĐANG TẢI -->
<!-- Khung chờ: dùng thẻ ol-skeleton, KHÔNG dựng div + animate-pulse.
     Component có sẵn role="status" + aria-busy nên trình đọc màn hình biết
     nội dung đang tải; khối div thô thì im lặng. -->
<div class="grid grid-cols-3 gap-3 p-4 bg-neutral-primary rounded-md border border-default">
  @for (i of [1, 2, 3]; track i) {
    <ol-skeleton type="card" width="100%" height="6rem" rounded="md" />
  }
</div>`;

  // `skeletonStateHtml` đã GỘP vào `emptyStateHtml`: demo dựng CẢ HAI trạng thái
  // (rỗng + đang tải) nhưng `doc-example` nhận đúng MỘT `htmlCode`, nên
  // tách hai chuỗi thì nửa "đang tải" không bao giờ hiện cho người đọc.

  readonly galleryApiProperties: DocApiProperty[] = [
    {
      name: 'cols',
      type: '2 | 3 | 4 | 5',
      default: '3',
      description: 'Số cột hiển thị trên màn hình lớn.',
    },
    {
      name: 'gap',
      type: "'sm' | 'md' | 'lg'",
      default: "'md'",
      description: 'Khoảng cách giữa các ảnh trong lưới.',
    },
  ];

  readonly galleryItemApiProperties: DocApiProperty[] = [
    {
      name: 'src',
      type: 'input.required<string>',
      default: '-',
      description: 'Đường dẫn URL của hình ảnh.',
    },
    {
      name: 'title',
      type: 'input<string>',
      default: "''",
      description: 'Tiêu đề hiển thị trong lớp overlay khi rê chuột hover.',
    },
    {
      name: 'subtitle',
      type: 'input<string>',
      default: "''",
      description: 'Dòng mô tả phụ dưới tiêu đề trong lớp overlay hover.',
    },
    {
      name: 'ratio',
      type: "'square' | 'video' | 'portrait' | 'auto'",
      default: "'square'",
      description: 'Tỷ lệ khung hình của ô ảnh.',
    },
    {
      name: 'itemClick',
      type: 'output<void>',
      default: '-',
      description: 'Sự kiện phát ra khi người dùng nhấp vào ô ảnh.',
    },
    {
      name: 'alt',
      type: 'string',
      default: "''",
      description: 'Chữ thay thế của ảnh — cần cho trình đọc màn hình và khi ảnh lỗi.',
    },
  ];

  readonly playgroundControls: PlaygroundControl[] = [
    { name: 'title', type: 'text', value: 'Lễ khai giảng', default: '' },
    { name: 'subtitle', type: 'text', value: '12 ảnh', default: '' },
    {
      name: 'ratio',
      type: 'select',
      options: ['square', 'video', 'portrait', 'auto'],
      value: 'square',
      default: 'square',
    },
    { name: 'alt', type: 'text', value: 'Ảnh lễ khai giảng', default: '' },
    { name: 'src', type: 'text', value: 'https://picsum.photos/seed/olkit/600/600', default: '' },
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
}
