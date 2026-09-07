import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DropdownComponent, DropdownItemComponent, ButtonComponent, SelectComponent, SelectOption, ToggleComponent } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import { DocApiProperty, DocApiEvent, DocApiMethod, DocApiTableComponent } from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-dropdown-doc',
  standalone: true,
  imports: [
    CommonModule,
    DropdownComponent,
    DropdownItemComponent,
    ButtonComponent,
    SelectComponent,
    ToggleComponent,
    DocExampleComponent,
    DocApiTableComponent,
  ],
  templateUrl: './dropdown-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DropdownDocComponent {
  readonly dropdownLog = signal<string[]>([]);

  logAction(msg: string): void {
    const time = new Date().toLocaleTimeString();
    this.dropdownLog.update((logs) => [`[${time}] ${msg}`, ...logs.slice(0, 4)]);
  }

  readonly categoryOptions: SelectOption[] = [
    { label: 'Tất cả danh mục', value: 'all' },
    { label: 'Toán học', value: 'math' },
    { label: 'Ngữ văn', value: 'literature' },
    { label: 'Tiếng Anh', value: 'english' },
  ];

  readonly filterCategory = signal<string>('all');
  readonly filterActiveOnly = signal<boolean>(false);
  readonly filterLog = signal<string[]>([]);

  applyFilters(): void {
    const category = this.categoryOptions.find((o) => o.value === this.filterCategory())?.label ?? this.filterCategory();
    const activeOnly = this.filterActiveOnly() ? 'Chỉ đang hoạt động' : 'Tất cả trạng thái';
    this.logFilter(`Áp dụng: ${category}, ${activeOnly}`);
  }

  resetFilters(): void {
    this.filterCategory.set('all');
    this.filterActiveOnly.set(false);
    this.logFilter('Đã đặt lại bộ lọc');
  }

  private logFilter(msg: string): void {
    const time = new Date().toLocaleTimeString();
    this.filterLog.update((logs) => [`[${time}] ${msg}`, ...logs.slice(0, 4)]);
  }

  readonly defaultDropdownCode = `<ol-dropdown label="Menu người dùng" triggerClass="rounded-xl bg-brand-600 text-white hover:bg-brand-700 focus:outline-hidden focus:ring-4 focus:ring-brand-300 font-semibold text-sm shadow-xs transition-colors">
  <ol-dropdown-item href="#profile">Hồ sơ cá nhân</ol-dropdown-item>
  <ol-dropdown-item href="#courses">Khóa học đã lưu</ol-dropdown-item>
  <ol-dropdown-item href="#settings">Cài đặt tài khoản</ol-dropdown-item>
  <ol-dropdown-item (itemClick)="onSignOut()">Đăng xuất</ol-dropdown-item>
</ol-dropdown>`;

  readonly defaultDropdownTs = `import { Component } from '@angular/core';
import { DropdownComponent, DropdownItemComponent } from '@onluyen/olkit/dropdown';

@Component({
  selector: 'app-user-menu',
  standalone: true,
  imports: [DropdownComponent, DropdownItemComponent],
  templateUrl: './user-menu.html',
})
export class UserMenuComponent {
  onSignOut(): void {
    console.log('Đã đăng xuất');
  }
}`;

  readonly hoverDropdownCode = `<!-- Kích hoạt mở menu khi rê chuột (trigger="hover") -->
<ol-dropdown label="Rê chuột để mở (Hover)" trigger="hover" triggerClass="rounded-xl bg-brand-600 text-white hover:bg-brand-700 focus:outline-hidden focus:ring-4 focus:ring-brand-300 font-semibold text-sm shadow-xs transition-colors">
  <ol-dropdown-item href="#thpt">Luyện thi THPT Quốc Gia</ol-dropdown-item>
  <ol-dropdown-item href="#dgnl">Đánh giá Năng lực (ĐHQG)</ol-dropdown-item>
  <ol-dropdown-item href="#ielts">Luyện thi IELTS & TOEIC</ol-dropdown-item>
</ol-dropdown>`;

  readonly iconTriggerCode = `<!-- Chiếu icon vào nút bấm qua thuộc tính triggerIcon -->
<ol-dropdown label="Thông báo" triggerClass="rounded-xl bg-brand-600 text-white hover:bg-brand-700 focus:outline-hidden focus:ring-4 focus:ring-brand-300 font-semibold text-sm shadow-xs transition-colors">
  <svg triggerIcon class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
  </svg>
  <ol-dropdown-item href="#all">Tất cả thông báo</ol-dropdown-item>
  <ol-dropdown-item href="#unread">Chưa đọc</ol-dropdown-item>
</ol-dropdown>

<!-- Không truyền label => nút tự chuyển sang chế độ chỉ icon (icon-only) -->
<ol-dropdown triggerClass="rounded-full bg-brand-600 text-white hover:bg-brand-700 focus:outline-hidden focus:ring-4 focus:ring-brand-300 shadow-xs transition-colors">
  <svg triggerIcon class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
    <circle cx="12" cy="5" r="2"/>
    <circle cx="12" cy="12" r="2"/>
    <circle cx="12" cy="19" r="2"/>
  </svg>
  <ol-dropdown-item (itemClick)="onEdit()">Sửa</ol-dropdown-item>
  <ol-dropdown-item (itemClick)="onDelete()">Xoá</ol-dropdown-item>
</ol-dropdown>`;

  readonly placementDropdownCode = `<div class="flex flex-wrap items-center gap-4">
  <ol-dropdown label="Top Start" placement="top-start" triggerClass="rounded-xl bg-brand-600 text-white hover:bg-brand-700 focus:outline-hidden focus:ring-4 focus:ring-brand-300 font-semibold text-sm shadow-xs transition-colors">
    <ol-dropdown-item href="#1">Mục A</ol-dropdown-item>
    <ol-dropdown-item href="#2">Mục B</ol-dropdown-item>
  </ol-dropdown>

  <ol-dropdown label="Right" placement="right" triggerClass="rounded-xl bg-brand-600 text-white hover:bg-brand-700 focus:outline-hidden focus:ring-4 focus:ring-brand-300 font-semibold text-sm shadow-xs transition-colors">
    <ol-dropdown-item href="#1">Mục A</ol-dropdown-item>
    <ol-dropdown-item href="#2">Mục B</ol-dropdown-item>
  </ol-dropdown>

  <ol-dropdown label="Bottom End" placement="bottom-end" triggerClass="rounded-xl bg-brand-600 text-white hover:bg-brand-700 focus:outline-hidden focus:ring-4 focus:ring-brand-300 font-semibold text-sm shadow-xs transition-colors">
    <ol-dropdown-item href="#1">Mục A</ol-dropdown-item>
    <ol-dropdown-item href="#2">Mục B</ol-dropdown-item>
  </ol-dropdown>
</div>`;

  readonly actionsCode = `<!-- Điều khiển bằng Methods: show(), hide(), toggle() -->
<div class="flex flex-wrap items-center gap-2 mb-4">
  <ol-button size="sm" color="brand" (click)="dropRef.show()">Mở Menu (show)</ol-button>
  <ol-button size="sm" color="danger" (click)="dropRef.hide()">Đóng Menu (hide)</ol-button>
  <ol-button size="sm" color="secondary" (click)="dropRef.toggle()">Bật / Tắt (toggle)</ol-button>
</div>

<ol-dropdown #dropRef label="Dropdown điều khiển từ xa" triggerClass="rounded-xl bg-brand-600 text-white hover:bg-brand-700 focus:outline-hidden focus:ring-4 focus:ring-brand-300 font-semibold text-sm shadow-xs transition-colors">
  <ol-dropdown-item (itemClick)="logAction('Đã nhấn Tuỳ chọn 1')">Tuỳ chọn 1</ol-dropdown-item>
  <ol-dropdown-item (itemClick)="logAction('Đã nhấn Tuỳ chọn 2')">Tuỳ chọn 2</ol-dropdown-item>
</ol-dropdown>`;

  readonly filterPanelCode = `<!-- Chiếu nội dung tuỳ ý (không phải ol-dropdown-item) vào menu -->
<!-- Bọc trong <li role="none"> để hợp lệ trong <ul> và không bị coi là menuitem -->
<ol-dropdown #filterDropdown label="Bộ lọc" triggerClass="rounded-xl bg-brand-600 text-white hover:bg-brand-700 focus:outline-hidden focus:ring-4 focus:ring-brand-300 font-semibold text-sm shadow-xs transition-colors">
  <svg triggerIcon class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V19l-4 2v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"/>
  </svg>
  <li role="none">
    <div class="w-72 p-4 space-y-4">
      <ol-select label="Danh mục" [options]="categoryOptions" [(value)]="filterCategory" />
      <ol-toggle label="Chỉ hiển thị mục đang hoạt động" [(checked)]="filterActiveOnly" />

      <div class="flex items-center justify-end gap-2 pt-2 border-t">
        <ol-button size="sm" color="secondary" (click)="resetFilters(); filterDropdown.hide()">Đặt lại</ol-button>
        <ol-button size="sm" color="brand" (click)="applyFilters(); filterDropdown.hide()">Áp dụng</ol-button>
      </div>
    </div>
  </li>
</ol-dropdown>`;

  // API Reference Metadata
  readonly dropdownProperties: DocApiProperty[] = [
    { name: 'label', type: 'string | null', default: 'null', description: 'Tiêu đề hiển thị trên nút mở dropdown. Bỏ trống (kết hợp với icon chiếu qua triggerIcon) để chuyển nút sang chế độ chỉ icon (icon-only).' },
    { name: '[(isOpen)]', type: 'boolean (model signal)', default: 'false', description: 'Trạng thái mở/đóng của dropdown (hỗ trợ two-way binding).' },
    { name: 'trigger', type: "'click' | 'hover'", default: "'click'", description: 'Kiểu tương tác để kích hoạt mở dropdown menu.' },
    { name: 'placement', type: "'bottom' | 'top' | 'left' | 'right' | 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end'", default: "'bottom-start'", description: 'Vị trí neo xuất hiện của menu popup.' },
    { name: 'triggerClass', type: 'string', default: "''", description: 'Class Tailwind tuỳ chỉnh thêm vào nút mở dropdown. Nút mặc định chỉ có style bố cục tối giản (flex, khoảng cách, bo góc) — màu sắc, viền, shadow, v.v. cần truyền qua input này.' },
  ];

  readonly dropdownEvents: DocApiEvent[] = [
    { name: 'opened', type: 'void', description: 'Sự kiện kích hoạt khi dropdown được mở ra.' },
    { name: 'closed', type: 'void', description: 'Sự kiện kích hoạt khi dropdown bị đóng lại.' },
  ];

  readonly dropdownMethods: DocApiMethod[] = [
    { name: 'show()', parameters: '()', returnType: 'void', description: 'Mở hiển thị menu dropdown.' },
    { name: 'hide()', parameters: '()', returnType: 'void', description: 'Đóng menu dropdown.' },
    { name: 'toggle()', parameters: '()', returnType: 'void', description: 'Đảo ngược trạng thái mở/đóng.' },
    { name: 'isVisible()', parameters: '()', returnType: 'boolean', description: 'Kiểm tra xem menu dropdown có đang mở hay không.' },
  ];

  readonly itemProperties: DocApiProperty[] = [
    { name: 'href', type: 'string | null', default: 'null', description: 'Đường dẫn liên kết thẻ <a> (nếu có).' },
  ];

  readonly itemEvents: DocApiEvent[] = [
    { name: 'itemClick', type: 'MouseEvent', description: 'Sự kiện kích hoạt khi người dùng nhấn vào mục dropdown.' },
  ];
}
