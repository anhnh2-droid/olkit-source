import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TabsComponent, TabItemComponent, ButtonComponent } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import { DocApiProperty, DocApiEvent, DocApiMethod, DocApiTableComponent } from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-tabs-doc',
  standalone: true,
  imports: [CommonModule, TabsComponent, TabItemComponent, ButtonComponent, DocExampleComponent, DocApiTableComponent],
  templateUrl: './tabs-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TabsDocComponent {
  readonly activeTab1 = signal<number>(0);
  readonly activeTabPills = signal<number>(1);
  readonly tabLogs = signal<string[]>([]);

  onTabChanged(event: { index: number; id?: string; title: string }): void {
    const time = new Date().toLocaleTimeString();
    this.tabLogs.update((logs) => [`[${time}] Đã chuyển sang tab #${event.index}: "${event.title}"`, ...logs.slice(0, 4)]);
  }

  readonly defaultTabsCode = `<ol-tabs [(activeTab)]="currentTab" (tabChange)="onTabChanged($event)">
  <ol-tab-item title="Hồ sơ học viên" badge="Mới">
    <p class="text-body leading-relaxed">
      Thông tin tài khoản, điểm số tích lũy và tiến độ hoàn thành các khóa học luyện thi THPT Quốc Gia.
    </p>
  </ol-tab-item>

  <ol-tab-item title="Lịch sử thi thử">
    <p class="text-body leading-relaxed">
      Danh sách các bài thi thử Đánh giá Năng lực ĐHQG và kết quả phân tích phổ điểm chi tiết.
    </p>
  </ol-tab-item>

  <ol-tab-item title="Cài đặt thông báo">
    <p class="text-body leading-relaxed">
      Tùy chỉnh nhắc nhở giờ học hàng ngày qua Email hoặc Ứng dụng di động.
    </p>
  </ol-tab-item>

  <ol-tab-item title="Khóa học VIP" [disabled]="true" badge="Pro">
    <p class="text-body">Nội dung dành riêng cho tài khoản Premium.</p>
  </ol-tab-item>
</ol-tabs>`;

  readonly defaultTabsTs = `import { Component, signal } from '@angular/core';
import { TabsComponent, TabItemComponent } from '@onluyen/olkit/tabs';

@Component({
  selector: 'app-student-profile',
  standalone: true,
  imports: [TabsComponent, TabItemComponent],
  templateUrl: './student-profile.html',
})
export class StudentProfileComponent {
  readonly currentTab = signal<number>(0);

  onTabChanged(event: { index: number; title: string }): void {
    console.log('Active tab index:', event.index);
  }
}`;

  readonly pillsTabsCode = `<ol-tabs variant="pills" [(activeTab)]="pillsTab">
  <ol-tab-item title="Tổng quan">
    <p class="text-body">Thống kê nhanh số lượng câu hỏi đã giải quyết trong tuần qua.</p>
  </ol-tab-item>
  <ol-tab-item title="Phân tích điểm mạnh">
    <p class="text-body">Biểu đồ đánh giá kỹ năng Toán học và Đọc hiểu Logic.</p>
  </ol-tab-item>
  <ol-tab-item title="Gợi ý ôn tập">
    <p class="text-body">Danh sách đề thi được AI đề xuất riêng cho bạn.</p>
  </ol-tab-item>
</ol-tabs>`;

  readonly actionsCode = `<!-- Điều khiển bằng Methods: show(index), nextTab(), prevTab() -->
<div class="flex flex-wrap gap-2 mb-4">
  <ol-button size="sm" color="brand" (click)="myTabs.show(0)">Tab 1 (Hồ sơ)</ol-button>
  <ol-button size="sm" color="brand" (click)="myTabs.show(1)">Tab 2 (Lịch sử)</ol-button>
  <ol-button size="sm" color="brand" (click)="myTabs.show(2)">Tab 3 (Cài đặt)</ol-button>
  <ol-button size="sm" color="secondary" (click)="myTabs.prevTab()">Tab trước (prev)</ol-button>
  <ol-button size="sm" color="secondary" (click)="myTabs.nextTab()">Tab kế tiếp (next)</ol-button>
</div>

<ol-tabs #myTabs>
  <ol-tab-item title="Tab 1: Hồ sơ">
    <p class="text-body">Dữ liệu hồ sơ học sinh.</p>
  </ol-tab-item>
  <ol-tab-item title="Tab 2: Lịch sử">
    <p class="text-body">Lịch sử làm bài thi thử.</p>
  </ol-tab-item>
  <ol-tab-item title="Tab 3: Cài đặt">
    <p class="text-body">Cấu hình cá nhân.</p>
  </ol-tab-item>
</ol-tabs>`;

  // API Reference Metadata
  readonly tabsProperties: DocApiProperty[] = [
    { name: '[(activeTab)]', type: 'number | string (model signal)', default: '0', description: 'Chỉ mục (index) hoặc ID của tab đang được chọn.' },
    { name: 'variant', type: "'underline' | 'pills' | 'card'", default: "'underline'", description: 'Kiểu giao diện thanh tab navigation (gạch chân hoặc dạng viên thuốc pills).' },
  ];

  readonly tabsEvents: DocApiEvent[] = [
    { name: 'tabChange', type: '{ index: number; id?: string; title: string }', description: 'Sự kiện kích hoạt khi tab đang chọn thay đổi.' },
  ];

  readonly tabsMethods: DocApiMethod[] = [
    { name: 'selectTab(indexOrId)', parameters: 'indexOrId: number | string', returnType: 'void', description: 'Chuyển đổi đến tab chỉ định theo index hoặc tabId.' },
    { name: 'show(indexOrId)', parameters: 'indexOrId: number | string', returnType: 'void', description: 'Alias cho selectTab.' },
    { name: 'nextTab()', parameters: '()', returnType: 'void', description: 'Chuyển sang tab tiếp theo trong danh sách (tự động vòng lại).' },
    { name: 'prevTab()', parameters: '()', returnType: 'void', description: 'Chuyển lùi về tab phía trước (tự động vòng lại).' },
    { name: 'getActiveTab()', parameters: '()', returnType: 'TabItemComponent | undefined', description: 'Lấy instance component của tab đang được hiển thị.' },
  ];

  readonly itemProperties: DocApiProperty[] = [
    { name: 'tabId', type: 'string', default: 'auto-generated', description: 'Mã định danh duy nhất cho tab item.' },
    { name: 'title', type: 'string', default: "''", description: 'Tiêu đề hiển thị trên nút tab header.' },
    { name: 'badge', type: 'string', default: 'undefined', description: 'Chuỗi badge đính kèm bên cạnh tiêu đề tab.' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Vô hiệu hoá thao tác click chọn tab này.' },
  ];
}
