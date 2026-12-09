import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { OlAccordion, OlAccordionItem } from '@edmicro/olkit/accordion';
import { OlAlert } from '@edmicro/olkit/alert';
import { OlAspectRatio } from '@edmicro/olkit/aspect-ratio';
import { OlAvatar, OlAvatarGroup } from '@edmicro/olkit/avatar';
import { OlBadge } from '@edmicro/olkit/badge';
import { OlBreadcrumb, OlBreadcrumbItem } from '@edmicro/olkit/breadcrumb';
import { OlButton } from '@edmicro/olkit/button';
import { OlButtonGroup } from '@edmicro/olkit/button-group';
import { OlCard } from '@edmicro/olkit/card';
import { OlDeviceMockup } from '@edmicro/olkit/device-mockup';
import { OlDropdown, OlDropdownItem } from '@edmicro/olkit/dropdown';
import { OlEmpty } from '@edmicro/olkit/empty';
import { OlHelper } from '@edmicro/olkit/forms-helper';
import { OlInput } from '@edmicro/olkit/input';
import { OlSelect, type SelectOption } from '@edmicro/olkit/select';
import { OlTextarea } from '@edmicro/olkit/forms-textarea';
import { OlToggleGroup } from '@edmicro/olkit/forms-toggle-group';
import { OlToggleInput } from '@edmicro/olkit/forms-toggle-input';
import { OlNavbar, OlNavbarItem } from '@edmicro/olkit/navbar';
import { OlSeparator } from '@edmicro/olkit/separator';
import { OlSidebar, OlSidebarGroup, OlSidebarItem } from '@edmicro/olkit/sidebar';
import { OlTabs, OlTabItem } from '@edmicro/olkit/tabs';
import { OlIcon, OlIconShape, provideOlIcons } from '@edmicro/olkit-icons';
import { lucide_chart_bar, lucide_file_text } from '@edmicro/olkit-icons/lucide';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocBlockIndexComponent,
  type DocBlockEntry,
} from '../../../common/doc-block-index/doc-block-index.component';

/**
 * Block — các mảng giao diện ghép sẵn từ component của thư viện.
 *
 * Khác `doc-example` của từng component ở chỗ: trang component trả lời "cái này
 * có những thuộc tính gì", còn trang này trả lời "ghép chúng lại thì ra màn hình
 * nào". Nguồn tham chiếu là reui.io (MIT) — lấy **danh mục và bố cục**, không
 * lấy mã React, không lấy màu. Màu và khoảng cách đều là token của Ôn Luyện.
 *
 * Vì sao bắt đầu từ `empty-state` và `faq`: đối chiếu 1638 block của reui với
 * 105 selector hiện có, hai nhóm này là nhóm mà olkit đã có **đủ 100%**
 * component cần dùng, không phải dựng thêm gì.
 *
 * Ánh xạ tên đã chốt ở giai đoạn khảo sát (reui → olkit): `icon-tile` là
 * `ol-icon-shape`, `field` là `ol-helper`, `frame` là `ol-device-mockup`,
 * `icon-stack` là `ol-avatar-group`. Riêng `item` là primitive của shadcn chứ
 * không phải của reui — vai trò đó trong olkit là `ol-list-group-item`.
 */
@Component({
  selector: 'app-blocks-doc',
  standalone: true,
  imports: [
    OlAccordion,
    OlAccordionItem,
    OlAspectRatio,
    OlAvatar,
    OlAvatarGroup,
    OlBadge,
    OlBreadcrumb,
    OlBreadcrumbItem,
    OlButton,
    OlButtonGroup,
    OlCard,
    OlDeviceMockup,
    OlDropdown,
    OlDropdownItem,
    OlEmpty,
    OlHelper,
    OlIcon,
    OlIconShape,
    OlInput,
    OlNavbar,
    OlNavbarItem,
    OlAlert,
    OlSelect,
    OlSeparator,
    OlSidebar,
    OlSidebarGroup,
    OlSidebarItem,
    OlTabItem,
    OlTabs,
    OlToggleGroup,
    OlToggleInput,
    OlTextarea,
    DocExampleComponent,
    DocBlockIndexComponent,
  ],
  templateUrl: './blocks-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ lucide_chart_bar, lucide_file_text })],
})
export class BlocksDocComponent {
  readonly commonTs = `import { OlButton } from '@edmicro/olkit/button'
import { OlEmpty } from '@edmicro/olkit/empty';`;

