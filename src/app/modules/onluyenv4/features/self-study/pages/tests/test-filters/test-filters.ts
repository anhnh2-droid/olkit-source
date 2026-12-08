import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { OlDropdown, OlDropdownItem } from '@edmicro/olkit/dropdown';
import { OlCheckboxRadioForm } from '@edmicro/olkit/forms-checkbox-radio-form';
import { OlCheckboxRadioGroup } from '@edmicro/olkit/forms-checkbox-radio-group';
import { OlCheckbox } from '@edmicro/olkit/checkbox';
import { OlRadio } from '@edmicro/olkit/radio';
import { OlInput } from '@edmicro/olkit/input';
import { OlSegmented, type SegmentedOption } from '@edmicro/olkit/forms-segmented';
import { OlIcon, provideOlIcons } from '@edmicro/olkit-icons';
import { solar_refresh_linear } from '@edmicro/olkit-icons/solar';
import type {
  Province,
  TestFilterValues,
  TestGroup,
  TestViewMode,
} from '../../../../../shared/models/test.types';
import { STATUS_FILTERS } from '../../../../../shared/utils/test-status';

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
  templateUrl: './test-filters.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideOlIcons({ solar_refresh_linear })],
})
export class TestFilters {
  readonly filters = input.required<TestFilterValues>();
  readonly provinces = input<Province[]>([]);
  readonly groups = input<TestGroup[]>([]);
  readonly filtersChange = output<Partial<TestFilterValues>>();

  protected readonly statusOptions = STATUS_FILTERS;

  /** Có đang dùng ít nhất một bộ lọc không (tỉnh, nhóm đề, trạng thái, chữ tìm). Kiểu xem không tính. */
  protected readonly hasActiveFilter = computed(() => {
    const f = this.filters();
    return !!(f.province || f.group || f.status !== null || f.q);
  });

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

  /** Chữ đang gõ — chỉ phát khi Enter. `null` = chưa gõ gì, hiện giá trị của bộ lọc. */
  private readonly typed = signal<string | null>(null);
  protected readonly draft = computed(() => this.typed() ?? this.filters().q);

  protected set(change: Partial<TestFilterValues>): void {
    this.filtersChange.emit(change);
  }

  /** Xóa hết bộ lọc (kể cả chữ tìm đang gõ dở) — trang sẽ về trang 1. */
  protected clear(): void {
    this.typed.set('');
    this.set({ province: '', group: '', status: null, q: '' });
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
}
