import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DocWhenToUseComponent } from '../../../common/doc-when-to-use/doc-when-to-use.component';
import { CommonModule } from '@angular/common';
import { OlButton } from '@edmicro/olkit/button';
import { OlPopover, OlPopoverContent, type PopoverPlacement } from '@edmicro/olkit/popover';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_info } from '@edmicro/olkit-icons/lucide';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { DocVariantMatrixComponent } from '../../../common/doc-variant-matrix/doc-variant-matrix.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

@Component({
  selector: 'app-popover-doc',
  standalone: true,
  imports: [
    CommonModule,
    OlPopover,
    OlPopoverContent,
    OlButton,
    OlIcon,
    DocExampleComponent,
    DocApiTableComponent,
    FigmaLinkComponent,
    DocPlaygroundComponent,
    DocVariantMatrixComponent,
    DocWhenToUseComponent,
  ],
  templateUrl: './popover-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_info })],
})
export class PopoverDocComponent {
  // ── 7. Sự kiện và khe chân ───────────────────────────────────────
  readonly loadingProfile = signal<boolean>(false);
  readonly profileScore = signal<string>('—');
  readonly closeCount = signal<number>(0);
  private profileLoaded = false;

  /**
   * Tải hồ sơ LƯỜI — chỉ ở lần mở đầu tiên.
   *
   * Popover thường nằm rải khắp một bảng dài; tải sẵn cho mọi dòng là hàng
   * chục lượt gọi mạng cho thứ người dùng chỉ mở một hai cái.
   */
  loadProfile(): void {
    if (this.profileLoaded) return;
    this.profileLoaded = true;
    this.loadingProfile.set(true);
    setTimeout(() => {
      this.profileScore.set('8,4');
      this.loadingProfile.set(false);
    }, 500);
  }

  readonly lazyHtml = `<ol-popover title="Hồ sơ học sinh" (opened)="loadProfile()" (closed)="onClosed()">
  <ol-button trigger color="tertiary">Xem hồ sơ</ol-button>

  <!-- hasFooter MỞ khe [footer]. Thiếu cờ này thì khe không tồn tại
       và nút bạn cắm vào biến mất im lặng. -->
  <ol-popover-content heading="Nguyễn Văn An" [hasFooter]="true">
    @if (loading()) {
      <p>Đang tải hồ sơ…</p>
    } @else {
      <p>Lớp 12A1 · Điểm trung bình {{ score() }}</p>
    }

    <div footer class="flex justify-end gap-2">
      <ol-button color="tertiary" size="sm">Đóng</ol-button>
      <ol-button color="brand" size="sm">Xem chi tiết</ol-button>
    </div>
  </ol-popover-content>
</ol-popover>`;

  readonly lazyTs = `private loaded = false;

// Popover thường nằm rải khắp một bảng dài; tải sẵn cho mọi dòng là hàng
// chục lượt gọi mạng cho thứ người dùng chỉ mở một hai cái.
loadProfile(): void {
  if (this.loaded) return;
  this.loaded = true;
  this.loading.set(true);
  this.api.getProfile(this.id).subscribe((hs) => {
    this.score.set(hs.diemTrungBinh);
    this.loading.set(false);
  });
}`;

