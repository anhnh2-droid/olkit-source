import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocKhiNaoDungComponent } from '../../../common/doc-khi-nao-dung/doc-khi-nao-dung.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  OlCheckbox,
  OlListGroup,
  OlListGroupItem,
  OlAvatar,
  OlBadge,
  OlButton,
  OlIcon,
  OlIconShape,
  OlRating,
} from '@edmicro/olkit';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';

interface ActivityLog {
  id: string;
  title: string;
  time: string;
  icon: string;
  iconBg: string;
  points: string;
  pointColor: string;
  status: string;
  statusColor: string;
  dotColor: string;
}

interface Setting {
  id: string;
  title: string;
  description: string;
  enabled: boolean;
}

interface MenuItem {
  id: string;
  label: string;
  icon: string;
  path: string;
}

@Component({
  selector: 'app-list-group-doc',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    OlCheckbox,
    OlListGroup,
    OlListGroupItem,
    OlAvatar,
    OlBadge,
    OlButton,
    OlIcon,
    OlIconShape,
    OlRating,
    DocApiTableComponent,
    DocExampleComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocKhiNaoDungComponent,
  ],
  templateUrl: './list-group-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListGroupDocComponent {
  readonly selectedItem = signal<number>(1);

  readonly activities: ActivityLog[] = [
    {
      id: '1',
      title: 'Hoàn thành Đề thi thử Toán THPT #01',
      time: 'Hôm nay • 09:30 AM',
      icon: 'medal-star',
      iconBg: 'bg-success-soft text-fg-success',
      points: '+100 điểm',
      pointColor: 'text-fg-success',
      status: 'Hoàn thành',
      statusColor: 'text-fg-success',
      dotColor: 'bg-success-surface',
    },
    {
      id: '2',
      title: 'Chuỗi 7 ngày học tập liên tiếp',
      time: 'Hôm qua • 21:00 PM',
      icon: 'restart',
      iconBg: 'bg-brand-softer text-fg-brand',
      points: '+50 điểm',
      pointColor: 'text-fg-brand',
      status: 'Đạt mốc',
      statusColor: 'text-fg-brand',
      dotColor: 'bg-brand',
    },
    {
      id: '3',
      title: 'Vượt qua thử thách Tuần 3 - Hình học không gian',
      time: '2 ngày trước • 15:45 PM',
      icon: 'star',
      iconBg: 'bg-warning-soft text-fg-warning',
      points: '+75 điểm',
      pointColor: 'text-fg-warning',
      status: 'Xuất sắc',
      statusColor: 'text-fg-warning',
      dotColor: 'bg-warning-surface',
    },
  ];

  readonly settings: Setting[] = [
    {
      id: '1',
      title: 'Bật nhắc nhở ôn thi hàng ngày',
      description: 'Gửi thông báo qua ứng dụng lúc 20:00',
      enabled: true,
    },
    {
      id: '2',
      title: 'Tự động nộp bài khi hết thời gian',
      description: 'Hệ thống sẽ tự động lưu bài làm và chấm điểm',
      enabled: false,
    },
    {
      id: '3',
      title: 'Hiển thị đáp án ngay sau khi nộp',
      description: 'Xem đáp án chi tiết và lời giải từng câu',
      enabled: false,
    },
    {
      id: '4',
      title: 'Bật chế độ Dark Mode tự động',
      description: 'Chuyển sang giao diện tối vào buổi tối',
      enabled: true,
    },
  ];

  readonly menuItems: MenuItem[] = [
    { id: '1', label: 'Hồ sơ học sinh', icon: 'user', path: '/profile' },
    { id: '2', label: 'Ngân hàng đề thi', icon: 'book-open', path: '/exams' },
    { id: '3', label: 'Lịch sử làm bài', icon: 'clock', path: '/history' },
    { id: '4', label: 'Cài đặt hệ thống', icon: 'settings', path: '/settings' },
    { id: '5', label: 'Bảo mật & Quyền riêng tư', icon: 'shield-check', path: '/security' },
    { id: '6', label: 'Trợ giúp & Hỗ trợ', icon: 'question-circle', path: '/support' },
  ];

  /** Demo: trang docs không điều hướng thật, chỉ ghi lại mục vừa bấm. */
  readonly mucVuaBam = signal<string>('');

  navigateTo(path: string): void {
    this.mucVuaBam.set(path);
  }

  // Code examples
  readonly interactiveListHtml = `<div class="w-full max-w-lg">
  <ol-list-group>
    <ol-list-group-item [active]="selectedItem() === 1" (itemClick)="selectedItem.set(1)">
      <div class="flex items-center justify-between w-full">
        <div class="flex items-center gap-3">
          <ol-icon name="book" size="sm" class="text-fg-brand"></ol-icon>
          <span class="font-medium">Chuyên đề 1: Hàm số và Đồ thị</span>
        </div>
        <ol-badge theme="brand" size="xs">Đang học</ol-badge>
      </div>
    </ol-list-group-item>

    <ol-list-group-item [active]="selectedItem() === 2" (itemClick)="selectedItem.set(2)">
      <div class="flex items-center justify-between w-full">
        <div class="flex items-center gap-3">
          <ol-icon name="pencil" size="sm" class="text-fg-success"></ol-icon>
          <span class="font-medium">Chuyên đề 2: Khảo sát hàm số nâng cao</span>
        </div>
        <ol-badge theme="green" size="xs">Hoàn thành</ol-badge>
      </div>
    </ol-list-group-item>

    <ol-list-group-item [disabled]="true">
      <div class="flex items-center justify-between w-full text-body-subtle">
        <div class="flex items-center gap-3">
          <ol-icon name="lock" size="sm"></ol-icon>
          <span>Chuyên đề 3: Tích phân ứng dụng (Chưa mở)</span>
        </div>
        <ol-badge theme="gray" size="xs">Khóa</ol-badge>
      </div>
    </ol-list-group-item>
  </ol-list-group>
</div>`;

  readonly interactiveListTs = `import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlListGroup, OlListGroupItem, OlIcon, OlBadge } from '@edmicro/olkit';

@Component({
  selector: 'app-list-example',
  standalone: true,
  imports: [CommonModule, OlListGroup, OlListGroupItem, OlIcon, OlBadge],
  templateUrl: './list-example.component.html'
})
export class ListExampleComponent {
  readonly selectedItem = signal<number>(1);
}`;

  readonly avatarListHtml = `<div class="w-full max-w-xl">
  <ol-list-group>
    <ol-list-group-item>
      <div class="flex items-center justify-between w-full gap-4">
        <div class="flex items-center gap-3 min-w-0">
          <ol-avatar text="NL" size="base" shape="circle"></ol-avatar>
          <div class="min-w-0">
            <div class="font-bold text-heading dark:text-white truncate">Thầy Nguyễn Hoàng Long</div>
            <div class="text-xs text-body-subtle truncate">Tổ trưởng chuyên môn Toán • THPT Chuyên KHTN</div>
          </div>
        </div>
        <div class="flex items-center gap-3 shrink-0">
          <ol-rating [rating]="5"></ol-rating>
          <ol-button color="brand" size="xs">Theo dõi</ol-button>
        </div>
      </div>
    </ol-list-group-item>

    <ol-list-group-item>
      <div class="flex items-center justify-between w-full gap-4">
        <div class="flex items-center gap-3 min-w-0">
          <ol-avatar text="MA" size="base" shape="circle"></ol-avatar>
          <div class="min-w-0">
            <div class="font-bold text-heading dark:text-white truncate">Cô Trần Minh Anh</div>
            <div class="text-xs text-body-subtle truncate">Giáo viên Luyện thi THPT môn Tiếng Anh</div>
          </div>
        </div>
        <div class="flex items-center gap-3 shrink-0">
          <ol-rating [rating]="4.5"></ol-rating>
          <ol-button color="secondary" size="xs">Nhắn tin</ol-button>
        </div>
      </div>
    </ol-list-group-item>

    <ol-list-group-item>
      <div class="flex items-center justify-between w-full gap-4">
        <div class="flex items-center gap-3 min-w-0">
          <ol-avatar text="HT" size="base" shape="circle"></ol-avatar>
          <div class="min-w-0">
            <div class="font-bold text-heading dark:text-white truncate">Thầy Lê Hải Triều</div>
            <div class="text-xs text-body-subtle truncate">Chuyên gia Vật Lý THPT • Tác giả sách tham khảo</div>
          </div>
        </div>
        <div class="flex items-center gap-3 shrink-0">
          <ol-rating [rating]="4.8"></ol-rating>
          <ol-button color="brand" size="xs">Theo dõi</ol-button>
        </div>
      </div>
    </ol-list-group-item>
  </ol-list-group>
</div>`;

  readonly avatarListTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { 
  OlListGroup, 
  OlListGroupItem, 
  OlAvatar, 
  OlRating, 
  OlButton 
} from '@edmicro/olkit';

@Component({
  selector: 'app-teacher-list',
  standalone: true,
  imports: [
    CommonModule, 
    OlListGroup, 
    OlListGroupItem, 
    OlAvatar, 
    OlRating, 
    OlButton
  ],
  templateUrl: './teacher-list.component.html'
})
export class TeacherListComponent {}`;

  readonly activityLogHtml = `<div class="w-full max-w-lg">
  <ol-list-group>
    @for (activity of activities; track activity.id) {
      <ol-list-group-item>
        <div class="flex items-center justify-between w-full">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-md flex items-center justify-center font-bold shrink-0"
                 [class]="activity.iconBg">
              <ol-icon [name]="activity.icon" size="sm"></ol-icon>
            </div>
            <div>
              <div class="font-semibold text-heading dark:text-white">{{ activity.title }}</div>
              <div class="text-xs text-body-subtle">{{ activity.time }}</div>
            </div>
          </div>
          <div class="text-right shrink-0">
            <div class="font-bold text-sm" [class]="activity.pointColor">{{ activity.points }}</div>
            <div class="text-2xs flex items-center justify-end gap-1 font-medium mt-0.5" [class]="activity.statusColor">
              <span class="w-1.5 h-1.5 rounded-full" [class]="activity.dotColor"></span>
              <span>{{ activity.status }}</span>
            </div>
          </div>
        </div>
      </ol-list-group-item>
    }
  </ol-list-group>
</div>`;

  readonly activityLogTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlListGroup, OlListGroupItem, OlIcon } from '@edmicro/olkit';

interface ActivityLog {
  id: string;
  title: string;
  time: string;
  icon: string;
  iconBg: string;
  points: string;
  pointColor: string;
  status: string;
  statusColor: string;
  dotColor: string;
}

@Component({
  selector: 'app-activity-log',
  standalone: true,
  imports: [CommonModule, OlListGroup, OlListGroupItem, OlIcon],
  templateUrl: './activity-log.component.html'
})
export class ActivityLogComponent {
  readonly activities: ActivityLog[] = [
    {
      id: '1',
      title: 'Hoàn thành Đề thi thử Toán THPT #01',
      time: 'Hôm nay • 09:30 AM',
      icon: 'medal-star',
      iconBg: 'bg-success-soft text-fg-success',
      points: '+100 điểm',
      pointColor: 'text-fg-success',
      status: 'Hoàn thành',
      statusColor: 'text-fg-success',
      dotColor: 'bg-success-surface'
    },
    {
      id: '2',
      title: 'Chuỗi 7 ngày học tập liên tiếp',
      time: 'Hôm qua • 21:00 PM',
      icon: 'restart',
      iconBg: 'bg-brand-softer text-fg-brand',
      points: '+50 điểm',
      pointColor: 'text-fg-brand',
      status: 'Đạt mốc',
      statusColor: 'text-fg-brand',
      dotColor: 'bg-brand'
    }
  ];
}`;

  readonly badgeCounterHtml = `<div class="w-full max-w-lg">
  <ol-list-group>
    <ol-list-group-item>
      <div class="flex items-center justify-between w-full">
        <div class="flex items-center gap-3">
          <ol-icon name="document-text" size="sm" class="text-fg-brand"></ol-icon>
          <span class="font-medium text-heading dark:text-white">Bài tập môn Toán chưa nộp</span>
        </div>
        <ol-badge theme="red" size="xs" shape="pill">3 bài quá hạn</ol-badge>
      </div>
    </ol-list-group-item>

    <ol-list-group-item>
      <div class="flex items-center justify-between w-full">
        <div class="flex items-center gap-3">
          <ol-icon name="bell" size="sm" class="text-fg-warning"></ol-icon>
          <span class="font-medium text-heading dark:text-white">Thông báo từ phòng Đào tạo</span>
        </div>
        <ol-badge theme="brand" size="xs" shape="pill">12 mới</ol-badge>
      </div>
    </ol-list-group-item>

    <ol-list-group-item>
      <div class="flex items-center justify-between w-full">
        <div class="flex items-center gap-3">
          <ol-icon name="chat" size="sm" class="text-fg-success"></ol-icon>
          <span class="font-medium text-heading dark:text-white">Tin nhắn từ giáo viên</span>
        </div>
        <ol-badge theme="green" size="xs" shape="pill">5 tin nhắn</ol-badge>
      </div>
    </ol-list-group-item>

    <ol-list-group-item>
      <div class="flex items-center justify-between w-full">
        <div class="flex items-center gap-3">
          <ol-icon name="star" size="sm" class="text-fg-warning"></ol-icon>
          <span class="font-medium text-heading dark:text-white">Thành tích mới đạt được</span>
        </div>
        <ol-badge theme="yellow" size="xs" shape="pill">2 huy hiệu</ol-badge>
      </div>
    </ol-list-group-item>
  </ol-list-group>
</div>`;

  readonly badgeCounterTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlListGroup, OlListGroupItem, OlIcon, OlBadge } from '@edmicro/olkit';