  readonly emptyBasicHtml = `<ol-empty
  icon="folder"
  title="Chưa có đề thi nào"
  description="Tạo đề đầu tiên để bắt đầu giao bài cho lớp."
>
  <ol-button actions color="brand">Tạo đề thi</ol-button>
</ol-empty>`;

  readonly emptyCardHtml = `<ol-card padding="lg">
  <ol-empty
    icon="users-group-rounded"
    title="Lớp chưa có học sinh"
    description="Mời học sinh bằng mã lớp hoặc gửi đường dẫn tham gia."
  >
    <ol-button-group actions>
      <ol-button color="brand">Mời học sinh</ol-button>
      <ol-button color="alternative">Sao chép mã lớp</ol-button>
    </ol-button-group>
  </ol-empty>
</ol-card>`;

  readonly faqHtml = `<ol-accordion variant="separated">
  <ol-accordion-item title="Ôn Luyện dùng được cho khối lớp nào?">
    Hiện có kho đề từ lớp 6 đến lớp 12, đầy đủ chín môn thi tốt nghiệp.
  </ol-accordion-item>
  <ol-accordion-item title="Bài làm của học sinh chấm thế nào?">
    Trắc nghiệm chấm ngay khi nộp. Tự luận thì giáo viên chấm tay.
  </ol-accordion-item>
</ol-accordion>`;

  readonly heroHtml = `<div class="text-center">
  <ol-badge color="brand" shape="pill">Năm học 2025–2026</ol-badge>
  <h1 class="mt-4 text-4xl font-bold text-heading">Ôn thi có lộ trình</h1>
  <p class="mt-3 text-body">Hơn 10.000 đề bám sát chương trình mới.</p>
  <ol-button-group class="mt-6">
    <ol-button color="brand">Bắt đầu học</ol-button>
    <ol-button color="alternative">Xem thử một đề</ol-button>
  </ol-button-group>
</div>`;

  /** Số liệu dựng sẵn cho block thống kê — dữ liệu giả, chỉ để xem bố cục. */
  readonly stats = signal([
    { icon: 'document-text', label: 'Đề đã giao', value: '128', delta: '+12 tuần này' },
    {
      icon: 'users-group-rounded',
      label: 'Học sinh đang học',
      value: '1.024',
      delta: '+86 tuần này',
    },
    { icon: 'chart-bar', label: 'Điểm trung bình', value: '7,8', delta: '+0,3 so với tháng trước' },
  ]);

  readonly statsHtml = `<div class="grid gap-4 md:grid-cols-3">
  @for (o of stats(); track o.label) {
    <ol-card padding="lg">
      <ol-icon-shape [icon]="o.icon" size="base" type="square" />
      <p class="mt-3 text-sm text-body">{{ o.label }}</p>
      <p class="text-2xl font-bold text-heading">{{ o.value }}</p>
      <p class="text-xs text-fg-success">{{ o.delta }}</p>
    </ol-card>
  }
</div>`;

  // ── 6. Lời kêu gọi (CTA) ──────────────────────────────────────────────────
  readonly ctaEmail = signal<string>('');

  readonly ctaHtml = `<ol-card padding="lg">
  <div class="flex flex-col items-center gap-4 text-center">
    <ol-badge color="brand" shape="pill">Miễn phí 14 ngày</ol-badge>
    <h3 class="text-2xl font-bold text-heading">Nhận đề mới mỗi tuần</h3>
    <p class="max-w-md text-body">Để lại email, chúng tôi gửi bộ đề mới nhất.</p>
    <div class="flex w-full max-w-md gap-2">
      <ol-input class="flex-1" type="email" placeholder="ten@truong.edu.vn" [(value)]="ctaEmail" />
      <ol-button color="brand">Đăng ký</ol-button>
    </div>
  </div>
</ol-card>`;

