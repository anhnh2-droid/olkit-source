import { Component, signal, inject, ChangeDetectionStrategy } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OlButton } from '@edmicro/olkit/button';
import { OlToastService } from '@edmicro/olkit/toast';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_info } from '@edmicro/olkit-icons/lucide';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiEvent,
  DocApiMethod,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-toast-doc',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    OlButton,
    OlIcon,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocWhenToUseComponent,
  ],
  templateUrl: './toast-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_info })],
})
export class ToastDocComponent {
  private readonly toastService = inject(OlToastService);

  // Playground signals
  readonly toastType = signal<'success' | 'danger' | 'warning' | 'info' | 'neutral'>('success');
  readonly toastPosition = signal<
    'top-right' | 'top-left' | 'top-center' | 'bottom-right' | 'bottom-left' | 'bottom-center'
  >('top-right');
  readonly toastTitle = signal<string>('Thành công');
  readonly toastMessage = signal<string>('Đã lưu bài tập vào hệ thống!');
  readonly toastDuration = signal<number>(5000);
  readonly showProgress = signal<boolean>(true);
  readonly showAction = signal<boolean>(false);

  showPlaygroundToast(): void {
    this.toastService.show({
      type: this.toastType(),
      title: this.toastTitle() || undefined,
      message: this.toastMessage(),
      position: this.toastPosition(),
      duration: this.toastDuration(),
      showProgress: this.showProgress(),
      actionLabel: this.showAction() ? 'Hoàn tác' : undefined,
      onAction: this.showAction()
        ? () => {
            this.toastService.info('Đã hoàn tác thao tác vừa thực hiện!', {
              title: 'Hoàn tác thành công',
              duration: 3000,
            });
          }
        : undefined,
    });
  }

  // Demo actions
  showSuccess(): void {
    this.toastService.success('Đã lưu bài làm vào hệ thống thành công!', {
      title: 'Nộp bài thi',
      duration: 3500,
      showProgress: true,
    });
  }

  showError(): void {
    this.toastService.error('Mất kết nối mạng. Vui lòng kiểm tra lại đường truyền!', {
      title: 'Lỗi nộp bài',
      duration: 0,
    });
  }

  showWarning(): void {
    this.toastService.warning('Gói luyện thi VIP sẽ hết hạn sau 2 ngày nữa.', {
      title: 'Cảnh báo gia hạn',
      duration: 5000,
      showProgress: true,
    });
  }

  showActionToast(): void {
    this.toastService.warning('Đã xóa câu hỏi khỏi danh sách đề ôn.', {
      title: 'Đã xóa câu hỏi',
      duration: 6000,
      showProgress: true,
      actionLabel: 'Hoàn tác',
      onAction: () => {
        this.toastService.success('Đã khôi phục câu hỏi thành công!', {
          title: 'Khôi phục',
          duration: 3000,
        });
      },
    });
  }

  showInfo(): void {
    this.toastService.info('Bạn có 5 câu hỏi chưa hoàn thành trong đề thi thử.', {
      title: 'Thông báo',
      position: 'bottom-right',
    });
  }

  showWithAvatar(): void {
    this.toastService.show({
      type: 'info',
      title: 'Thầy Nguyễn Văn A',
      message: 'Đã nhận xét và chấm điểm bài tập Toán hình của bạn: 9.5/10',
      avatar: 'https://i.pravatar.cc/150?img=11',
      position: 'top-right',
      actionLabel: 'Xem bài',
      onAction: () => this.toastService.info('Đang mở trang nhận xét…'),
    });
  }

  showMultiplePositions(): void {
    const positions: Array<'top-right' | 'top-left' | 'bottom-right' | 'bottom-left'> = [
      'top-right',
      'top-left',
      'bottom-right',
      'bottom-left',
    ];
    positions.forEach((pos, i) => {
      setTimeout(() => {
        this.toastService.info(`Thông báo nổi tại vị trí ${pos}`, {
          position: pos,
          duration: 3000,
        });
      }, i * 200);
    });
  }