  readonly playgroundControls: PlaygroundControl[] = [
    { name: 'title', type: 'text', value: 'Gợi ý làm bài', default: '' },
    {
      name: 'placement',
      type: 'select',
      options: ['top', 'bottom', 'left', 'right'],
      value: 'bottom',
      default: 'bottom',
    },
    {
      name: 'trigger',
      type: 'select',
      options: ['click', 'hover'],
      value: 'click',
      default: 'click',
    },
    { name: 'offset', type: 'number', value: 8, default: 8, min: 0, max: 32 },
    {
      name: 'openDelay',
      type: 'number',
      value: 0,
      default: 0,
      min: 0,
      max: 1000,
      hint: 'Chỉ có tác dụng với trigger=hover',
    },
    { name: 'closeDelay', type: 'number', value: 0, default: 0 },
    { name: 'closeOnOutsideClick', type: 'boolean', value: true, default: true },
    { name: 'closeOnEscape', type: 'boolean', value: true, default: true },
    { name: 'isOpen', type: 'boolean', value: false, default: false },
    { name: 'headingLevel', type: 'text', value: '', default: '' },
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

  readonly matrixPlacements = ['top', 'bottom', 'left', 'right'];
  readonly matrixTriggers = ['click', 'hover'];

  readonly popoverTriggerHints: Record<string, string> = {
    click: 'Bấm để mở — mặc định, giữ mở tới khi bấm ra ngoài',
    hover: 'Di chuột để mở, có openDelay/closeDelay',
  };

  readonly PLACEMENTS: PopoverPlacement[] = ['top', 'bottom', 'left', 'right'];

  readonly basicHtml = `<ol-popover title="Mẹo làm bài">
  <ol-button trigger color="tertiary">Xem mẹo</ol-button>
  <p class="text-sm text-body">Đọc kỹ đề trước khi chọn đáp án.</p>
</ol-popover>`;

  readonly basicTs = `import { Component } from '@angular/core';
import { OlButton } from '@edmicro/olkit/button'
import { OlPopover } from '@edmicro/olkit/popover';
import { lucide_info } from '@edmicro/olkit-icons/lucide';

@Component({
  standalone: true,
  imports: [OlPopover, OlButton],
  templateUrl: './demo.component.html',
})
export class DemoComponent {}`;

  readonly placementHtml = `<ol-popover [placement]="'top'" title="Phía trên">
  <ol-button trigger color="tertiary">Trên</ol-button>
  <p class="text-sm text-body">Bảng nổi mở lên phía trên nút.</p>
</ol-popover>`;

  readonly hoverHtml = `<ol-popover trigger="hover" title="Mở khi rê chuột">
  <ol-button trigger color="tertiary">Rê chuột vào đây</ol-button>
  <p class="text-sm text-body">Bảng đóng lại khi chuột rời khỏi cả nút lẫn bảng.</p>
</ol-popover>`;

  readonly structuredHtml = `<ol-popover title="Hồ sơ giáo viên">
  <ol-button trigger color="tertiary">Xem hồ sơ</ol-button>

  <ol-popover-content heading="Nguyễn Văn A" [hasFooter]="true">
    <p class="text-sm text-body">Giáo viên Toán — 12 năm kinh nghiệm.</p>
  </ol-popover-content>
</ol-popover>`;

  readonly interactiveHtml = `<!-- Nút bên trong: Tab từ nút mở sẽ đi vào, hết mục thì ra tiếp trang -->
<ol-popover title="Xoá bài kiểm tra">
  <ol-button trigger color="tertiary">Xoá bài kiểm tra</ol-button>

  <div class="space-y-3">
    <p class="text-sm text-body">Bài kiểm tra và toàn bộ bài làm của học sinh sẽ bị xoá.</p>

    <div class="flex gap-2">
      <ol-button color="secondary" size="sm">Huỷ</ol-button>
      <ol-button color="danger" size="sm">Xoá</ol-button>
    </div>
  </div>
</ol-popover>`;

  readonly delayHtml = `<!-- Bật tắt liên tục khi con trỏ đi ngang -->
<ol-popover trigger="hover" title="Không độ trễ">
  <ol-button trigger color="tertiary">Rê chuột</ol-button>
  <p>Mở và đóng ngay lập tức.</p>
</ol-popover>

<!-- hover-card: chờ 200ms mới mở, rời đi chờ 150ms mới đóng -->
<ol-popover trigger="hover" [openDelay]="200" [closeDelay]="150" title="Có độ trễ">
  <ol-button trigger color="brand">Rê chuột</ol-button>
  <p>Rê được từ nút sang nội dung mà bảng không đóng.</p>
</ol-popover>`;

  readonly popoverApi: DocApiProperty[] = [
    {
      name: 'headingLevel',
      type: 'input<1 | 2 | 3 | 4 | 5 | 6>',
      default: '3',
      description: 'Bậc thẻ tiêu đề (h1–h6), để trang không bị nhảy bậc hay lặp <h1>.',
    },
    {
      name: 'title',
      type: 'input<string>',
      default: "''",
      description: 'Tiêu đề bảng nổi, cũng dùng làm nhãn trợ năng khi không có nhãn riêng.',
    },
    {
      name: 'placement',
      type: "input<'top' | 'bottom' | 'left' | 'right'>",
      default: "'bottom'",
      description: 'Hướng mở so với nút kích hoạt, khớp trục Position của Figma.',
    },
    {
      name: 'trigger',
      type: "input<'click' | 'hover'>",
      default: "'click'",
      description: 'Mở bằng cú bấm hay khi rê chuột vào.',
    },
    {
      name: 'openDelay',
      type: 'input<number>',
      default: '0',
      description: 'Độ trễ mở khi trigger=hover, tính bằng mili giây. 0 là mở ngay như cũ.',
    },
    {
      name: 'closeDelay',
      type: 'input<number>',
      default: '0',
      description:
        'Độ trễ đóng khi trigger=hover. Quay lại trước khi hết giờ thì huỷ lệnh đóng, nhờ vậy rê được từ nút sang nội dung.',
    },
    {
      name: 'offset',
      type: 'input<number>',
      default: '8',
      description: 'Khoảng cách tính bằng pixel giữa bảng nổi và nút.',
    },
    {
      name: 'closeOnOutsideClick',
      type: 'input<boolean>',
      default: 'true',
      description: 'Bấm ra ngoài thì đóng.',
    },
    {
      name: 'closeOnEscape',
      type: 'input<boolean>',
      default: 'true',
      description: 'Nhấn Esc thì đóng.',
    },
    {
      name: 'isOpen',
      type: 'model<boolean>',
      default: 'false',
      description: 'Trạng thái mở. Dùng hai chiều `[(isOpen)]` khi cần điều khiển từ ngoài.',
    },
    {
      name: 'opened / closed',
      type: 'output<void>',
      default: '—',
      description: 'Phát ra khi bảng nổi mở ra hoặc đóng lại.',
    },
    {
      name: 'opened',
      type: 'output<void>',
      description: 'Phát khi bảng nổi vừa mở.',
    },
    {
      name: 'closed',
      type: 'output<void>',
      description: 'Phát khi bảng nổi vừa đóng.',
    },
    {
      name: 'appendTo',
      type: "input<'body' | null>",
      default: '"body"',
      description:
        "Đặt 'body' để đẩy panel ra ngoài cây DOM của component. Cần khi component nằm trong modal / drawer / bảng có overflow:hidden — khung modal tạo stacking context nên z-index không thoát ra được, và overflow:hidden cắt luôn phần tràn. Cùng tên và ý nghĩa với appendTo của ng-select và PrimeNG.",
    },
  ];

  readonly contentApi: DocApiProperty[] = [
    {
      name: 'heading',
      type: 'input<string>',
      default: "''",
      description: 'Tiêu đề bên trong bảng nổi.',
    },
    {
      name: 'hasFooter',
      type: 'input<boolean>',
      default: 'false',
      description: 'Chừa vùng chân cho nút hành động, nhận nội dung qua slot.',
    },
  ];
}
