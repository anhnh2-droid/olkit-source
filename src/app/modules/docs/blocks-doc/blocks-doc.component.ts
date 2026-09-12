import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  OlAccordionComponent,
  OlAccordionItemComponent,
  AvatarComponent,
  AvatarGroupComponent,
  BadgeComponent,
  ButtonComponent,
  ButtonGroupComponent,
  CardComponent,
  EmptyComponent,
  IconComponent,
  IconShapeComponent,
  SeparatorComponent,
} from '@edmicro/olkit';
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
    AvatarComponent,
    AvatarGroupComponent,
    BadgeComponent,
    ButtonComponent,
    ButtonGroupComponent,
    CardComponent,
    EmptyComponent,
    IconComponent,
    IconShapeComponent,
    SeparatorComponent,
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
}
