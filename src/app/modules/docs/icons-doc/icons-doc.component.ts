import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FigmaLinkComponent } from '../../../common/figma-link/figma-link.component';
import { DocVariantMatrixComponent } from '../../../common/doc-variant-matrix/doc-variant-matrix.component';
import {
  DocApiTableComponent,
  type DocApiProperty,
} from '../../../common/doc-api-table/doc-api-table.component';
import {
  DocPlaygroundComponent,
  PlaygroundControl,
} from '../../../common/doc-playground/doc-playground.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OlIcon, OlIconService, provideOlIcons } from '@edmicro/olkit-icons';
import { solar_star_bold, solar_home_2_linear } from '@edmicro/olkit-icons/solar';
import { olkit_menu_dots_square } from '@edmicro/olkit-icons/olkit';
import { OlToastService } from '@edmicro/olkit/toast';
import { searchIcons } from './icon-search';
import { DocExampleComponent } from '../../../common/doc-example/doc-example.component';

type IconCollectionId = 'solar' | 'mynaui' | 'olkit' | 'lucide';

interface IconMetadata {
  name: string;
}

interface BrowserIcon {
  id: string;
  name: string;
  label: string;
  category: string;
  style: string;
  styleLabel?: string;
  keywords?: string[];
  isMulticolor?: boolean;
}

