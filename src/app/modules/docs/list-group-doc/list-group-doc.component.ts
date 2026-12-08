import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OlAvatar } from '@edmicro/olkit/avatar';
import { OlBadge } from '@edmicro/olkit/badge';
import { OlButton } from '@edmicro/olkit/button';
import { OlCheckbox } from '@edmicro/olkit/checkbox';
import { OlItem } from '@edmicro/olkit/item';
import { OlListGroup, OlListGroupItem } from '@edmicro/olkit/list-group';
import { OlRating } from '@edmicro/olkit/rating';
import { OlIcon, OlIconShape, provideOlIcons } from '@edmicro/olkit-icons';
import {
  lucide_file_text,
  lucide_info,
  lucide_message_circle,
  lucide_pen,
  lucide_play,
} from '@edmicro/olkit-icons/lucide';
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
    OlRating,
    OlIconShape,
    DocApiTableComponent,
    DocExampleComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocWhenToUseComponent,
    OlItem,
  ],
  templateUrl: './list-group-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideOlIcons({
      lucide_file_text,
      lucide_info,
      lucide_message_circle,
      lucide_pen,
      lucide_play,
    }),
  ],
})
export class ListGroupDocComponent {
  // ── ol-item ──────────────────────────────────────────────────────
  readonly itemPicked = signal<string>('');

  readonly itemHtml = `<!-- Dòng bấm được: interactive thêm role=button, tabindex và Enter/Space -->
<ol-item
  title="Đề kiểm tra giữa kì"
  description="Toán 12 · hạn 20/10 · 45 phút"
  [interactive]="true"
  (itemClick)="chon('de-kiem-tra')"
>
  <ol-icon-shape lead icon="document" color="brand" size="sm" />
  <ol-badge actions color="warning" size="sm">Sắp hết hạn</ol-badge>
</ol-item>

<!-- Dòng TĨNH: không interactive, không href — bấm không phát gì -->
<ol-item title="Lớp 12A1" description="42 học sinh" icon="users-group-rounded" />

<!-- Mô tả dài thì căn đầu: icon căn giữa một khối cao trông như trôi lơ lửng -->
<ol-item size="lg" align="start" title="…" description="Mô tả dài hai ba dòng…" icon="document" />`;

  readonly itemTs = `// ol-item KHÔNG phải <li> — đặt được ở bất cứ đâu. Muốn danh sách có ngữ
// nghĩa thì dùng ol-list-group + ol-list-group-item; muốn một dòng đứng
// riêng trong thẻ hay ngăn kéo thì dùng ol-item.
readonly daChon = signal('');

chon(id: string): void {
  this.daChon.set(id);
}`;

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
  readonly lastClickedPath = signal<string>('');

  navigateTo(path: string): void {
    this.lastClickedPath.set(path);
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
        <ol-badge color="brand" size="xs">Đang học</ol-badge>
      </div>
    </ol-list-group-item>

    <ol-list-group-item [active]="selectedItem() === 2" (itemClick)="selectedItem.set(2)">
      <div class="flex items-center justify-between w-full">
        <div class="flex items-center gap-3">
          <ol-icon name="pencil" size="sm" class="text-fg-success"></ol-icon>
          <span class="font-medium">Chuyên đề 2: Khảo sát hàm số nâng cao</span>
        </div>
        <ol-badge color="green" size="xs">Hoàn thành</ol-badge>
      </div>
    </ol-list-group-item>

    <ol-list-group-item [disabled]="true">
      <div class="flex items-center justify-between w-full text-body-subtle">
        <div class="flex items-center gap-3">
          <ol-icon name="lock" size="sm"></ol-icon>
          <span>Chuyên đề 3: Tích phân ứng dụng (Chưa mở)</span>
        </div>
        <ol-badge color="gray" size="xs">Khóa</ol-badge>
      </div>
    </ol-list-group-item>
  </ol-list-group>
</div>`;

  readonly interactiveListTs = `import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlBadge } from '@edmicro/olkit/badge'
import { OlListGroup, OlListGroupItem } from '@edmicro/olkit/list-group';
import { OlIcon } from '@edmicro/olkit-icons';;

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
            <div class="font-bold text-heading truncate">Thầy Nguyễn Hoàng Long</div>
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
            <div class="font-bold text-heading truncate">Cô Trần Minh Anh</div>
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
            <div class="font-bold text-heading truncate">Thầy Lê Hải Triều</div>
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
import { OlAvatar } from '@edmicro/olkit/avatar'
import { OlButton } from '@edmicro/olkit/button'
import { OlListGroup, OlListGroupItem } from '@edmicro/olkit/list-group'
import { OlRating } from '@edmicro/olkit/rating';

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
              <div class="font-semibold text-heading">{{ activity.title }}</div>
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
import { OlListGroup, OlListGroupItem } from '@edmicro/olkit/list-group';
import { OlIcon } from '@edmicro/olkit-icons';;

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
          <span class="font-medium text-heading">Bài tập môn Toán chưa nộp</span>
        </div>
        <ol-badge color="red" size="xs" shape="pill">3 bài quá hạn</ol-badge>
      </div>
    </ol-list-group-item>

