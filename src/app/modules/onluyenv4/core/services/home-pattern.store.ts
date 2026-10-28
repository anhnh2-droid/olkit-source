import { Injectable, inject, signal } from '@angular/core';
import { OL_PATTERN_TYPES } from '@edmicro/olkit/pattern';
import {
  HOME_PATTERN_DEFAULT,
  type HomePatternChoice,
  type HomePatternSetting,
} from '../../shared/models/home-pattern.types';
import { StorageService } from './storage.service';

const KEY = 'home-pattern';

/**
 * Hoạ tiết nền trang chủ đang thử — bộ chọn tạm (`pattern-picker`) ghi, khung
 * (`MainLayout`) đọc. Lưu `localStorage` để tải lại trang vẫn giữ kiểu đang
 * xem; giá trị lạ (kiểu đã gỡ) thì về mặc định.
 */
@Injectable({ providedIn: 'root' })
export class HomePatternStore {
  private readonly storage = inject(StorageService);
  private readonly state = signal<HomePatternSetting>(this.load());

  readonly setting = this.state.asReadonly();

  setType(type: HomePatternChoice): void {
    this.update({ ...this.state(), type });
  }

  setOpacity(opacity: number): void {
    this.update({ ...this.state(), opacity: Math.min(1, Math.max(0, opacity)) });
  }

  reset(): void {
    this.update(HOME_PATTERN_DEFAULT);
  }

  private update(next: HomePatternSetting): void {
    this.state.set(next);
    this.storage.set(KEY, next);
  }

  private load(): HomePatternSetting {
    const saved = this.storage.get<HomePatternSetting>(KEY);
    const valid =
      saved &&
      (saved.type === 'subjects' || (OL_PATTERN_TYPES as readonly string[]).includes(saved.type)) &&
      typeof saved.opacity === 'number';
    return valid ? saved : HOME_PATTERN_DEFAULT;
  }
}
