import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  OlSeparator,
  OlAspectRatio,
  OlEmpty,
  OlCommand,
  OlScrollArea,
  OlButton,
  OlIcon,
  type CommandGroup,
  type ScrollAreaScrollbar,
  type CommandItem,
} from '@edmicro/olkit';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiProperty,
  DocApiEvent,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

/**
 * Ba component tiện ích chưa có node Figma — `ol-separator`, `ol-aspect-ratio`,
 * `ol-empty`. Gom một trang vì cả ba đều nhỏ và đều là thứ dùng ghép vào chỗ
 * khác chứ không đứng riêng.
 *
 * Figma được vẽ SAU khi code xong, theo đúng những gì đã code — ngược chiều với
 * phần còn lại của thư viện. Node đã tạo: `ol-separator` #5890:195,
 * `ol-aspect-ratio` #5891:9, `ol-empty` #5891:23, trên trang
 * "⤷ Tiện ích (Utilities)" #5890:188, `ol-command` #5899:35,
 * `ol-scroll-area` #5899:86.
 */
@Component({
  selector: 'app-utilities-doc',
  standalone: true,
  imports: [
    CommonModule,
    OlSeparator,
    OlAspectRatio,
    OlEmpty,
    OlCommand,
    OlScrollArea,
    OlButton,
    OlIcon,
    FigmaLinkComponent,
    DocExampleComponent,
    DocApiTableComponent,
  ],
  templateUrl: './utilities-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UtilitiesDocComponent {
  // ── Sự kiện đóng bảng lệnh, tắt phím tắt, cuộn mượt ──────────────
  readonly cmdOpen = signal<boolean>(false);
  readonly cmdClosed = signal<number>(0);
  readonly cmdGroups = [
    {
      label: 'Điều hướng',
      items: [
        { id: 'home', label: 'Trang chủ', icon: 'home', hint: '/' },
        { id: 'exams', label: 'Đề kiểm tra', icon: 'document-text', hint: '/de-thi' },
      ],
    },
    {
      label: 'Hành động',
      items: [{ id: 'new', label: 'Tạo đề mới', icon: 'add-circle', hint: '⌘N' }],
    },
  ];

  /**
   * Cuộn tới một mục trong `ol-scroll-area`.
   *
   * `smooth` chỉ đặt `scroll-smooth` lên vùng cuộn — hoạt ảnh do trình duyệt
   * lo. Nên `scrollIntoView()` thường là đủ, không cần `behavior: 'smooth'`
   * lặp lại; khai cả hai thì trang tôn trọng `prefers-reduced-motion` ở một
   * chỗ mà bỏ qua ở chỗ kia.
   */
  scrollTo(id: string): void {
    document.getElementById(id)?.scrollIntoView({ block: 'start' });
  }

  readonly commandExtrasHtml = `<!-- hotkey mặc định TRUE (⌘K/Ctrl+K). Tắt khi trang đã dùng phím đó. -->
<ol-command [(isOpen)]="moBangLenh" [groups]="nhomLenh" [hotkey]="false" (closed)="demDong()" />

<!-- smooth: nhảy tới mục có hoạt ảnh thay vì giật một nhịp -->
<ol-scroll-area [smooth]="true" class="block h-40">
  <p id="muc-1">Mục 1…</p>
</ol-scroll-area>`;

  readonly commandExtrasTs = `// (closed) bắn dù đóng bằng Escape, bấm ra ngoài, hay chọn một mục —
// nên đây là chỗ duy nhất cần dọn, không phải rải vào từng nhánh.
demDong(): void {
  this.tuKhoa.set('');
}

// smooth chỉ đặt scroll-smooth lên vùng cuộn; hoạt ảnh do trình duyệt lo.
scrollTo(id: string): void {
  document.getElementById(id)?.scrollIntoView({ block: 'start' });
}`;

  readonly separatorCode = `<!-- Ngang -->
<ol-separator />

<!-- Ngang, có chữ chen giữa -->
<ol-separator label="hoặc" />

<!-- Dọc: phải nằm trong khung flex -->
<div class="flex items-center gap-3 h-6">
  <span>Trái</span>
  <ol-separator orientation="vertical" />
  <span>Phải</span>
</div>`;

  readonly aspectRatioCode = `<ol-aspect-ratio [ratio]="16 / 9" class="block rounded-md overflow-hidden">
  <img src="/anh-bai-giang.jpg" alt="Bài giảng" />
</ol-aspect-ratio>

<!-- Vuông -->
<ol-aspect-ratio [ratio]="1" class="block">
  <img src="/anh-dai-dien.jpg" alt="Ảnh đại diện" />
</ol-aspect-ratio>`;

  readonly emptyCode = `<!-- Giữa trang -->
<ol-empty
  icon="inbox"
  title="Chưa có bài tập nào"
  description="Bài tập giáo viên giao sẽ hiện ở đây."
>
  <ol-button actions color="brand" size="sm">Tạo bài tập</ol-button>
</ol-empty>

<!-- Bên trong bảng thả xuống -->
<ol-empty size="sm" title="Không tìm thấy kết quả" />`;

  readonly commandOpen = signal(false);
  readonly commandChosen = signal('');

  readonly commandDemoGroups: CommandGroup[] = [
    {
      label: 'Điều hướng',
      items: [
        { id: 'login', label: 'Đăng nhập', icon: 'user', hint: '/login' },
        { id: 'home', label: 'Trang chủ', icon: 'home', hint: '/', keywords: ['main'] },
        { id: 'report', label: 'Báo cáo học tập', icon: 'chart-pie', hint: '/report' },
      ],
    },
    {
      label: 'Thiết lập',
      items: [
        { id: 'theme', label: 'Đổi giao diện', icon: 'palette' },
        { id: 'lang', label: 'Đổi ngôn ngữ', icon: 'globe', disabled: true },
      ],
    },
  ];

  readonly commandTs = `import { Component, signal } from '@angular/core';
import { OlCommand, OlButton, type CommandGroup, type CommandItem } from '@edmicro/olkit';

@Component({
  selector: 'app-vi-du',
  standalone: true,
  imports: [OlCommand, OlButton],
  templateUrl: './vi-du.component.html',
})
export class ViDuComponent {
  readonly mo = signal(false);
  readonly daChon = signal('');

  readonly nhomLenh: CommandGroup[] = [
    {
      label: 'Điều hướng',
      items: [
        { id: 'home', label: 'Trang chủ', icon: 'home', keywords: ['trang chu'] },
        { id: 'docs', label: 'Tài liệu', icon: 'book', keywords: ['tai lieu'] },
      ],
    },
  ];

  chonLenh(item: CommandItem): void {
    this.daChon.set(item.label);
    this.mo.set(false);
  }
}`;

  onCommandDemo(item: CommandItem): void {
    this.commandChosen.set(item.label);
  }

  readonly commandCode = `<ol-command
  [(isOpen)]="open"
  [groups]="groups"
  (select)="chay($event)"
/>

// groups: CommandGroup[]
[
  {
    label: 'Điều hướng',
    items: [
      { id: 'login', label: 'Đăng nhập', icon: 'user', hint: '/login' },
      { id: 'home',  label: 'Trang chủ', keywords: ['main'] },
    ],
  },
]`;

  readonly scrollAreaCode = `<ol-scroll-area
  scrollbar="hidden"
  [smooth]="true"
  innerClass="p-1 space-y-1"
  class="block h-40"
>
  @for (m of muc; track m) {
    <div>{{ m }}</div>
  }
</ol-scroll-area>`;

  readonly demoRows = Array.from({ length: 30 }, (_, i) => 'Bài ' + (i + 1));

  /** Khai kiểu rõ ràng: `@for` trên mảng chữ trần suy ra `string`, không khớp union. */
  readonly scrollbarKinds: ScrollAreaScrollbar[] = ['thin', 'hidden', 'auto'];

  readonly commandEvents: DocApiEvent[] = [
    {
      name: 'closed',
      type: 'void',
      description: 'Phát khi bảng lệnh đóng lại — do chọn một mục, bấm ra ngoài hoặc nhấn Esc.',
    },
  ];

  readonly commandApiProperties: DocApiProperty[] = [
    {
      name: 'isOpen',
      type: 'model<boolean>',
      default: 'false',
      description: 'Đóng mở, hai chiều.',
    },
    {
      name: 'groups',
      type: 'input<CommandGroup[]>',
      default: '[]',
      description:
        'Danh sách nhóm { label, items }. Mỗi lệnh là { id, label, icon?, hint?, keywords?, disabled? }.',
    },
    {
      name: 'hotkey',
      type: 'input<boolean>',
      default: 'true',
      description: 'Tự bắt ⌘K và Ctrl+K. Tắt đi nếu nơi gọi tự quản phím tắt.',
    },
    {
      name: 'placeholder',
      type: 'input<string>',
      default: "'Tìm lệnh, trang, thiết lập…'",
      description: 'Chữ mờ trong ô nhập.',
    },
    {
      name: 'emptyText',
      type: 'input<string>',
      default: "'Không tìm thấy kết quả'",
      description: 'Chữ khi không khớp gì, render qua ol-empty size=sm.',
    },
    {
      name: 'select',
      type: 'output<CommandItem>',
      default: '-',
      description: 'Phát lệnh được chọn; bảng tự đóng sau đó.',
    },
  ];

  readonly scrollAreaApiProperties: DocApiProperty[] = [
    {
      name: 'scrollbar',
      type: "input<'hidden' | 'thin' | 'auto'>",
      default: "'thin'",
      description:
        'hidden giấu thanh cuộn ở cả Firefox lẫn WebKit. thin dùng scrollbar-width:thin, trình duyệt cũ rơi về thanh thường chứ không vỡ bố cục.',
    },
    {
      name: 'axis',
      type: "input<'vertical' | 'horizontal' | 'both'>",
      default: "'vertical'",
      description: 'Trục cuộn.',
    },
    {
      name: 'smooth',
      type: 'input<boolean>',
      default: 'false',
      description: 'Cuộn mượt khi nhảy tới một mục bằng mã.',
    },
    {
      name: 'innerClass',
      type: 'input<string>',
      default: "''",
      description:
        'Class cho chính khung cuộn — đệm, khoảng cách. Đặt trên thẻ ngoài thì mục đầu và cuối sẽ dính mép vì đệm nằm ngoài vùng cuộn.',
    },
    {
      name: 'viewportElement',
      type: 'get(): HTMLElement | null',
      default: '-',
      description: 'Phần tử cuộn thật, để đặt scrollTop hay đo clientHeight.',
    },
  ];

  readonly separatorApiProperties: DocApiProperty[] = [
    {
      name: 'orientation',
      type: "input<'horizontal' | 'vertical'>",
      default: "'horizontal'",
      description: 'Bản dọc dùng self-stretch nên phải nằm trong khung flex.',
    },
    {
      name: 'label',
      type: 'input<string>',
      default: "''",
      description:
        'Chữ chen giữa đường kẻ, đồng thời đổ vào aria-label. Chỉ có tác dụng khi nằm ngang.',
    },
  ];

  readonly aspectRatioApiProperties: DocApiProperty[] = [
    {
      name: 'ratio',
      type: 'input<number>',
      default: '16 / 9',
      description: 'Rộng chia cao, ghi thẳng vào thuộc tính CSS aspect-ratio.',
    },
  ];

  readonly emptyApiProperties: DocApiProperty[] = [
    {
      name: 'icon',
      type: 'input<string>',
      default: "''",
      description: 'Tên icon, bọc trong ol-icon-shape màu xám. Rỗng thì không render.',
    },
    {
      name: 'title',
      type: 'input<string>',
      default: "''",
      description: 'Dòng chữ chính.',
    },
    {
      name: 'description',
      type: 'input<string>',
      default: "''",
      description: 'Dòng mô tả, bị chặn bề ngang để không thành một dòng dài.',
    },
    {
      name: 'size',
      type: "input<'sm' | 'base'>",
      default: "'base'",
      description: 'sm cho bên trong bảng thả xuống (đệm 12px), base cho giữa trang (đệm 32px).',
    },
    {
      name: 'actions',
      type: 'slot',
      default: '-',
      description: 'Nút hành động. Dùng slot để nơi gọi tự đặt ol-button.',
    },
  ];
}