    <ol-list-group-item>
      <div class="flex items-center justify-between w-full">
        <div class="flex items-center gap-3">
          <ol-icon name="bell" size="sm" class="text-fg-warning"></ol-icon>
          <span class="font-medium text-heading">Thông báo từ phòng Đào tạo</span>
        </div>
        <ol-badge color="brand" size="xs" shape="pill">12 mới</ol-badge>
      </div>
    </ol-list-group-item>

    <ol-list-group-item>
      <div class="flex items-center justify-between w-full">
        <div class="flex items-center gap-3">
          <ol-icon name="chat" size="sm" class="text-fg-success"></ol-icon>
          <span class="font-medium text-heading">Tin nhắn từ giáo viên</span>
        </div>
        <ol-badge color="green" size="xs" shape="pill">5 tin nhắn</ol-badge>
      </div>
    </ol-list-group-item>

    <ol-list-group-item>
      <div class="flex items-center justify-between w-full">
        <div class="flex items-center gap-3">
          <ol-icon name="star" size="sm" class="text-fg-warning"></ol-icon>
          <span class="font-medium text-heading">Thành tích mới đạt được</span>
        </div>
        <ol-badge color="yellow" size="xs" shape="pill">2 huy hiệu</ol-badge>
      </div>
    </ol-list-group-item>
  </ol-list-group>
</div>`;

  readonly badgeCounterTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlBadge } from '@edmicro/olkit/badge'
import { OlListGroup, OlListGroupItem } from '@edmicro/olkit/list-group';
import { OlIcon } from '@edmicro/olkit-icons';;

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
            <div class="font-semibold text-heading">{{ setting.title }}</div>
            <div class="text-xs text-body-subtle">{{ setting.description }}</div>
          </div>
          @if (setting.enabled) {
            <ol-badge color="green" size="xs">Đang bật</ol-badge>
          }
        </div>
      </ol-list-group-item>
    }
  </ol-list-group>
</div>`;

  readonly checkboxListTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OlBadge } from '@edmicro/olkit/badge'
import { OlCheckbox } from '@edmicro/olkit/checkbox'
import { OlListGroup, OlListGroupItem } from '@edmicro/olkit/list-group';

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
            <span class="font-medium text-heading">{{ menu.label }}</span>
          </div>
          <ol-icon name="alt-arrow-right" size="xs" class="text-fg-disabled"></ol-icon>
        </div>
      </ol-list-group-item>
    }
  </ol-list-group>