@Component({
  selector: 'app-icons-doc',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    OlIcon,
    FigmaLinkComponent,
    DocApiTableComponent,
    DocPlaygroundComponent,
    DocVariantMatrixComponent,
    DocExampleComponent,
  ],
  providers: [provideOlIcons({ solar_star_bold, solar_home_2_linear, olkit_menu_dots_square })],
  template: `
    <div class="space-y-6">
      <header class="space-y-2">
        <div
          class="flex items-center gap-2 text-xs font-semibold tracking-wider text-fg-brand uppercase"
        >
          <span>Nền tảng</span><span class="text-body-subtle">•</span><span>Icon library</span>
        </div>
        <app-figma-link nodeId="3210:20947" />
        <h1 class="text-3xl font-extrabold tracking-tight text-heading">Hệ thống biểu tượng</h1>
      </header>

      <app-doc-playground
        title="Thử nhanh ol-icon"
        description="Đổi thuộc tính bên phải để xem thay đổi tức thì. Code bên dưới tự cập nhật."
        tag="ol-icon"
        [controls]="playgroundControls"
        (stateChange)="pgState.set($event)"
      >
        <ol-icon
          [variant]="$any(pgState()['variant'])"
          [name]="normalizeIconName($any(pgState()['name']))"
          [size]="$any(pgState()['size'])"
          [color]="$any(pgState()['color'])"
        />
      </app-doc-playground>

      <app-doc-variant-matrix
        title="Ma trận Color × Size"
        description="Tám màu × bảy bậc. white bỏ khỏi ma trận vì chỉ nhìn thấy trên nền tối — playground vẫn có."
        rowLabel="Color / Size"
        [rows]="matrixColors"
        [columns]="matrixSizes"
        [rowHints]="iconColorHints"
      >
        <ng-template #cell let-mau let-co="col">
          <ol-icon name="star" [color]="$any(mau)" [size]="$any(co)" />
        </ng-template>
      </app-doc-variant-matrix>

      <header class="space-y-2">
        <p class="max-w-3xl text-sm text-body">
          Tìm, xem trước và sao chép icon từ Solar, Myna UI hoặc bộ OLKit hiện tại. Tên icon chính
          thức được giữ nguyên theo Iconify.
        </p>
      </header>

      <!-- Khi nào dùng / Lưu ý — người đọc cần biết component này HỢP với
           việc gì và SAI ở đâu, không chỉ có API. -->
      <div class="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          class="p-4 bg-neutral-secondary/60 rounded-md border border-default flex flex-col justify-start"
        >
          <div class="flex items-center gap-2 text-sm font-semibold text-heading mb-2">
            <ol-icon name="layers" size="sm" class="text-fg-success" />
            <span>Dùng ở màn nào</span>
          </div>
          <p class="text-xs leading-relaxed text-body">
            Khắp sản phẩm: nút, menu, trạng thái, nhãn, bảng biểu.
          </p>
        </div>

        <div
          class="p-4 bg-neutral-secondary/60 rounded-md border border-default flex flex-col justify-start"
        >
          <div class="flex items-center gap-2 text-sm font-semibold text-heading mb-2">
            <ol-icon name="info" size="sm" class="text-fg-warning" />
            <span>Lưu ý khi dùng</span>
          </div>
          <p class="text-xs leading-relaxed text-body">
            Tên icon tra trượt thì <strong>không báo lỗi</strong>, chỉ là một ô trống — chạy
            <code class="font-mono text-fg-brand">npm run check:icons</code> trước khi commit. Icon
            đứng một mình phải có nhãn đi kèm hoặc
            <code class="font-mono text-fg-brand">ariaLabel</code> ở phần tử cha.
          </p>
        </div>
      </div>

      <app-doc-example
        title="Sử dụng icon - Cách đơn giản nhất"
        description='Khai báo danh sách icons bằng tên string trong provideOlIconsByName(). Mỗi icon lazy-load riêng (~2-3KB/icon), không cần nhớ constant names hay import gì cả. Click nút "Name" trên icon card để copy tên.'
        [htmlCode]="treeShakeHtml"
        [tsCode]="treeShakeTs"
      >
        <div class="flex items-center gap-4 py-2 text-heading" data-testid="icon-treeshake-demo">
          <ol-icon name="solar_star_bold" size="lg" />
          <ol-icon name="solar_home_2_linear" size="lg" />
          <span class="text-xs text-body-subtle"
            >Hai icon này được lazy-load khi component render.</span
          >
        </div>
      </app-doc-example>

      <section class="grid grid-cols-1 gap-3 md:grid-cols-3" aria-label="Chọn bộ icon">
        @for (collection of collectionOptions; track collection.id) {
          <button
            type="button"
            (click)="selectCollection(collection.id)"
            [attr.aria-pressed]="selectedCollection() === collection.id"
            [class]="collectionCardClass(selectedCollection() === collection.id)"
          >
            <div class="flex items-start justify-between gap-3">
              <div>
                <div class="flex items-center gap-2">
                  <span class="text-sm font-bold text-heading">{{ collection.label }}</span>
                  @if (selectedCollection() === collection.id) {
                    <span class="rounded-full bg-brand px-2 py-0.5 text-2xs font-bold text-white"
                      >Đang chọn</span
                    >
                  }
                </div>
                <p class="mt-1 text-xs text-body-subtle">{{ collection.description }}</p>
              </div>
              <span class="font-mono text-xs font-bold text-fg-brand">{{ collection.count }}</span>
            </div>
            <div
              class="mt-3 flex items-center justify-between border-t border-default pt-2 text-2xs text-body-subtle"
            >
              <span>{{ collection.styles }}</span
              ><span>{{ collection.license }}</span>
            </div>
          </button>
        }
      </section>

      <section
        class="rounded-base border border-default bg-neutral-primary shadow-xs"
        aria-label="Bộ lọc icon"
      >
        <div class="grid grid-cols-1 gap-3 p-4 lg:grid-cols-12">
          <label class="relative lg:col-span-5">
            <span class="sr-only">Tìm kiếm icon</span>
            <span
              class="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3 text-body-subtle"
              ><ol-icon name="search" size="sm"
            /></span>
            <input
              type="search"
              [ngModel]="searchQuery()"
              (ngModelChange)="setSearch($event)"
              placeholder="Tìm theo tên hoặc mã icon..."
              class="block w-full rounded-base border border-default bg-neutral-secondary p-2.5 ps-9 text-sm text-heading outline-hidden focus:border-brand focus:ring-2 focus:ring-brand-subtle/30"
            />
          </label>

          <label class="lg:col-span-3">
            <span class="sr-only">Kiểu icon</span>
            <select
              [ngModel]="selectedStyle()"
              (ngModelChange)="setStyle($event)"
              class="block w-full rounded-base border border-default bg-neutral-secondary p-2.5 text-sm text-heading outline-hidden focus:border-brand focus:ring-2 focus:ring-brand-subtle/30"
            >
              <option value="all">Tất cả kiểu nét</option>
              @for (style of styles(); track style.id) {
                <option [value]="style.id">{{ style.label }} ({{ style.count }})</option>
              }
            </select>
          </label>

          <div
            class="flex items-center gap-2 rounded-base border border-default bg-neutral-secondary px-3 lg:col-span-3"
          >
            <span class="whitespace-nowrap text-xs font-semibold text-body">Kích thước</span>
            <input
              type="range"
              min="16"
              max="64"
              step="2"
              [ngModel]="iconPixelSize()"
              (ngModelChange)="iconPixelSize.set($event)"
              class="h-1.5 w-full cursor-pointer accent-brand-700"
            />
            <span class="min-w-9 text-right font-mono text-xs font-bold text-fg-brand"
              >{{ iconPixelSize() }}px</span
            >
          </div>

          <div class="flex items-center justify-end gap-1 lg:col-span-1">
            <button
              type="button"
              (click)="viewMode.set('grid')"
              [class]="viewToggleClass(viewMode() === 'grid')"
              aria-label="Xem dạng lưới"
            >
              <ol-icon name="menu-dots-square" size="sm" />
            </button>
            <button
              type="button"
              (click)="viewMode.set('list')"
              [class]="viewToggleClass(viewMode() === 'list')"
              aria-label="Xem dạng danh sách"
            >
              <ol-icon name="list" size="sm" />
            </button>
          </div>
        </div>

        <div
          class="flex items-center gap-1.5 overflow-x-auto border-t border-default px-4 py-3 scrollbar-none"
        >
          @for (category of categories(); track category.id) {
            <button
              type="button"
              (click)="setCategory(category.id)"
              [attr.aria-pressed]="selectedCategory() === category.id"
              [class]="filterChipClass(selectedCategory() === category.id)"
            >
              <span>{{ category.label }}</span>
              <span [class]="filterCountClass(selectedCategory() === category.id)">{{
                category.count
              }}</span>
            </button>
          }
        </div>

        <div
          class="flex flex-col gap-3 border-t border-default px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-xs font-semibold text-heading"
              >{{ resultStart() }}–{{ resultEnd() }} / {{ filteredIcons().length }} icon</span
            >
            @if (selectedCategory() !== 'all' || selectedStyle() !== 'all' || searchQuery()) {
              <button
                type="button"
                (click)="resetFilters()"
                class="text-xs font-semibold text-fg-brand hover:underline"
              >
                Xóa bộ lọc
              </button>
            }
            @if (otherCollectionHits().length) {
              <span class="text-xs text-body-subtle">· Cũng có trong:</span>
              @for (hit of otherCollectionHits(); track hit.id) {
                <button
                  type="button"
                  (click)="switchCollectionKeepingQuery(hit.id)"
                  class="rounded-full border border-default px-2 py-0.5 text-xs font-semibold text-fg-brand hover:bg-neutral-secondary"
                >
                  {{ hit.label }} ({{ hit.count ?? '…' }})
                </button>
              }
            }
          </div>

          <div class="flex items-center gap-3">
            <div class="flex items-center gap-1.5" aria-label="Màu icon">
              @for (color of colorPresets; track color.id) {
                <button
                  type="button"
                  (click)="selectColorPreset(color.id)"
                  [title]="color.label"
                  [attr.aria-label]="color.label"
                  [attr.aria-pressed]="selectedColor() === color.id"
                  [class.ring-2]="selectedColor() === color.id"
                  [class.ring-brand-subtle]="selectedColor() === color.id"
                  class="h-5 w-5 rounded-full border border-default ring-offset-1"
                  [ngClass]="color.bgClass"
                ></button>
              }
              <label
                class="relative h-5 w-5 overflow-hidden rounded-full border border-default"
                [style.background]="
                  isCustomColorSelected()
                    ? customHex()
                    : 'conic-gradient(#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)'
                "
                title="Chọn màu tùy chỉnh"
              >
                <input
                  type="color"
                  [ngModel]="customHex()"
                  (ngModelChange)="onCustomColorChange($event)"
                  class="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
              </label>
            </div>
            <label class="flex items-center gap-2 text-xs text-body">
              <span>Hiển thị</span>
              <select
                [ngModel]="pageSize()"
                (ngModelChange)="setPageSize($event)"
                class="rounded border border-default bg-neutral-secondary px-2 py-1 text-heading"
              >
                <option [ngValue]="48">48</option>
                <option [ngValue]="96">96</option>
                <option [ngValue]="192">192</option>
              </select>
            </label>
          </div>
        </div>
      </section>

      @if (loading()) {
        <div class="rounded-base border border-default bg-neutral-primary py-24 text-center">
          <div
            class="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-brand-subtle border-t-blue-600"
          ></div>
          <p class="text-sm font-semibold text-heading">Đang tải {{ selectedCollectionLabel() }}</p>
          <p class="mt-1 text-xs text-body-subtle">Dữ liệu được lưu cục bộ trong dự án.</p>
        </div>
      } @else if (loadError()) {
        <div class="rounded-base border border-danger-subtle bg-danger-soft p-8 text-center">
          <p class="text-sm font-bold text-rose-700">Không tải được bộ icon.</p>
          <button
            type="button"
            (click)="selectCollection(selectedCollection(), true)"
            class="mt-3 rounded-base bg-rose-600 px-4 py-2 text-xs font-bold text-white"
          >
            Thử lại
          </button>
        </div>
      } @else if (filteredIcons().length === 0) {
        <div
          class="rounded-base border border-default bg-neutral-primary py-20 text-center text-body-subtle"
        >
          <ol-icon name="search" size="2xl" class="mx-auto mb-3 opacity-30 text-heading" />
          <p class="text-sm font-medium">
            Không tìm thấy icon phù hợp trong bộ {{ selectedCollectionLabel() }}.
          </p>
          @if (otherCollectionHits().length) {
            <p class="mt-3 text-xs">Có kết quả ở bộ khác:</p>
            <div class="mt-2 flex flex-wrap justify-center gap-2">
              @for (hit of otherCollectionHits(); track hit.id) {
                <button
                  type="button"
                  (click)="switchCollectionKeepingQuery(hit.id)"
                  class="rounded-base border border-brand px-3 py-1.5 text-xs font-semibold text-fg-brand hover:bg-brand-softer"
                >
                  Xem {{ hit.count ?? '…' }} icon ở {{ hit.label }}
                </button>
              }
            </div>
          }
          <button
            type="button"
            (click)="resetFilters()"
            class="mt-3 rounded-base bg-brand px-4 py-2 text-xs font-semibold text-white"
          >
            Xem tất cả icon
          </button>
        </div>
      } @else if (viewMode() === 'grid') {
        <div
          class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
        >
          @for (icon of pagedIcons(); track icon.id) {
            <button
              type="button"
              (click)="copySnippet(icon)"
              class="group relative flex min-h-36 flex-col items-center justify-center gap-2.5 overflow-hidden rounded-base border border-default bg-neutral-primary p-4 text-center shadow-2xs transition-colors hover:border-brand/50 hover:bg-neutral-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
            >
              <div class="flex h-12 w-full items-center justify-center">
                <ol-icon [name]="icon.id" [size]="iconPixelSize()" [color]="selectedColor()" />
              </div>
              <div class="w-full min-w-0">
                <p
                  class="break-all font-mono text-2xs leading-tight font-semibold text-heading group-hover:text-fg-brand"
                  [title]="icon.name"
                >
                  {{ icon.name }}
                </p>
                <p class="mt-1 truncate text-2xs text-body-subtle" [title]="icon.category">
                  {{ icon.category }}
                </p>
              </div>
              <div class="absolute right-1.5 top-1.5 flex gap-1">
                <span
                  (click)="copyIconName(icon, $event)"
                  class="rounded bg-neutral-secondary border border-default px-1.5 py-0.5 text-2xs font-semibold text-heading opacity-0 group-hover:opacity-100 hover:bg-brand hover:text-white hover:border-brand"
                  title="Copy tên icon"
                  >Name</span
                >
                <span
                  class="rounded bg-brand px-1.5 py-0.5 text-2xs font-semibold text-white opacity-0 group-hover:opacity-100"
                  >HTML</span
                >
              </div>
            </button>
          }
        </div>
      } @else {
        <div
          class="divide-y divide-default overflow-hidden rounded-base border border-default bg-neutral-primary"
        >
          @for (icon of pagedIcons(); track icon.id) {
            <button
              type="button"
              (click)="copySnippet(icon)"
              class="flex w-full items-center justify-between gap-4 p-3 text-left hover:bg-neutral-secondary focus-visible:outline-2 focus-visible:outline-brand-700"
            >
              <div class="flex min-w-0 items-center gap-4">
                <span
                  class="flex h-11 w-11 shrink-0 items-center justify-center rounded-base border border-default bg-neutral-secondary"
                  ><ol-icon [name]="icon.id" size="base" [color]="selectedColor()"
                /></span>
                <span class="min-w-0"
                  ><span class="block truncate font-mono text-sm font-semibold text-heading">{{
                    icon.id
                  }}</span
                  ><span class="block text-xs text-body-subtle"
                    >{{ icon.category }} · {{ icon.styleLabel }}</span
                  ></span
                >
              </div>
              <span
                class="shrink-0 rounded-base border border-brand-subtle bg-brand-softer px-3 py-1.5 text-xs font-semibold text-fg-brand"
                >Sao chép HTML</span
              >
            </button>
          }
        </div>
      }

      @if (!loading() && totalPages() > 1) {
        <nav
          class="flex flex-col items-center justify-between gap-3 border-t border-default pt-4 sm:flex-row"
          aria-label="Phân trang icon"
        >
          <p class="text-xs text-body-subtle">Trang {{ currentPage() }} / {{ totalPages() }}</p>
          <div class="flex items-center gap-1">
            <button
              type="button"
              (click)="goToPage(currentPage() - 1)"
              [disabled]="currentPage() === 1"
              class="rounded-base border border-default px-3 py-2 text-xs font-semibold text-body disabled:cursor-not-allowed disabled:opacity-40"
            >
              Trước
            </button>
            @for (page of visiblePages(); track page) {
              <button
                type="button"
                (click)="goToPage(page)"
                [attr.aria-current]="page === currentPage() ? 'page' : null"
                [class]="pageButtonClass(page === currentPage())"
              >
                {{ page }}
              </button>
            }
            <button
              type="button"
              (click)="goToPage(currentPage() + 1)"
              [disabled]="currentPage() === totalPages()"
              class="rounded-base border border-default px-3 py-2 text-xs font-semibold text-body disabled:cursor-not-allowed disabled:opacity-40"
            >
              Sau
            </button>
          </div>
        </nav>
      }

      <app-doc-api-table componentName="ol-icon" [properties]="iconApiProperties" />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconsDocComponent {
  protected readonly treeShakeHtml = `<ol-icon name="solar_star_bold" />
<ol-icon name="solar_home_2_linear" />`;
  protected readonly treeShakeTs = `// app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideOlIcons } from '@edmicro/olkit-icons';
import { solar_star_bold, solar_home_2_linear } from '@edmicro/olkit-icons/solar';

export const appConfig: ApplicationConfig = {
  providers: [
    // Import icon constants và dùng tên snake_case nhất quán
    // Copy tên từ docs page bằng nút "Name" trên icon card
    provideOlIcons({
      solar_star_bold,
      solar_home_2_linear,
      // Thêm bao nhiêu icon cũng được, mỗi icon ~2-3KB
    }),
  ],
};

// ✅ Cách khuyên dùng: Import constant + dùng snake_case trong template
// Lợi ích: tree-shake được, import tự động hoàn thành (IntelliSense)`;
  /**
   * Nút lọc: class nền và màu chữ phải nằm TRONG MỘT chuỗi.
   *
   * Trước đây khối này trộn class tĩnh `bg-neutral-secondary text-body` với
   * `[class.bg-brand]` + `[class.text-white]`. Hai bên cùng thuộc tính nên
   * thắng thua theo THỨ TỰ LUẬT CSS chứ không theo thứ tự viết: `text-white`
   * thắng còn `bg-brand` thua, ra chữ trắng trên nền `rgb(249,250,251)` —
   * tương phản 1,05, nút đang chọn gần như vô hình. Đo /icons mới thấy;
   * build xanh và cả hai class đều nằm trong `classList`.
   */
  protected filterChipClass(selected: boolean): string {
    const shared =
      'flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-brand-700';
    return selected
      ? `${shared} border-brand bg-brand text-white`
      : `${shared} border-default bg-neutral-secondary text-body hover:border-brand-subtle`;
  }

  /** Nút chuyển kiểu xem (lưới/danh sách) — cùng lý do gộp như `filterChipClass`. */
  protected viewToggleClass(selected: boolean): string {
    const shared =
      'rounded-base border border-default p-2 focus-visible:outline-2 focus-visible:outline-brand-700';
    return selected ? `${shared} bg-brand text-white` : `${shared} text-body`;
  }

  /** Nút số trang — cùng lý do gộp như `filterChipClass`. */
  protected pageButtonClass(selected: boolean): string {
    const shared = 'h-8 min-w-8 rounded-base border border-default px-2 text-xs font-semibold';
    return selected ? `${shared} bg-brand text-white` : `${shared} text-body`;
  }

  /** Thẻ chọn bộ icon — cùng lý do gộp một chuỗi như `filterChipClass`. */
  protected collectionCardClass(selected: boolean): string {
    const shared =
      'group rounded-base border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700';
    return selected
      ? `${shared} border-brand bg-brand-softer`
      : `${shared} border-default bg-neutral-primary hover:border-brand-subtle`;
  }

  /** Số đếm trong nút lọc — cùng lý do gộp một chuỗi như `filterChipClass`. */
  protected filterCountClass(selected: boolean): string {
    const shared = 'rounded-full bg-neutral-primary px-1.5 py-0.5 font-mono text-2xs';
    return selected ? `${shared} text-fg-brand` : `${shared} text-body-subtle`;
  }

  readonly playgroundControls: PlaygroundControl[] = [
    { name: 'name', type: 'icon', value: 'star', default: '', hint: 'Bấm để chọn từ registry' },
    {
      name: 'size',
      type: 'select',
      options: ['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl'],
      value: 'base',
      default: 'base',
    },
    {
      name: 'color',
      type: 'select',
      options: [
        'current',
        'brand',
        'primary',
        'secondary',
        'success',
        'danger',
        'warning',
        'white',
        'muted',
      ],
      value: 'current',
      default: 'current',
      hint: 'current = kế thừa màu chữ của thẻ cha',
    },
    {
      name: 'variant',
      type: 'select',
      options: ['linear', 'bold', 'line-duotone', 'file-type', 'brand'],
      value: 'linear',
      default: 'linear',
    },
    { name: 'strokeWidth', type: 'text', value: '', default: '' },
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

  readonly matrixSizes = ['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl'];
  readonly matrixColors = [
    'current',
    'brand',
    'primary',
    'secondary',
    'success',
    'danger',
    'warning',
    'muted',
  ];

  readonly iconColorHints: Record<string, string> = {
    current: 'Kế thừa màu chữ của thẻ cha — mặc định',
    brand: 'Màu thương hiệu',
    primary: 'Chữ chính',
    secondary: 'Chữ phụ',
    success: 'Hoàn thành',
    danger: 'Lỗi, nguy hiểm',
    warning: 'Cảnh báo',
    muted: 'Mờ, ít nổi bật',
  };

  private readonly toastService = inject(OlToastService);
  private readonly iconService = inject(OlIconService);
  private readonly catalogCache = new Map<IconCollectionId, BrowserIcon[]>();
  /**
   * Tăng mỗi khi `catalogCache` có thêm bộ. `Map` không phải signal — thiếu
   * cái này thì gợi ý "Cũng có trong…" không cập nhật khi bộ khác nạp xong.
   */
  private readonly catalogVersion = signal(0);
  private readonly styleLabelCache = new Map<IconCollectionId, Map<string, string>>();
  private requestId = 0;

  readonly collectionOptions: Array<{
    id: IconCollectionId;
    label: string;
    description: string;
    count: string;
    styles: string;
    license: string;
  }> = [
    {
      id: 'solar',
      label: 'Solar',
      description: 'Bộ icon chính cho sản phẩm Ôn Luyện',
      count: '8.766',
      styles: '6 kiểu nét',
      license: '480 Design · CC BY 4.0',
    },
    {
      id: 'mynaui',
      label: 'Myna UI',
      description: 'Bộ icon bổ sung, nét gọn và hiện đại',
      count: '2.620',
      styles: 'Regular · Solid',
      license: 'Praveen Juge · MIT',
    },
    {
      id: 'lucide',
      label: 'Lucide',
      description: 'Nét stroke sắc nét, bù 1.347 tên ba bộ kia không có',
      count: '1.829',
      styles: 'Regular',
      license: 'Lucide Contributors · ISC',
    },
    {
      id: 'olkit',
      label: 'OLKit',
      description: 'Dùng mã olkit:* và giữ tương thích với tên cũ',
      count: '443',
      styles: '3 kiểu nét',
      license: 'EDMICRO · Nội bộ',
    },
  ];

  readonly selectedCollection = signal<IconCollectionId>('solar');
  readonly searchQuery = signal('');
  readonly selectedCategory = signal('all');
  readonly selectedStyle = signal('all');
  readonly iconPixelSize = signal(36);
  readonly selectedColor = signal('primary');
  readonly customHex = signal('#3b82f6');
  readonly viewMode = signal<'grid' | 'list'>('grid');
  readonly pageSize = signal(96);
  readonly currentPage = signal(1);
  readonly allIcons = signal<BrowserIcon[]>([]);
  readonly loading = signal(true);
  readonly loadError = signal(false);

  readonly colorPresets = [
    { id: 'primary', label: 'Mặc định', bgClass: 'bg-gray-900 dark:bg-neutral-primary' },
    { id: 'brand', label: 'Brand', bgClass: 'bg-brand' },
    { id: 'success', label: 'Thành công', bgClass: 'bg-success-surface' },
    { id: 'danger', label: 'Cảnh báo', bgClass: 'bg-rose-500' },
    { id: 'warning', label: 'Chú ý', bgClass: 'bg-warning-surface' },
    { id: 'purple', label: 'Tím', bgClass: 'bg-purple-600' },
  ];

  readonly isCustomColorSelected = computed(() => this.selectedColor().startsWith('#'));
  readonly selectedCollectionLabel = computed(
    () =>
      this.collectionOptions.find((item) => item.id === this.selectedCollection())?.label ?? 'icon',
  );
  readonly styles = computed(() => {
    const counts = new Map<string, number>();
    for (const icon of this.allIcons()) {
      const st = icon.style || 'regular';
      counts.set(st, (counts.get(st) ?? 0) + 1);
    }
    const labels = this.styleLabelCache.get(this.selectedCollection());
    return [...counts.entries()].map(([id, count]) => ({
      id,
      count,
      label: labels?.get(id) ?? this.toLabel(id),
    }));
  });
  readonly iconsByStyle = computed(() =>
    this.selectedStyle() === 'all'
      ? this.allIcons()
      : this.allIcons().filter((icon) => icon.style === this.selectedStyle()),
  );
  readonly categories = computed(() => {
    const counts = new Map<string, number>();
    for (const icon of this.iconsByStyle()) {
      const cat = icon.category || 'all';
      counts.set(cat, (counts.get(cat) ?? 0) + 1);
    }
    return [
      { id: 'all', label: 'Tất cả', count: this.iconsByStyle().length },
      ...[...counts.entries()]
        .filter(([id]) => id !== 'all')
        .sort(([a], [b]) => (a || '').localeCompare(b || ''))
        .map(([id, count]) => ({ id, label: this.toLabel(id), count })),
    ];
  });
  readonly filteredIcons = computed(() => {
    const category = this.selectedCategory();
    const byCategory =
      category === 'all'
        ? this.iconsByStyle()
        : this.iconsByStyle().filter((icon) => icon.category === category);
    return searchIcons(byCategory, this.searchQuery());
  });

  /**
   * Số kết quả của cùng câu tìm ở BA bộ còn lại.
   *
   * Trang mở sẵn bộ solar; icon `photo` lại chỉ có ở bộ olkit. Không có gợi ý
   * này thì gõ "photo" ra 0 và người dùng kết luận "tìm kiếm hỏng" (đã xảy ra,
   * 2026-09-28). Bộ chưa nạp xong thì `count` là `null`.
   */
  readonly otherCollectionHits = computed(() => {
    this.catalogVersion();
    const query = this.searchQuery().trim();
    if (!query) return [];
    return this.collectionOptions
      .filter((c) => c.id !== this.selectedCollection())
      .map((c) => {
        const icons = this.catalogCache.get(c.id);
        return { id: c.id, label: c.label, count: icons ? searchIcons(icons, query).length : null };
      })
      .filter((c) => c.count !== 0);
  });
  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredIcons().length / this.pageSize())),
  );
  readonly pagedIcons = computed(() =>
    this.filteredIcons().slice(
      (this.currentPage() - 1) * this.pageSize(),
      this.currentPage() * this.pageSize(),
    ),
  );
  readonly resultStart = computed(() =>
    this.filteredIcons().length ? (this.currentPage() - 1) * this.pageSize() + 1 : 0,
  );
  readonly resultEnd = computed(() =>
    Math.min(this.currentPage() * this.pageSize(), this.filteredIcons().length),
  );
  readonly visiblePages = computed(() => {
    const total = this.totalPages();
    const start = Math.max(1, Math.min(this.currentPage() - 2, total - 4));
    return Array.from({ length: Math.min(5, total) }, (_, index) => start + index);
  });

  constructor() {
    // Icons sẽ lazy-load tự động khi cần, không cần register thủ công nữa
    void this.selectCollection('solar');
  }

  async selectCollection(collection: IconCollectionId, force = false, keepQuery = false) {
    const currentRequest = ++this.requestId;
    this.selectedCollection.set(collection);
    if (!keepQuery) this.searchQuery.set('');
    this.selectedCategory.set('all');
    this.selectedStyle.set('all');
    this.currentPage.set(1);
    this.loadError.set(false);
    if (!force && this.catalogCache.has(collection)) {
      this.allIcons.set(this.catalogCache.get(collection)!);
      this.loading.set(false);
      return;
    }
    this.loading.set(true);
    try {
      // Lazy load metadata và preload SVG registry song song
      const [metadata] = await Promise.all([
        this.loadMetadata(collection),
        this.iconService.preloadRegistry(collection),
      ]);
      if (currentRequest !== this.requestId) return;

      const icons = this.toBrowserIcons(collection, metadata);
      this.catalogCache.set(collection, icons);
      this.catalogVersion.update((v) => v + 1);
      this.allIcons.set(icons);
    } catch (error) {
      console.error(`Failed to load ${collection} metadata:`, error);
      if (currentRequest === this.requestId) this.loadError.set(true);
    } finally {
      if (currentRequest === this.requestId) this.loading.set(false);
    }
  }

  /** Metadata → icon cho lưới. */
  private guessStyle(name: string, collection: IconCollectionId): string {
    const lower = (name || '').toLowerCase();
    if (collection === 'solar') {
      if (lower.endsWith('-bold-duotone') || lower.endsWith('_bold_duotone')) return 'bold-duotone';
      if (lower.endsWith('-line-duotone') || lower.endsWith('_line_duotone')) return 'line-duotone';
      if (lower.endsWith('-bold') || lower.endsWith('_bold')) return 'bold';
      if (lower.endsWith('-broken') || lower.endsWith('_broken')) return 'broken';
      if (lower.endsWith('-outline') || lower.endsWith('_outline')) return 'outline';
      return 'linear';
    }
    if (collection === 'mynaui') {
      if (lower.endsWith('-solid') || lower.endsWith('_solid')) return 'solid';
      return 'regular';
    }
    if (collection === 'olkit') {
      if (lower.endsWith('-bold') || lower.endsWith('_bold')) return 'bold';
      return 'linear';
    }
    return 'regular';
  }

  private toBrowserIcons(collection: IconCollectionId, metadata: IconMetadata[]): BrowserIcon[] {
    return (metadata || []).map<BrowserIcon>((icon: any) => {
      const iconName = icon.name || '';
      const style = icon.style || this.guessStyle(iconName, collection);
      return {
        id: iconName,
        name: iconName,
        label: this.toLabel(iconName),
        category: icon.category || 'all',
        style,
        styleLabel: style ? this.toLabel(style) : undefined,
        keywords: icon.keywords || [],
        isMulticolor: icon.isMulticolor,
      };
    });
  }

  /**
   * Lazy load metadata từ registry (tree-shakeable)
   */
  private async loadMetadata(collection: IconCollectionId): Promise<IconMetadata[]> {
    switch (collection) {
      case 'solar': {
        const { SOLAR_METADATA } =
          await import('../../../../../projects/olkit-icons/src/lib/icon/registries/solar.metadata');
        return SOLAR_METADATA;
      }
      case 'mynaui': {
        const { MYNAUI_METADATA } =
          await import('../../../../../projects/olkit-icons/src/lib/icon/registries/mynaui.metadata');
        return MYNAUI_METADATA;
      }
      case 'olkit': {
        const { OLKIT_METADATA } =
          await import('../../../../../projects/olkit-icons/src/lib/icon/registries/olkit.metadata');
        return OLKIT_METADATA;
      }
      case 'lucide': {
        const { LUCIDE_METADATA } =
          await import('../../../../../projects/olkit-icons/src/lib/icon/registries/lucide.metadata');
        return LUCIDE_METADATA;
      }
    }
  }

  setSearch(value: string) {
    this.searchQuery.set(value);
    this.currentPage.set(1);
    if (value.trim()) void this.preloadOtherCollections();
  }

  /** Chuyển sang bộ khác mà GIỮ câu tìm — nút trong gợi ý "Cũng có trong…". */
  switchCollectionKeepingQuery(collection: IconCollectionId) {
    void this.selectCollection(collection, false, true);
  }

  /**
   * Nạp nền metadata của các bộ CHƯA có trong cache, không đổi bộ đang xem.
   * Metadata chỉ có tên/nhóm/kiểu nét, không có SVG — rẻ hơn nhiều so với
   * registry. Chạy một lần mỗi bộ nhờ `catalogCache`.
   */
  private preloading = false;
  private async preloadOtherCollections() {
    if (this.preloading) return;
    this.preloading = true;
    try {
      for (const c of this.collectionOptions) {
        if (this.catalogCache.has(c.id)) continue;
        const metadata = await this.loadMetadata(c.id);
        this.catalogCache.set(c.id, this.toBrowserIcons(c.id, metadata));
        this.catalogVersion.update((v) => v + 1);
      }
    } catch (error) {
      // Gợi ý là phụ — hỏng thì chỉ không hiện, không chặn tìm ở bộ đang xem.
      console.warn('Không nạp được bộ icon để gợi ý:', error);
    } finally {
      this.preloading = false;
    }
  }
  setStyle(value: string) {
    this.selectedStyle.set(value);
    this.selectedCategory.set('all');
    this.currentPage.set(1);
  }
  setCategory(value: string) {
    this.selectedCategory.set(value);
    this.currentPage.set(1);
  }
  setPageSize(value: number) {
    this.pageSize.set(Number(value));
    this.currentPage.set(1);
  }
  selectColorPreset(value: string) {
    this.selectedColor.set(value);
  }
  onCustomColorChange(value: string) {
    this.customHex.set(value);
    this.selectedColor.set(value);
  }
  resetFilters() {
    this.searchQuery.set('');
    this.selectedCategory.set('all');
    this.selectedStyle.set('all');
    this.currentPage.set(1);
  }
  goToPage(page: number) {
    this.currentPage.set(Math.min(Math.max(1, page), this.totalPages()));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /** Chuyển đổi tên icon sang snake_case (ưu tiên) */
  normalizeIconName(name: string): string {
    if (!name) return '';
    // colon:kebab -> snake_case
    return name.trim().toLowerCase().replace(/[:\-]/g, '_');
  }

  copySnippet(icon: BrowserIcon) {
    const iconName = this.normalizeIconName(icon.id);
    const parts = [`<ol-icon name="${iconName}"`];
    if (this.iconPixelSize() !== 20) parts.push(`[size]="${this.iconPixelSize()}"`);
    if (!icon.isMulticolor && this.selectedColor() !== 'primary')
      parts.push(`color="${this.selectedColor()}"`);
    const snippet = `${parts.join(' ')} />`;
    navigator.clipboard?.writeText(snippet).catch(() => {});
    // Toast đi qua OlToastService + <ol-toast-container /> khai sẵn ở app.html,
    // thay cho component ol-toast bản cũ đã gỡ khỏi thư viện.
    this.toastService.success(snippet, {
      title: 'Đã sao chép mã icon',
      duration: 3500,
      icon: 'check-circle',
    });
  }

  copyIconName(icon: BrowserIcon, event: Event) {
    event.stopPropagation();
    const iconName = this.normalizeIconName(icon.id);
    navigator.clipboard.writeText(iconName);
    this.toastService.success(`Đã copy: ${iconName}`, { duration: 1500 });
  }

  /**
   * Bảng API của `ol-icon`. Trang này trước đây KHÔNG có bảng nào — `ol-icon`
   * là component được dùng nhiều nhất trong thư viện mà người đọc không biết
   * nó nhận gì.
   */
  readonly iconApiProperties: DocApiProperty[] = [
    {
      name: 'name',
      type: 'input.required<string>',
      default: '—',
      description:
        'Tên icon. Dạng ngắn (`star`, `check`) tra qua bí danh, hoặc có tiền tố bộ (`solar:star-bold`). Bắt buộc.',
    },
    {
      name: 'size',
      type: 'input<IconSize>',
      default: "'base'",
      description:
        'Cỡ icon theo thang xs 14px · sm 16 · base 20 · lg 24 · xl 32 · 2xl 40 · 3xl 48. Truyền số để đặt px tự do.',
    },
    {
      name: 'color',
      type: 'input<IconColor>',
      default: "'current'",
      description:
        "Màu icon theo token: 'current' thừa hưởng màu chữ cha · 'brand' · 'success' · 'danger' · 'warning' · 'white' · 'muted'.",
    },
    {
      name: 'variant',
      type: 'input<IconVariant>',
      default: "'linear'",
      description:
        "Kiểu nét của bộ Solar: 'linear' nét mảnh · 'bold' nét đậm · 'line-duotone' hai tông. Bộ khác bỏ qua giá trị này.",
    },
    {
      name: 'strokeWidth',
      type: 'input<string | number | null>',
      default: 'null',
      description: 'Ghi đè độ dày nét của SVG. Để `null` thì giữ nguyên độ dày mà bộ icon vẽ sẵn.',
    },
  ];
  private toLabel(value: string | undefined | null): string {
    if (!value || typeof value !== 'string') return '';
    return value.replace(/[-_]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
  }
}