  showCenterPositions(): void {
    this.toastService.info('Toast hiển thị ở giữa phía trên', {
      position: 'top-center',
      duration: 3000,
    });
    setTimeout(() => {
      this.toastService.info('Toast hiển thị ở giữa phía dưới', {
        position: 'bottom-center',
        duration: 3000,
      });
    }, 300);
  }

  clearAll(): void {
    this.toastService.clear();
  }

  // 1. Setup
  readonly setupHtml = `<!-- app.html -->
<router-outlet />
<!-- Container quản lý và hiển thị toàn bộ toasts trên toàn ứng dụng -->
<ol-toast-container />`;

  readonly setupTs = `// app.ts
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { OlToastContainer } from '@edmicro/olkit';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, OlToastContainer],
  templateUrl: './app.html',
})
export class App {}`;

  // 2. Service Injection & Types
  readonly typesHtml = `<div class="flex flex-wrap gap-2">
  <ol-button color="success" (btnClick)="showSuccess()">Toast Thành công</ol-button>
  <ol-button color="danger" (btnClick)="showError()">Toast Báo lỗi</ol-button>
  <ol-button color="warning" (btnClick)="showWarning()">Toast Cảnh báo</ol-button>
  <ol-button color="brand" (btnClick)="showInfo()">Toast Thông tin</ol-button>
</div>`;

  readonly typesTs = `import { Component, inject } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlToastService } from '@edmicro/olkit/toast';

@Component({
  selector: 'app-toast-types-demo',
  standalone: true,
  imports: [OlButton],
  templateUrl: './toast-types-demo.html',
})
export class ToastTypesDemoComponent {
  private readonly toast = inject(OlToastService);

  showSuccess(): void {
    this.toast.success('Đã lưu bài làm vào hệ thống!');
  }

  showError(): void {
    this.toast.error('Mất kết nối mạng. Vui lòng thử lại!');
  }

  showWarning(): void {
    this.toast.warning('Tài khoản sắp hết hạn gói VIP.');
  }

  showInfo(): void {
    this.toast.info('Bạn có bài kiểm tra mới được giao.');
  }
}`;

  // 3. Custom Config & Actions
  readonly actionToastHtml = `<ol-button color="warning" (btnClick)="showActionToast()">
  <ol-icon name="danger-triangle" size="sm"></ol-icon>
  <span class="ms-1">Toast Có nút Hoàn tác</span>
</ol-button>`;

  readonly actionToastTs = `import { Component, inject } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlToastService } from '@edmicro/olkit/toast';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;

@Component({
  selector: 'app-action-toast-demo',
  standalone: true,
  imports: [OlButton, OlIcon],
  templateUrl: './action-toast-demo.html',
})
export class ActionToastDemoComponent {
  private readonly toast = inject(OlToastService);

  showActionToast(): void {
    this.toast.warning('Đã xóa câu hỏi khỏi danh sách đề ôn.', {
      title: 'Đã xóa câu hỏi',
      duration: 6000,
      showProgress: true,
      actionLabel: 'Hoàn tác',
      onAction: () => console.log('Đã khôi phục câu hỏi vừa xóa!'),
    });
  }
}`;

  // 4. Social Notification (Avatar)
  readonly avatarToastHtml = `<ol-button color="brand" (btnClick)="showAvatarToast()">
  <ol-icon name="user" size="sm"></ol-icon>
  <span class="ms-1">Toast Tin nhắn Giáo viên</span>
</ol-button>`;

  readonly avatarToastTs = `import { Component, inject } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlToastService } from '@edmicro/olkit/toast';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';;

@Component({
  selector: 'app-avatar-toast-demo',
  standalone: true,
  imports: [OlButton, OlIcon],
  templateUrl: './avatar-toast-demo.html',
})
export class AvatarToastDemoComponent {
  private readonly toast = inject(OlToastService);

  showAvatarToast(): void {
    this.toast.show({
      type: 'info',
      title: 'Thầy Nguyễn Văn A',
      message: 'Đã nhận xét bài kiểm tra của bạn: Đạt 9.5/10 điểm',
      avatar: 'https://i.pravatar.cc/150?img=11',
      position: 'top-right',
      duration: 5000,
      actionLabel: 'Xem ngay',
      onAction: () => console.log('Mở chi tiết bài chấm'),
    });
  }
}`;

