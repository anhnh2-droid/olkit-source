import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import {
  OlCheckboxRadioForm,
  OlCheckboxRadioGroup,
  OlDropdown,
  OlDropdownItem,
  OlIcon,
  OlInput,
  OlSegmented,
  type SegmentedOption,
} from '@edmicro/olkit';
import type { Province, TestGroup } from '../../../../../data/api.types';
import type { TestFilters, TestViewMode } from '../../models/test-query';
import { STATUS_FILTERS } from '../../models/test-status';

/** Một chip trong popover lọc. Giá trị rỗng = "Mặc định"/"Tất cả". */
interface Chip {
  value: string;
  label: string;
}

/**
 * Hàng bộ lọc — Figma `458:35112`, popover `475:8053` (tỉnh) · `452:17058`
 * (nhóm đề).
 *
 * Chỉ PHÁT thay đổi; trang ghi lên query string rồi gọi lại API. Ô tìm phát
 * khi nhấn Enter hoặc bỏ trống, không phát mỗi phím — mỗi phím là một lượt gọi
 * mạng và một dòng lịch sử trình duyệt.
 *
 * LỆCH FIGMA: chip đang chọn là nền `brand-softer` của `ol-checkbox-radio-form`,
 * Figma thêm viền navy. Nút đổi lưới/bảng Figma không vẽ — người dùng chốt thêm
 * (2026-09-30).
 */