@Component({
  selector: 'app-notification-list',
  standalone: true,
  imports: [CommonModule, OlListGroup, OlListGroupItem, OlIcon, OlBadge],
  templateUrl: './notification-list.component.html'
})
export class NotificationListComponent {}`;

  readonly checkboxListHtml = `<div class="w-full max-w-lg">
  <ol-list-group>
    @for (setting of settings; track setting.id) {
      <ol-list-group-item>
        <div class="flex items-center gap-3 w-full">
          <ol-checkbox [standalone]="true" size="sm" [(checked)]="setting.enabled" />
          <div class="flex-1">
            <div class="font-semibold text-heading dark:text-white">{{ setting.title }}</div>
            <div class="text-xs text-body-subtle">{{ setting.description }}</div>
          </div>
          @if (setting.enabled) {
            <ol-badge theme="green" size="xs">Đang bật</ol-badge>
          }
        </div>
      </ol-list-group-item>
    }
  </ol-list-group>
</div>`;

  readonly checkboxListTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OlCheckbox, OlListGroup, OlListGroupItem, OlBadge } from '@edmicro/olkit';

interface Setting {
  id: string;
  title: string;
  description: string;
  enabled: boolean;
}

@Component({
  selector: 'app-settings-list',
  standalone: true,
  imports: [CommonModule, OlCheckbox, OlListGroup, OlListGroupItem, OlBadge],
  templateUrl: './settings-list.component.html'
})
export class SettingsListComponent {
  readonly settings: Setting[] = [
    {
      id: '1',
      title: 'Bật nhắc nhở ôn thi hàng ngày',
      description: 'Gửi thông báo qua ứng dụng lúc 20:00',
      enabled: true
    },
    {
      id: '2',
      title: 'Tự động nộp bài khi hết thời gian',
      description: 'Hệ thống sẽ tự động lưu bài làm và chấm điểm',
      enabled: false
    }
  ];
}`;

  readonly navigationMenuHtml = `<div class="w-full max-w-md">
  <ol-list-group>
    @for (menu of menuItems; track menu.id) {
      <ol-list-group-item (itemClick)="navigateTo(menu.path)">
        <div class="flex items-center justify-between w-full">
          <div class="flex items-center gap-3">
            <ol-icon [name]="menu.icon" size="sm" class="text-body-subtle"></ol-icon>
            <span class="font-medium text-heading dark:text-white">{{ menu.label }}</span>
          </div>
          <ol-icon name="alt-arrow-right" size="xs" class="text-fg-disabled"></ol-icon>
        </div>
      </ol-list-group-item>
    }
  </ol-list-group>
</div>`;

  readonly navigationMenuTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlListGroup, OlListGroupItem, OlIcon } from '@edmicro/olkit';

