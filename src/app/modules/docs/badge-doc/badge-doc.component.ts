import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BadgeComponent, IconComponent } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import { DocApiProperty, DocApiEvent, DocApiTableComponent } from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-badge-doc',
  standalone: true,
  imports: [CommonModule, BadgeComponent, IconComponent, DocExampleComponent, DocApiTableComponent],
  templateUrl: './badge-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BadgeDocComponent {
  readonly visibleBadges = signal<Record<string, boolean>>({
    badge1: true,
    badge2: true,
    badge3: true,
    badge4: true,
  });

  // TS Code Snippets
  readonly badgeTs = `import { Component } from '@angular/core';
import { BadgeComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-badge-demo',
  standalone: true,
  imports: [BadgeComponent],
  templateUrl: './badge-demo.component.html',
})
export class BadgeDemoComponent {}`;

  readonly removableTs = `import { Component, signal } from '@angular/core';
import { BadgeComponent } from '@edmicro/olkit';

@Component({
  selector: 'app-removable-badge-demo',
  standalone: true,
  imports: [BadgeComponent],
  templateUrl: './removable-badge-demo.component.html',
})
export class RemovableBadgeDemoComponent {
  readonly visible = signal<boolean>(true);

  handleDismiss(): void {
    this.visible.set(false);
  }
}`;

  dismissBadge(id: string): void {
    this.visibleBadges.update((state) => ({ ...state, [id]: false }));
  }

  resetBadges(): void {
    this.visibleBadges.set({
      badge1: true,
      badge2: true,
      badge3: true,
      badge4: true,
    });
  }

  readonly themesCode = `<ol-badge theme="brand">Brand</ol-badge>
<ol-badge theme="gray">Gray</ol-badge>
<ol-badge theme="white">White</ol-badge>
<ol-badge theme="success">Success</ol-badge>
<ol-badge theme="warning">Warning</ol-badge>
<ol-badge theme="danger">Danger</ol-badge>`;

  readonly sizesCode = `<ol-badge theme="brand" size="sm">Cỡ sm (20px)</ol-badge>
<ol-badge theme="brand" size="lg">Cỡ lg (24px)</ol-badge>`;

  readonly shapesCode = `<ol-badge theme="brand" shape="square">Square (6px)</ol-badge>
<ol-badge theme="brand" shape="pill">Pill (Bo tròn)</ol-badge>`;

  readonly withDotCode = `<ol-badge theme="success" [dot]="true">Đã nộp bài</ol-badge>
<ol-badge theme="warning" [dot]="true">Đang chấm</ol-badge>
<ol-badge theme="danger" [dot]="true">Quá hạn</ol-badge>
<ol-badge theme="brand" [dot]="true">Mới giao</ol-badge>
<ol-badge theme="gray" [dot]="true">Chưa bắt đầu</ol-badge>`;

  readonly withIconCode = `<ol-badge theme="brand" leftIcon="clock">15 phút</ol-badge>
<ol-badge theme="success" leftIcon="check">Chính xác 100%</ol-badge>
<ol-badge theme="warning" leftIcon="alert-circle">Cần xem lại</ol-badge>
<ol-badge theme="gray" rightIcon="angle-right">Xem chi tiết</ol-badge>`;

  readonly withAvatarCode = `<ol-badge theme="brand" avatarText="NH">Nguyễn Hoàng</ol-badge>
<ol-badge theme="success" avatar="https://flowbite.com/docs/images/people/profile-picture-5.jpg">Bonnie Green</ol-badge>
<ol-badge theme="gray" avatarText="GV">Giáo viên chấm</ol-badge>`;

  readonly withLoaderCode = `<ol-badge theme="brand" [loading]="true">Đang đồng bộ</ol-badge>
<ol-badge theme="warning" [loading]="true">Đang nộp bài...</ol-badge>
<ol-badge theme="success" [loading]="true">Đang lưu đề</ol-badge>`;

  readonly withSecondaryCode = `<ol-badge theme="brand" secondaryText="Khối 12">Môn Toán</ol-badge>
<ol-badge theme="warning" secondaryText="2 ngày">Hết hạn</ol-badge>
<ol-badge theme="success" secondaryText="40/40">Đạt điểm tối đa</ol-badge>`;

  readonly removableCode = `<ol-badge theme="brand" [removable]="true" (dismiss)="dismissBadge('badge1')">Toán học</ol-badge>
<ol-badge theme="success" [removable]="true" (dismiss)="dismissBadge('badge2')">Đã duyệt</ol-badge>
<ol-badge theme="danger" [removable]="true" (dismiss)="dismissBadge('badge3')">Bộ lọc: Lớp 10A1</ol-badge>`;

  readonly badgeApiProperties: DocApiProperty[] = [
    {
      name: 'theme',
      type: "'brand' | 'gray' | 'white' | 'danger' | 'warning' | 'success'",
      default: "'gray'",
      description: 'Màu nền, chữ và viền theo bảng màu ngữ cảnh Figma.',
    },
    {
      name: 'size',
      type: "'sm' | 'lg' | 'xs'",
      default: "'sm'",
      description: 'Kích cỡ nhãn: sm (chiều cao 20px), lg (chiều cao 24px).',
    },
    {
      name: 'shape',
      type: "'square' | 'pill'",
      default: "'square'",
      description: 'Hình dạng bo góc: square (bo góc 6px) hoặc pill (bo tròn hoàn toàn).',
    },
    {
      name: 'dot',
      type: 'input<boolean>',
      default: 'false',
      description: 'Hiển thị chấm tròn trạng thái bên trái nội dung.',
    },
    {
      name: 'leftIcon / rightIcon',
      type: 'input<string | null>',
      default: 'null',
      description: 'Tên icon hiển thị ở đầu hoặc cuối nhãn.',
    },
    {
      name: 'avatar / avatarText',
      type: 'input<string | null>',
      default: 'null',
      description: 'Ảnh đại diện hoặc chữ viết tắt hiển thị trong nhãn.',
    },
    {
      name: 'secondaryText',
      type: 'input<string | null>',
      default: 'null',
      description: 'Văn bản phụ nằm trong khung viền tách biệt bên trong nhãn.',
    },
    {
      name: 'loading',
      type: 'input<boolean>',
      default: 'false',
      description: 'Hiển thị spinner xoay tròn biểu thị trạng thái đang xử lý.',
    },
    {
      name: 'removable',
      type: 'input<boolean>',
      default: 'false',
      description: 'Hiển thị nút x đóng nhãn.',
    },
    {
      name: 'href',
      type: 'input<string | null>',
      default: 'null',
      description: 'Liên kết chuyển trang khi nhãn hoạt động như một link.',
    },
  ];

  readonly badgeEvents: DocApiEvent[] = [
    {
      name: 'dismiss',
      type: 'output<MouseEvent>',
      description: 'Phát ra khi người dùng bấm vào nút x xóa nhãn.',
    },
  ];
}

