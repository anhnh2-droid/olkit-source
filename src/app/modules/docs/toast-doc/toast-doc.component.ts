import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastComponent, ToastType, ButtonComponent } from '@edmicro/olkit';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import { DocApiProperty, DocApiEvent, DocApiMethod, DocApiTableComponent } from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-toast-doc',
  standalone: true,
  imports: [CommonModule, ToastComponent, ButtonComponent, DocExampleComponent, DocApiTableComponent],
  templateUrl: './toast-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastDocComponent {
  readonly successToast = signal<boolean>(true);
  readonly dangerToast = signal<boolean>(true);
  readonly warningToast = signal<boolean>(true);
  readonly autoToast = signal<boolean>(false);

  triggerAutoToast(): void {
    this.autoToast.set(true);
  }

  readonly typesToastCode = `<div class="space-y-3">
  <ol-toast type="success" [dismissible]="true">
    Lưu kết quả ôn thi thành công.
  </ol-toast>

  <ol-toast type="danger" [dismissible]="true">
    Mất kết nối tới hệ thống thi trực tuyến.
  </ol-toast>

  <ol-toast type="warning" [dismissible]="true">
    Thời gian làm bài còn lại dưới 5 phút!
  </ol-toast>

  <ol-toast type="info" [dismissible]="true">
    Bạn có 1 bài tập mới từ giáo viên.
  </ol-toast>
</div>`;

  readonly autoDismissCode = `<!-- Toast tự động ẩn sau 3000ms (duration=3000) -->
<ol-button color="brand" (click)="triggerAutoToast()">Kích hoạt Toast tự tắt (3s)</ol-button>

@if (autoToast()) {
  <ol-toast
    type="success"
    [duration]="3000"
    (closed)="autoToast.set(false)"
  >
    Toast này sẽ tự động đóng sau 3 giây!
  </ol-toast>
}`;

  readonly actionsCode = `<!-- Điều khiển bằng Methods: show(), dismiss(), toggle() -->
<div class="flex items-center gap-2 mb-4">
  <ol-button size="xs" color="brand" (click)="actionToast.show()">Show</ol-button>
  <ol-button size="xs" color="danger" (click)="actionToast.dismiss()">Dismiss</ol-button>
  <ol-button size="xs" color="secondary" (click)="actionToast.toggle()">Toggle</ol-button>
</div>

<ol-toast #actionToast type="info">
  Thông báo Toast được quản lý bằng method.
</ol-toast>`;

  // API Reference Metadata
  readonly toastProperties: DocApiProperty[] = [
    { name: 'type', type: "'success' | 'danger' | 'warning' | 'info' | 'default'", default: "'default'", description: 'Loại thông báo và icon trạng thái hiển thị.' },
    { name: 'duration', type: 'number', default: '0', description: 'Thời gian tự động ẩn tính theo mili-giây (0 = không tự động tắt).' },
    { name: 'dismissible', type: 'boolean', default: 'true', description: 'Hiển thị nút đóng (X) bên phải toast.' },
    { name: '[(isVisible)]', type: 'boolean (model signal)', default: 'true', description: 'Trạng thái hiển thị của toast (hỗ trợ two-way binding).' },
  ];

  readonly toastEvents: DocApiEvent[] = [
    { name: 'closed', type: 'void', description: 'Sự kiện kích hoạt khi toast bị đóng hoặc hết hạn duration.' },
  ];

  readonly toastMethods: DocApiMethod[] = [
    { name: 'dismiss()', parameters: '()', returnType: 'void', description: 'Đóng toast và phát ra sự kiện closed.' },
    { name: 'show()', parameters: '()', returnType: 'void', description: 'Hiển thị lại toast (đặt isVisible = true).' },
    { name: 'toggle()', parameters: '()', returnType: 'void', description: 'Đảo ngược trạng thái ẩn/hiện của toast.' },
  ];
}
