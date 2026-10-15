import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Router } from '@angular/router';
import { OlBreadcrumb } from '../breadcrumb/breadcrumb.component';
import { OlBreadcrumbItem } from '../breadcrumb/breadcrumb-item.component';
import { OlButton } from '../button/button.component';
import { OlDropdown } from '../dropdown/dropdown.component';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { OlInput } from '../forms/input/input.component';
import {
  OlAppHeaderActionsDef,
  OlAppHeaderContentDef,
  OlAppHeaderTitleDef,
} from './app-header-templates';
import type {
  AppHeaderCrumb,
  AppHeaderSearchCollapseAt,
  AppHeaderSize,
  AppHeaderVariant,
} from './app-header.types';

/**
 * Thanh trên của trang trong app — đi cặp `ol-app-nav`.
 *
 * Bố cục một hàng: [←] [tiêu đề] [ô tìm — co theo chỗ] [hành động].
 *
 * ## Hai hành vi theo bề ngang
 *
 * Desktop theo `variant`. Dưới `md` (`mobileSolid`, mặc định bật) header luôn
 * DÍNH ĐỈNH và NỀN ĐẶC: ở màn hẹp không còn menu trái, header là mốc duy nhất
 * cho biết đang ở màn nào; dính mà trong suốt thì nội dung cuộn qua hiện
 * xuyên lên, chữ chồng chữ.
 *
 * ## Ô tìm co giãn
 *
 * Từ `searchCollapseAt` trở lên ô nằm giữa hàng, `flex-1`, co lại khi chật;
 * dưới mốc đó thành nút kính lúp mở ô trong bảng thả xuống — không bóp ô tới
 * mức không gõ nổi.
 *
 * ## Khe
 *
 * `olAppHeaderTitle` · `olAppHeaderActions` · `olAppHeaderContent` — xem
 * `app-header-templates.ts`. `olAppHeaderContent` thay trọn ruột (thanh làm
 * bài), khung vẫn của component.
 */
@Component({
  selector: 'ol-app-header',
  standalone: true,
  imports: [
    NgTemplateOutlet,
    OlBreadcrumb,
    OlBreadcrumbItem,
    OlButton,
    OlDropdown,
    OlIcon,
    OlInput,
  ],
  templateUrl: './app-header.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // `contents`: host không tạo hộp — `<header>` là con trực tiếp của cột
  // trang. Host là khối cao đúng bằng header thì `sticky` không có chỗ dính.
  host: { class: 'contents' },
  providers: [
    provideOlIcons({
      'solar:arrow-left-linear': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 6l-6 6l6 6"/></svg>',
      'solar:magnifier-linear': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" fill="none" stroke="currentColor" stroke-width="1.5"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5" d="m20 20l-3-3"/></svg>',
    }),
  ],
})
export class OlAppHeader {

  constructor() {
    // ✅ Di chuyển inject() vào constructor để tránh lỗi NG0203 trong production build
    this.router = inject(Router, { optional: true });
  }

  private readonly router: Router | null;

  readonly variant = input<AppHeaderVariant>('plain');
  readonly size = input<AppHeaderSize>('base');
  /** Dưới `md`: dính đỉnh + nền đặc + viền dưới. */
  readonly mobileSolid = input<boolean>(true);
  /** Dính đỉnh cả trên desktop — `plain` tự có nền đặc khi dính. */
  readonly sticky = input<boolean>(false);
  /**
   * Class thêm vào thẻ `<header>` — host là `contents` nên class đặt trên
   * `<ol-app-header>` không có hộp nào để áp. Ví dụ kéo tràn mép ở mobile:
   * `headerClass="-mx-4 -mt-4 md:mx-0 md:mt-0"`.
   */
  readonly headerClass = input<string>('');

  readonly title = input<string>('');
  /** Dòng nhỏ phía trên tiêu đề, ví dụ "HỌC SINH · ÔN LUYỆN". Ẩn dưới `sm`. */
  readonly subtitle = input<string>('');
  /**
   * Đường dẫn phía trên tiêu đề, thay `subtitle` khi có ≥ 2 mục. Mục cuối là
   * trang hiện tại (không bấm được). Ẩn dưới `sm` như `subtitle`.
   */
  readonly breadcrumbs = input<readonly AppHeaderCrumb[]>([]);
  readonly showBreadcrumbs = computed(() => (this.breadcrumbs() ?? []).length >= 2);

