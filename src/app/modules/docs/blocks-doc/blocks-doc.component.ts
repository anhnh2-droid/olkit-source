import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  OlAccordionComponent,
  OlAccordionItemComponent,
  AspectRatioComponent,
  AvatarComponent,
  AvatarGroupComponent,
  BadgeComponent,
  BreadcrumbComponent,
  BreadcrumbItemComponent,
  ButtonComponent,
  ButtonGroupComponent,
  CardComponent,
  EmptyComponent,
  HelperComponent,
  IconComponent,
  IconShapeComponent,
  InputComponent,
  SelectComponent,
  SeparatorComponent,
  TextareaComponent,
} from '@edmicro/olkit';
import type { SelectOption } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';

/**
 * Block — các mảng giao diện ghép sẵn từ component của thư viện.
 *
 * Khác `doc-example` của từng component ở chỗ: trang component trả lời "cái này
 * có những thuộc tính gì", còn trang này trả lời "ghép chúng lại thì ra màn hình
 * nào". Nguồn tham chiếu là reui.io (MIT) — lấy **danh mục và bố cục**, không
 * lấy mã React, không lấy màu. Màu và khoảng cách đều là token của Ôn Luyện.
 *
 * Vì sao bắt đầu từ `empty-state` và `faq`: đối chiếu 1638 block của reui với
 * 105 selector hiện có, hai nhóm này là nhóm mà olkit đã có **đủ 100%**
 * component cần dùng, không phải dựng thêm gì.
 *
 * Ánh xạ tên đã chốt ở giai đoạn khảo sát (reui → olkit): `icon-tile` là
 * `ol-icon-shape`, `field` là `ol-helper`, `frame` là `ol-device-mockup`,
 * `icon-stack` là `ol-avatar-group`. Riêng `item` là primitive của shadcn chứ
 * không phải của reui — vai trò đó trong olkit là `ol-list-group-item`.
 */