  // ── 7. Biểu mẫu liên hệ ───────────────────────────────────────────────────
  readonly contactName = signal<string>('');
  readonly contactEmail = signal<string>('');
  readonly contactTopic = signal<string | null>(null);
  readonly contactMessage = signal<string>('');

  readonly contactTopics: SelectOption[] = [
    { label: 'Hỏi về gói học', value: 'pricing' },
    { label: 'Báo lỗi nội dung đề', value: 'bug' },
    { label: 'Hợp tác với nhà trường', value: 'partner' },
  ];

  readonly contactHtml = `<ol-card padding="lg">
  <div class="grid gap-4 md:grid-cols-2">
    <ol-input label="Họ và tên" [required]="true" [(value)]="contactName" />
    <ol-input label="Email" type="email" [required]="true" [(value)]="contactEmail" />
  </div>
  <ol-select class="mt-4" label="Nội dung cần hỗ trợ" [options]="contactTopics" [(value)]="contactTopic" />
  <ol-textarea class="mt-4" label="Mô tả" [rows]="4" [(value)]="contactMessage" />
  <ol-button class="mt-4" color="brand">Gửi yêu cầu</ol-button>
</ol-card>`;

  // ── 8. Thẻ bài viết ───────────────────────────────────────────────────────
  readonly posts = signal([
    {
      tag: 'Hướng dẫn',
      title: 'Cách xây lộ trình ôn thi 12 tuần',
      excerpt: 'Chia giai đoạn theo mức độ nắm kiến thức thay vì theo chương sách.',
      author: 'Nguyễn Minh Anh',
      initials: 'NA',
      date: '12 tháng 9',
    },
    {
      tag: 'Kinh nghiệm',
      title: 'Chấm tự luận nhanh mà vẫn kỹ',
      excerpt: 'Ba mẫu nhận xét dùng lại được cho phần lớn lỗi thường gặp.',
      author: 'Trần Thu Hà',
      initials: 'TH',
      date: '8 tháng 9',
    },
    {
      tag: 'Sản phẩm',
      title: 'Thống kê theo chuyên đề đã có',
      excerpt: 'Xem lớp yếu phần nào trước khi soạn đề tiếp theo.',
      author: 'Mai Khánh',
      initials: 'MK',
      date: '2 tháng 9',
    },
  ]);

  readonly blogHtml = `<div class="grid gap-4 md:grid-cols-3">
  @for (p of posts(); track p.title) {
    <ol-card padding="none">
      <ol-aspect-ratio [ratio]="16 / 9">
        <div class="flex h-full items-center justify-center bg-neutral-secondary-medium">
          <ol-icon name="photo" size="xl" />
        </div>
      </ol-aspect-ratio>
      <div class="p-4">
        <ol-badge color="gray" shape="pill">{{ p.tag }}</ol-badge>
        <h4 class="mt-2 font-semibold text-heading">{{ p.title }}</h4>
        <p class="mt-1 text-sm text-body">{{ p.excerpt }}</p>
        <ol-separator class="my-3" />
        <div class="flex items-center gap-2">
          <ol-avatar size="xs" [text]="p.initials" />
          <span class="text-xs text-body">{{ p.author }}</span>
          <span class="ms-auto text-xs text-body-subtle">{{ p.date }}</span>
        </div>
      </div>
    </ol-card>
  }
</div>`;

  // ── 9. Thẻ hồ sơ ──────────────────────────────────────────────────────────
  readonly profileHtml = `<ol-card padding="lg">
  <div class="flex items-start gap-3">
    <ol-avatar size="lg" text="NA" />
    <div class="min-w-0 flex-1">
      <p class="font-semibold text-heading">Nguyễn Minh Anh</p>
      <p class="text-sm text-body">Giáo viên Toán · THPT Chu Văn An</p>
    </div>
    <ol-dropdown placement="bottom-end">
      <ol-button trigger color="ghost"><ol-icon name="menu-dots" size="sm" /></ol-button>
      <ol-dropdown-item>Xem hồ sơ</ol-dropdown-item>
      <ol-dropdown-item>Nhắn tin</ol-dropdown-item>
    </ol-dropdown>
  </div>
  <ol-separator class="my-4" />
  <div class="flex gap-6">
    <div><p class="text-lg font-bold text-heading">128</p><p class="text-xs text-body">Đề đã soạn</p></div>
    <div><p class="text-lg font-bold text-heading">6</p><p class="text-xs text-body">Lớp đang dạy</p></div>
  </div>
</ol-card>`;