@Component({
  selector: 'app-test-filters',
  standalone: true,
  imports: [
    OlDropdown,
    OlDropdownItem,
    OlCheckboxRadioGroup,
    OlCheckboxRadioForm,
    OlInput,
    OlIcon,
    OlSegmented,
  ],
  template: `
    <div class="@container">
      <div class="flex flex-col gap-3 @[640px]:flex-row @[640px]:flex-wrap @[640px]:items-center">
        <!-- Ba bộ lọc: màn hẹp cuộn ngang một hàng thay vì xuống dòng. -->
        <div
          class="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 @[640px]:overflow-visible @[640px]:pb-0"
        >
          <ol-dropdown
            class="shrink-0"
            [label]="'Tỉnh: ' + provinceLabel()"
            menuClass="w-[min(48rem,calc(100vw-2rem))] p-4"
          >
            <p class="mb-2 text-xs font-semibold text-body-subtle">Lọc theo tỉnh/thành</p>
            <ol-checkbox-radio-group layout="row" role="radiogroup">
              @for (chip of provinceChips(); track chip.value) {
                <ol-checkbox-radio-form
                  shape="chip"
                  control="none"
                  name="province"
                  [label]="chip.label"
                  [value]="chip.value"
                  [checked]="chip.value === filters().province"
                  (changed)="set({ province: chip.value })"
                />
              }
            </ol-checkbox-radio-group>
          </ol-dropdown>

          <ol-dropdown
            class="shrink-0"
            [label]="'Nhóm đề: ' + groupLabel()"
            menuClass="w-[min(48rem,calc(100vw-2rem))] p-4"
          >
            <p class="mb-2 text-xs font-semibold text-body-subtle">Lọc theo nhóm đề</p>
            <ol-checkbox-radio-group layout="row" role="radiogroup">
              @for (chip of groupChips(); track chip.value) {
                <ol-checkbox-radio-form
                  shape="chip"
                  control="none"
                  name="group"
                  [label]="chip.label"
                  [value]="chip.value"
                  [checked]="chip.value === filters().group"
                  (changed)="set({ group: chip.value })"
                />
              }
            </ol-checkbox-radio-group>
          </ol-dropdown>

          <ol-dropdown class="shrink-0" [label]="'Trạng thái: ' + statusLabel()">
            <ol-dropdown-item
              label="Tất cả"
              [selected]="filters().status === null"
              (itemClick)="set({ status: null })"
            />
            @for (option of statusOptions; track option.value) {
              <ol-dropdown-item
                [label]="option.label"
                [selected]="filters().status === option.value"
                (itemClick)="set({ status: option.value })"
              />
            }
          </ol-dropdown>
        </div>

        <div class="flex items-center gap-2 @[640px]:ml-auto">
          <form
            class="min-w-0 flex-1 @[640px]:w-56 @[640px]:flex-none"
            (submit)="submitSearch($event)"
          >
            <ol-input
              size="sm"
              type="search"
              placeholder="Tìm kiếm bài kiểm tra"
              ariaLabel="Tìm kiếm bài kiểm tra"
              [leftIcon]="true"
              [value]="draft()"
              (valueChange)="onDraft($event)"
            >
              <ol-icon leftIcon name="solar:magnifer-linear" size="sm" class="text-body-subtle" />
            </ol-input>
          </form>
        </div>
      </div>

      <!--
        Tổng số đề + đổi Lưới/Bảng — hàng riêng: đặt chung hàng bộ lọc thì ở
        768px bề ngang cột nút "Trạng thái" bị ô tìm đè. Màn hẹp luôn là lưới
        (bảng không đủ chỗ) nên cả hàng ẩn.
      -->
      <div class="mt-3 hidden items-center justify-between @[640px]:flex">
        <p class="text-sm text-body-subtle">
          <span class="font-semibold text-heading">{{ total() }}</span> đề
        </p>
        <ol-segmented
          size="sm"
          ariaLabel="Kiểu xem"
          [options]="viewOptions"
          [value]="filters().view"
          (valueChange)="set({ view: $any($event) })"
        />
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestFiltersComponent {
  readonly filters = input.required<TestFilters>();
  readonly provinces = input<Province[]>([]);
  readonly groups = input<TestGroup[]>([]);
  /** Tổng số đề sau lọc, hiện cạnh nút đổi kiểu xem. */
  readonly total = input<number>(0);
  readonly filtersChange = output<Partial<TestFilters>>();

  protected readonly statusOptions = STATUS_FILTERS;

  protected readonly viewOptions: SegmentedOption<TestViewMode>[] = [
    { value: 'grid', label: 'Lưới', icon: 'solar:widget-4-bold' },
    { value: 'table', label: 'Bảng', icon: 'solar:list-bold' },
  ];

  protected readonly provinceChips = computed<Chip[]>(() => [
    { value: '', label: 'Mặc định' },
    ...this.provinces().map((p) => ({ value: String(p.cityId), label: p.cityName })),
  ]);

  protected readonly groupChips = computed<Chip[]>(() => [
    { value: '', label: 'Tất cả' },
    ...this.groups().map((g) => ({ value: g.code, label: g.name })),
  ]);

  protected readonly provinceLabel = computed(() =>
    this.labelOf(this.provinceChips(), this.filters().province),
  );
  protected readonly groupLabel = computed(() =>
    this.labelOf(this.groupChips(), this.filters().group),
  );
  protected readonly statusLabel = computed(
    () => STATUS_FILTERS.find((s) => s.value === this.filters().status)?.label ?? 'Tất cả',
  );

  /** Chữ đang gõ — chỉ phát khi Enter. `null` = chưa gõ gì, hiện giá trị của bộ lọc. */
  private readonly typed = signal<string | null>(null);
  protected readonly draft = computed(() => this.typed() ?? this.filters().q);

  protected set(change: Partial<TestFilters>): void {
    this.filtersChange.emit(change);
  }

  protected onDraft(value: string): void {
    this.typed.set(value);
    // Xoá trắng ô thì bỏ lọc ngay — không bắt học sinh nhấn Enter trên ô rỗng.
    if (!value.trim() && this.filters().q) this.set({ q: '' });
  }

  protected submitSearch(event: Event): void {
    event.preventDefault();
    this.set({ q: this.draft().trim() });
  }

  private labelOf(chips: Chip[], value: string): string {
    return chips.find((c) => c.value === value)?.label ?? chips[0].label;
  }
}
