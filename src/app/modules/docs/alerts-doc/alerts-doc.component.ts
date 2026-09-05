import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AlertComponent, ButtonComponent } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import { DocApiProperty, DocApiEvent, DocApiMethod, DocApiTableComponent } from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-alerts-doc',
  standalone: true,
  imports: [CommonModule, AlertComponent, ButtonComponent, DocExampleComponent, DocApiTableComponent],
  templateUrl: './alerts-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AlertsDocComponent {
  readonly alert1Visible = signal<boolean>(true);
  readonly dismissLogs = signal<string[]>([]);

  readonly targetAlert = viewChild<AlertComponent>('targetAlert');

  onAlertDismissed(name: string): void {
    const time = new Date().toLocaleTimeString();
    this.dismissLogs.update((logs) => [`[${time}] Đã đóng thông báo: ${name}`, ...logs.slice(0, 4)]);
  }

  resetAlert(): void {
    this.alert1Visible.set(true);
  }

  readonly defaultAlertCode = `<ol-alert color="info" [dismissible]="true">
  <span class="font-bold">Info alert:</span> Great job! You've acknowledged this alert message.
</ol-alert>

<ol-alert color="danger" [dismissible]="true">
  <span class="font-bold">Danger alert:</span> Đã xảy ra lỗi trong quá trình xử lý.
</ol-alert>

<ol-alert color="success" [dismissible]="true">
  <span class="font-bold">Success alert:</span> Thao tác lưu dữ liệu thành công.
</ol-alert>

<ol-alert color="warning" [dismissible]="true">
  <span class="font-bold">Warning alert:</span> Vui lòng kiểm tra lại thông tin.
</ol-alert>

<ol-alert color="dark" [dismissible]="true">
  <span class="font-bold">Dark alert:</span> Thông báo chung của hệ thống.
</ol-alert>`;

  readonly defaultAlertTs = `import { Component } from '@angular/core';
import { AlertComponent } from '@onluyen/olkit/alert';

@Component({
  selector: 'app-my-feature',
  standalone: true,
  imports: [AlertComponent],
  templateUrl: './my-feature.html',
})
export class MyFeatureComponent {}`;

  readonly actionsCode = `<div class="flex flex-wrap items-center gap-2 mb-4">
  <ol-button size="sm" color="brand" (click)="myAlert.show()">Hiển thị lại (show)</ol-button>
  <ol-button size="sm" color="danger" (click)="myAlert.dismiss()">Ẩn đi (dismiss)</ol-button>
  <ol-button size="sm" color="secondary" (click)="myAlert.toggle()">Bật / Tắt (toggle)</ol-button>
</div>

<ol-alert #myAlert color="info" [dismissible]="true" (dismissed)="onAlertDismissed('Thông báo kiểm thử')">
  <span class="font-bold">Điều khiển qua Action:</span> Bấm các nút phía trên để kích hoạt method tương ứng.
</ol-alert>`;

  readonly actionsTs = `import { Component, signal, viewChild } from '@angular/core';
import { AlertComponent } from '@onluyen/olkit/alert';
import { ButtonComponent } from '@onluyen/olkit/button';

@Component({
  selector: 'app-alert-actions-demo',
  standalone: true,
  imports: [AlertComponent, ButtonComponent],
  templateUrl: './alert-actions-demo.html',
})
export class AlertActionsDemoComponent {
  readonly alertRef = viewChild<AlertComponent>('myAlert');

  hideAlert(): void {
    this.alertRef()?.dismiss();
  }

  showAlert(): void {
    this.alertRef()?.show();
  }
}`;

  readonly pillAlertCode = `<ol-alert variant="small" color="info" badge="New">
  Phiên bản mới của khoá học đã sẵn sàng.
</ol-alert>

<ol-alert variant="small" color="success" badge="Success">
  Đã nộp bài thi thành công.
</ol-alert>

<ol-alert variant="small" color="danger" badge="Urgent">
  Hạn nộp bài sắp kết thúc!
</ol-alert>

<ol-alert variant="small" color="warning" badge="Warning">
  Hãy cập nhật hồ sơ cá nhân.
</ol-alert>`;

  readonly borderTopAlertCode = `<ol-alert variant="border-top" color="info" [dismissible]="true">
  <span class="font-bold">Info note:</span> Toàn bộ token màu được đồng bộ từ Figma.
</ol-alert>

<ol-alert variant="border-top" color="success" [dismissible]="true">
  <span class="font-bold">Success note:</span> Kết quả ôn tập đã được lưu.
</ol-alert>

<ol-alert variant="border-top" color="danger" [dismissible]="true">
  <span class="font-bold">Danger note:</span> Mất kết nối tới máy chủ.
</ol-alert>`;

  readonly complexAlertCode = `<ol-alert variant="complex" color="info" title="Thông tin cập nhật" [dismissible]="true">
  Phiên bản OlKit Angular 22 đã hoàn tất việc đồng bộ 100% token màu trực tiếp từ Figma Ôn Luyện Design System.
  <div actions class="flex items-center gap-2 mt-2">
    <ol-button color="brand" size="xs">Xem tài liệu</ol-button>
    <ol-button color="secondary" size="xs">Bỏ qua</ol-button>
  </div>
</ol-alert>

<ol-alert variant="complex" color="danger" title="Cảnh báo bảo mật" [dismissible]="true">
  Phát hiện phiên đăng nhập từ thiết bị lạ. Vui lòng kiểm tra lại lịch sử đăng nhập hoặc đổi mật khẩu tài khoản.
  <div actions class="flex items-center gap-2 mt-2">
    <ol-button color="danger" size="xs">Đổi mật khẩu</ol-button>
  </div>
</ol-alert>`;

  // API Reference Metadata
  readonly alertProperties: DocApiProperty[] = [
    { name: 'color', type: "'info' | 'danger' | 'success' | 'warning' | 'dark'", default: "'info'", description: 'Bảng màu trạng thái của thông báo.' },
    { name: 'variant', type: "'default' | 'border-top' | 'small' | 'complex'", default: "'default'", description: 'Kiểu biến thể hiển thị (tiêu chuẩn, viền trên, pill thu nhỏ hoặc chi tiết).' },
    { name: 'title', type: 'string', default: 'undefined', description: 'Tiêu đề in đậm của thông báo.' },
    { name: 'badge', type: 'string', default: 'undefined', description: 'Nội dung badge đính kèm ở biến thể small/pill.' },
    { name: 'icon', type: 'boolean', default: 'true', description: 'Hiển thị icon trạng thái tương ứng với mã màu.' },
    { name: 'dismissible', type: 'boolean', default: 'false', description: 'Hiển thị nút đóng (X) ở góc phải để người dùng tắt thông báo.' },
    { name: 'border', type: 'boolean', default: 'true', description: 'Hiển thị viền bao quanh alert.' },
    { name: 'rounded', type: 'boolean', default: 'true', description: 'Áp dụng bo góc chuẩn design system (rounded-xl).' },
    { name: '[(isVisible)]', type: 'boolean (model signal)', default: 'true', description: 'Trạng thái hiển thị của thông báo (hỗ trợ two-way binding).' },
  ];

  readonly alertEvents: DocApiEvent[] = [
    { name: 'dismissed', type: 'void', description: 'Sự kiện kích hoạt khi người dùng nhấn nút đóng hoặc gọi hàm dismiss().' },
  ];

  readonly alertMethods: DocApiMethod[] = [
    { name: 'dismiss()', parameters: '()', returnType: 'void', description: 'Ẩn thông báo và phát ra sự kiện (dismissed).' },
    { name: 'show()', parameters: '()', returnType: 'void', description: 'Hiển thị lại thông báo (đặt isVisible = true).' },
    { name: 'toggle()', parameters: '()', returnType: 'void', description: 'Đảo ngược trạng thái ẩn/hiện của thông báo.' },
  ];
}
