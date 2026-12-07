import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { OlAppHeader, OL_APP_HEADER_TEMPLATES } from '@edmicro/olkit/app-header';
import { OlBadge } from '@edmicro/olkit/badge';
import { OlButton } from '@edmicro/olkit/button';
import { OlProgress } from '@edmicro/olkit/progress';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { solar_bell_bold_duotone } from '@edmicro/olkit-icons/solar';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';
import {
  DocApiEvent,
  DocApiProperty,
  DocApiTableComponent,
} from '../../../common/doc-api-table/doc-api-table.component';

/**
 * Trang `ol-app-header` — thanh trên của trang trong app, đi cặp `ol-app-nav`.
 *
 * Hành vi mobile (`mobileSolid`: dính đỉnh + nền đặc dưới `md`) theo bề
 * ngang CỬA SỔ, không theo khung xem trước — thu cửa sổ trình duyệt dưới
 * 768px để thấy.
 */
@Component({
  selector: 'app-app-header-doc',
  standalone: true,
  imports: [
    OlAppHeader,
    OL_APP_HEADER_TEMPLATES,
    OlBadge,
    OlButton,
    OlIcon,
    OlProgress,
    DocExampleComponent,
    DocApiTableComponent,
  ],
  templateUrl: './app-header-doc.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ solar_bell_bold_duotone })],
})
export class AppHeaderDocComponent {
  readonly lastBack = signal(0);
  readonly lastSearch = signal('');

  readonly importTs = `import { Component } from '@angular/core';
import { OlAppHeader } from '@edmicro/olkit/app-header';
import { provideOlIcons } from '@edmicro/olkit-icons';
import { solar_bell_bold_duotone } from '@edmicro/olkit-icons/solar';

@Component({
  standalone: true,
  imports: [OlAppHeader, OL_APP_HEADER_TEMPLATES],
  providers: [provideOlIcons({ solar_bell_bold_duotone })],
  templateUrl: './page.html',
})
export class Page {}`;

  readonly variantsCode = `<!-- plain: trong suốt, đặt trên nền trang -->
<ol-app-header variant="plain" title="Trang chủ" subtitle="Học sinh · Ôn Luyện" />

<!-- solid: nền trắng + viền dưới -->
<ol-app-header variant="solid" title="Báo cáo" subtitle="Giáo viên · Ôn Luyện" />

<!-- floating: thẻ bo góc + bóng nhẹ; size sm cao 56px -->
<ol-app-header variant="floating" size="sm" title="Quản lý lớp" />`;

  readonly crumbs = [
    { label: 'Trang chủ', link: '/app-header' },
    { label: 'Tự học', link: '/app-header' },
    { label: 'Kiểm tra' },
  ];

  readonly breadcrumbCode = `<!-- Đường dẫn thay dòng subtitle; mục cuối = trang hiện tại -->
<ol-app-header title="Kiểm tra" [breadcrumbs]="[
  { label: 'Trang chủ', link: '/' },
  { label: 'Tự học', link: '/self-study' },
  { label: 'Kiểm tra' },
]" />`;

  readonly backCode = `<!-- Đích cố định: backLink — bấm là điều hướng -->
<ol-app-header title="Kết quả bài thi" backLink="/self-study/tests" backLabel="Danh sách đề" />

<!-- Đích phụ thuộc trạng thái (giữ bộ lọc…): showBack + (back), tự điều hướng -->
<ol-app-header title="Nguyễn Văn An" [showBack]="true" backLabel="Danh sách học sinh"
  (back)="goBack()" />`;

  readonly searchCode = `<!-- Từ mốc: ô nằm giữa hàng, co theo chỗ. Dưới mốc: nút kính lúp mở ô -->
<ol-app-header title="Trang chủ" [showSearch]="true" searchCollapseAt="xl"
  searchPlaceholder="Nhập ID nội dung từ bộ sách Ôn Luyện"
  (search)="openById($event)" />

<ol-app-header title="Học liệu" [showSearch]="true" searchCollapseAt="lg" />`;

  readonly actionsCode = `<ol-app-header title="Trang chủ" subtitle="Học sinh · Ôn Luyện">
  <ng-template olAppHeaderActions>
    <ol-badge color="warning" shape="pill">🔥 7 ngày</ol-badge>
    <ol-button color="ghost" [iconOnly]="true" ariaLabel="Thông báo">
      <ol-icon leftIcon name="solar_bell_bold_duotone" />
    </ol-button>
  </ng-template>
</ol-app-header>`;

  readonly contentCode = `<!-- Màn làm bài: thay TOÀN BỘ ruột, khung vẫn giữ; sticky để luôn thấy giờ -->
<ol-app-header variant="solid" [sticky]="true">
  <ng-template olAppHeaderContent>
    <span role="timer" class="text-lg font-bold tabular-nums">00:42:15</span>
    <ol-progress class="min-w-0 flex-1" [progress]="40" size="sm" label="Đã làm 8/20 câu" />
    <ol-button color="warning">Nộp bài</ol-button>
  </ng-template>
</ol-app-header>`;