interface MenuItem {
  id: string;
  label: string;
  icon: string;
  path: string;
}

@Component({
  selector: 'app-navigation-menu',
  standalone: true,
  imports: [CommonModule, OlListGroup, OlListGroupItem, OlIcon],
  templateUrl: './navigation-menu.component.html'
})
export class NavigationMenuComponent {
  readonly menuItems: MenuItem[] = [
    { id: '1', label: 'Hồ sơ học sinh', icon: 'user', path: '/profile' },
    { id: '2', label: 'Ngân hàng đề thi', icon: 'book-open', path: '/exams' },
    { id: '3', label: 'Cài đặt hệ thống', icon: 'settings', path: '/settings' },
    { id: '4', label: 'Bảo mật & Quyền riêng tư', icon: 'shield-check', path: '/security' }
  ];

  navigateTo(path: string): void {
    console.log('Navigate to:', path);
  }
}`;

  readonly emptyStateHtml = `<div class="w-full max-w-md">
  <div class="flex flex-col items-center justify-center p-12 text-center bg-neutral-primary rounded-lg border border-default">
    <div class="w-14 h-14 mb-3 rounded-full bg-neutral-tertiary flex items-center justify-center">
      <ol-icon name="inbox" size="lg" class="text-fg-disabled"></ol-icon>
    </div>
    <h3 class="text-base font-bold text-heading dark:text-white mb-1">Chưa có thông báo nào</h3>
    <p class="text-xs text-body-subtle">
      Thông báo mới sẽ xuất hiện ở đây khi có cập nhật từ hệ thống.
    </p>
  </div>
