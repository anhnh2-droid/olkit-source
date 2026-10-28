import type { BadgeColor } from '@edmicro/olkit/badge';
import type { ButtonColor } from '@edmicro/olkit/button';
import { TestStatus } from '../models/test.types';

/** Việc học sinh làm tiếp với một đề. */
export type TestAction = 'start' | 'resume' | 'result';

/** Cách một trạng thái đề hiện trên giao diện. */
export interface TestStatusView {
  label: string;
  badge: BadgeColor;
  action: TestAction;
  actionLabel: string;
  actionIcon: string;
  buttonColor: ButtonColor;
}

const TODO: TestStatusView = {
  label: 'Chưa làm',
  badge: 'gray',
  action: 'start',
  actionLabel: 'Làm ngay',
  actionIcon: 'solar:arrow-right-linear',
  buttonColor: 'secondary',
};

const DOING: TestStatusView = {
  label: 'Đang làm',
  badge: 'warning',
  action: 'resume',
  actionLabel: 'Tiếp tục',
  actionIcon: 'solar:arrow-right-linear',
  buttonColor: 'warning',
};

const DONE: TestStatusView = {
  label: 'Đã làm',
  badge: 'success',
  action: 'result',
  actionLabel: 'Xem kết quả',
  actionIcon: 'solar:eye-bold',
  buttonColor: 'secondary',
};

/**
 * `enumTestLogStatus` có 8 giá trị, giao diện chỉ có 3 nhãn.
 *
 * - `BackStart` (làm lại từ đầu), `NotYetStart` → Chưa làm
 * - `CheckPoint`, `RetryCheckPoint`, `CheckpointAi` (đang chấm) → Đã làm: bài
 *   đã nộp, học sinh vào xem kết quả, màn kết quả tự báo "đang chấm".
 */
export function testStatusView(status: TestStatus): TestStatusView {
  switch (status) {
    case TestStatus.Doing:
      return DOING;
    case TestStatus.Finish:
    case TestStatus.CheckPoint:
    case TestStatus.RetryCheckPoint:
    case TestStatus.CheckpointAi:
      return DONE;
    default:
      return TODO;
  }
}

/** Ba lựa chọn của bộ lọc Trạng thái (ngoài "Tất cả"). */
export const STATUS_FILTERS: ReadonlyArray<{ value: TestStatus; label: string }> = [
  { value: TestStatus.Todo, label: TODO.label },
  { value: TestStatus.Doing, label: DOING.label },
  { value: TestStatus.Finish, label: DONE.label },
];