  // 5. Positions
  readonly positionsHtml = `<div class="flex flex-wrap gap-2">
  <ol-button [outline]="true" size="sm" (btnClick)="showMultiplePositions()">
    Hiển thị 4 góc màn hình
  </ol-button>
  <ol-button [outline]="true" size="sm" (btnClick)="showCenterPositions()">
    Hiển thị ở vị trí chính giữa
  </ol-button>
</div>`;

  readonly positionsTs = `import { Component, inject } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlToastService } from '@edmicro/olkit/toast';
import { lucide_info } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-positions-demo',
  standalone: true,
  imports: [OlButton],
  templateUrl: './positions-demo.html',
})
export class PositionsDemoComponent {
  private readonly toast = inject(OlToastService);

  showMultiplePositions(): void {
    this.toast.info('Top Right Toast', { position: 'top-right' });
    this.toast.info('Bottom Left Toast', { position: 'bottom-left' });
  }

  showCenterPositions(): void {
    this.toast.info('Top Center Toast', { position: 'top-center' });
    this.toast.info('Bottom Center Toast', { position: 'bottom-center' });
  }
}`;

  // API Tables
  readonly toastServiceMethods: DocApiMethod[] = [
    {
      name: 'show',
      parameters: 'config: ToastConfig',
      returnType: 'string',
      description: 'Hiển thị toast theo cấu hình tùy chỉnh đầy đủ, trả về ID của toast.',
    },
    {
      name: 'success',
      parameters: 'message: string, config?: Partial<ToastConfig>',
      returnType: 'string',
      description: 'Hiển thị nhanh toast thành công (màu xanh lá).',
    },
    {
      name: 'error',
      parameters: 'message: string, config?: Partial<ToastConfig>',
      returnType: 'string',
      description: 'Hiển thị nhanh toast thông báo lỗi (màu đỏ).',
    },
    {
      name: 'warning',
      parameters: 'message: string, config?: Partial<ToastConfig>',
      returnType: 'string',
      description: 'Hiển thị nhanh toast cảnh báo (màu vàng).',
    },
    {
      name: 'info',
      parameters: 'message: string, config?: Partial<ToastConfig>',
      returnType: 'string',
      description: 'Hiển thị nhanh toast thông tin (màu xanh dương).',
    },
    {
      name: 'dismiss',
      parameters: 'id: string',
      returnType: 'void',
      description: 'Đóng và gỡ bỏ toast cụ thể theo ID.',
    },
    {
      name: 'clear',
      parameters: 'position?: ToastPosition',
      returnType: 'void',
      description: 'Xóa tất cả toasts hiện có (hoặc chỉ xóa toasts tại một vị trí cụ thể).',
    },
  ];

  readonly toastApiProperties: DocApiProperty[] = [
    {
      name: 'config',
      type: 'Toast',
      description:
        'BẮT BUỘC. Toàn bộ cấu hình của một thông báo nổi — xem bảng ToastConfig bên dưới.',
    },
    {
      name: 'headingLevel',
      type: '1 | 2 | 3 | 4 | 5 | 6',
      default: '4',
      description:
        'Bậc thẻ tiêu đề HTML của tiêu đề toast, đặt theo thứ bậc h1–h6 của trang đang hiển thị.',
    },
  ];

  readonly toastEvents: DocApiEvent[] = [
    {
      name: 'dismiss',
      type: 'void',
      description:
        'Phát khi thông báo bị đóng — do người dùng bấm nút đóng hoặc hết thời gian tự ẩn.',
    },
    {
      name: 'pausedChange',
      type: 'boolean',
      description: 'Phát khi rê chuột vào hoặc rời thông báo, để dừng và chạy tiếp đồng hồ tự ẩn.',
    },
  ];