</div>`;

  readonly emptyStateTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlIcon } from '@edmicro/olkit';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [CommonModule, OlIcon],
  templateUrl: './empty-state.component.html'
})
export class EmptyStateComponent {}`;

  // API Properties
  /**
   * `bordered` và `flush` đã BỎ: hai thuộc tính đó chưa bao giờ tồn tại trong
   * `ol-list-group` (chỉ có `type`), và Figma `ol-list-group-item` cũng không
   * có trục nào như vậy — chỉ `Type` và `State`. Cùng loại lỗi với
   * `bordered`/`compact` của /table đã xử trước đây: bảng API hứa thứ không
   * có, người đọc viết theo thì không hiệu lực mà build vẫn xanh.
   */
  readonly listGroupApiProperties: DocApiProperty[] = [
    {
      name: 'type',
      type: "input<'divider' | 'default' | 'card' | 'cta'>",
      default: "'divider'",
      description: 'Kiểu danh sách — quyết định đường kẻ ngăn cách và cách bố trí mục.',
    },
  ];

  readonly listGroupItemApiProperties: DocApiProperty[] = [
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
      name: 'href',
      type: 'input<string | null>',
      default: 'null',
      description: 'Có giá trị thì mục render thành thẻ <a>; bỏ trống thì là <div>.',
    },
    {
      name: 'itemClick',
      type: 'output<MouseEvent>',
      default: '-',
      description: 'Sự kiện phát ra khi người dùng bấm vào mục danh sách.',
    },
  ];

  /** Dữ liệu cho hai Type Figma trước đây chưa có ví dụ: Card · Image & number. */
  readonly khoaHocNoiBat = [
    {
      id: 1,
      icon: 'book',
      title: 'Toán 12 — Luyện đề THPT',
      description: '32 đề · cập nhật hàng tuần',
    },
    {
      id: 2,
      icon: 'book-open',
      title: 'Vật lý 12 — Chuyên đề dao động',
      description: '18 bài giảng · có lời giải chi tiết',
    },
  ];

  readonly goiHoc = [
    { id: 1, ten: 'Gói 1 tháng', mo: 'Truy cập toàn bộ đề thi', gia: '199.000đ' },
    { id: 2, ten: 'Gói 6 tháng', mo: 'Tiết kiệm 25% so với gói tháng', gia: '899.000đ' },
    { id: 3, ten: 'Gói 1 năm', mo: 'Kèm 4 buổi tư vấn lộ trình', gia: '1.590.000đ' },
  ];

  readonly cardListHtml = `<ol-list-group type="card">
  @for (item of khoaHocNoiBat; track item.id) {
    <ol-list-group-item>
      <div class="flex w-full items-center gap-4">
        <ol-icon-shape [icon]="item.icon" color="brand" size="base" />
        <div class="flex-1">
          <div class="font-semibold text-heading">{{ item.title }}</div>
          <div class="text-xs text-body-subtle">{{ item.description }}</div>
        </div>
        <ol-icon name="arrow-right" size="base" />
      </div>
    </ol-list-group-item>
  }
</ol-list-group>`;

  readonly cardListTs = `import { Component } from '@angular/core';
import { OlListGroup, OlListGroupItem, OlIcon, OlIconShape } from '@edmicro/olkit';

@Component({
  standalone: true,
  imports: [OlListGroup, OlListGroupItem, OlIcon, OlIconShape],
  templateUrl: './demo.component.html',
})
export class DemoComponent {
  readonly khoaHocNoiBat = [
    { id: 1, icon: 'book', title: 'Toán 12 — Luyện đề THPT', description: '32 đề · cập nhật hàng tuần' },
  ];
}`;

  readonly priceListHtml = `<ol-list-group>
  @for (goi of goiHoc; track goi.id) {
    <ol-list-group-item>
      <div class="flex w-full items-center justify-between gap-4">
        <div>
          <div class="font-medium text-heading">{{ goi.ten }}</div>
          <div class="text-xs text-body-subtle">{{ goi.mo }}</div>
        </div>
        <span class="shrink-0 font-semibold text-heading">{{ goi.gia }}</span>
      </div>
    </ol-list-group-item>
  }
</ol-list-group>`;

  readonly priceListTs = `import { Component } from '@angular/core';
import { OlListGroup, OlListGroupItem } from '@edmicro/olkit';

@Component({
  standalone: true,
  imports: [OlListGroup, OlListGroupItem],
  templateUrl: './demo.component.html',
})
export class DemoComponent {
  readonly goiHoc = [
    { id: 1, ten: 'Gói 1 tháng', mo: 'Truy cập toàn bộ đề thi', gia: '199.000đ' },
  ];
}`;

  readonly playgroundControls: PlaygroundControl[] = [
    { name: 'active', type: 'boolean', value: false, default: false },
    { name: 'disabled', type: 'boolean', value: false, default: false },
    { name: 'href', type: 'text', value: '', default: '' },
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
