import { ChangeDetectionStrategy, Component, computed, signal, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IconComponent, IconColor, IconSize, IconVariant } from '../../../../../projects/olkit/src/lib/icon/icon.component';
import { ToastComponent } from '../../../../../projects/olkit/src/lib/toast/toast.component';
import { OL_ICONS, IconDefinition } from '../../../../../projects/olkit/src/lib/icon/icons.data';

@Component({
  selector: 'app-icons-doc',
  standalone: true,
  imports: [CommonModule, FormsModule, IconComponent, ToastComponent],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div class="flex items-center gap-2 mb-1">
            <span class="text-xs font-semibold tracking-wider text-blue-600 uppercase dark:text-blue-400">Nền tảng</span>
            <span class="text-neutral-400">•</span>
            <span class="text-xs text-body-subtle">Figma Nodes: #3210:20947 & #4124:3689</span>
          </div>
          <h1 class="text-3xl font-extrabold tracking-tight text-heading flex items-center gap-3">
            <span>Hệ thống Biểu tượng (Icon Library)</span>
          </h1>
          <p class="mt-1 text-sm text-body">
            Thư viện vector SVG chuẩn Ôn Luyện Design System với hỗ trợ Dark mode trắng sáng sắc nét, bộ chọn màu sắc và thanh trượt kích thước linh hoạt.
          </p>
        </div>
      </div>

      <!-- Quick Usage Box -->
      <div class="p-4 bg-neutral-primary rounded-base border border-default font-mono text-xs text-heading flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div class="flex items-center gap-2 text-body">
          <span class="font-bold text-blue-600 dark:text-blue-400">Cú pháp sử dụng:</span>
          <code class="text-heading bg-neutral-secondary px-2 py-1 rounded border border-default">
            &lt;ol-icon name="search" size="md" color="primary" /&gt;
          </code>
        </div>
        <div class="text-body-subtle text-[11px]">
          SVG vector được lazy-load on-demand và cache tự động trong RAM
        </div>
      </div>

      <!-- Top Toolbar (Clean Ôn Luyện Design System Controls) -->
      <div class="p-5 bg-neutral-primary rounded-base border border-default shadow-xs space-y-4">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
          <!-- Search input (Col 4) -->
          <div class="lg:col-span-4 relative">
            <div class="absolute inset-y-0 inset-s-0 flex items-center ps-3 pointer-events-none text-body-subtle">
              <ol-icon name="search" size="sm" />
            </div>
            <input
              type="search"
              [ngModel]="searchQuery()"
              (ngModelChange)="searchQuery.set($event)"
              placeholder="Tìm kiếm icon (docx, user, arrow, check...)..."
              class="block w-full p-2 ps-9 text-xs text-heading border border-default rounded-base bg-neutral-secondary focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-hidden"
            />
          </div>

          <!-- Icon Size Slider (Col 3) -->
          <div class="lg:col-span-3 flex items-center gap-2 bg-neutral-secondary px-2.5 py-1.5 rounded-base border border-default">
            <span class="text-xs font-semibold text-body whitespace-nowrap">Size:</span>
            <input
              type="range"
              min="16"
              max="64"
              step="2"
              [ngModel]="iconPixelSize()"
              (ngModelChange)="iconPixelSize.set($event)"
              class="w-full h-1.5 bg-neutral-secondary-strong rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <span class="text-xs font-mono font-bold text-blue-600 dark:text-blue-400 min-w-8 text-right">
              {{ iconPixelSize() }}px
            </span>
          </div>

          <!-- Color Preset & Custom Picker Selector (Col 4) -->
          <div class="lg:col-span-4 flex items-center gap-2 bg-neutral-secondary px-2.5 py-1.5 rounded-base border border-default">
            <span class="text-xs font-semibold text-body whitespace-nowrap">Màu:</span>
            <div class="flex items-center gap-1.5 flex-wrap">
              @for (col of colorPresets; track col.id) {
                <button
                  type="button"
                  (click)="selectColorPreset(col.id)"
                  [title]="col.label"
                  [class.ring-2]="selectedColor() === col.id"
                  [class.ring-blue-500]="selectedColor() === col.id"
                  [class.ring-offset-1]="selectedColor() === col.id"
                  [class.scale-110]="selectedColor() === col.id"
                  class="w-4.5 h-4.5 rounded-full border border-default/80 cursor-pointer shadow-2xs relative flex items-center justify-center shrink-0"
                  [ngClass]="col.bgClass"
                >
                  @if (selectedColor() === col.id) {
                    <span class="w-1.5 h-1.5 rounded-full bg-white shadow-xs"></span>
                  }
                </button>
              }

              <!-- Custom Color Picker Input -->
              <label
                class="relative w-4.5 h-4.5 rounded-full border border-default/80 cursor-pointer shadow-2xs flex items-center justify-center shrink-0 overflow-hidden group"
                [class.ring-2]="isCustomColorSelected()"
                [class.ring-blue-500]="isCustomColorSelected()"
                [class.ring-offset-1]="isCustomColorSelected()"
                [class.scale-110]="isCustomColorSelected()"
                [style.background]="isCustomColorSelected() ? customHex() : 'conic-gradient(from 0deg, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)'"
                title="Chọn mã màu tùy chỉnh (Color Picker)"
              >
                <input
                  type="color"
                  [ngModel]="customHex()"
                  (ngModelChange)="onCustomColorChange($event)"
                  class="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                @if (isCustomColorSelected()) {
                  <span class="w-1.5 h-1.5 rounded-full bg-white shadow-xs pointer-events-none"></span>
                }
              </label>
            </div>
          </div>

          <!-- View Mode Toggle (Col 1) -->
          <div class="lg:col-span-1 flex items-center justify-end gap-1.5">
            <button
              type="button"
              (click)="viewMode.set('grid')"
              [class.bg-blue-600]="viewMode() === 'grid'"
              [class.text-white]="viewMode() === 'grid'"
              [class.bg-neutral-secondary]="viewMode() !== 'grid'"
              [class.text-body]="viewMode() !== 'grid'"
              class="p-2 rounded-base border border-default hover:text-heading cursor-pointer"
              title="Lưới lớn (Grid)"
            >
              <ol-icon name="menu-dots-square" size="sm" />
            </button>
            <button
              type="button"
              (click)="viewMode.set('list')"
              [class.bg-blue-600]="viewMode() === 'list'"
              [class.text-white]="viewMode() === 'list'"
              [class.bg-neutral-secondary]="viewMode() !== 'list'"
              [class.text-body]="viewMode() !== 'list'"
              class="p-2 rounded-base border border-default hover:text-heading cursor-pointer"
              title="Danh sách (List)"
            >
              <ol-icon name="list" size="sm" />
            </button>
          </div>
        </div>

        <!-- Categories & Themes Badges Filter -->
        <div class="flex items-center gap-1.5 overflow-x-auto pt-3 border-t border-default pb-1 scrollbar-none">
          @for (cat of categories(); track cat.id) {
            <button
              type="button"
              (click)="selectedCategory.set(cat.id)"
              [class.bg-blue-600]="selectedCategory() === cat.id"
              [class.text-white]="selectedCategory() === cat.id"
              [class.font-bold]="selectedCategory() === cat.id"
              [class.border-blue-600]="selectedCategory() === cat.id"
              [class.bg-neutral-secondary]="selectedCategory() !== cat.id"
              [class.text-body]="selectedCategory() !== cat.id"
              class="px-3 py-1.5 text-xs rounded-base border border-default hover:border-default-strong whitespace-nowrap cursor-pointer flex items-center gap-1.5"
            >
              <span>{{ cat.label }}</span>
              <span
                [class.bg-white]="selectedCategory() === cat.id"
                [class.text-blue-600]="selectedCategory() === cat.id"
                [class.bg-neutral-primary]="selectedCategory() !== cat.id"
                [class.text-body-subtle]="selectedCategory() !== cat.id"
                class="px-1.5 py-0.2 rounded-full text-2xs font-mono font-semibold"
              >
                {{ cat.count }}
              </span>
            </button>
          }
        </div>
      </div>

      <!-- Result Summary Bar -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
        <div class="flex flex-wrap items-center gap-2 text-xs text-body">
          <span class="font-semibold text-heading">
            Hiển thị {{ filteredIcons().length }} / {{ allIcons().length }} biểu tượng
          </span>
          @if (selectedCategory() !== 'all') {
            <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              {{ getCategoryLabel(selectedCategory()) }}
              <button type="button" (click)="selectedCategory.set('all')" class="hover:text-red-500 cursor-pointer">×</button>
            </span>
          }
          @if (searchQuery()) {
            <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-neutral-secondary text-heading border border-default">
              "{{ searchQuery() }}"
              <button type="button" (click)="searchQuery.set('')" class="hover:text-red-500 cursor-pointer">×</button>
            </span>
          }
          @if (selectedCategory() !== 'all' || searchQuery()) {
            <button
              type="button"
              (click)="resetFilters()"
              class="text-xs text-red-600 dark:text-red-400 hover:underline cursor-pointer font-semibold ml-1"
            >
              Xóa bộ lọc
            </button>
          }
        </div>

        <div class="text-xs text-body-subtle flex items-center gap-1.5">
          <ol-icon name="info-circle" size="xs" />
          <span>Nhấp chuột vào biểu tượng để sao chép mã code HTML</span>
        </div>
      </div>

      <!-- Icon Cards Explorer (Grid View) -->
      @if (viewMode() === 'grid') {
        @if (filteredIcons().length === 0) {
          <div class="py-20 text-center text-body-subtle bg-neutral-primary rounded-base border border-default">
            <ol-icon name="search" size="2xl" class="mx-auto mb-3 opacity-30 text-heading" />
            <p class="text-sm font-medium">Không tìm thấy biểu tượng nào khớp với từ khóa tìm kiếm.</p>
            <button
              type="button"
              (click)="resetFilters()"
              class="mt-3 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-base cursor-pointer"
            >
              Xem tất cả biểu tượng
            </button>
          </div>
        } @else {
          <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3">
            @for (icon of filteredIcons(); track icon.name) {
              <button
                type="button"
                (click)="copySnippet(icon)"
                class="p-4 bg-neutral-primary hover:bg-neutral-secondary border border-default hover:border-blue-500/50 rounded-base flex flex-col items-center justify-center text-center gap-3 cursor-pointer group shadow-2xs hover:shadow-xs relative overflow-hidden"
              >
                <!-- SVG Icon Render with dynamic contrast for Light & Dark Mode -->
                <div class="h-14 w-full flex items-center justify-center">
                  <ol-icon
                    [name]="icon.name"
                    [size]="iconPixelSize()"
                    [color]="selectedColor()"
                    [variant]="icon.variant || 'linear'"
                  />
                </div>

                <!-- Icon Name & Label -->
                <div class="w-full truncate px-1">
                  <p class="text-xs font-medium text-heading group-hover:text-blue-600 dark:group-hover:text-blue-400 truncate">
                    {{ icon.name }}
                  </p>
                  @if (icon.label) {
                    <p class="text-2xs text-body-subtle truncate mt-0.5">
                      {{ icon.label }}
                    </p>
                  }
                </div>

                <!-- Hover Copy Indicator -->
                <span class="absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 text-[9px] bg-blue-600 text-white font-semibold px-1.5 py-0.5 rounded">
                  Copy
                </span>
              </button>
            }
          </div>
        }
      } @else {
        <!-- Icon List View -->
        <div class="bg-neutral-primary rounded-base border border-default overflow-hidden divide-y divide-default">
          @for (icon of filteredIcons(); track icon.name) {
            <div
              (click)="copySnippet(icon)"
              class="p-4 hover:bg-neutral-secondary flex items-center justify-between gap-4 cursor-pointer"
            >
              <div class="flex items-center gap-4">
                <div class="w-12 h-12 bg-neutral-secondary rounded-base flex items-center justify-center border border-default shrink-0">
                  <ol-icon [name]="icon.name" size="md" [color]="selectedColor()" />
                </div>
                <div>
                  <h4 class="text-sm font-semibold text-heading">{{ icon.name }}</h4>
                  <p class="text-xs text-body-subtle">{{ icon.label || icon.category }} • {{ icon.assetPath || 'SVG dynamic' }}</p>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  class="px-3 py-1.5 text-xs font-semibold text-blue-600 bg-blue-50 dark:bg-blue-950/40 dark:text-blue-400 rounded-base border border-blue-200 dark:border-blue-800 hover:bg-blue-600 hover:text-white"
                >
                  Sao chép HTML
                </button>
              </div>
            </div>
          }
        </div>
      }

      <!-- Floating Toastr Notification for Copy Code -->
      <div class="fixed bottom-6 right-6 z-50 pointer-events-none flex flex-col gap-2">
        @if (copiedSnippet(); as snippet) {
          <div class="pointer-events-auto shadow-2xl animate-in slide-in-from-bottom-5 fade-in duration-200">
            <ol-toast
              type="success"
              [dismissible]="true"
              [duration]="3500"
              (closed)="copiedSnippet.set(null)"
            >
              <div class="flex flex-col gap-1 pr-1 text-left">
                <div class="flex items-center gap-1.5 font-bold text-xs text-heading">
                  <ol-icon name="check-circle" size="xs" color="success" />
                  <span>Đã sao chép mã biểu tượng!</span>
                </div>
                <code class="text-[11px] font-mono text-body-subtle bg-neutral-secondary px-2 py-0.5 rounded border border-default break-all max-w-80">
                  {{ snippet }}
                </code>
              </div>
            </ol-toast>
          </div>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconsDocComponent {
  private destroyRef = inject(DestroyRef);
  private timeoutId?: number;

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.timeoutId) clearTimeout(this.timeoutId);
    });
  }

  readonly searchQuery = signal<string>('');
  readonly selectedCategory = signal<string>('all');
  readonly iconPixelSize = signal<number>(36);
  readonly selectedColor = signal<string>('primary');
  readonly viewMode = signal<'grid' | 'list'>('grid');
  readonly copiedSnippet = signal<string | null>(null);

  readonly customHex = signal<string>('#3b82f6');

  readonly isCustomColorSelected = computed(() => {
    const c = this.selectedColor();
    return c.startsWith('#') || c.startsWith('rgb');
  });

  readonly colorPresets = [
    { id: 'primary', label: 'Mặc định (Heading / Trắng)', bgClass: 'bg-gray-900 dark:bg-white' },
    { id: 'brand', label: 'Brand (Xanh Ôn Luyện)', bgClass: 'bg-blue-600' },
    { id: 'success', label: 'Success (Xanh lá)', bgClass: 'bg-emerald-500' },
    { id: 'danger', label: 'Danger (Đỏ)', bgClass: 'bg-rose-500' },
    { id: 'warning', label: 'Warning (Cam)', bgClass: 'bg-amber-500' },
    { id: 'purple', label: 'Tím', bgClass: 'bg-purple-600' },
    { id: 'pink', label: 'Hồng', bgClass: 'bg-pink-500' },
  ];

  selectColorPreset(id: string) {
    this.selectedColor.set(id);
  }

  onCustomColorChange(hex: string) {
    this.customHex.set(hex);
    this.selectedColor.set(hex);
  }

  readonly allIcons = signal<IconDefinition[]>(Object.values(OL_ICONS));

  readonly categories = computed(() => {
    const icons = this.allIcons();
    const map: Record<string, { label: string; count: number }> = {
      'all': { label: 'Tất cả', count: icons.length },
      'file-types': { label: 'Loại tệp Ôn Luyện', count: 0 },
      'foundation': { label: 'Brand & Nền tảng', count: 0 },
      'interface': { label: 'Giao diện & UI', count: 0 },
      'navigation': { label: 'Mũi tên & Điều hướng', count: 0 },
      'communication': { label: 'Giao tiếp & Chuông', count: 0 },
      'users': { label: 'Người dùng & Quyền', count: 0 },
      'files': { label: 'Tài liệu & Thư mục', count: 0 },
      'education': { label: 'Giáo dục & Thi cử', count: 0 },
      'time': { label: 'Thời gian & Lịch', count: 0 },
      'status': { label: 'Trạng thái & Thời tiết', count: 0 },
    };

    for (const icon of icons) {
      if (map[icon.category]) {
        map[icon.category].count++;
      }
    }

    return Object.entries(map).map(([id, info]) => ({
      id,
      label: info.label,
      count: info.count,
    }));
  });

  getCategoryLabel(id: string): string {
    const found = this.categories().find((c) => c.id === id);
    return found ? found.label : id;
  }

  resetFilters() {
    this.searchQuery.set('');
    this.selectedCategory.set('all');
    this.selectedColor.set('primary');
  }

  readonly filteredIcons = computed(() => {
    const q = this.searchQuery().toLowerCase().trim();
    const cat = this.selectedCategory();
    const icons = this.allIcons();

    return icons.filter((icon) => {
      // Category filter
      if (cat !== 'all' && icon.category !== cat) {
        return false;
      }

      // Search filter
      if (!q) return true;

      const nameMatch = icon.name.toLowerCase().includes(q);
      const labelMatch = icon.label?.toLowerCase().includes(q);
      const keywordMatch = icon.keywords?.some((k) => k.toLowerCase().includes(q));

      return nameMatch || labelMatch || keywordMatch;
    });
  });

  copySnippet(icon: IconDefinition) {
    const size = this.iconPixelSize();
    const color = this.selectedColor();

    const parts = [`<ol-icon name="${icon.name}"`];

    if (size !== 20) {
      parts.push(`[size]="${size}"`);
    }

    if (!icon.isMulticolor) {
      if (color !== 'primary') {
        parts.push(`color="${color}"`);
      }
    }

    if (icon.variant && icon.variant !== 'linear' && icon.variant !== 'file-type' && icon.variant !== 'brand') {
      parts.push(`variant="${icon.variant}"`);
    }

    const snippet = `${parts.join(' ')} />`;
    navigator.clipboard?.writeText(snippet).catch(() => {});
    
    // Smooth reset to re-trigger animation even if consecutive icons are clicked
    this.copiedSnippet.set(null);
    if (this.timeoutId) clearTimeout(this.timeoutId);
    this.timeoutId = window.setTimeout(() => {
      this.copiedSnippet.set(snippet);
    }, 10);
  }
}
