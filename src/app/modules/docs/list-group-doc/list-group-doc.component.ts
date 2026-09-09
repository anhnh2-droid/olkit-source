import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ListGroupComponent,
  ListGroupItemComponent,
  AvatarComponent,
  BadgeComponent,
  ButtonComponent,
  IconComponent,
  RatingComponent,
} from '@edmicro/olkit';
import { DocApiProperty, DocApiTableComponent } from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-list-group-doc',
  standalone: true,
  imports: [
    CommonModule,
    ListGroupComponent,
    ListGroupItemComponent,
    AvatarComponent,
    BadgeComponent,
    ButtonComponent,
    IconComponent,
    RatingComponent,
    DocApiTableComponent,
  ],
  templateUrl: './list-group-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListGroupDocComponent {
  readonly selectedItem = signal<number>(1);

  // 1. Danh sách cơ bản có trạng thái Active / Hover / Disabled
  readonly standardListCode = `<ol-list-group>
  <ol-list-group-item [active]="selectedItem() === 1" (itemClick)="selectedItem.set(1)">
    <div class="flex items-center justify-between w-full">
      <div class="flex items-center gap-3">
        <ol-icon name="book" size="sm" class="text-brand-600"></ol-icon>
        <span class="font-medium">Chuyên đề 1: Hàm số và Đồ thị</span>
      </div>
      <ol-badge theme="brand" size="xs">Đang học</ol-badge>
    </div>
  </ol-list-group-item>
  <ol-list-group-item [active]="selectedItem() === 2" (itemClick)="selectedItem.set(2)">
    <div class="flex items-center justify-between w-full">
      <div class="flex items-center gap-3">
        <ol-icon name="pencil" size="sm" class="text-emerald-600"></ol-icon>
        <span class="font-medium">Chuyên đề 2: Khảo sát hàm số nâng cao</span>
      </div>
      <ol-badge theme="green" size="xs">Hoàn thành</ol-badge>
    </div>
  </ol-list-group-item>
  <ol-list-group-item [disabled]="true">
    <div class="flex items-center justify-between w-full text-gray-400">
      <div class="flex items-center gap-3">
        <ol-icon name="lock" size="sm"></ol-icon>
        <span>Chuyên đề 3: Tích phân ứng dụng thực tế (Chưa mở)</span>
      </div>
      <ol-badge theme="gray" size="xs">Khóa</ol-badge>
    </div>
  </ol-list-group-item>
</ol-list-group>`;

  readonly listApiProperties: DocApiProperty[] = [
    {
      name: 'bordered',
      type: 'input<boolean>',
      default: 'true',
      description: 'Hiển thị viền bao quanh toàn bộ danh sách.',
    },
    {
      name: 'flush',
      type: 'input<boolean>',
      default: 'false',
      description: 'Bỏ viền ngoài và bo góc (dùng khi nhúng lồng vào thẻ card khác).',
    },
  ];

  readonly itemApiProperties: DocApiProperty[] = [
    {
      name: 'active',
      type: 'input<boolean>',
      default: 'false',
      description: 'Trạng thái đang được chọn của mục danh sách.',
    },
    {
      name: 'disabled',
      type: 'input<boolean>',
      default: 'false',
      description: 'Vô hiệu hóa mục danh sách, không cho phép click.',
    },
    {
      name: 'interactive',
      type: 'input<boolean>',
      default: 'true',
      description: 'Bật hiệu ứng hover và con trỏ chuột pointer.',
    },
    {
      name: 'itemClick',
      type: 'output<MouseEvent>',
      default: '-',
      description: 'Sự kiện phát ra khi người dùng bấm vào mục danh sách.',
    },
  ];
}
