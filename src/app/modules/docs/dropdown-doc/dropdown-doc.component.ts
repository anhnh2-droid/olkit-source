import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DropdownComponent, DropdownPlacement, DropdownItemComponent, ButtonComponent } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import { DocApiProperty, DocApiEvent, DocApiMethod, DocApiTableComponent } from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-dropdown-doc',
  standalone: true,
  imports: [CommonModule, DropdownComponent, DropdownItemComponent, ButtonComponent, DocExampleComponent, DocApiTableComponent],
  templateUrl: './dropdown-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DropdownDocComponent {
  readonly actionDropdown = viewChild<DropdownComponent>('actionDrop');
  readonly currentPlacement = signal<DropdownPlacement>('bottom-start');
  readonly dropdownLog = signal<string[]>([]);

  logAction(msg: string): void {
    const time = new Date().toLocaleTimeString();
    this.dropdownLog.update((logs) => [`[${time}] ${msg}`, ...logs.slice(0, 4)]);
  }

  readonly defaultDropdownCode = `<ol-dropdown label="Menu người dùng">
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
<ol-dropdown label="Rê chuột để mở (Hover)" trigger="hover">
  <ol-dropdown-item href="#thpt">Luyện thi THPT Quốc Gia</ol-dropdown-item>
  <ol-dropdown-item href="#dgnl">Đánh giá Năng lực (ĐHQG)</ol-dropdown-item>
  <ol-dropdown-item href="#ielts">Luyện thi IELTS & TOEIC</ol-dropdown-item>
</ol-dropdown>`;

  readonly placementDropdownCode = `<div class="flex flex-wrap items-center gap-4">
  <ol-dropdown label="Top Start" placement="top-start">
    <ol-dropdown-item href="#1">Mục A</ol-dropdown-item>
    <ol-dropdown-item href="#2">Mục B</ol-dropdown-item>
  </ol-dropdown>

  <ol-dropdown label="Right" placement="right">
    <ol-dropdown-item href="#1">Mục A</ol-dropdown-item>
    <ol-dropdown-item href="#2">Mục B</ol-dropdown-item>
  </ol-dropdown>

  <ol-dropdown label="Bottom End" placement="bottom-end">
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

<ol-dropdown #dropRef label="Dropdown điều khiển từ xa">
  <ol-dropdown-item (itemClick)="logAction('Nhấp Tuỳ chọn 1')">Tuỳ chọn 1</ol-dropdown-item>
  <ol-dropdown-item (itemClick)="logAction('Nhấp Tuỳ chọn 2')">Tuỳ chọn 2</ol-dropdown-item>
</ol-dropdown>`;

  // API Reference Metadata
  readonly dropdownProperties: DocApiProperty[] = [
    { name: 'label', type: 'string', default: "'Dropdown button'", description: 'Tiêu đề hiển thị trên nút mở dropdown.' },
    { name: '[(isOpen)]', type: 'boolean (model signal)', default: 'false', description: 'Trạng thái mở/đóng của dropdown (hỗ trợ two-way binding).' },
    { name: 'trigger', type: "'click' | 'hover'", default: "'click'", description: 'Kiểu tương tác để kích hoạt mở dropdown menu.' },
    { name: 'placement', type: "'bottom-start' | 'bottom-end' | 'top-start' | 'top-end' | 'left' | 'right'", default: "'bottom-start'", description: 'Vị trí neo xuất hiện của menu popup.' },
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
