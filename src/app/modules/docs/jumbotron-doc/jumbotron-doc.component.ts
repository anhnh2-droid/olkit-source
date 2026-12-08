import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { OlButton } from '@edmicro/olkit/button';
import { OlJumbotron } from '@edmicro/olkit/jumbotron';
import { OlSkeleton } from '@edmicro/olkit/skeleton';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_info } from '@edmicro/olkit-icons/lucide';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';

@Component({
  selector: 'app-jumbotron-doc',
  standalone: true,
  imports: [
    CommonModule,
    OlJumbotron,
    OlButton,
    OlIcon,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocWhenToUseComponent,
    OlSkeleton,
  ],
  templateUrl: './jumbotron-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_info })],
})
export class JumbotronDocComponent {
  // ── Icon trong huy hiệu ──────────────────────────────────────────
  readonly badgeIconHtml = `<!-- Khe chỉ hiện khi có badgeText: huy hiệu không chữ
     thì không vẽ ra, nên icon cắm vào cũng biến mất. -->
<ol-jumbotron badgeText="Tính năng mới" title="Luyện đề theo AI">
  <ol-icon slot="badge-icon" name="star" [size]="14" />

  <div slot="actions">
    <ol-button color="brand">Dùng thử</ol-button>
  </div>
</ol-jumbotron>`;

  // 1. Gradient Hero Banner
  readonly jumbotronGradientHtml = `<div class="max-w-3xl">
  <ol-jumbotron
    title="Học Tập Chủ Động, Bứt Phá Điểm Số Cùng Ôn Luyện"
    subtitle="Hệ thống ngân hàng hơn 500.000 câu hỏi trắc nghiệm chuẩn hóa, chấm chữa chi tiết từng bước bằng trí tuệ nhân tạo AI."
    badgeText="Trợ lý học tập AI thế hệ mới"
    variant="gradient"
  >
    <div slot="actions" class="flex flex-wrap items-center gap-3">
      <ol-button color="brand" size="base">Luyện thi miễn phí ngay</ol-button>
      <ol-button color="secondary" size="base">Xem lộ trình học</ol-button>
    </div>
  </ol-jumbotron>
</div>`;

  readonly jumbotronGradientTs = `import { Component } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlJumbotron } from '@edmicro/olkit/jumbotron';

@Component({
  selector: 'app-jumbotron-gradient-demo',
  standalone: true,
  imports: [OlJumbotron, OlButton],
  templateUrl: './jumbotron-gradient-demo.component.html',
})
export class JumbotronGradientDemoComponent {}`;

  // 2. Brand Solid Banner
  readonly jumbotronBrandHtml = `<div class="max-w-3xl">
  <ol-jumbotron
    title="Chinh Phục Kỳ Thi THPT Quốc Gia Cùng 2 Triệu Học Sinh"
    subtitle="Phương pháp học thông minh với lộ trình cá nhân hóa, bám sát cấu trúc đề thi mới nhất từ Bộ Giáo Dục."
    badgeText="Khóa học nổi bật 2026"
    variant="brand"
  >
    <div slot="actions" class="flex flex-wrap items-center gap-3">
      <ol-button color="light" size="base">Tham gia ngay</ol-button>
      <ol-button color="secondary" size="base">Tìm hiểu thêm</ol-button>
    </div>
  </ol-jumbotron>
</div>`;

  readonly jumbotronBrandTs = `import { Component } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlJumbotron } from '@edmicro/olkit/jumbotron';

@Component({
  selector: 'app-jumbotron-brand-demo',
  standalone: true,
  imports: [OlJumbotron, OlButton],
  templateUrl: './jumbotron-brand-demo.component.html',
})
export class JumbotronBrandDemoComponent {}`;

  // 3. Light / Minimalist Banner
  readonly jumbotronLightHtml = `<div class="max-w-3xl">
  <ol-jumbotron
    title="Bắt Đầu Hành Trình Luyện Đề Hôm Nay"
    subtitle="Tham gia cộng đồng học tập thông minh nhất Việt Nam. Học mọi lúc, mọi nơi với đội ngũ giáo viên chuyên nghiệp."
    badgeText="Ưu đãi tháng 9"
    variant="light"
  >
    <div slot="actions" class="flex flex-wrap items-center gap-3">
      <ol-button color="brand" size="base">Đăng ký miễn phí</ol-button>
      <ol-button color="secondary" size="base">Xem bảng giá</ol-button>
    </div>
  </ol-jumbotron>
</div>`;

