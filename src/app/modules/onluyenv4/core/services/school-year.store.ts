import { Injectable, computed, signal } from '@angular/core';
import {
  currentSchoolYearStart,
  schoolYearLabel,
  schoolYearOptions,
} from '../../shared/utils/school-year';

/**
 * Niên khoá đang xem — chọn ở popup "Đổi niên khoá", hiện ở ô niên khoá trên
 * menu. Trạng thái phiên, trong bộ nhớ (chưa có API lưu).
 */
@Injectable({ providedIn: 'root' })
export class SchoolYearStore {
  private readonly selectedStart = signal(currentSchoolYearStart());

  /** Năm bắt đầu của niên khoá đang chọn, ví dụ `2026`. */
  readonly start = this.selectedStart.asReadonly();
  /** Nhãn hiển thị, ví dụ `"2026 - 2027"`. */
  readonly label = computed(() => schoolYearLabel(this.selectedStart()));
  /** Năm học chọn được — 5 năm gần nhất. */
  readonly options = schoolYearOptions();

  select(start: number): void {
    if (this.options.some((o) => o.start === start)) this.selectedStart.set(start);
  }
}