  // ── 10. Thẻ gói cước ──────────────────────────────────────────────────────
  readonly plans = signal([
    {
      name: 'Miễn phí',
      price: '0đ',
      note: 'Dùng thử đủ tính năng cơ bản',
      features: ['500 đề cơ bản', '1 lớp học', 'Chấm trắc nghiệm'],
      highlight: false,
    },
    {
      name: 'Ôn Luyện Pro',
      price: '199.000đ',
      note: 'Mỗi tháng, huỷ bất cứ lúc nào',
      features: ['10.000+ đề chuyên sâu', 'Không giới hạn lớp', 'Thống kê theo chuyên đề'],
      highlight: true,
    },
  ]);

  readonly pricingHtml = `<div class="grid gap-4 md:grid-cols-2">
  @for (p of plans(); track p.name) {
    <ol-card padding="lg" [variant]="p.highlight ? 'selected' : 'default'">
      @if (p.highlight) { <ol-badge color="brand" shape="pill">Phổ biến nhất</ol-badge> }
      <p class="mt-2 font-semibold text-heading">{{ p.name }}</p>
      <p class="text-3xl font-bold text-heading">{{ p.price }}</p>
      <p class="text-sm text-body-subtle">{{ p.note }}</p>
      <ol-separator class="my-4" />
      @for (f of p.features; track f) {
        <p class="flex items-center gap-2 py-1 text-sm text-body">
          <ol-icon name="check-circle" size="sm" class="text-fg-success" />{{ f }}
        </p>
      }
      <ol-button class="mt-4" [color]="p.highlight ? 'brand' : 'alternative'">Chọn gói</ol-button>
    </ol-card>
  }
</div>`;

  // ── 11. Đăng nhập ─────────────────────────────────────────────────────────
  readonly loginEmail = signal<string>('');
  readonly loginPassword = signal<string>('');

  readonly loginHtml = `<ol-card padding="lg">
  <h3 class="text-xl font-bold text-heading">Đăng nhập</h3>
  <p class="mt-1 text-sm text-body">Dùng tài khoản trường cấp hoặc email cá nhân.</p>
  <ol-input class="mt-4" label="Email" type="email" [required]="true" [(value)]="loginEmail" />
  <ol-input class="mt-3" label="Mật khẩu" type="password" [required]="true" [(value)]="loginPassword" />
  <ol-button class="mt-4" color="brand">Đăng nhập</ol-button>
  <ol-separator class="my-4" label="hoặc" />
  <ol-button color="alternative">Tiếp tục với tài khoản trường</ol-button>
</ol-card>`;

  // ── 12. Khung trình duyệt ─────────────────────────────────────────────────
  readonly mockupHtml = `<ol-device-mockup device="browser" url="https://onluyen.vn/lop/12a1">
  <div class="p-6">
    <p class="font-semibold text-heading">Lớp 12A1</p>
    <p class="text-sm text-body">32 học sinh · 4 đề đang mở</p>
  </div>
</ol-device-mockup>`;

  // ── 13. Thanh điều hướng ──────────────────────────────────────────────────
  readonly navbarHtml = `<ol-navbar brandName="Ôn Luyện" [showSearch]="true">
  <ol-navbar-item label="Lớp học" icon="users-group-rounded" [active]="true" />
  <ol-navbar-item label="Kho đề" icon="document-text" />
  <ol-navbar-item label="Báo cáo" icon="chart-bar" />
</ol-navbar>`;