  readonly jumbotronLightTs = `import { Component } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlJumbotron } from '@edmicro/olkit/jumbotron';

@Component({
  selector: 'app-jumbotron-light-demo',
  standalone: true,
  imports: [OlJumbotron, OlButton],
  templateUrl: './jumbotron-light-demo.component.html',
})
export class JumbotronLightDemoComponent {}`;

  // 4. Dark theme Banner
  readonly jumbotronDarkHtml = `<div class="max-w-3xl">
  <ol-jumbotron
    title="Đấu Trường Tri Thức Trực Tuyến Toàn Quốc"
    subtitle="Tham gia thi đấu cùng 10.000+ bạn học sinh, xếp hạng thời gian thực và nhận học bổng giá trị."
    badgeText="Sự kiện hàng tuần"
    variant="dark"
  >
    <div slot="actions" class="flex flex-wrap items-center gap-3">
      <ol-button color="brand" size="base">Vào phòng thi</ol-button>
    </div>
  </ol-jumbotron>
</div>`;

  readonly jumbotronDarkTs = `import { Component } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlJumbotron } from '@edmicro/olkit/jumbotron';
import { lucide_info } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-jumbotron-dark-demo',
  standalone: true,
  imports: [OlJumbotron, OlButton],
  templateUrl: './jumbotron-dark-demo.component.html',
})
export class JumbotronDarkDemoComponent {}`;

  readonly emptyStateHtml = `<!-- Trạng thái RỖNG -->
<div class="max-w-md mx-auto flex flex-col items-center justify-center p-10 text-center bg-neutral-primary rounded-lg border border-default shadow-sm">
  <div class="w-14 h-14 mb-3 rounded-full bg-neutral-tertiary flex items-center justify-center">
    <ol-icon name="photo" size="base" class="text-fg-disabled" />
  </div>
  <h3 class="text-base font-bold text-heading mb-1">Chưa có banner giới thiệu</h3>
  <p class="text-xs text-body-subtle mb-4">
    Khối giới thiệu sẽ xuất hiện khi có chiến dịch mới.
  </p>
  <ol-button color="brand" size="sm">Tạo banner</ol-button>
</div>

<!-- Trạng thái ĐANG TẢI -->
<!-- Khung chờ: dùng thẻ ol-skeleton, KHÔNG dựng div + animate-pulse.
     Component có sẵn role="status" + aria-busy nên trình đọc màn hình biết
     nội dung đang tải; khối div thô thì im lặng. -->
<ol-skeleton type="card" width="100%" height="14rem" rounded="xl" />`;

  // `skeletonStateHtml` đã GỘP vào `emptyStateHtml`: demo dựng CẢ HAI trạng thái
  // (rỗng + đang tải) nhưng `doc-example` nhận đúng MỘT `htmlCode`, nên
  // tách hai chuỗi thì nửa "đang tải" không bao giờ hiện cho người đọc.

  readonly jumbotronApiProperties: DocApiProperty[] = [
    {
      name: 'headingLevel',
      type: 'input<1 | 2 | 3 | 4 | 5 | 6>',
      default: '1',
      description: 'Bậc thẻ tiêu đề (h1–h6), để trang không bị nhảy bậc hay lặp <h1>.',
    },
    {
      name: 'title',
      type: 'input<string>',
      default: "''",
      description: 'Tiêu đề chính nổi bật của khối banner.',
    },
    {
      name: 'subtitle',
      type: 'input<string>',
      default: "''",
      description: 'Đoạn mô tả ngắn gọn thông điệp truyền thông.',
    },
    {
      name: 'badgeText',
      type: 'input<string>',
      default: "''",
      description: 'Nhãn huy hiệu nhỏ nằm phía trên tiêu đề.',
    },
    {
      name: 'variant',
      type: "'gradient' | 'brand' | 'dark' | 'light'",
      default: "'gradient'",
      description:
        'Phong cách màu nền của Jumbotron (gradient chuyển sắc, brand solid, dark hoặc light).',
    },
    {
      name: 'slot="actions"',
      type: 'Template Slot',
      default: '-',
      description: 'Khu vực đặt các nút hành động (Call-to-Action buttons).',
    },
  ];

  readonly playgroundControls: PlaygroundControl[] = [
    { name: 'title', type: 'text', value: 'Học tốt hơn mỗi ngày', default: '' },
    {
      name: 'subtitle',
      type: 'text',
      value: 'Hơn 2 triệu câu hỏi bám sát chương trình.',
      default: '',
    },
    { name: 'badgeText', type: 'text', value: 'Mới', default: '' },
    {
      name: 'variant',
      type: 'select',
      options: ['brand', 'dark', 'gradient', 'light'],
      value: 'gradient',
      default: 'gradient',
    },
    { name: 'headingLevel', type: 'text', value: '', default: '' },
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
