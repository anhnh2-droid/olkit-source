import { describe, expect, it } from 'vitest';
import { LMS_METRIC_GROUPS } from '../../shared/models/lms-hanoi-report.types';
import type { LmsMetricValueKind } from '../../shared/models/lms-hanoi-report.types';
import { LMS_SCHOOL, buildLmsReport, lmsSnapshot } from './lms-hanoi-report-builder';

const GROUP_IDS = new Set(LMS_METRIC_GROUPS.map((g) => g.id));

/** Đồng hồ ghim: 2026-11-11 14:46:00 giờ địa phương. */
const NOW = new Date(2026, 10, 11, 14, 46, 0).getTime();

describe('buildLmsReport', () => {
  it('đối chứng dương: dựng được một ảnh chụp đủ trường', () => {
    const report = buildLmsReport(NOW);

    expect(report.school).toEqual(LMS_SCHOOL);
    expect(report.snapshot.takenMinutesAgo).toBeGreaterThan(0);
    expect(report.metrics).toHaveLength(23);
  });

  it('đủ 23 chỉ số, id không trùng', () => {
    const metrics = buildLmsReport(NOW).metrics;

    expect(new Set(metrics.map((m) => m.id)).size).toBe(23);
  });

  it('mọi chỉ số có nhóm hợp lệ, tên và diễn giải không rỗng', () => {
    for (const m of buildLmsReport(NOW).metrics) {
      expect(GROUP_IDS.has(m.group), `${m.id}: nhóm "${m.group}" không có trong bảng nhóm`).toBe(
        true,
      );
      expect(m.label.trim(), `${m.id}: thiếu tên chỉ số`).not.toBe('');
      expect(m.description.trim(), `${m.id}: thiếu diễn giải`).not.toBe('');
    }
  });

  it('chỉ số xếp liền nhau theo nhóm — bảng không lặp lại một tiêu đề nhóm', () => {
    const groups = buildLmsReport(NOW).metrics.map((m) => m.group);
    const seen: string[] = [];
    for (const g of groups) if (seen[seen.length - 1] !== g) seen.push(g);

    expect(new Set(seen).size).toBe(seen.length);
  });

  it('phủ đủ 6 kiểu dữ liệu — thiếu kiểu nào là nhánh hiển thị đó không ai thấy', () => {
    const kinds = new Set(buildLmsReport(NOW).metrics.map((m) => m.value.kind));
    const expected: LmsMetricValueKind[] = [
      'flag',
      'count',
      'ratio',
      'percent',
      'duration',
      'hourly',
    ];

    for (const k of expected) expect(kinds.has(k), `thiếu kiểu "${k}"`).toBe(true);
  });

  it('phủ cả hai nhánh của ô Có / Không', () => {
    const flags = buildLmsReport(NOW)
      .metrics.filter((m) => m.value.kind === 'flag')
      .map((m) => (m.value.kind === 'flag' ? m.value.value : null));

    expect(flags).toContain(true);
    expect(flags).toContain(false);
  });

  /**
   * Người dùng xoá hết ghi chú mẫu ngày 2026-11-11: cột *Ghi chú* trên màn chỉ
   * còn đúng một ô do `derivedNote()` suy ra (giờ đỉnh). Ca này gác để không ai
   * lặng lẽ thêm ghi chú mẫu trở lại JSON.
   */
  it('KHÔNG còn ghi chú mẫu nào trong JSON', () => {
    const metrics = buildLmsReport(NOW).metrics;

    expect(metrics.filter((m) => !!m.note)).toEqual([]);
  });

  /**
   * Bản trước nhân `base × periodFactors × jitter` nên phải chạy mới biết màn
   * hiện số nào. Ảnh chụp thì JSON ghi sao hiện vậy — ca này khoá tính chất đó.
   */
  it('lấy THẲNG số trong JSON, không nhân hệ số nào', () => {
    const m = buildLmsReport(NOW).metrics.find((x) => x.id === 'online-lessons');

    expect(m?.value).toEqual({ kind: 'count', value: 303, unit: 'tiết' });
  });

  it('tỷ lệ giữ cả tử lẫn mẫu để aria-label nói được "120 / 128"', () => {
    const m = buildLmsReport(NOW).metrics.find((x) => x.id === 'teacher-activated');

    expect(m?.value).toEqual({ kind: 'ratio', value: 120, total: 128 });
  });

  it('chuỗi 24 giờ đủ 24 số, có giờ bằng 0 và một đỉnh rõ', () => {
    const m = buildLmsReport(NOW).metrics.find((x) => x.id === 'student-online-by-hour');
    const byHour = m?.value.kind === 'hourly' ? m.value.byHour : [];

    expect(byHour).toHaveLength(24);
    expect(byHour.filter((v) => v === 0).length).toBeGreaterThan(0);
    expect(Math.max(...byHour)).toBe(412);
    expect(byHour.indexOf(412)).toBe(20);
  });

  it('không chỉ số nào âm', () => {
    for (const m of buildLmsReport(NOW).metrics) {
      if (m.value.kind === 'count') expect(m.value.value, m.id).toBeGreaterThanOrEqual(0);
      if (m.value.kind === 'duration') expect(m.value.minutes, m.id).toBeGreaterThanOrEqual(0);
      if (m.value.kind === 'ratio') expect(m.value.value, m.id).toBeLessThanOrEqual(m.value.total);
    }
  });

  it('cùng một mốc đồng hồ thì ra cùng một ảnh — không Math.random()', () => {
    expect(buildLmsReport(NOW)).toEqual(buildLmsReport(NOW));
  });
});

describe('lmsSnapshot', () => {
  it('đối chứng dương: đủ ba thông tin màn cần để hiểu con số', () => {
    const s = lmsSnapshot(NOW);

    expect(s.takenMinutesAgo).toBeGreaterThan(0);
    expect(s.windowDays).toBeGreaterThan(0);
    expect(s.everyMinutes).toBeGreaterThan(0);
  });

  /**
   * JSON ghi ĐỘ LỆCH, không ghim ngày (`docs/structure.md` mục 4). Ca này gác
   * đúng chỗ đó: đổi đồng hồ thì mốc chụp trôi theo, không đứng yên một ngày
   * chết trong quá khứ.
   */
  it('mốc chụp suy từ đồng hồ hiện tại, không ghim ngày trong JSON', () => {
    const s = lmsSnapshot(NOW);
    const laterByAnHour = lmsSnapshot(NOW + 3_600_000);

    expect(s.takenAtEpochSec).toBe(Math.floor(NOW / 1000) - s.takenMinutesAgo * 60);
    expect(laterByAnHour.takenAtEpochSec - s.takenAtEpochSec).toBe(3600);
  });

  it('ảnh chụp mới hơn nhịp chụp — mẫu không bày ra ảnh đã quá hạn', () => {
    const s = lmsSnapshot(NOW);

    expect(s.takenMinutesAgo).toBeLessThan(s.everyMinutes);
  });
});