  // ── 14. Khung ứng dụng ────────────────────────────────────────────────────
  readonly appShellHtml = `<div class="flex">
  <ol-sidebar [collapsible]="false" width="220px">
    <ol-sidebar-group title="Giảng dạy">
      <ol-sidebar-item icon="users-group-rounded" [active]="true">Lớp học</ol-sidebar-item>
      <ol-sidebar-item icon="document-text" badge="4">Đề đang mở</ol-sidebar-item>
    </ol-sidebar-group>
  </ol-sidebar>

  <div class="flex-1 p-6">
    <ol-breadcrumb>
      <ol-breadcrumb-item label="Lớp học" href="#" />
      <ol-breadcrumb-item label="12A1" [current]="true" />
    </ol-breadcrumb>
    <ol-tabs class="mt-4">
      <ol-tab-item label="Tổng quan">…</ol-tab-item>
      <ol-tab-item label="Học sinh" badge="32">…</ol-tab-item>
    </ol-tabs>
  </div>
</div>`;

  // ── 15. Trang cài đặt ─────────────────────────────────────────────────────
  readonly notifyExam = signal<boolean>(true);
  readonly notifySubmit = signal<boolean>(false);
  readonly notifyWeekly = signal<boolean>(true);
  readonly settingLanguage = signal<string | null>('vi');

  readonly languages: SelectOption[] = [
    { label: 'Tiếng Việt', value: 'vi' },
    { label: 'English', value: 'en' },
  ];

  readonly settingsHtml = `<ol-card padding="lg">
  <p class="font-semibold text-heading">Thông báo</p>
  <ol-separator class="my-4" />
  <ol-toggle-group>
    <ol-toggle-input
      label="Có đề mới trong kho"
      helper="Báo khi kho đề bổ sung nội dung môn bạn dạy."
      [(checked)]="notifyExam"
    />
    <ol-toggle-input
      label="Học sinh nộp bài"
      helper="Gửi ngay khi có bài nộp."
      [(checked)]="notifySubmit"
    />
  </ol-toggle-group>
  <ol-separator class="my-4" />
  <ol-select label="Ngôn ngữ hiển thị" [options]="languages" [(value)]="settingLanguage" />
</ol-card>`;

  /**
   * Mục lục 15 khối. `id` phải trùng thuộc tính neo bọc ngoài từng
   * `app-doc-example` trong template — lệch một chữ là liên kết chết mà build
   * vẫn xanh, nên có spec đối chiếu hai chiều.
   */
  readonly blockIndex: DocBlockEntry[] = [
    { id: 'empty-state', group: 'Trạng thái', label: 'Trạng thái rỗng', icon: 'folder' },
    { id: 'empty-card', group: 'Trạng thái', label: 'Rỗng trong thẻ', icon: 'folder' },
    { id: 'faq', group: 'Nội dung', label: 'Câu hỏi thường gặp', icon: 'question-circle' },
    { id: 'hero', group: 'Tiếp thị', label: 'Mở đầu trang', icon: 'star' },
    { id: 'stats', group: 'Dữ liệu', label: 'Dãy số liệu', icon: 'chart-bar' },
    { id: 'cta', group: 'Tiếp thị', label: 'Lời kêu gọi', icon: 'letter' },
    { id: 'contact', group: 'Biểu mẫu', label: 'Biểu mẫu liên hệ', icon: 'document-text' },
    { id: 'blog', group: 'Nội dung', label: 'Thẻ bài viết', icon: 'photo' },
    { id: 'profile', group: 'Thẻ', label: 'Thẻ hồ sơ', icon: 'user-circle' },
    { id: 'pricing', group: 'Thẻ', label: 'Thẻ gói cước', icon: 'check-circle' },
    { id: 'auth', group: 'Biểu mẫu', label: 'Đăng nhập', icon: 'lock' },
    { id: 'mockup', group: 'Trình bày', label: 'Khung trình duyệt', icon: 'widget' },
    { id: 'navbar', group: 'Khung', label: 'Thanh điều hướng', icon: 'menu' },
    { id: 'app-shell', group: 'Khung', label: 'Khung ứng dụng', icon: 'widget' },
    { id: 'settings', group: 'Khung', label: 'Trang cài đặt', icon: 'settings' },
  ];
}