  // ── Quay lại ──────────────────────────────────────────────────────
  /** Đường dẫn quay lại — bấm thì `router.navigateByUrl`. */
  readonly backLink = input<string>('');
  /** Hiện nút quay lại và chỉ phát `(back)` — nơi dùng tự điều hướng. */
  readonly showBack = input<boolean>(false);
  /** Tên đọc + tooltip của nút quay lại: "Quay lại <backLabel>". */
  readonly backLabel = input<string>('');
  readonly back = output<void>();

  // ── Ô tìm ─────────────────────────────────────────────────────────
  readonly showSearch = input<boolean>(false);
  readonly searchPlaceholder = input<string>('Tìm kiếm…');
  readonly searchAriaLabel = input<string>('Tìm kiếm');
  readonly searchCollapseAt = input<AppHeaderSearchCollapseAt>('xl');
  readonly searchValue = model<string>('');
  /** Bấm Enter trong ô tìm — giá trị đã cắt khoảng trắng, bỏ qua khi rỗng. */
  readonly search = output<string>();

  // ── Khe ───────────────────────────────────────────────────────────
  readonly titleDef = contentChild(OlAppHeaderTitleDef);
  readonly actionsDef = contentChild(OlAppHeaderActionsDef);
  readonly contentDef = contentChild(OlAppHeaderContentDef);

  readonly hasBack = computed(() => this.showBack() || !!this.backLink());
  readonly backAriaLabel = computed(() =>
    this.backLabel() ? `Quay lại ${this.backLabel()}` : 'Quay lại',
  );

  /** Khung `<header>` — kiểu nhìn + hành vi mobile + dính đỉnh. */
  readonly headerClasses = computed(() => {
    const height = this.size() === 'sm' ? 'h-14' : 'h-16';
    const base = `flex w-full items-center gap-3 px-4 ${height}`;
    const look: Record<AppHeaderVariant, string> = {
      plain: 'bg-transparent',
      solid: 'border-b border-default bg-neutral-primary',
      floating: 'rounded-lg border border-default bg-neutral-primary shadow-xs',
    };
    const sticky = this.sticky()
      ? this.variant() === 'plain'
        ? 'sticky top-0 z-30 bg-neutral-secondary'
        : 'sticky top-0 z-30'
      : '';
    // Dưới md: luôn nền đặc + dính — ghi đè bo góc / bóng của `floating`.
    const mobile = this.mobileSolid()
      ? 'max-md:sticky max-md:top-0 max-md:z-30 max-md:rounded-none max-md:border-0 max-md:border-b max-md:border-default max-md:bg-neutral-primary max-md:shadow-none'
      : '';
    return [base, look[this.variant()], sticky, mobile, this.headerClass()]
      .filter(Boolean)
      .join(' ');
  });

  /** Ô tìm đầy đủ: chỉ hiện từ mốc. Viết đủ hai chuỗi để Tailwind quét thấy. */
  readonly searchInlineClasses = computed(() =>
    this.searchCollapseAt() === 'lg'
      ? 'hidden min-w-0 max-w-md flex-1 lg:block'
      : 'hidden min-w-0 max-w-md flex-1 xl:block',
  );
  /** Nút kính lúp: chỉ dưới mốc. */
  readonly searchToggleClasses = computed(() =>
    this.searchCollapseAt() === 'lg' ? 'shrink-0 lg:hidden' : 'shrink-0 xl:hidden',
  );
  /**
   * Khối tiêu đề: chiếm chỗ trống khi ô tìm không nằm giữa hàng; khi ô tìm
   * hiện thì nhường `flex-1` cho ô tìm, tiêu đề chỉ rộng theo chữ.
   */
  readonly titleClasses = computed(() => {
    if (!this.showSearch()) return 'min-w-0 flex-1';
    return this.searchCollapseAt() === 'lg'
      ? 'min-w-0 flex-1 lg:max-w-[40%] lg:flex-none'
      : 'min-w-0 flex-1 xl:max-w-[40%] xl:flex-none';
  });

  onBack(): void {
    this.back.emit();
    const link = this.backLink();
    if (link && this.router) void this.router.navigateByUrl(link);
  }

  submitSearch(event: Event): void {
    event.preventDefault();
    const value = (this.searchValue() ?? '').trim();
    if (value) this.search.emit(value);
  }
}
