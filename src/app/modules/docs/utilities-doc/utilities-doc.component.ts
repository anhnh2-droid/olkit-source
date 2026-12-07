import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OlAspectRatio } from '@edmicro/olkit/aspect-ratio';
import { OlButton } from '@edmicro/olkit/button';
import { OlCard } from '@edmicro/olkit/card';
import { OlCommand, type CommandGroup, type CommandItem } from '@edmicro/olkit/command';
import { OlEmpty } from '@edmicro/olkit/empty';
import { OlFrame } from '@edmicro/olkit/frame';
import { OlScrollArea, type ScrollAreaScrollbar } from '@edmicro/olkit/scroll-area';
import { OlScrollspy, type OlScrollspyItem } from '@edmicro/olkit/scrollspy';
import { OlSeparator } from '@edmicro/olkit/separator';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_info } from '@edmicro/olkit-icons/lucide';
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
    OlScrollspy,
    OlFrame,
    OlCard,
  ],
  templateUrl: './utilities-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_info })],
})
export class UtilitiesDocComponent {
  // ── ol-frame ─────────────────────────────────────────────────────
  readonly frameHtml = `<!-- Tách rời: viền nằm ở TỪNG mảng, khung chỉ lo khoảng cách -->
<ol-frame spacing="sm">
  <ol-card padding="sm">Thông báo chung</ol-card>
  <ol-card padding="sm">Lịch kiểm tra</ol-card>
</ol-frame>

<!-- stacked: một khối liền, chỉ còn kẻ ngăn ở giữa -->
<ol-frame [stacked]="true">
  <div class="p-3">Thông báo chung</div>
  <div class="p-3">Lịch kiểm tra</div>
</ol-frame>

<!-- ghost: bỏ nền và viền, giữ cách xếp — dùng khi khung nằm trong thẻ
     đã có viền, hai lớp viền lồng nhau trông như lỗi hiển thị -->
<ol-frame variant="ghost" [stacked]="true"> … </ol-frame>`;

  // ── ol-scrollspy ─────────────────────────────────────────────────
  readonly spyItems: OlScrollspyItem[] = [
    { id: 'spy-gioi-thieu', label: 'Giới thiệu' },
    { id: 'spy-cai-dat', label: 'Cài đặt' },
    { id: 'spy-cau-hinh', label: 'Cấu hình', level: 2 },
    { id: 'spy-api', label: 'API' },
  ];
  readonly spyActive = signal<string>('');
  readonly spySmooth = signal<boolean>(true);

  readonly scrollspyHtml = `<!-- Nội dung cuộn trong khung riêng: PHẢI truyền scrollRoot,
     nếu không observer quan sát theo viewport và không mục nào sáng. -->
<ol-scrollspy [items]="muc" [scrollRoot]="khung" (activeChange)="dangXem.set($event)" />

<div #khung class="h-64 overflow-y-auto">

<!-- Phần tử đích phải có id khớp với item.id -->
<section id="gioi-thieu">…</section>
<section id="cai-dat">…</section>`;

  readonly scrollspyTs = `readonly muc: OlScrollspyItem[] = [
  { id: 'gioi-thieu', label: 'Giới thiệu' },
  { id: 'cai-dat', label: 'Cài đặt' },
  { id: 'cau-hinh', label: 'Cấu hình', level: 2 },
];

// rootMargin quyết định "đang xem" nghĩa là gì. Mặc định '-20% 0px -70% 0px'
// thu vùng quan sát thành dải mỏng ở 1/4 trên màn hình — không thu thì phần
// nào chạm mép dưới cũng tính là đang xem và ba mục sáng cùng lúc.
// Trang có thanh trên cố định: '-80px 0px -70% 0px'.`;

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
import { OlButton } from '@edmicro/olkit/button'
import { OlCommand } from '@edmicro/olkit/command';
import { lucide_info } from '@edmicro/olkit-icons/lucide';

@Component({
  selector: 'app-example',
  standalone: true,
  imports: [OlCommand, OlButton],
  templateUrl: './example.component.html',
})
export class ExampleComponent {
  readonly open = signal(false);
  readonly picked = signal('');

  readonly groups: CommandGroup[] = [
    {
      label: 'Điều hướng',
      items: [
        { id: 'home', label: 'Trang chủ', icon: 'home', keywords: ['trang chu'] },
        { id: 'docs', label: 'Tài liệu', icon: 'book', keywords: ['tai lieu'] },
      ],
    },
  ];