  readonly api: DocApiProperty[] = [
    {
      name: 'variant',
      type: "'plain' | 'solid' | 'floating'",
      default: "'plain'",
      description:
        'plain: trong suốt trên nền trang. solid: nền trắng + viền dưới. floating: thẻ bo góc + bóng nhẹ.',
    },
    {
      name: 'size',
      type: "'base' | 'sm'",
      default: "'base'",
      description: 'Chiều cao 64px / 56px.',
    },
    {
      name: 'mobileSolid',
      type: 'boolean',
      default: 'true',
      description:
        'Dưới md: dính đỉnh + nền đặc + viền dưới (ghi đè bo góc/bóng của floating). Header trong suốt mà dính thì nội dung cuộn qua hiện xuyên lên.',
    },
    {
      name: 'sticky',
      type: 'boolean',
      default: 'false',
      description:
        'Dính đỉnh cả trên desktop; plain tự có nền đặc khi dính. Dùng cho thanh làm bài (luôn thấy giờ).',
    },
    {
      name: 'headerClass',
      type: 'string',
      default: "''",
      description:
        'Class thêm vào thẻ <header> (host là display: contents để sticky dính theo cột trang). Ví dụ -mx-4 -mt-4 md:mx-0 md:mt-0 để tràn mép ở mobile.',
    },
    { name: 'title', type: 'string', default: "''", description: 'Tiêu đề trang (h1).' },
    {
      name: 'subtitle',
      type: 'string',
      default: "''",
      description: 'Dòng nhỏ phía trên tiêu đề, ẩn dưới sm.',
    },
    {
      name: 'breadcrumbs',
      type: 'AppHeaderCrumb[] ({ label, link? }[])',
      default: '[]',
      description:
        'Đường dẫn phía trên tiêu đề, thay subtitle khi có ≥ 2 mục. Mục cuối là trang hiện tại (không bấm được). Ẩn dưới sm.',
    },
    {
      name: 'backLink',
      type: 'string',
      default: "''",
      description: 'Có thì hiện nút ← ; bấm là router.navigateByUrl(backLink) và phát (back).',
    },
    {
      name: 'showBack',
      type: 'boolean',
      default: 'false',
      description:
        'Hiện nút ← và chỉ phát (back) — khi đích phụ thuộc trạng thái (giữ bộ lọc, query).',
    },
    {
      name: 'backLabel',
      type: 'string',
      default: "''",
      description: 'Tên đọc + tooltip của nút ←: "Quay lại <backLabel>".',
    },
    { name: 'showSearch', type: 'boolean', default: 'false', description: 'Bật ô tìm co giãn.' },
    {
      name: 'searchPlaceholder',
      type: 'string',
      default: "'Tìm kiếm…'",
      description: 'Chữ mờ trong ô tìm.',
    },
    {
      name: 'searchAriaLabel',
      type: 'string',
      default: "'Tìm kiếm'",
      description: 'Tên đọc của ô tìm và nút kính lúp.',
    },
    {
      name: 'searchCollapseAt',
      type: "'lg' | 'xl'",
      default: "'xl'",
      description:
        'Từ mốc: ô nằm giữa hàng, flex-1, co theo chỗ. Dưới mốc: nút kính lúp mở ô trong bảng thả xuống.',
    },
    {
      name: 'searchValue',
      type: 'model<string>',
      default: "''",
      description: 'Giá trị ô tìm, hai chiều [(searchValue)].',
    },
    {
      name: 'ng-template olAppHeaderTitle',
      type: 'AppHeaderSlotContext',
      default: '—',
      description: 'Thay khối tiêu đề (breadcrumb, avatar lớp…).',
    },
    {
      name: 'ng-template olAppHeaderActions',
      type: 'AppHeaderSlotContext',
      default: '—',
      description: 'Cụm bên phải: chip, chuông, nút riêng của màn.',
    },
    {
      name: 'ng-template olAppHeaderContent',
      type: 'AppHeaderSlotContext',
      default: '—',
      description:
        'Thay TOÀN BỘ ruột (nút ←, tiêu đề, ô tìm, hành động không vẽ); khung — variant, sticky, mobileSolid, chiều cao — vẫn của component.',
    },
  ];

  readonly events: DocApiEvent[] = [
    { name: 'back', type: 'void', description: 'Bấm nút ←.' },
    {
      name: 'search',
      type: 'string',
      description: 'Bấm Enter trong ô tìm — giá trị đã cắt khoảng trắng, rỗng thì không phát.',
    },
  ];
}
