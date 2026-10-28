import type { PatternType } from '@edmicro/olkit/pattern';

/**
 * Hoạ tiết nền trang chủ đang THỬ (2026-10-07): `subjects` là hoạ tiết cũ
 * (icon môn học, `main-layout.css`), còn lại là 20 kiểu `ol-pattern` của kit.
 * Chốt xong thì gỡ bộ chọn, ghi kiểu đã chốt làm mặc định.
 */
export type HomePatternChoice = 'subjects' | PatternType;

export interface HomePatternSetting {
  type: HomePatternChoice;
  /** Độ đậm 0–1 của `ol-pattern` (không áp cho `subjects` — kiểu cũ giữ 0,06). */
  opacity: number;
}

export const HOME_PATTERN_DEFAULT: HomePatternSetting = { type: 'subjects', opacity: 0.08 };
