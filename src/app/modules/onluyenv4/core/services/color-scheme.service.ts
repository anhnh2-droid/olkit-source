import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, computed, effect, inject, signal } from '@angular/core';
import { COLOR_SCHEME_KEY, type ColorSchemeMode } from '../../shared/models/color-scheme';
import { StorageService } from './storage.service';

/**
 * Chế độ màu Sáng / Tối / Hệ thống — chọn trong menu tài khoản.
 *
 * Thư viện bật tối bằng lớp `.dark` trên `<html>` (không theo
 * `prefers-color-scheme`), nên service này gắn/gỡ lớp đó:
 *
 *   light   gỡ `.dark`
 *   dark    gắn `.dark`
 *   system  theo cài đặt máy, và ĐỔI THEO ngay khi người dùng đổi cài đặt máy
 *           lúc đang mở trang (nghe `change` của media query)
 *
 * Lựa chọn lưu qua `StorageService` — tải lại trang vẫn giữ. Thay cho nút
 * sáng/tối cũ ở thanh trên (chỉ bật/tắt, không nhớ, không có "Hệ thống").
 */
@Injectable({ providedIn: 'root' })
export class ColorSchemeService {
  private readonly doc = inject(DOCUMENT);
  private readonly storage = inject(StorageService);

  private readonly media =
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)')
      : null;

  /** Máy đang ở chế độ tối (chỉ dùng khi mode = system). */
  private readonly systemDark = signal<boolean>(this.media?.matches ?? false);

  private readonly current = signal<ColorSchemeMode>(this.readSaved());

  /** Lựa chọn của người dùng. */
  readonly mode = this.current.asReadonly();

  /** Đang hiển thị tối hay không — sau khi đã giải "Hệ thống". */
  readonly isDark = computed(() =>
    this.current() === 'system' ? this.systemDark() : this.current() === 'dark',
  );

  constructor() {
    if (this.media) {
      const onChange = (e: MediaQueryListEvent) => this.systemDark.set(e.matches);
      this.media.addEventListener('change', onChange);
      inject(DestroyRef).onDestroy(() => this.media?.removeEventListener('change', onChange));
    }
    effect(() => this.doc.documentElement.classList.toggle('dark', this.isDark()));
  }

  setMode(mode: ColorSchemeMode): void {
    this.current.set(mode);
    this.storage.set(COLOR_SCHEME_KEY, mode);
  }

  private readSaved(): ColorSchemeMode {
    const saved = this.storage.get<string>(COLOR_SCHEME_KEY);
    return saved === 'light' || saved === 'dark' || saved === 'system' ? saved : 'system';
  }
}