  onSelect(item: CommandItem): void {
    this.picked.set(item.label);
    this.open.set(false);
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

  readonly frameApiProperties: DocApiProperty[] = [
    {
      name: 'spacing',
      type: "input<'xs' | 'sm' | 'base' | 'lg'>",
      default: "'base'",
      description:
        'Khoảng cách giữa các mảng. Bị bỏ qua khi stacked — lúc đó các mảng dính liền, chỉ còn kẻ ngăn.',
    },
    {
      name: 'stacked',
      type: 'input<boolean>',
      default: 'false',
      description:
        'Dính các mảng thành một khối liền: bỏ khoảng cách, thêm kẻ ngăn ở giữa và một viền ngoài. Tách rời thì viền nằm ở TỪNG mảng.',
    },
    {
      name: 'horizontal',
      type: 'input<boolean>',
      default: 'false',
      description: 'Xếp ngang. Đổi cả trục khoảng cách lẫn hướng kẻ ngăn.',
    },
    {
      name: 'rounded',
      type: "input<'sm' | 'md' | 'lg' | 'xl'>",
      default: "'lg'",
      description:
        'Bo góc khung ngoài. Chỉ có tác dụng khi stacked, vì chỉ lúc đó khung mới có viền.',
    },
    {
      name: 'variant',
      type: "input<'default' | 'ghost'>",
      default: "'default'",
      description:
        "'ghost' bỏ nền và viền nhưng GIỮ cách xếp — dùng khi khung nằm trong thẻ đã có viền, hai lớp viền lồng nhau trông như lỗi hiển thị.",
    },
  ];

  readonly frameSpacings = ['xs', 'sm', 'base', 'lg'] as const;
  readonly frameRadii = ['sm', 'md', 'lg', 'xl'] as const;

  readonly scrollspyApiProperties: DocApiProperty[] = [
    {
      name: 'items',
      type: 'input<OlScrollspyItem[]>',
      default: '[]',
      description:
        'Danh sách mục. Mỗi mục cần `id` khớp `id` của phần tử trên trang, `label` hiện ra, và `level` 1 hoặc 2 để thụt lề.',
    },
    {
      name: 'orientation',
      type: "input<'vertical' | 'horizontal'>",
      default: "'vertical'",
      description: 'Dọc dùng cho cột bên; ngang dùng cho dải dưới tiêu đề trang.',
    },
    {
      name: 'scrollRoot',
      type: 'input<HTMLElement | null>',
      default: 'null',
      description:
        'Khung cuộn chứa nội dung. BẮT BUỘC truyền khi nội dung nằm trong khung overflow-y-auto riêng — thiếu nó thì observer quan sát theo viewport và không mục nào sáng.',
    },
    {
      name: 'rootMargin',
      type: 'input<string>',
      default: "'-20% 0px -70% 0px'",
      description:
        'Thu vùng quan sát thành dải mỏng ở 1/4 trên màn hình. Không thu thì phần nào chạm mép dưới cũng tính là đang xem và ba mục sáng cùng lúc. Trang có thanh trên cố định: "-80px 0px -70% 0px".',
    },
    {
      name: 'smoothScroll',
      type: 'input<boolean>',
      default: 'true',
      description: 'Cuộn mượt khi bấm mục. Tắt nếu trang tự lo việc cuộn.',
    },
    {
      name: 'ariaLabel',
      type: 'input<string>',
      default: "'Mục lục trang'",
      description: 'Nhãn trợ năng của thẻ nav bọc ngoài.',
    },
    // `activeId` là signal CHỈ ĐỌC, không phải `input()` — `check:bang-api` gác
    // theo input/output nên nó gán nhầm dòng này sang `ol-app-nav` (component
    // đó có input trùng tên). Cách đọc giá trị hiện tại mô tả trong
    // `(activeChange)` dưới đây.
    {
      name: 'activeChange',
      type: 'output<string>',
      default: '—',
      description:
        'Bắn mỗi khi phần đang xem đổi, mang id mới. Muốn đọc giá trị hiện tại mà không nghe sự kiện thì lấy qua biến tham chiếu template: `#spy` rồi `spy.activeId()`.',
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
