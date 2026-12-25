import { InjectionToken } from '@angular/core';

/**
 * Phím in cạnh dấu ✕ của `ol-drawer-header` và `ol-modal-header` (kể cả phần đầu mặc định).
 * Mặc định không in. Bật cho cả app: `{ provide: OL_CLOSE_HINT, useValue: 'Esc' }`. Chỉ hiện
 * khi máy có chuột; trình đọc màn hình không đọc.
 */
export const OL_CLOSE_HINT = new InjectionToken<string>('OL_CLOSE_HINT', {
  providedIn: 'root',
  factory: () => '',
});