  readonly toastConfigProperties: DocApiProperty[] = [
    {
      name: 'message',
      type: 'string',
      default: '-',
      description: 'Nội dung thông điệp chính của thông báo (bắt buộc).',
    },
    {
      name: 'title',
      type: 'string',
      default: "''",
      description: 'Tiêu đề in đậm đầu toast (tùy chọn).',
    },
    {
      name: 'type',
      type: "'success' | 'danger' | 'warning' | 'info' | 'neutral'",
      default: "'neutral'",
      description: 'Phân loại màu sắc và phong cách giao diện trạng thái.',
    },
    {
      name: 'duration',
      type: 'number',
      default: '5000',
      description: 'Thời gian hiển thị tính theo mili-giây (đặt = 0 để tắt tự động đóng).',
    },
    {
      name: 'position',
      type: "'top-right' | 'top-left' | 'top-center' | 'bottom-right' | 'bottom-left' | 'bottom-center'",
      default: "'top-right'",
      description: 'Vị trí neo hiển thị danh sách toast trên khung nhìn màn hình.',
    },
    {
      name: 'showProgress',
      type: 'boolean',
      default: 'true',
      description: 'Hiển thị thanh đo thời gian chạy lùi tự đóng dưới đáy thẻ toast.',
    },
    {
      name: 'dismissible',
      type: 'boolean',
      default: 'true',
      description: 'Cho phép hiển thị nút [X] cho người dùng chủ động tắt.',
    },
    {
      name: 'actionLabel',
      type: 'string',
      default: "''",
      description: 'Nhãn chữ nút hành động bổ sung (ví dụ: Hoàn tác, Xem chi tiết).',
    },
    {
      name: 'onAction',
      type: '() => void',
      default: '-',
      description: 'Hàm xử lý kích hoạt khi người dùng nhấn nút hành động.',
    },
    {
      name: 'avatar',
      type: 'string',
      default: "''",
      description: 'Đường dẫn ảnh đại diện hiển thị thay thế icon thông thường.',
    },
  ];

  /**
   * Toast hiện qua SERVICE chứ không phải thẻ trong template, nên playground
   * điều khiển các signal có sẵn rồi gọi `showPlaygroundToast()` — không dựng
   * một cơ chế thứ hai song song.
   */
  readonly playgroundControls: PlaygroundControl[] = [
    {
      name: 'type',
      type: 'select',
      options: ['success', 'danger', 'warning', 'info', 'neutral'],
      value: 'success',
      default: 'info',
    },
    {
      name: 'position',
      type: 'select',
      options: [
        'top-right',
        'top-left',
        'top-center',
        'bottom-right',
        'bottom-left',
        'bottom-center',
      ],
      value: 'top-right',
      default: 'top-right',
    },
    { name: 'title', type: 'text', value: 'Thành công', default: '' },
    { name: 'message', type: 'text', value: 'Đã lưu bài tập vào hệ thống!', default: '' },
    {
      name: 'duration',
      type: 'number',
      value: 5000,
      default: 5000,
      min: 0,
      max: 20000,
      hint: '0 = không tự tắt',
    },
    { name: 'showProgress', type: 'boolean', value: true, default: false },
    {
      name: 'actionLabel',
      type: 'boolean',
      value: false,
      default: false,
      hint: 'Thêm nút Hoàn tác',
    },
  ];

  /** Đổ giá trị playground vào các signal sẵn có rồi bắn toast thật. */
  apDungPlayground(st: Record<string, string | number | boolean>): void {
    // `$any()` chỉ tồn tại trong template Angular, không dùng được trong TS.
    this.toastType.set(st['type'] as 'success' | 'danger' | 'warning' | 'info' | 'neutral');
    this.toastPosition.set(
      st['position'] as
        'top-right' | 'top-left' | 'top-center' | 'bottom-right' | 'bottom-left' | 'bottom-center',
    );
    this.toastTitle.set(String(st['title'] ?? ''));
    this.toastMessage.set(String(st['message'] ?? ''));
    this.toastDuration.set(Number(st['duration'] ?? 5000));
    this.showProgress.set(Boolean(st['showProgress']));
    this.showAction.set(Boolean(st['actionLabel']));
  }
}