@Component({
  selector: 'app-blocks-doc',
  standalone: true,
  imports: [
    OlAccordionComponent,
    OlAccordionItemComponent,
    AspectRatioComponent,
    AvatarComponent,
    AvatarGroupComponent,
    BadgeComponent,
    BreadcrumbComponent,
    BreadcrumbItemComponent,
    ButtonComponent,
    ButtonGroupComponent,
    CardComponent,
    EmptyComponent,
    HelperComponent,
    IconComponent,
    IconShapeComponent,
    InputComponent,
    SelectComponent,
    SeparatorComponent,
    TextareaComponent,
    DocExampleComponent,
  ],
  templateUrl: './blocks-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BlocksDocComponent {
  readonly commonTs = `import { EmptyComponent, ButtonComponent } from '@edmicro/olkit';`;

  readonly emptyBasicHtml = `<ol-empty
  icon="folder"
  title="Chưa có đề thi nào"
  description="Tạo đề đầu tiên để bắt đầu giao bài cho lớp."
>
  <ol-button actions color="brand">Tạo đề thi</ol-button>
</ol-empty>`;

  readonly emptyCardHtml = `<ol-card padding="lg">
  <ol-empty
    icon="users-group-rounded"
    title="Lớp chưa có học sinh"
    description="Mời học sinh bằng mã lớp hoặc gửi đường dẫn tham gia."
  >
    <ol-button-group actions>
      <ol-button color="brand">Mời học sinh</ol-button>
      <ol-button color="alternative">Sao chép mã lớp</ol-button>
    </ol-button-group>
  </ol-empty>
</ol-card>`;

  readonly faqHtml = `<ol-accordion variant="separated">
  <ol-accordion-item title="Ôn Luyện dùng được cho khối lớp nào?">
    Hiện có kho đề từ lớp 6 đến lớp 12, đầy đủ chín môn thi tốt nghiệp.
  </ol-accordion-item>
  <ol-accordion-item title="Bài làm của học sinh chấm thế nào?">
    Trắc nghiệm chấm ngay khi nộp. Tự luận thì giáo viên chấm tay.
  </ol-accordion-item>
</ol-accordion>`;

  readonly heroHtml = `<div class="text-center">
  <ol-badge theme="brand" shape="pill">Năm học 2025–2026</ol-badge>
  <h1 class="mt-4 text-4xl font-bold text-heading">Ôn thi có lộ trình</h1>
  <p class="mt-3 text-body">Hơn 10.000 đề bám sát chương trình mới.</p>
  <ol-button-group class="mt-6">
    <ol-button color="brand">Bắt đầu học</ol-button>
    <ol-button color="alternative">Xem thử một đề</ol-button>
  </ol-button-group>
</div>`;

  /** Số liệu dựng sẵn cho block thống kê — dữ liệu giả, chỉ để xem bố cục. */
  readonly stats = signal([
    { icon: 'document-text', label: 'Đề đã giao', value: '128', delta: '+12 tuần này' },
    {
      icon: 'users-group-rounded',
      label: 'Học sinh đang học',
      value: '1.024',
      delta: '+86 tuần này',
    },
    { icon: 'chart-bar', label: 'Điểm trung bình', value: '7,8', delta: '+0,3 so với tháng trước' },
  ]);

  readonly statsHtml = `<div class="grid gap-4 md:grid-cols-3">
  @for (o of stats(); track o.label) {
    <ol-card padding="lg">
      <ol-icon-shape [icon]="o.icon" size="base" type="square" />
      <p class="mt-3 text-sm text-body">{{ o.label }}</p>
      <p class="text-2xl font-bold text-heading">{{ o.value }}</p>
      <p class="text-xs text-fg-success">{{ o.delta }}</p>
    </ol-card>
  }
</div>`;

  // ── 6. Lời kêu gọi (CTA) ──────────────────────────────────────────────────
  readonly ctaEmail = signal<string>('');

  readonly ctaHtml = `<ol-card padding="lg">
  <div class="flex flex-col items-center gap-4 text-center">
    <ol-badge theme="brand" shape="pill">Miễn phí 14 ngày</ol-badge>
    <h3 class="text-2xl font-bold text-heading">Nhận đề mới mỗi tuần</h3>
    <p class="max-w-md text-body">Để lại email, chúng tôi gửi bộ đề mới nhất.</p>
    <div class="flex w-full max-w-md gap-2">
      <ol-input class="flex-1" type="email" placeholder="ten@truong.edu.vn" [(value)]="ctaEmail" />
      <ol-button color="brand">Đăng ký</ol-button>
    </div>
  </div>
</ol-card>`;

  // ── 7. Biểu mẫu liên hệ ───────────────────────────────────────────────────
  readonly contactName = signal<string>('');
  readonly contactEmail = signal<string>('');
  readonly contactTopic = signal<string | null>(null);
  readonly contactMessage = signal<string>('');

  readonly contactTopics: SelectOption[] = [
    { label: 'Hỏi về gói học', value: 'pricing' },
    { label: 'Báo lỗi nội dung đề', value: 'bug' },
    { label: 'Hợp tác với nhà trường', value: 'partner' },
  ];

  readonly contactHtml = `<ol-card padding="lg">
  <div class="grid gap-4 md:grid-cols-2">
    <ol-input label="Họ và tên" [required]="true" [(value)]="contactName" />
    <ol-input label="Email" type="email" [required]="true" [(value)]="contactEmail" />
  </div>
  <ol-select class="mt-4" label="Nội dung cần hỗ trợ" [options]="contactTopics" [(value)]="contactTopic" />
  <ol-textarea class="mt-4" label="Mô tả" [rows]="4" [(value)]="contactMessage" />
  <ol-button class="mt-4" color="brand">Gửi yêu cầu</ol-button>
</ol-card>`;

  // ── 8. Thẻ bài viết ───────────────────────────────────────────────────────
  readonly posts = signal([
    {
      tag: 'Hướng dẫn',
      title: 'Cách xây lộ trình ôn thi 12 tuần',
      excerpt: 'Chia giai đoạn theo mức độ nắm kiến thức thay vì theo chương sách.',
      author: 'Nguyễn Minh Anh',
      initials: 'NA',
      date: '12 tháng 9',
    },
    {
      tag: 'Kinh nghiệm',
      title: 'Chấm tự luận nhanh mà vẫn kỹ',
      excerpt: 'Ba mẫu nhận xét dùng lại được cho phần lớn lỗi thường gặp.',
      author: 'Trần Thu Hà',
      initials: 'TH',
      date: '8 tháng 9',
    },
    {
      tag: 'Sản phẩm',
      title: 'Thống kê theo chuyên đề đã có',
      excerpt: 'Xem lớp yếu phần nào trước khi soạn đề tiếp theo.',
      author: 'Mai Khánh',
      initials: 'MK',
      date: '2 tháng 9',
    },
  ]);

  readonly blogHtml = `<div class="grid gap-4 md:grid-cols-3">
  @for (p of posts(); track p.title) {
    <ol-card padding="none">
      <ol-aspect-ratio [ratio]="16 / 9">
        <div class="flex h-full items-center justify-center bg-neutral-secondary-medium">
          <ol-icon name="photo" size="xl" />
        </div>
      </ol-aspect-ratio>
      <div class="p-4">
        <ol-badge theme="gray" shape="pill">{{ p.tag }}</ol-badge>
        <h4 class="mt-2 font-semibold text-heading">{{ p.title }}</h4>
        <p class="mt-1 text-sm text-body">{{ p.excerpt }}</p>
        <ol-separator class="my-3" />
        <div class="flex items-center gap-2">
          <ol-avatar size="xs" [text]="p.initials" />
          <span class="text-xs text-body">{{ p.author }}</span>
          <span class="ms-auto text-xs text-body-subtle">{{ p.date }}</span>
        </div>
      </div>
    </ol-card>
  }
</div>`;
}