</div>`;

  readonly navigationMenuTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlListGroup, OlListGroupItem } from '@edmicro/olkit/list-group';
import { OlIcon } from '@edmicro/olkit-icons';;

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
    <h3 class="text-base font-bold text-heading mb-1">Chưa có thông báo nào</h3>
    <p class="text-xs text-body-subtle">
      Thông báo mới sẽ xuất hiện ở đây khi có cập nhật từ hệ thống.
    </p>
  </div>
</div>`;

  readonly emptyStateTs = `import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlIcon } from '@edmicro/olkit-icons';;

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
  readonly itemApiProperties: DocApiProperty[] = [
    {
      name: 'title',
      type: 'input<string>',
      default: "''",
      description: 'Dòng chữ chính. Cắt bằng dấu ba chấm khi tràn.',
    },
    {
      name: 'description',
      type: 'input<string>',
      default: "''",
      description: 'Dòng phụ dưới tiêu đề, cỡ nhỏ hơn và màu nhạt hơn.',
    },
    {
      name: 'icon',
      type: 'input<string>',
      default: "''",
      description:
        'Lối tắt cho phần dẫn đầu dạng icon. Nằm trong cùng khe [lead]; truyền cả hai thì có hai phần dẫn đầu cạnh nhau.',
    },
    {
      name: 'size',
      type: "input<'sm' | 'base' | 'lg'>",
      default: "'base'",
      description: 'Đổi cả đệm, cỡ chữ lẫn cỡ icon lối tắt.',
    },
    {
      name: 'align',
      type: "input<'start' | 'center'>",
      default: "'center'",
      description:
        "Căn phần dẫn đầu và hành động theo chiều dọc. Dùng 'start' khi mô tả dài hai ba dòng — icon căn giữa một khối cao trông như trôi lơ lửng.",
    },
    {
      name: 'interactive',
      type: 'input<boolean>',
      default: 'false',
      description:
        'Thêm role="button", tabindex và phím Enter/Space. Không bật thì dòng chỉ là chữ, bấm không phát gì.',
    },
    {
      name: 'href',
      type: 'input<string | null>',
      default: 'null',
      description:
        'Biến cả dòng thành thẻ a. Bỏ qua khi disabled — để thẻ a cho dòng không dẫn đi đâu thì bàn phím vẫn Tab vào.',
    },
    {
      name: 'disabled',
      type: 'input<boolean>',
      default: 'false',
      description: 'Làm mờ, chặn sự kiện, và không dựng thẻ a dù có href.',
    },
    {
      name: 'itemClick',
      type: 'output<MouseEvent>',
      default: '—',
      description: 'Bắn khi bấm hoặc nhấn Enter/Space, chỉ với dòng interactive hoặc có href.',
    },
  ];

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
  readonly featuredCourses = [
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

  readonly pricingPlans = [
    { id: 1, name: 'Gói 1 tháng', description: 'Truy cập toàn bộ đề thi', price: '199.000đ' },
    {
      id: 2,
      name: 'Gói 6 tháng',
      description: 'Tiết kiệm 25% so với gói tháng',
      price: '899.000đ',
    },
    { id: 3, name: 'Gói 1 năm', description: 'Kèm 4 buổi tư vấn lộ trình', price: '1.590.000đ' },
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
import { OlListGroup, OlListGroupItem } from '@edmicro/olkit/list-group';
import { OlIcon, OlIconShape } from '@edmicro/olkit-icons';

@Component({
  standalone: true,
  imports: [OlListGroup, OlListGroupItem, OlIcon, OlIconShape],
  templateUrl: './demo.component.html',
})
export class DemoComponent {
  readonly featuredCourses = [
    { id: 1, icon: 'book', title: 'Toán 12 — Luyện đề THPT', description: '32 đề · cập nhật hàng tuần' },
  ];
}`;

  readonly priceListHtml = `<ol-list-group>
  @for (plan of pricingPlans; track plan.id) {
    <ol-list-group-item>
      <div class="flex w-full items-center justify-between gap-4">
        <div>
          <div class="font-medium text-heading">{{ plan.name }}</div>
          <div class="text-xs text-body-subtle">{{ plan.description }}</div>
        </div>
        <span class="shrink-0 font-semibold text-heading">{{ plan.price }}</span>
      </div>
    </ol-list-group-item>
  }
</ol-list-group>`;

  readonly priceListTs = `import { Component } from '@angular/core';
import { OlListGroup, OlListGroupItem } from '@edmicro/olkit/list-group';
import { lucide_file_text, lucide_info, lucide_message_circle, lucide_pen, lucide_play } from '@edmicro/olkit-icons/lucide';

@Component({
  standalone: true,
  imports: [OlListGroup, OlListGroupItem],
  templateUrl: './demo.component.html',
})
export class DemoComponent {
  readonly pricingPlans = [
    { id: 1, name: 'Gói 1 tháng', description: 'Truy cập toàn bộ đề thi', price: '199.000đ' },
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
